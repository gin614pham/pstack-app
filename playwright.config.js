const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "tests",
  timeout: 30_000,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: "http://127.0.0.1:8899",
    headless: true,
  },
  webServer: [
    {
      command: "python3 -m http.server 8899 --bind 127.0.0.1 --directory app",
      url: "http://127.0.0.1:8899/index.html",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: "python3 -m http.server 8900 --bind 127.0.0.1 --directory bug",
      url: "http://127.0.0.1:8900/index.html",
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
  ],
});
