import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
let p = await b.newPage();
p.on("pageerror", (e) => console.log(e.message.slice(0, 200)));
await p.addInitScript(() => (localStorage.seen = 1));
for (let width of [1440, 390]) {
  await p.setViewportSize({ width, height: width === 390 ? 844 : 900 });
  await p.goto("http://localhost:3000");
  await p
    .locator("canvas")
    .waitFor({ timeout: 15000 })
    .catch(() => {});
  await p.waitForTimeout(1200);
  console.log(await p.title(), await p.locator("canvas").count());
  await p.screenshot({ path: "/tmp/" + width + ".jpg" });
}
await b.close();
