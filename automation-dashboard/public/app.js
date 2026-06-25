const state = {
  catalog: [],
  devices: [],
  brand: 'Vogue',
  market: 'US',
  environment: 'Production',
  urls: [],
  selectedDevices: [],
};

const elements = {
  brandButtons: document.querySelector('#brandButtons'),
  marketButtons: document.querySelector('#marketButtons'),
  environmentButtons: document.querySelector('#environmentButtons'),
  selectionTitle: document.querySelector('#selectionTitle'),
  urlList: document.querySelector('#urlList'),
  urlCount: document.querySelector('#urlCount'),
  urlForm: document.querySelector('#urlForm'),
  newUrlName: document.querySelector('#newUrlName'),
  newUrlValue: document.querySelector('#newUrlValue'),
  selectedDevices: document.querySelector('#selectedDevices'),
  availableDevices: document.querySelector('#availableDevices'),
  deviceCount: document.querySelector('#deviceCount'),
  deviceSearch: document.querySelector('#deviceSearch'),
  workers: document.querySelector('#workers'),
  slackEnabled: document.querySelector('#slackEnabled'),
  runButton: document.querySelector('#runButton'),
  runButtonIcon: document.querySelector('#runButtonIcon'),
  runButtonText: document.querySelector('#runButtonText'),
  ciRunButton: document.querySelector('#ciRunButton'),
  ciRunButtonIcon: document.querySelector('#ciRunButtonIcon'),
  ciRunButtonText: document.querySelector('#ciRunButtonText'),
  saveConfigButton: document.querySelector('#saveConfigButton'),
  refreshRunButton: document.querySelector('#refreshRunButton'),
  runOutput: document.querySelector('#runOutput'),
  runStatus: document.querySelector('#runStatus'),
  reportLink: document.querySelector('#reportLink'),
};

let brandNames = [];
const marketNames = ['US', 'UK', 'IN'];
const environmentNames = ['Production', 'Staging'];
let defaultDevices = [];

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || 'Request failed.');
  }
  return payload;
}

function currentEntry() {
  return state.catalog.find(
    (item) => item.brand === state.brand && item.market === state.market && item.environment === state.environment
  );
}

function selectedPayload() {
  const entry = currentEntry();
  if (!entry) {
    throw new Error('Select an available brand, market, and environment before saving or running.');
  }

  return {
    ...entry,
    urls: state.urls.filter((item) => item.selected).map(({ name, path }) => ({ name, path })),
    devices: state.selectedDevices,
    workers: Number(elements.workers.value) || 2,
    slackEnabled: elements.slackEnabled.checked,
  };
}

function renderBrandButtons() {
  elements.brandButtons.innerHTML = brandNames
    .map(
      (brand) => `
        <button class="choice-button ${state.brand === brand ? 'active' : ''}" data-brand="${brand}">
          ${brand}
        </button>
      `
    )
    .join('');
}

function renderMarketButtons() {
  elements.marketButtons.innerHTML = marketNames
    .map((market) => {
      const available = state.catalog.some(
        (item) => item.brand === state.brand && item.market === market && item.environment === state.environment
      );
      return `
        <button class="choice-button ${state.market === market ? 'active' : ''}" data-market="${market}" ${available ? '' : 'disabled'}>
          ${market}
        </button>
      `;
    })
    .join('');
}

function renderEnvironmentButtons() {
  elements.environmentButtons.innerHTML = environmentNames
    .map((environment) => {
      const available = state.catalog.some(
        (item) => item.brand === state.brand && item.market === state.market && item.environment === environment
      );
      return `
        <button class="choice-button ${state.environment === environment ? 'active' : ''}" data-environment="${environment}" ${available ? '' : 'disabled'}>
          ${environment}
        </button>
      `;
    })
    .join('');
}

function firstAvailableMarket() {
  return (
    marketNames.find((market) =>
      state.catalog.some((item) => item.brand === state.brand && item.market === market && item.environment === state.environment)
    ) ||
    marketNames.find((market) => state.catalog.some((item) => item.brand === state.brand && item.market === market)) ||
    'US'
  );
}

function firstAvailableEnvironment() {
  return (
    environmentNames.find((environment) =>
      state.catalog.some((item) => item.brand === state.brand && item.market === state.market && item.environment === environment)
    ) ||
    environmentNames.find((environment) => state.catalog.some((item) => item.brand === state.brand && item.environment === environment)) ||
    'Production'
  );
}

function renderUrls() {
  const selectedCount = state.urls.filter((item) => item.selected).length;
  elements.urlCount.textContent = `${selectedCount} selected`;

  if (!state.urls.length) {
    elements.urlList.innerHTML = '<div class="empty">No URLs configured for this brand and market.</div>';
    return;
  }

  elements.urlList.innerHTML = state.urls
    .map(
      (item, index) => `
        <label class="row-item">
          <input type="checkbox" data-url-index="${index}" ${item.selected ? 'checked' : ''} />
          <span>
            <strong>${item.name}</strong>
            <small>${item.path}</small>
          </span>
          <button class="remove-button" data-remove-url="${index}" title="Remove URL" type="button">×</button>
        </label>
      `
    )
    .join('');
}

function renderSelectedDevices() {
  elements.deviceCount.textContent = `${state.selectedDevices.length} selected`;

  if (!state.selectedDevices.length) {
    elements.selectedDevices.innerHTML = '<div class="empty">No devices selected.</div>';
    return;
  }

  elements.selectedDevices.innerHTML = state.selectedDevices
    .map(
      (deviceName) => `
        <div class="row-item">
          <input type="checkbox" checked data-device-toggle="${deviceName}" />
          <span>
            <strong>${deviceName}</strong>
            <small>${/iPhone|iPad/i.test(deviceName) ? 'Mobile Safari' : 'Mobile Chrome'}</small>
          </span>
          <button class="remove-button" data-device-remove="${deviceName}" title="Remove device" type="button">×</button>
        </div>
      `
    )
    .join('');
}

function renderAvailableDevices() {
  const query = elements.deviceSearch.value.trim().toLowerCase();
  const filtered = state.devices.filter((device) => device.name.toLowerCase().includes(query));

  elements.availableDevices.innerHTML = filtered
    .map((device) => {
      const selected = state.selectedDevices.includes(device.name);
      return `
        <label class="row-item">
          <input type="checkbox" data-device-available="${device.name}" ${selected ? 'checked' : ''} />
          <span>
            <strong>${device.name}</strong>
            <small>${device.projectName}</small>
          </span>
        </label>
      `;
    })
    .join('');
}

function renderSelection() {
  renderBrandButtons();
  renderMarketButtons();
  renderEnvironmentButtons();
  const entry = currentEntry();

  if (!entry) {
    elements.selectionTitle.textContent = `${state.brand} ${state.market} ${state.environment} is not configured yet`;
    state.urls = [];
  } else {
    elements.selectionTitle.textContent = `${entry.brand} ${entry.market} ${entry.environment}`;
  }

  renderUrls();
  renderSelectedDevices();
  renderAvailableDevices();
}

function setSingleRunButtonState(button, icon, text, status, idleLabel, runningLabel, completeLabel) {
  const isRunning = status === 'running';
  const isQueued = status === 'queued';
  const isDispatched = status === 'dispatched';
  const isComplete = status === 'passed' || status === 'failed';

  button.disabled = isRunning || isQueued;
  button.dataset.state = isRunning || isQueued ? 'running' : isComplete || isDispatched ? 'complete' : 'idle';
  icon.className = `run-button-icon ${isRunning || isQueued ? 'running' : isComplete || isDispatched ? 'complete' : ''}`;
  text.textContent = isRunning ? runningLabel : isQueued ? 'Queued' : isDispatched ? 'Dispatched' : isComplete ? completeLabel : idleLabel;
}

function setRunButtonState(run = { status: 'idle' }) {
  const status = run.status || 'idle';
  const mode = run.mode || 'local';
  const localStatus = mode === 'ci' ? 'idle' : status;
  const ciStatus = mode === 'ci' ? status : 'idle';

  setSingleRunButtonState(
    elements.runButton,
    elements.runButtonIcon,
    elements.runButtonText,
    localStatus,
    'Run Locally',
    'Running',
    'Run Locally'
  );
  setSingleRunButtonState(
    elements.ciRunButton,
    elements.ciRunButtonIcon,
    elements.ciRunButtonText,
    ciStatus,
    'Run in CI',
    'Dispatching',
    'Run in CI'
  );
}

function renderRun(run) {
  elements.runStatus.textContent = run.mode ? `${run.mode}: ${run.status || 'idle'}` : run.status || 'idle';
  elements.runOutput.textContent = run.logs?.join('') || 'No run started.';
  setRunButtonState(run);

  if (run.reportUrl) {
    elements.reportLink.href = run.reportUrl;
    elements.reportLink.classList.add('visible');
  } else {
    elements.reportLink.classList.remove('visible');
  }
}

function renderError(error, mode) {
  const message = error?.message || String(error);
  const label = mode === 'ci' ? 'CI run' : mode === 'local' ? 'Local run' : 'Action';
  elements.runStatus.textContent = `${mode}: failed`;
  elements.runOutput.textContent = [
    `${label} failed.`,
    '',
    message,
  ].join('\n');
}

async function loadSelectionFromCatalog() {
  const entry = currentEntry();
  if (!entry) {
    state.urls = [];
    state.selectedDevices = [];
    renderSelection();
    return;
  }

  state.urls = entry.urls.map((item) => ({ ...item, selected: true }));
  state.selectedDevices = defaultDevices.filter((device) => state.devices.some((item) => item.name === device));
  elements.workers.value = 2;
  elements.slackEnabled.checked = false;
  renderSelection();
}

function bindEvents() {
  elements.brandButtons.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-brand]');
    if (!button) return;
    state.brand = button.dataset.brand;
    state.market = firstAvailableMarket();
    state.environment = firstAvailableEnvironment();
    await loadSelectionFromCatalog();
  });

  elements.marketButtons.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-market]');
    if (!button || button.disabled) return;
    state.market = button.dataset.market;
    state.environment = firstAvailableEnvironment();
    await loadSelectionFromCatalog();
  });

  elements.environmentButtons.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-environment]');
    if (!button || button.disabled) return;
    state.environment = button.dataset.environment;
    state.market = firstAvailableMarket();
    await loadSelectionFromCatalog();
  });

  elements.urlList.addEventListener('change', (event) => {
    const checkbox = event.target.closest('[data-url-index]');
    if (!checkbox) return;
    state.urls[Number(checkbox.dataset.urlIndex)].selected = checkbox.checked;
    renderUrls();
  });

  elements.urlList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove-url]');
    if (!button) return;
    state.urls.splice(Number(button.dataset.removeUrl), 1);
    renderUrls();
  });

  elements.urlForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = elements.newUrlName.value.trim();
    const path = elements.newUrlValue.value.trim();
    if (!name || !path) return;
    state.urls.push({ name, path, selected: true });
    elements.newUrlName.value = '';
    elements.newUrlValue.value = '';
    renderUrls();
  });

  elements.deviceSearch.addEventListener('input', renderAvailableDevices);

  document.body.addEventListener('change', (event) => {
    const available = event.target.closest('[data-device-available]');
    const selected = event.target.closest('[data-device-toggle]');
    const deviceName = available?.dataset.deviceAvailable || selected?.dataset.deviceToggle;
    if (!deviceName) return;

    if (event.target.checked && !state.selectedDevices.includes(deviceName)) {
      state.selectedDevices.push(deviceName);
    }

    if (!event.target.checked) {
      state.selectedDevices = state.selectedDevices.filter((item) => item !== deviceName);
    }

    renderSelectedDevices();
    renderAvailableDevices();
  });

  elements.selectedDevices.addEventListener('click', (event) => {
    const button = event.target.closest('[data-device-remove]');
    if (!button) return;
    state.selectedDevices = state.selectedDevices.filter((item) => item !== button.dataset.deviceRemove);
    renderSelectedDevices();
    renderAvailableDevices();
  });

  elements.saveConfigButton.addEventListener('click', async () => {
    try {
      const payload = selectedPayload();
      await api('/api/config', { method: 'POST', body: JSON.stringify(payload) });
      elements.runOutput.textContent = 'Config saved to automation-dashboard/data/run-config.json';
    } catch (error) {
      renderError(error, 'config');
    }
  });

  elements.runButton.addEventListener('click', async () => {
    setRunButtonState({ status: 'running', mode: 'local' });
    elements.reportLink.classList.remove('visible');
    elements.runStatus.textContent = 'local: starting';
    elements.runOutput.textContent = 'Starting local Playwright run...';
    try {
      const payload = selectedPayload();
      await api('/api/run/local', { method: 'POST', body: JSON.stringify(payload) });
      await refreshRun();
    } catch (error) {
      setRunButtonState({ status: 'idle', mode: 'local' });
      renderError(error, 'local');
    }
  });

  elements.ciRunButton.addEventListener('click', async () => {
    setRunButtonState({ status: 'queued', mode: 'ci' });
    elements.reportLink.classList.remove('visible');
    elements.runStatus.textContent = 'ci: dispatching';
    elements.runOutput.textContent = 'Dispatching GitHub Actions workflow...';
    try {
      const payload = selectedPayload();
      const response = await api('/api/run/ci', { method: 'POST', body: JSON.stringify(payload) });
      renderRun(response.run);
    } catch (error) {
      setRunButtonState({ status: 'idle', mode: 'ci' });
      renderError(error, 'ci');
    }
  });

  elements.refreshRunButton.addEventListener('click', refreshRun);
}

async function refreshRun() {
  const run = await api('/api/run/current');
  renderRun(run);

  if (run.status === 'running') {
    window.setTimeout(refreshRun, 2000);
  }
}

async function init() {
  const [catalog, devicePayload] = await Promise.all([api('/api/catalog'), api('/api/devices')]);
  state.catalog = catalog.brands || [];
  state.devices = devicePayload.devices || [];
  defaultDevices = catalog.defaultDevices || [];
  brandNames = [...new Set(state.catalog.map((item) => item.brand))];
  state.brand = brandNames[0] || 'Vogue';
  state.environment = firstAvailableEnvironment();
  state.market = firstAvailableMarket();
  bindEvents();
  await loadSelectionFromCatalog();
  await refreshRun();
}

init().catch((error) => {
  elements.runOutput.textContent = error.stack || error.message;
});
