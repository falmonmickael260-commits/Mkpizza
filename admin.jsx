import { useEffect, useState } from "react";
import { api } from "./client";
import { steps, cats } from "./seed";
import { money } from "./price";
export default function Admin() {
  let [data, set] = useState(),
    [tab, show] = useState("Commandes"),
    [msg, say] = useState("");
  async function refresh() {
    try {
      set(await api("admin"));
    } catch {
      set(null);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    if (data && tab === "Commandes") {
      let t = setInterval(refresh, 4000);
      return () => clearInterval(t);
    }
  }, [!!data, tab]);
  async function submit(e) {
    e.preventDefault();
    let b = Object.fromEntries(new FormData(e.target));
    try {
      if (!data) {
        await api("login", b);
        await refresh();
      } else {
        let config = structuredClone(data.config);
        if (tab === "Catalogue") {
          let p = config.products.find((x) => x.id === +b.id);
          if (!p) {
            p = { id: Math.max(...config.products.map((x) => x.id)) + 1 };
            config.products.push(p);
          }
          Object.assign(p, {
            ...b,
            id: p.id,
            cat: +b.cat,
            price: Math.round(+b.price * 100),
            stock: !!b.stock,
            active: !!b.active,
          });
        } else
          for (let [k, v] of Object.entries(b))
            config[k] = typeof config[k] === "string" ? v : JSON.parse(v);
        set(await api("save", { config }));
      }
      say("Enregistré");
    } catch (e) {
      say(e.message);
    }
  }
  if (!data)
    return (
      <main className="pad">
        <h2>MK Pizza / Gestion</h2>
        <form onSubmit={submit}>
          <label>
            Mot de passe
            <input required type="password" name="password" />
          </label>
          <button className="red">Connexion</button>
          {msg}
        </form>
      </main>
    );
  let { config, orders, messages } = data,
    done = orders.filter((x) => x.status === 5);
  return (
    <main className="pad">
      <h2>MK Pizza / Gestion</h2>
      <div className="tabs">
        {["Commandes", "Catalogue", "Réglages", "Messages"].map((k) => (
          <button
            key={k}
            className={k === tab ? "on" : ""}
            onClick={() => {
              show(k);
              say("");
            }}
          >
            {k}
          </button>
        ))}
        <button
          onClick={async () => {
            await api("logout");
            set(null);
          }}
        >
          Déconnexion
        </button>
      </div>
      <b role="status">{msg}</b>
      {tab === "Commandes" ? (
        <>
          <p>
            {orders.length} commandes · {done.length} terminées · Total terminé{" "}
            {money(done.reduce((s, x) => s + x.total, 0))}
          </p>
          {orders.map((o) => (
            <div className="row" key={o.id}>
              <b>
                {o.demo ? "TEST · " : ""}
                {o.customer} · {money(o.total)} ·{" "}
                {o.paid ? "Payée" : "À régler"}
              </b>
              <p>
                {o.phone} {o.email} ·{" "}
                {o.delivery ? o.street + " " + o.zone : "Retrait"} ·{" "}
                {new Date(o.slot).toLocaleString("fr-FR")}
              </p>
              {o.lines.map((l, i) => (
                <div key={i}>
                  {l.q} × {l.name} {l.detail.join(", ")}
                </div>
              ))}
              <select
                value={o.status}
                onChange={async (e) =>
                  set(
                    await api("status", { id: o.id, status: +e.target.value }),
                  )
                }
              >
                {steps.map((s, i) => (
                  <option value={i} key={s}>
                    {i === 4 && o.delivery ? "En livraison" : s}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </>
      ) : tab === "Messages" ? (
        messages.map((x, i) => (
          <div className="row" key={i}>
            {x.nom} {x.prenom} · {x.email} {x.tel}
            <h3>{x.sujet}</h3>
            {x.message}
          </div>
        ))
      ) : tab === "Catalogue" ? (
        [{ id: -1, cat: 1 }, ...config.products].map((p) => (
          <details key={p.id}>
            <summary>
              {p.name || "+ Nouveau produit"} {p.price && money(p.price)}
            </summary>
            <form onSubmit={submit}>
              <input hidden name="id" defaultValue={p.id} />
              <label>
                Catégorie
                <select name="cat" defaultValue={p.cat}>
                  {cats.map((x, j) =>
                    j > 0 && (j < 8 || p.cat === 8) ? (
                      <option key={j} value={j}>
                        {x}
                      </option>
                    ) : null,
                  )}
                </select>
              </label>
              {Object.entries({
                name: "Nom",
                desc: "Description",
                img: "Image (URL)",
                allergènes: "Allergènes",
              }).map(([k, v]) => (
                <label key={k}>
                  {v}
                  <input name={k} defaultValue={p[k]} />
                </label>
              ))}
              <label>
                Prix (€)
                <input
                  type="number"
                  step=".01"
                  name="price"
                  defaultValue={p.price / 100 || ""}
                  required
                />
              </label>
              <label>
                Actif{" "}
                <input
                  type="checkbox"
                  name="active"
                  defaultChecked={p.active}
                />
              </label>
              <label>
                Disponible{" "}
                <input type="checkbox" name="stock" defaultChecked={p.stock} />
              </label>
              <button className="red">Enregistrer</button>
            </form>
          </details>
        ))
      ) : (
        <form onSubmit={submit}>
          <p>
            Montants en centimes, promotions en pourcentage, créneaux au format
            ISO 8601. Conservez la syntaxe JSON pour les listes et objets.
          </p>
          {Object.entries(config).map(
            ([k, v]) =>
              k !== "products" && (
                <label key={k}>
                  {k}
                  <textarea
                    name={k}
                    rows={typeof v === "object" ? 5 : 1}
                    defaultValue={
                      typeof v === "string" ? v : JSON.stringify(v, null, 2)
                    }
                  />
                </label>
              ),
          )}
          <button className="red">Enregistrer</button>
        </form>
      )}
    </main>
  );
}
