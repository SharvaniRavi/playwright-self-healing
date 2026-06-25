// @ts-check
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
dotenv.config();

const configuredWorkers = process.env.PLAYWRIGHT_WORKERS ? Number(process.env.PLAYWRIGHT_WORKERS) : undefined;

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Run brands and device projects in parallel. Override with PLAYWRIGHT_WORKERS when needed. */
  workers: configuredWorkers,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',

  /* Timeout settings (converted from Cypress) */
  timeout: 40000, // defaultCommandTimeout equivalent
  expect: {
    timeout: 40000, // assertion timeout
  },

  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: 'https://stg-auth.condenast.io/login?allowOkta=true',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    /* Slow down execution by 500ms between each action for visibility */
    launchOptions: {
      slowMo: 500,
    },

    /* Navigation timeout (pageLoadTimeout equivalent) */
    navigationTimeout: 60000,

    /* Action timeout (responseTimeout equivalent) */
    actionTimeout: 60000,
  },

  /* Configure projects for major browsers */
  projects: [
    {
       name: 'chromium',
       use: { ...devices['Desktop Chrome'] },
     },
 
     /* {
       name: 'firefox',
       use: { ...devices['Desktop Firefox'] },
     },
 
     {
       name: 'webkit',
       use: { ...devices['Desktop Safari'] },
    },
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
    /*Test against mobile viewports. */

    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
