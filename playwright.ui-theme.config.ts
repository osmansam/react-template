import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/themes", fullyParallel: true, workers: 2, reporter: "list",
  use: { baseURL: "http://127.0.0.1:5177", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1440, height: 1000 } } },
    { name: "mobile", use: { browserName: "chromium", viewport: { width: 390, height: 844 } } },
  ],
  webServer: { command: "yarn start --host 127.0.0.1 --port 5177 --strictPort", url: "http://127.0.0.1:5177", reuseExistingServer: !process.env.CI },
});
