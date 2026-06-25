// @ts-check
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';

dotenv.config();

const configuredWorkers = process.env.PLAYWRIGHT_WORKERS ? Number(process.env.PLAYWRIGHT_WORKERS) : undefined;
const slowMo = process.env.CI ? 0 : 500;
const dashboardJsonReport = process.env.DASHBOARD_JSON_REPORT;

function projectNameForDevice(deviceName) {
  if (/iPhone|iPad/i.test(deviceName)) {
    return `Mobile Safari - ${deviceName}`;
  }

  return `Mobile Chrome - ${deviceName}`;
}

function normalizeProject(input) {
  const deviceName = typeof input === 'string' ? input : input.deviceName || input.name;
  const projectName = typeof input === 'string' ? projectNameForDevice(input) : input.projectName || projectNameForDevice(deviceName);

  if (!devices[deviceName]) {
    throw new Error(`Unknown Playwright device: ${deviceName}`);
  }

  return {
    name: projectName,
    use: { ...devices[deviceName] },
  };
}

function readDashboardDevices() {
  if (process.env.SCROLL_TEST_DEVICES) {
    const selectedDevices = JSON.parse(process.env.SCROLL_TEST_DEVICES);
    return selectedDevices.map(normalizeProject);
  }

  if (process.env.SCROLL_TEST_CONFIG_PATH) {
    const configPath = path.isAbsolute(process.env.SCROLL_TEST_CONFIG_PATH)
      ? process.env.SCROLL_TEST_CONFIG_PATH
      : path.resolve(process.cwd(), process.env.SCROLL_TEST_CONFIG_PATH);
    const runConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    if (Array.isArray(runConfig.devices) && runConfig.devices.length) {
      return runConfig.devices.map(normalizeProject);
    }
  }

  return null;
}

const defaultProjects = [
  {
    name: 'Mobile Chrome - Pixel 7',
    use: { ...devices['Pixel 7'] },
  },
  {
    name: 'Mobile Chrome - Galaxy S24',
    use: { ...devices['Galaxy S24'] },
  },
  {
    name: 'Mobile Safari - iPad Gen 11',
    use: { ...devices['iPad (gen 11)'] },
  },
  {
    name: 'Mobile Safari - iPhone 15 Pro Max',
    use: { ...devices['iPhone 15 Pro Max'] },
  },
  {
    name: 'Mobile Safari - iPhone SE',
    use: { ...devices['iPhone SE'] },
  },
];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: configuredWorkers,
  reporter: dashboardJsonReport ? [['html'], ['json', { outputFile: dashboardJsonReport }]] : 'html',
  timeout: 40000,
  expect: {
    timeout: 40000,
  },
  use: {
    baseURL: 'https://stg-auth.condenast.io/login?allowOkta=true',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    launchOptions: {
      slowMo,
    },
    navigationTimeout: 60000,
    actionTimeout: 60000,
  },
  projects: readDashboardDevices() ?? defaultProjects,
});
