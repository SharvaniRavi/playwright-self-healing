const childProcess = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const url = require('node:url');

const { devices } = require('@playwright/test');

const dashboardDir = __dirname;
const repoRoot = path.resolve(dashboardDir, '..');
const publicDir = path.join(dashboardDir, 'public');
const dataDir = path.join(dashboardDir, 'data');
const runConfigPath = path.join(dataDir, 'run-config.json');
const resultJsonPath = path.join(repoRoot, 'test-results', 'dashboard-results.json');
const playwrightReportDir = path.join(repoRoot, 'playwright-report');
const scrollTestUrlsPath = path.join(repoRoot, 'utils', 'scrollTestUrls.js');
const scrollTestUrlsModuleUrl = url.pathToFileURL(scrollTestUrlsPath).href;
const defaultCiWorkflow = 'dashboard-gallery-normal-scroll.yml';

try {
  require('dotenv').config({ path: path.join(repoRoot, '.env') });
} catch {
  // dotenv is optional for the dashboard. Environment variables still work from the shell.
}

let currentRun = null;
let scrollTestUrlsModulePromise = null;

function readJson(filePath, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      return fallback;
    }

    throw error;
  }
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function sendJson(response, statusCode, value) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json' });
  response.end(JSON.stringify(value));
}

function parseBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        request.destroy();
        reject(new Error('Request body is too large.'));
      }
    });
    request.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
  });
}

function defaultProjectName(deviceName) {
  if (/iPhone|iPad/i.test(deviceName)) {
    return `Mobile Safari - ${deviceName}`;
  }

  return `Mobile Chrome - ${deviceName}`;
}

function brandLabelFromName(name) {
  return String(name)
    .replace(/\s+US\s+Staging$/, '')
    .replace(/\s+Staging$/, '')
    .replace(/\s+US$/, '');
}

function environmentFromBrand(brand) {
  return brand.region === 'staging' || /\bStaging\b/i.test(brand.name) ? 'Staging' : 'Production';
}

async function loadCatalogFromBrandUs() {
  scrollTestUrlsModulePromise ||= import(scrollTestUrlsModuleUrl);
  const { Brand_US } = await scrollTestUrlsModulePromise;

  return {
    brands: Brand_US.map((brand) => ({
      brand: brandLabelFromName(brand.name),
      market: 'US',
      environment: environmentFromBrand(brand),
      name: brand.name,
      region: brand.region,
      origin: brand.origin,
      requiresLogin: Boolean(brand.requiresLogin),
      urls: brand.urls,
    })),
    defaultDevices: ['Pixel 7', 'Galaxy S24', 'iPad (gen 11)', 'iPhone 15 Pro Max', 'iPhone SE'],
  };
}

function normalizeRunConfig(input) {
  const urls = Array.isArray(input.urls) ? input.urls : [];
  const devicesList = Array.isArray(input.devices) ? input.devices : [];

  if (!input.brand || !input.market || !input.name || !input.origin) {
    throw new Error('Brand, market, name, and origin are required.');
  }

  if (!urls.length) {
    throw new Error('Select at least one URL.');
  }

  if (!devicesList.length) {
    throw new Error('Select at least one device.');
  }

  return {
    brand: input.brand,
    market: input.market,
    environment: input.environment || (input.region === 'staging' ? 'Staging' : 'Production'),
    savedAt: new Date().toISOString(),
    brands: [
      {
        name: input.name,
        region: input.region || (input.market === 'US' ? 'US' : 'nonUS'),
        origin: input.origin,
        requiresLogin: Boolean(input.requiresLogin),
        urls: urls.map((item) => ({
          name: String(item.name || item.path || item.url).trim(),
          path: String(item.path || item.url).trim(),
        })),
      },
    ],
    devices: devicesList.map((deviceName) => ({
      deviceName,
      projectName: defaultProjectName(deviceName),
    })),
    workers: Number(input.workers) || 2,
    slack: {
      enabled: Boolean(input.slackEnabled),
    },
  };
}

function mobileDevices() {
  return Object.keys(devices)
    .filter((deviceName) => /iPhone|iPad|Pixel|Galaxy/i.test(deviceName))
    .map((deviceName) => ({
      name: deviceName,
      projectName: defaultProjectName(deviceName),
      selectedByDefault: ['Pixel 7', 'Galaxy S24', 'iPad (gen 11)', 'iPhone 15 Pro Max', 'iPhone SE'].includes(deviceName),
    }))
    .sort((first, second) => first.name.localeCompare(second.name));
}

function collectTestStats(report) {
  const stats = {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
    timedOut: 0,
    failures: [],
  };

  function walkSuite(suite) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        stats.total += 1;
        const status = test.outcome || test.results?.at(-1)?.status || 'unknown';
        if (status === 'expected' || status === 'passed') {
          stats.passed += 1;
        } else if (status === 'skipped') {
          stats.skipped += 1;
        } else if (status === 'timedOut' || status === 'timedout') {
          stats.timedOut += 1;
          stats.failures.push(spec.title);
        } else {
          stats.failed += 1;
          stats.failures.push(spec.title);
        }
      }
    }

    for (const child of suite.suites || []) {
      walkSuite(child);
    }
  }

  for (const suite of report.suites || []) {
    walkSuite(suite);
  }

  return stats;
}

async function notifySlack(run, exitCode) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!run.config.slack.enabled) {
    return { sent: false, reason: 'Slack notification is disabled for this run.' };
  }

  if (!webhookUrl) {
    return { sent: false, reason: 'SLACK_WEBHOOK_URL is not set. Add it to .env or export it before starting the dashboard.' };
  }

  const report = readJson(resultJsonPath, null);
  const stats = report ? collectTestStats(report) : null;
  const brand = [run.config.brand, run.config.market, run.config.environment].filter(Boolean).join(' ');
  const status = exitCode === 0 ? 'Passed' : 'Failed';
  const lines = [
    `Playwright Gallery Normal Scroll - Local Run`,
    `Status: ${status}`,
    `Brand: ${brand}`,
    `Devices: ${run.config.devices.map((item) => item.deviceName).join(', ')}`,
  ];

  if (stats) {
    lines.push(`Summary: ${stats.passed} passed, ${stats.failed} failed, ${stats.skipped} skipped, ${stats.timedOut} timed out`);
    if (stats.failures.length) {
      lines.push(`Failures: ${stats.failures.slice(0, 5).join('; ')}`);
    }
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: lines.join('\n') }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Slack webhook failed with ${response.status}${body ? `: ${body}` : '.'}`);
  }

  return { sent: true };
}

function startRun(config) {
  if (currentRun && currentRun.status === 'running') {
    throw new Error('A test run is already in progress.');
  }

  const id = String(Date.now());
  const run = {
    id,
    mode: 'local',
    status: 'running',
    startedAt: new Date().toISOString(),
    finishedAt: null,
    exitCode: null,
    logs: [],
    reportUrl: null,
    config,
  };

  currentRun = run;
  fs.rmSync(resultJsonPath, { force: true });

  const env = {
    ...process.env,
    SCROLL_TEST_CONFIG_PATH: runConfigPath,
    SCROLL_TEST_DEVICES: JSON.stringify(config.devices),
    PLAYWRIGHT_WORKERS: String(config.workers || 2),
    DASHBOARD_JSON_REPORT: resultJsonPath,
  };

  const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const args = [
    'playwright',
    'test',
    'tests/vogue/galleryNormalScrollTesting.spec.js',
    '--config=playwright.gallery-ci.config.js',
  ];

  const child = childProcess.spawn(command, args, {
    cwd: repoRoot,
    env,
    shell: false,
  });

  function appendLog(chunk) {
    run.logs.push(String(chunk));
    if (run.logs.length > 400) {
      run.logs.splice(0, run.logs.length - 400);
    }
  }

  child.stdout.on('data', appendLog);
  child.stderr.on('data', appendLog);
  child.on('error', (error) => {
    run.status = 'failed';
    run.exitCode = 1;
    run.finishedAt = new Date().toISOString();
    appendLog(error.stack || error.message);
  });
  child.on('close', async (exitCode) => {
    run.status = exitCode === 0 ? 'passed' : 'failed';
    run.exitCode = exitCode;
    run.finishedAt = new Date().toISOString();
    run.reportUrl = '/playwright-report/index.html';

    try {
      const slackResult = await notifySlack(run, exitCode);
      if (slackResult.sent) {
        appendLog('\nSlack notification sent.\n');
      } else if (config.slack.enabled) {
        appendLog(`\nSlack notification skipped: ${slackResult.reason}\n`);
      }
    } catch (error) {
      appendLog(`\nSlack notification failed: ${error.message}\n`);
    }
  });

  return run;
}

function splitRepository(value) {
  const [owner, repo] = String(value || '').split('/');
  return { owner, repo };
}

function githubSettings() {
  const repository = splitRepository(process.env.GITHUB_REPOSITORY);
  const owner = process.env.GITHUB_OWNER || repository.owner;
  const repo = process.env.GITHUB_REPO || repository.repo;
  const workflow = process.env.GITHUB_WORKFLOW_FILE || defaultCiWorkflow;
  const ref = process.env.GITHUB_REF_NAME || process.env.GITHUB_BRANCH || 'main';
  const serverUrl = process.env.GITHUB_SERVER_URL || 'https://github.com';
  const apiUrl = process.env.GITHUB_API_URL || (serverUrl === 'https://github.com' ? 'https://api.github.com' : `${serverUrl}/api/v3`);

  if (!process.env.GITHUB_TOKEN) {
    throw new Error('GITHUB_TOKEN is required to trigger CI runs from the dashboard.');
  }

  if (!owner || !repo) {
    throw new Error('Set GITHUB_OWNER and GITHUB_REPO, or set GITHUB_REPOSITORY as owner/repo.');
  }

  return {
    token: process.env.GITHUB_TOKEN,
    owner,
    repo,
    workflow,
    ref,
    serverUrl,
    apiUrl,
  };
}

function encodeGitHubPathPart(value) {
  return encodeURIComponent(value).replace(/%2F/g, '/');
}

function buildGitHubDispatchError(response, body, settings) {
  const lines = [
    `GitHub workflow dispatch failed with ${response.status}${body ? `: ${body}` : '.'}`,
    '',
    `Repo: ${settings.owner}/${settings.repo}`,
    `Workflow: ${settings.workflow}`,
    `Ref: ${settings.ref}`,
  ];

  if (response.status === 404) {
    lines.push(
      '',
      'Most common causes for 404:',
      `- .github/workflows/${settings.workflow} is not pushed to the GitHub repo/ref yet.`,
      '- GITHUB_OWNER, GITHUB_REPO, or GITHUB_WORKFLOW_FILE points to the wrong repo/workflow.',
      '- GITHUB_TOKEN cannot access this repo, or does not have Actions/workflow dispatch permission.'
    );
  }

  return `${lines.join('\n')}\n`;
}

async function dispatchCiRun(config) {
  const settings = githubSettings();
  const id = String(Date.now());
  const workflowUrl = `${settings.serverUrl}/${settings.owner}/${settings.repo}/actions/workflows/${settings.workflow}`;
  const apiEndpoint = `${settings.apiUrl}/repos/${encodeGitHubPathPart(settings.owner)}/${encodeGitHubPathPart(settings.repo)}/actions/workflows/${encodeURIComponent(settings.workflow)}/dispatches`;
  const run = {
    id,
    mode: 'ci',
    status: 'dispatched',
    startedAt: new Date().toISOString(),
    finishedAt: null,
    exitCode: null,
    logs: [],
    reportUrl: workflowUrl,
    config,
  };

  currentRun = run;

  const response = await fetch(apiEndpoint, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${settings.token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'automation-dashboard',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({
      ref: settings.ref,
      inputs: {
        run_config: JSON.stringify(config),
        run_label: `${[config.brand, config.market, config.environment].filter(Boolean).join(' ')} - ${id}`,
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    run.status = 'failed';
    run.exitCode = 1;
    run.finishedAt = new Date().toISOString();
    run.logs.push(buildGitHubDispatchError(response, body, settings));
    throw new Error(run.logs.join(''));
  }

  run.logs.push(`CI workflow dispatched: ${settings.workflow}\n`);
  run.logs.push(`Branch/ref: ${settings.ref}\n`);
  run.logs.push(`Open workflow runs: ${workflowUrl}\n`);

  return run;
}

function serveStatic(request, response, pathname) {
  const resolved = path.normalize(path.join(publicDir, pathname === '/' ? 'index.html' : pathname));
  if (!resolved.startsWith(publicDir)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  fs.readFile(resolved, (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    const extension = path.extname(resolved);
    const contentType = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'text/javascript',
      '.json': 'application/json',
    }[extension] || 'text/plain';

    response.writeHead(200, { 'Content-Type': contentType });
    response.end(content);
  });
}

function serveFileFromBase(response, baseDir, pathname, urlPrefix) {
  const relativePath = pathname.slice(urlPrefix.length) || '/index.html';
  const resolved = path.normalize(path.join(baseDir, relativePath));

  if (!resolved.startsWith(baseDir)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }

  fs.readFile(resolved, (error, content) => {
    if (error) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    const extension = path.extname(resolved);
    const contentType = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'text/javascript',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.webm': 'video/webm',
      '.zip': 'application/zip',
    }[extension] || 'application/octet-stream';

    response.writeHead(200, { 'Content-Type': contentType });
    response.end(content);
  });
}

const server = http.createServer(async (request, response) => {
  const parsedUrl = url.parse(request.url, true);
  console.log(`${new Date().toISOString()} ${request.method} ${request.url} from ${request.socket.remoteAddress}`);

  try {
    if (request.method === 'GET' && parsedUrl.pathname === '/api/health') {
      sendJson(response, 200, {
        ok: true,
        service: 'automation-dashboard',
        host: request.headers.host,
        time: new Date().toISOString(),
      });
      return;
    }

    if (request.method === 'GET' && parsedUrl.pathname.startsWith('/playwright-report')) {
      serveFileFromBase(response, playwrightReportDir, parsedUrl.pathname, '/playwright-report');
      return;
    }

    if (request.method === 'GET' && parsedUrl.pathname === '/api/catalog') {
      sendJson(response, 200, await loadCatalogFromBrandUs());
      return;
    }

    if (request.method === 'GET' && parsedUrl.pathname === '/api/devices') {
      sendJson(response, 200, { devices: mobileDevices() });
      return;
    }

    if (request.method === 'GET' && parsedUrl.pathname === '/api/run/current') {
      sendJson(response, 200, currentRun || { status: 'idle', logs: [] });
      return;
    }

    if (request.method === 'POST' && parsedUrl.pathname === '/api/config') {
      const input = await parseBody(request);
      const config = normalizeRunConfig(input);
      writeJson(runConfigPath, config);
      sendJson(response, 200, { ok: true, configPath: runConfigPath, config });
      return;
    }

    if (request.method === 'POST' && (parsedUrl.pathname === '/api/run' || parsedUrl.pathname === '/api/run/local')) {
      const input = await parseBody(request);
      const config = normalizeRunConfig(input);
      writeJson(runConfigPath, config);
      sendJson(response, 202, { ok: true, run: startRun(config) });
      return;
    }

    if (request.method === 'POST' && parsedUrl.pathname === '/api/run/ci') {
      const input = await parseBody(request);
      const config = normalizeRunConfig(input);
      sendJson(response, 202, { ok: true, run: await dispatchCiRun(config) });
      return;
    }

    serveStatic(request, response, parsedUrl.pathname);
  } catch (error) {
    sendJson(response, 400, { ok: false, error: error.message });
  }
});

const port = Number(process.env.DASHBOARD_PORT || 4173);
const host = process.env.DASHBOARD_HOST || '0.0.0.0';
server.on('clientError', (error, socket) => {
  console.error(`Client connection error: ${error.message}`);
  socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
});
server.listen(port, host, () => {
  console.log(`Automation dashboard running at http://localhost:${port}`);
  console.log(`Network access enabled on http://${host}:${port}`);
});
