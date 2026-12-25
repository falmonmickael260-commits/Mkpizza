import Stripe from "stripe";
import { get, save } from "../../db";
export const config = { api: { bodyParser: false } };
export default async function webhook(req, res) {
  if (req.method !== "POST" || !process.env.STRIPE_WEBHOOK_SECRET)
    return res.status(403).end();
  try {
    let blocks = [],
      length = 0;
    for await (const chunk of req) {
      length += chunk.length;
      if (length > 1048576) return res.status(413).end();
      blocks.push(chunk);
    }
    let event = new Stripe(
      process.env.STRIPE_SECRET_KEY,
    ).webhooks.constructEvent(
      Buffer.concat(blocks),
      req.headers["stripe-signature"],
      process.env.STRIPE_WEBHOOK_SECRET,
    );
    let s = event.data.object;
    if (
      [
        "checkout.session.completed",
        "checkout.session.async_payment_succeeded",
      ].includes(event.type) &&
      s.payment_status === "paid" &&
      s.metadata?.mk
    ) {
      let k = "order:" + s.metadata.mk,
        o = await get(k);
      if (
        !o ||
        o.session !== s.id ||
        s.currency !== "eur" ||
        o.total !== s.amount_total
      )
        return res.status(409).end();
      if (!o.paid) await save(k, { ...o, paid: true });
    }
    res.json({ received: true });
  } catch {
    res.status(400).end();
  }
}
