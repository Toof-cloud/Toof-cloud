import { chromium } from "playwright";
import { mkdirSync } from "fs";

const BADGE =
  "https://tryhackme.com/badge/t/7880d20d73cef1b906c645b3f68ca4214f21124b9b2f44bd1a3d471ecfd933f5f9436182f81df45983ce2bc9cef961b3?theme=dark";

const html = `<!doctype html><html><head><meta charset="utf-8"></head>
<body style="margin:0;background:transparent">
  <div id="wrap" style="display:inline-block"><script src="${BADGE}"></script></div>
</body></html>`;

mkdirSync("assets", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1000, height: 600 } });

page.on("console", (m) => console.log("[page]", m.text()));
page.on("pageerror", (e) => console.log("[page error]", e.message));

// Serve the page from a real https URL instead of about:blank
await page.route("https://badge-host.example/", (r) =>
  r.fulfill({ status: 200, contentType: "text/html", body: html })
);
await page.goto("https://badge-host.example/", { waitUntil: "networkidle" });
await page.waitForTimeout(5000);

// The badge may render directly or inside an iframe
let target = page.locator("#wrap");
const box = await target.boundingBox();
if (!box || box.width < 10 || box.height < 10) {
  const iframe = page.locator("iframe").first();
  if (await iframe.count()) target = iframe;
}

const finalBox = await target.boundingBox();
console.log("Badge size:", finalBox);

if (finalBox && finalBox.width >= 10 && finalBox.height >= 10) {
  await target.screenshot({ path: "assets/thm-badge.png", omitBackground: true });
} else {
  console.log("Badge not found, saving a full-page screenshot to check what loaded");
  await page.screenshot({ path: "assets/thm-badge.png", fullPage: true });
}

await browser.close();
