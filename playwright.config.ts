import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 4391);

/** Runs against the production build: `npm run build` first. */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 5,
  timeout: 45_000,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    launchOptions: { args: ["--autoplay-policy=no-user-gesture-required"] },
  },
  webServer: { command: `node_modules/.bin/next start -p ${PORT}`, port: PORT, reuseExistingServer: false },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 375, height: 740 } } },
  ],
});
