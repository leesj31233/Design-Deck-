import { defineConfig } from "@playwright/test";

/** E2E against the built single-file app (the same bundle published as the artifact). */
import { existsSync, readdirSync } from "node:fs";

/** The preinstalled Chromium of the cloud container, whatever its build number (none in CI: Playwright's own). */
function localChromium(): string | undefined {
  const root = "/opt/pw-browsers";
  if (!existsSync(root)) return undefined;
  for (const d of readdirSync(root).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
    for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome"]) if (existsSync(`${root}/${d}/${sub}`)) return `${root}/${d}/${sub}`;
  }
  return undefined;
}
const executablePath = process.env.PW_CHROMIUM || (process.env.CI ? undefined : localChromium());

export default defineConfig({
  testDir: "e2e",
  timeout: 120_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  reporter: [["list"]],
  use: { launchOptions: executablePath ? { executablePath } : {}, trace: "retain-on-failure" },
  projects: [
    { name: "iphone", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: "ipad", use: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
  ],
});
