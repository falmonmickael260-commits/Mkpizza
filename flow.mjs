import { chromium } from "playwright";
import fs from "node:fs";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await b.newPage({
    baseURL: "http://localhost:3000",
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(30000);
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto("/commander");
  await p.locator(".product").first().click();
  await p.getByText("Mega 40 cm").click();
  await p.locator("dialog label").filter({ hasText: "Cheddar" }).click();
  await p.locator(".sticky .red").click();
  await p.getByText("Finaliser ma commande").click();
  await p.waitForURL("**/panier");
  await p.reload();
  for (let [name, v] of Object.entries({
    customer: "Test",
    phone: "0100000000",
    email: "test@example.com",
  }))
    await p.locator("[name=" + name + "]").fill(v);
  await p.locator("[name=slot]").selectOption({ index: 1 });
  console.log(await p.locator("form .red").textContent());
  await p.locator("form .red").click();
  await p.getByText("Suivre ma commande", { exact: true }).first().waitFor();
  await p.waitForURL("**/confirmation?*");
  let id = new URL(p.url()).searchParams.get("id");
  let call = async (data) =>
    (await p.request.post("/api/store", { data })).json();
  console.log(await call({ action: "status", id, status: 1 }));
  console.log(
    await call({
      action: "login",
      password: fs.readFileSync(".env.local", "utf8").trim().split("=")[1],
    }),
  );
  console.log(
    (await call({ action: "status", id, status: 1 })).orders?.[0]?.total,
  );
  await p.locator(".track a").click();
  await p.locator("h2").filter({ hasText: "Commande acceptée" }).waitFor();
  console.log("suivi OK");
  for (let width of [375, 820, 1366]) {
    await p.setViewportSize({ width, height: 844 });
    for (let route of [
      "",
      "carte",
      "commander",
      "offres",
      "a-propos",
      "nous-trouver",
      "reseaux-sociaux",
      "contact",
      "panier",
      "confirmation",
      "suivi-commande",
      "admin",
    ]) {
      let r = await p.goto("/" + route);
      if (
        !r.ok() ||
        (await p.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ))
      )
        console.log("problem", route, width, r.status());
    }
    console.log(width, "ok");
  }
} finally {
  await b.close();
}
