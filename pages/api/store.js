import { get, save, all, config, slots, previewOnly } from "../../db";
import { quote, check } from "../../price";
import { randomUUID, timingSafeEqual, createHash } from "node:crypto";
import Stripe from "stripe";
const hash = (x) => createHash("sha256").update(String(x)).digest();
const required = (x, n = 150) =>
  typeof x === "string" && x.trim() && x.length <= n;
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    check(
      req.method === "POST" &&
        req.headers["content-type"] === "application/json",
    );
    if (previewOnly && req.body?.action !== "quote")
      return res
        .status(503)
        .json({ error: "Service temporairement indisponible." });
    const b = req.body,
      { action, id } = b,
      c = await config(),
      now = Date.now();
    const limit = async (name, max) => {
      let k =
          "rate:" +
          name +
          ":" +
          (process.env.VERCEL
            ? req.headers["x-real-ip"]
            : req.socket.remoteAddress),
        v = await get(k);
      if (!v || v.until < now) v = { n: 0, until: now + 60000 };
      await save(k, { ...v, n: v.n + 1 });
      check(v.n < max, "Réessayez dans une minute");
    };
    if (action === "contact") {
      await limit("contact", 5);
      let { nom, prenom, email, tel, sujet, message, website } = b;
      check(
        !website &&
          [nom, prenom, email, sujet].every((x) => required(x)) &&
          required(message, 4000) &&
          /^\S+@\S+\.\S+$/.test(email) &&
          (!tel || /^[+\d .()-]{7,20}$/.test(tel)),
        "Champs invalides",
      );
      await save("msg:" + randomUUID(), {
        nom,
        prenom,
        email,
        tel,
        sujet,
        message,
        now,
      });
      return res.json({ ok: true });
    }
    if (action === "quote" || action === "order") {
      let q = quote(c, b);
      if (action === "quote") return res.json(q);
      await limit("order", 10);
      let { customer, phone, email, street, slot, delivery, zone, card, code } =
        b;
      check(
        typeof delivery === "boolean" &&
          (card == null || typeof card === "boolean") &&
          (!street || required(street)) &&
          (!zone || required(zone)) &&
          (!code || required(code)),
      );
      check(q.total === b.total, "Prix modifiés, rechargez la page");
      check(
        required(customer) &&
          required(phone) &&
          /^[+\d .()-]{7,20}$/.test(phone) &&
          required(email) &&
          /^\S+@\S+\.\S+$/.test(email) &&
          (!delivery || required(street)),
        "Coordonnées invalides",
      );
      check(slots(c).includes(slot), "Créneau indisponible");
      check(card || !delivery || c.livraisonEspeces, "Paiement indisponible");
      let key = randomUUID(),
        order = {
          ...q,
          id: key,
          now,
          customer,
          phone,
          email,
          street,
          slot,
          delivery,
          zone,
          card,
          code,
          status: 0,
          demo: c.demo,
        };
      if (card) {
        check(
          process.env.STRIPE_SECRET_KEY &&
            process.env.SITE_URL &&
            process.env.STRIPE_WEBHOOK_SECRET &&
            (!c.demo || process.env.STRIPE_SECRET_KEY.startsWith("sk_test_")),
          "Stripe indisponible",
        );
        let session = await new Stripe(
          process.env.STRIPE_SECRET_KEY,
        ).checkout.sessions.create({
          mode: "payment",
          metadata: { mk: key },
          customer_email: email,
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: "eur",
                unit_amount: q.total,
                product_data: { name: "MK Pizza • " + key.slice(0, 8) },
              },
            },
          ],
          success_url: process.env.SITE_URL + "/confirmation?id=" + key,
          cancel_url: process.env.SITE_URL + "/panier",
        });
        order.session = session.id;
        await save("order:" + key, order);
        return res.json({ url: session.url });
      }
      await save("order:" + key, order);
      return res.json({ id: key });
    }
    if (action === "track") {
      check(typeof id === "string" && id.length === 36, "Référence invalide");
      let o = await get("order:" + id);
      check(o, "Commande introuvable");
      if (o.card && !o.paid) {
        let s = await new Stripe(
          process.env.STRIPE_SECRET_KEY,
        ).checkout.sessions.retrieve(o.session);
        if (s.payment_status !== "paid" || s.amount_total !== o.total)
          return res.json({ pending: true });
        o.paid = true;
        await save("order:" + id, o);
      }
      let { status, total, lines, slot, delivery, paid, demo } = o;
      return res.json({ status, total, lines, slot, delivery, paid, demo });
    }
    if (action === "login") {
      await limit("login", 6);
      check(
        process.env.ADMIN_PASSWORD &&
          timingSafeEqual(hash(process.env.ADMIN_PASSWORD), hash(b.password)),
        "Accès refusé",
      );
      let token = randomUUID();
      await save("session:" + token, now + 28800000);
      res.setHeader(
        "Set-Cookie",
        "mk=" +
          token +
          "; Path=/; Max-Age=28800; HttpOnly; SameSite=Strict" +
          (req.headers["x-forwarded-proto"] === "https" ? "; Secure" : ""),
      );
      return res.json({ ok: true });
    }
    let key = "session:" + req.cookies.mk;
    check((await get(key)) > now, "Connexion requise");
    if (action === "logout") {
      await save(key, 0);
      return res.json({ ok: true });
    }
    if (action === "save") {
      let x = b.config;
      check(
        typeof x.demo === "boolean" &&
          typeof x.livraisonEspeces === "boolean" &&
          ["galerie", "avis", "sauces", "creneaux"].every(
            (k) =>
              Array.isArray(x[k]) && x[k].every((v) => typeof v === "string"),
          ) &&
          ["extras", "zones", "tailles", "glaces", "promos"].every(
            (k) =>
              x[k] &&
              typeof x[k] === "object" &&
              Object.values(x[k]).every(Number.isSafeInteger),
          ),
        "Réglages invalides",
      );
      check(
        x.products.every(
          (p) =>
            Number.isSafeInteger(p.price) &&
            p.price > 0 &&
            required(p.name) &&
            (!p.img || /^(https:\/\/|\/[^/])/.test(p.img)),
        ) && new Set(x.products.map((p) => p.id)).size === x.products.length,
        "Catalogue invalide",
      );
      check(
        Object.values(x.reseaux).every((s) => !s || s.startsWith("https://")),
        "Lien HTTPS requis",
      );
      await save("config", x);
    }
    if (action === "status") {
      let o = await get("order:" + id);
      check(
        o &&
          Number.isInteger(b.status) &&
          b.status >= 0 &&
          b.status <= 6 &&
          (!o.card || o.paid),
      );
      await save("order:" + id, { ...o, status: b.status });
    }
    return res.json({
      config: await config(),
      orders: (await all("order:")).filter((o) => !o.card || o.paid),
      messages: await all("msg:"),
    });
  } catch (e) {
    res.status(400).json({
      error: e.type
        ? "Service de paiement indisponible"
        : e.publicMessage || "Requête impossible",
    });
  }
}
