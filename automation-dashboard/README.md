# Automation Dashboard

Local UI for configuring and running `tests/vogue/galleryNormalScrollTesting.spec.js`.

## Start

From this folder:

```bash
npm start
```

Then open:

```text
http://localhost:4173
```

## What It Does

- Selects brand and market.
- Loads the initial US brand and URL list from `utils/scrollTestUrls.js` `Brand_US`.
- Allows adding/removing URLs for the current run.
- Shows current mobile devices and available Playwright mobile devices.
- Saves the selected run config to `automation-dashboard/data/run-config.json`.
- Runs the local Playwright normal scroll test with that config.
- Can dispatch the same selected config to GitHub Actions for CI execution.
- Links to the Playwright HTML report after completion.
- Optionally sends a Slack summary when `SLACK_WEBHOOK_URL` is available.

The HTML report is available through the dashboard after a run. Failed tests include Playwright's retained screenshot/video artifacts based on the shared Playwright config.

## Local Slack

Add this to your shell or repo `.env` before starting the dashboard:

```bash
export SLACK_WEBHOOK_URL="https://hooks.slack.com/services/..."
```

The Slack checkbox in the UI controls whether the selected local or CI run posts a summary.

## CI Runs

The dashboard can trigger `.github/workflows/dashboard-gallery-normal-scroll.yml` without changing the existing brand-specific workflows.

Set these environment variables before starting the dashboard server:

```bash
export GITHUB_TOKEN="ghp_..."
export GITHUB_OWNER="your-org-or-user"
export GITHUB_REPO="verso-playwright-mobile-automation"
export GITHUB_WORKFLOW_FILE="dashboard-gallery-normal-scroll.yml"
export GITHUB_BRANCH="main"
```

`GITHUB_TOKEN` needs permission to dispatch Actions workflows. The dashboard sends the selected brand, URLs, devices, workers, and Slack preference as a `workflow_dispatch` input. CI writes that JSON to `automation-dashboard/data/ci-run-config.json`, runs `tests/vogue/galleryNormalScrollTesting.spec.js`, then uploads `dashboard-playwright-report` and `dashboard-results` artifacts.
