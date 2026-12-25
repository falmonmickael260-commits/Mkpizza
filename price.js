export function check(ok, msg = "Sélection indisponible") {
  if (!ok) throw Object.assign(Error(msg), { publicMessage: msg });
}
export const money = (n) => (n / 100).toFixed(2).replace(".", ",") + " €";
export const available = (p) => p?.active && p.stock;
export function options(c, p, o = {}) {
  let groups = [];
  const add = (label, items, multi = false, def, free = 0) =>
    groups.push({
      label,
      items,
      multi,
      def: multi ? [] : (def ?? Object.keys(items)[0]),
      free,
    });
  const list = (arr, n = 0) => Object.fromEntries(arr.map((x) => [x, n]));
  const pizza = (x, prefix = "") => {
    add(prefix + "Suppléments", c.extras, true);
    if (x?.desc) add(prefix + "Retirer", list(x.desc.split(", ")), true);
  };
  if (p.cat <= 3) {
    add("Taille", c.tailles, false, Object.keys(c.tailles)[1]);
    pizza(p);
  }
  if (p.cat === 6) add("Format", c.glaces);
  if (p.cat === 4)
    add("Sauces", list(c.sauces, c.saucePrix), true, undefined, 1);
  if (p.cat === 8) {
    let count = p.id - 40;
    if (count === 4) {
      for (let i = 1; i <= 3; i++) add("Sauce " + i, list(c.sauces));
    } else {
      let pizzas = c.products.filter((x) => x.cat === 1 && available(x));
      for (let i = 1; i <= count; i++) {
        let k = "Pizza " + i;
        add(k, list(pizzas.map((x) => x.name)));
        pizza(pizzas.find((x) => x.name === o[k]) || pizzas[0], k + " · ");
      }
      for (let i = 1; i <= (count === 2 ? 2 : 1); i++)
        add(
          "Boisson " + i,
          list(
            c.products
              .filter(
                (x) =>
                  available(x) &&
                  x.cat === 7 &&
                  x.desc === (count === 3 ? "Grande bouteille" : "33 cl"),
              )
              .map((x) => x.name),
          ),
        );
    }
  }
  return groups;
}
export function line(c, l) {
  let p = c.products.find((x) => x.id === l.id),
    q = l.q;
  check(available(p) && Number.isInteger(q) && q > 0 && q <= 50);
  const included = { 41: [20], 43: [17], 44: [15, 16, 18, 20] };
  for (const id of included[p.id] || [])
    check(
      available(c.products.find((x) => x.id === id)),
      "Article du menu indisponible",
    );
  let price = p.price,
    detail = [],
    o = {};
  for (let g of options(c, p, l.o)) {
    let v = l.o?.[g.label] ?? g.def,
      a = g.multi ? v : [v];
    check(Array.isArray(a) && new Set(a).size === a.length);
    a.forEach((s, i) => {
      check(typeof s === "string" && Object.hasOwn(g.items, s));
      if (i >= g.free) price += g.items[s];
    });
    if (a.length) detail.push(g.label + " : " + a.join(", "));
    o[g.label] = v;
  }
  check(Number.isSafeInteger(price) && price > 0);
  return { name: p.name, id: p.id, q, o, detail, price, total: q * price };
}
export function quote(c, b) {
  check(
    Array.isArray(b.cart) && b.cart.length && b.cart.length <= 100,
    "Panier invalide",
  );
  let lines = b.cart.map((l) => line(c, l)),
    sub = lines.reduce((n, x) => n + x.total, 0),
    fee = b.delivery ? c.zones[b.zone] : 0,
    rate = b.code ? c.promos[b.code] : 0;
  check(Number.isInteger(fee) && fee >= 0, "Choisissez votre zone");
  check(Number.isFinite(rate) && rate >= 0 && rate <= 100, "Code invalide");
  let discount = Math.round((sub * rate) / 100);
  return { lines, sub, fee, discount, total: sub + fee - discount };
}
