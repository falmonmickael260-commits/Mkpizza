import { webkit, chromium, devices } from "playwright";
import assert from "node:assert/strict";
for (let [engine, device] of [
  [chromium, "Pixel 7"],
  [webkit, "iPhone 13"],
]) {
  const b = await engine.launch(
    engine === chromium
      ? { executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] }
      : process.env.WEBKIT_PATH
        ? { executablePath: process.env.WEBKIT_PATH }
        : {},
  );
  try {
    const p = await b.newPage({
      ...devices[device],
      baseURL: "http://localhost:3000",
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(35000);
    await p.goto("/");
    await p.locator(".copy a.red").click();
    await p.locator(".tabs button").filter({ hasText: "Glaces" }).click();
    await p.locator(".product").first().click();
    await p.locator("dialog select").selectOption({ index: 1 });
    await p.locator("dialog label").filter({ hasText: "Grand pot" }).click();
    await p.locator(".sticky .red").click();
    await p.locator(".drawer .row").waitFor();
    assert.match(
      await p.locator(".drawer .row").innerText(),
      /Belgian Chocolate · 8,90/,
    );
    await p
      .locator(".drawer .row button")
      .filter({ hasText: "Modifier" })
      .click();
    await p.locator("dialog label").filter({ hasText: "Petit pot" }).click();
    await p.locator(".sticky .red").click();
    await p.locator("[aria-label=Augmenter]").click();
    await p.getByText("Sous-total · 7,80 €").waitFor();
    await p.locator("[aria-label=Supprimer]").click();
    await p.getByText("Votre panier est vide.").waitFor();
    console.log(device, "OK");
  } finally {
    await b.close();
  }
}
