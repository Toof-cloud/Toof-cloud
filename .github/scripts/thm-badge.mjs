import { chromium } from "playwright";
import { mkdirSync } from "fs";

const BADGE =
  "https://tryhackme.com/badge/t/7880d20d73cef1b906c645b3f68ca4214f21124b9b2f44bd1a3d471ecfd933f5f9436182f81df45983ce2bc9cef961b3?theme=dark";

const html = `<!doctype html><html><body style="margin:0;background:transparent">
  <div id="wrap" style="display:inline-block"><script src="${BADGE}"></script></div>
</body></html>`;

mkdirSync("assets", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
await page.setContent(html, { waitUntil: "networkidle" });
await page.waitForTimeout(3000); // let the badge finish rendering
await page.locator("#wrap").screenshot({ path: "assets/thm-badge.png", omitBackground: true });
await browser.close();
