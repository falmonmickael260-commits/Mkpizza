import { motion } from "./motion";
import { useEffect as effect, useState as state, useRef } from "react";
import Head from "next/head";
import A from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  ShoppingBag,
  Menu,
  X,
  Plus,
  Minus,
  Flame,
  Trash2,
  Bike,
  Store,
  ChevronRight,
  MapPin,
  Phone,
} from "lucide-react";
import { cats, steps } from "./seed";
import { line, money, options, available } from "./price";
import Admin from "./admin";
import { api } from "./client";
const date = (s) =>
  new Date(s).toLocaleString("fr-FR", {
    timeZone: "Europe/Paris",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
const links = {
  "": "Accueil",
  carte: "La carte",
  offres: "Nos offres",
  "a-propos": "Notre histoire",
  "nous-trouver": "Nous trouver",
  contact: "Contact",
};
const logo = (
  <A className="logo" href="/">
    MK<span>PIZZA</span>
  </A>
);
const cta = (
  <A href="/commander" className="red">
    Commander maintenant <ArrowRight size={19} />
  </A>
);
function Pizza({ p }) {
  let ref = useRef();
  effect(() => {
    if (
      p.id !== 4 ||
      p.img !== "/4.webp" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      navigator.hardwareConcurrency <= 2 ||
      navigator.connection?.saveData
    )
      return;
    let off,
      active = true,
      started = false;
    const start = () => {
      if (started || !active) return;
      started = true;
      import("./scene")
        .then((m) => {
          if (active) off = m.mount(ref.current);
        })
        .catch(() => {});
    };
    if (matchMedia("(pointer:coarse)").matches) {
      window.addEventListener("pointerdown", start, {
        once: true,
        passive: true,
      });
      window.addEventListener("scroll", start, { once: true, passive: true });
    } else if (document.createElement("canvas").getContext("webgl2")) start();
    return () => {
      active = false;
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("scroll", start);
      off?.();
    };
  }, [p.id, p.img]);
  return (
    <div ref={ref} className="pie">
      <img
        src={p.id === 4 && p.img === "/4.webp" ? "/hero.webp" : photo(p)}
        alt={p.name}
      />
    </div>
  );
}
function Modal({ close, children, drawer }) {
  let ref = useRef();
  effect(() => {
    let d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className={drawer ? "drawer" : ""}
      ref={ref}
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      <article>
        <button aria-label="Fermer" className="circle close" onClick={close}>
          <X />
        </button>
        {children}
      </article>
    </dialog>
  );
}
function Customize({ c, start, add }) {
  let [l, set] = state(start),
    p = c.products.find((x) => x.id === l.id),
    groups = options(c, p, l.o),
    item;
  try {
    item = line(c, l);
  } catch {}
  return (
    <>
      <img className="food" alt={p.name} src={photo(p)} />
      <h2>{p.name}</h2>
      <p>{p.desc}</p>
      <small>
        Allergènes ·{" "}
        {p.allergènes || "À confirmer auprès du restaurant avant commande"}
      </small>
      {p.cat === 6 && (
        <label>
          Parfum
          <select
            value={p.id}
            onChange={(e) => set({ ...l, id: +e.target.value })}
          >
            {c.products
              .filter((x) => x.cat === 6 && available(x))
              .map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
          </select>
        </label>
      )}
      {groups.map((g) => {
        let v = l.o?.[g.label] ?? g.def;
        function change(val) {
          let o = { ...l.o, [g.label]: val };
          delete o[g.label + " · Retirer"];
          set({ ...l, o });
        }
        return (
          <fieldset key={g.label}>
            <legend>
              {g.label}
              {g.free ? " · 1 incluse" : ""}
            </legend>
            {Object.entries(g.items).map(([k, n]) => (
              <label className="option" key={k}>
                <input
                  type={g.multi ? "checkbox" : "radio"}
                  checked={g.multi ? v.includes(k) : v === k}
                  onChange={() =>
                    change(
                      g.multi
                        ? v.includes(k)
                          ? v.filter((x) => x !== k)
                          : [...v, k]
                        : k,
                    )
                  }
                />
                {k}
                <small>
                  {n
                    ? g.label === "Taille" || g.label === "Format"
                      ? money(p.price + n)
                      : "+" + money(n)
                    : g.label === "Taille" || g.label === "Format"
                      ? money(p.price)
                      : ""}
                </small>
              </label>
            ))}
          </fieldset>
        );
      })}
      <div className="sticky">
        <Qty q={l.q} set={(q) => set({ ...l, q })} />
        <button className="red" disabled={!item} onClick={() => add(item)}>
          {item
            ? (start.index != null ? "Modifier" : "Ajouter") +
              " · " +
              money(item.total)
            : "Indisponible"}
        </button>
      </div>
    </>
  );
}
function Qty({ q, set }) {
  return (
    <div className="qty">
      <button
        disabled={q <= 1}
        onClick={() => set(q - 1)}
        aria-label="Diminuer"
      >
        <Minus size={16} />
      </button>
      {q}
      <button
        disabled={q >= 50}
        onClick={() => set(q + 1)}
        aria-label="Augmenter"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
const photo = (p) => p.img || "/icon.svg";
export default function Site({ path, title, c, id, filter }) {
  effect(motion, []);
  let [cart, setCart] = state([]),
    [delivery, mode] = state(false),
    [modal, open] = state(null),
    [cat, select] = state(filter),
    [i, slide] = state(0),
    [intro, load] = state(false);
  effect(() => {
    try {
      setCart(JSON.parse(localStorage.mk || "[]"));
      mode(localStorage.delivery === "true");
      if (!path && !localStorage.seen) {
        load(true);
        localStorage.seen = "1";
        setTimeout(() => load(false), 2200);
      }
    } catch {}
  }, []);
  effect(() => {
    open(null);
    select(filter);
  }, [path, filter]);
  function update(a) {
    setCart(a);
    localStorage.mk = JSON.stringify(a);
  }
  function choose(v) {
    mode(v);
    localStorage.delivery = v;
  }
  let products = c.products.filter((x) => x.active),
    featured = [4, 12, 13]
      .map((n) => products.find((x) => x.id === n && x.stock))
      .filter(Boolean),
    p =
      featured[i % featured.length] ||
      products.find((x) => x.stock && x.cat <= 3);
  let lines = cart.map((l) => {
      try {
        return line(c, l);
      } catch {
        return { ...l, invalid: true, total: 0 };
      }
    }),
    total = lines.reduce((s, l) => s + l.total, 0),
    count = lines.reduce((s, l) => s + l.q, 0);
  const nav = Object.entries(links).map(([k, v]) => (
    <A
      key={k}
      className={path === k ? "active" : ""}
      href={"/" + k}
      onClick={() => open(null)}
    >
      {v}
    </A>
  ));
  function cards(arr, rail = false) {
    return (
      <div className={rail ? "rail" : "grid"}>
        {arr.map((x) => (
          <button
            key={x.id}
            className="product"
            onClick={() => open({ id: x.id, q: 1 })}
            disabled={!x.stock}
          >
            <img loading="lazy" src={photo(x)} alt={x.name} />
            <div>
              <h3>{x.name}</h3>
              <p>{x.desc}</p>
              <small>
                {x.allergènes
                  ? "Allergènes · " + x.allergènes
                  : "Allergènes à confirmer"}
              </small>
              <strong>
                {x.stock
                  ? (x.cat === 8 ? "Dès " : "") + money(x.price)
                  : "Épuisé"}
                <Plus />
              </strong>
            </div>
          </button>
        ))}
      </div>
    );
  }
  const modes = (
    <div className="modes">
      {["Retrait sur place", "Livraison"].map((m, j) => (
        <button
          key={m}
          className={delivery === !!j ? "on" : ""}
          onClick={() => choose(!!j)}
        >
          {j ? <Bike /> : <Store />}
          {m}
        </button>
      ))}
      {delivery && !Object.keys(c.zones).length && (
        <small>Livraison indisponible pour le moment.</small>
      )}
    </div>
  );
  const basket = (
    <>
      <h2 key={count}>Mon panier ({count})</h2>
      {!count ? (
        <>
          <p>Votre panier est vide.</p>
          <A className="red" href="/carte" onClick={() => open(null)}>
            Découvrir la carte
          </A>
        </>
      ) : (
        <>
          {lines.map((l, j) => (
            <div className="row" key={j}>
              <b>
                {l.name} · {l.invalid ? "Indisponible" : money(l.total)}
              </b>
              <p>{l.detail?.join(" / ")}</p>
              <div className="flex">
                <Qty
                  q={l.q}
                  set={(q) =>
                    update(cart.map((a, k) => (j === k ? { ...a, q } : a)))
                  }
                />
                {!l.invalid && (
                  <button onClick={() => open({ ...l, index: j })}>
                    Modifier
                  </button>
                )}
                <button
                  aria-label="Supprimer"
                  onClick={() => update(cart.filter((_, k) => k !== j))}
                >
                  <Trash2 size={19} />
                </button>
              </div>
            </div>
          ))}
          <h3>Sous-total · {money(total)}</h3>
          {path !== "panier" && (
            <A className="red" href="/panier">
              Finaliser ma commande <ArrowRight />
            </A>
          )}
          <p>Une petite douceur ?</p>
          {cards(products.filter((x) => x.cat === 5).slice(0, 2), true)}
        </>
      )}
    </>
  );
  let home = !path,
    privatePage = [
      "admin",
      "panier",
      "confirmation",
      "suivi-commande",
    ].includes(path);
  return (
    <>
      <Head>
        <link rel="icon" href="/icon.svg" />
        <title>{title + " | MK Pizza"}</title>
        <meta
          name="description"
          content={
            title +
            " chez MK Pizza. Pizzas classiques, gourmandes et signatures, snacking, desserts et menus."
          }
        />
        <meta property="og:title" content={"MK Pizza • " + title} />
        <meta property="og:image" content="/hero.webp" />
        {privatePage && <meta name="robots" content="noindex" />}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Restaurant",
              name: "MK Pizza",
              address: c.adresse || undefined,
              telephone: c.telephone || undefined,
              hasMenu: {
                "@type": "Menu",
                hasMenuItem: products.map((x) => ({
                  "@type": "MenuItem",
                  name: x.name,
                  offers: {
                    "@type": "Offer",
                    price: x.price / 100,
                    priceCurrency: "EUR",
                  },
                })),
              },
            }).replaceAll("<", "\\u003c"),
          }}
        />
      </Head>
      {intro && (
        <div className="intro">
          {logo}
          {Array.from({ length: 60 }, (_, j) => (
            <i
              key={j}
              style={{
                left: ((j * 37) % 100) + "%",
                top: ((j * 41) % 100) + "%",
                animationDelay: (j % 10) * 0.06 + "s",
              }}
            />
          ))}
        </div>
      )}
      {path === "admin" ? (
        c.previewOnly ? (
          <main className="pad">
            Renseignez DATABASE_URL dans Vercel pour activer la gestion.
          </main>
        ) : (
          <Admin />
        )
      ) : (
        <>
          <header className={home ? "over" : ""}>
            {logo}
            <nav>{nav}</nav>
            <button className="bag" onClick={() => open("cart")}>
              <ShoppingBag size={19} /> Panier <b key={count}>{count}</b>
            </button>
            <button
              aria-label="Menu"
              className="mobile"
              onClick={() => open("nav")}
            >
              <Menu />
            </button>
          </header>
          <main key={path}>
            {home ? (
              <>
                <section className="hero">
                  <div className="embers" aria-hidden="true">
                    {Array.from({ length: 24 }, (_, j) => (
                      <i
                        key={j}
                        style={{
                          left: 30 + ((j * 37) % 70) + "%",
                          top: ((j * 43) % 100) + "%",
                          animationDelay: -j * 0.27 + "s",
                        }}
                      />
                    ))}
                  </div>
                  <div className="copy">
                    <div className="eyebrow">
                      <Flame fill="currentColor" size={18} /> Pizzeria
                      artisanale
                    </div>
                    <h1>
                      Le goût qui <br />
                      fait la
                      <br />
                      <em>différence.</em>
                    </h1>
                    <p>
                      Des pizzas généreuses, des recettes gourmandes et une
                      passion pour chaque bouchée.
                    </p>
                    <div className="actions">
                      {cta}
                      <A className="outline" href="/carte">
                        Découvrir la carte
                      </A>
                    </div>
                  </div>
                  {p && (
                    <>
                      <Pizza key={p.id} p={p} />
                      <div className="steam" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </div>
                      <div className="slider">
                        <button
                          className="circle"
                          aria-label="Précédente"
                          onClick={() =>
                            slide((i + featured.length - 1) % featured.length)
                          }
                        >
                          <ArrowLeft size={19} />
                        </button>
                        <button
                          className="pick"
                          onClick={() => open({ id: p.id, q: 1 })}
                        >
                          {p.name} <span>·</span> {money(p.price)}
                        </button>
                        <button
                          className="circle"
                          aria-label="Suivante"
                          onClick={() => slide((i + 1) % featured.length)}
                        >
                          <ArrowRight size={19} />
                        </button>
                      </div>
                    </>
                  )}
                  <a className="scroll" href="#signatures">
                    <ArrowDown size={17} /> DéfilER
                  </a>
                </section>
                <section className="light pad" id="signatures">
                  <small>01 / LA SÉLECTION</small>
                  <h2>Les signatures MK</h2>
                  {cards(
                    products.filter((x) => x.cat === 3),
                    true,
                  )}
                  <div className="tabs">
                    {cats.slice(1).map((x, j) => (
                      <A
                        href={j === 7 ? "/offres" : "/carte?cat=" + (j + 1)}
                        key={x}
                      >
                        {x}
                      </A>
                    ))}
                  </div>
                </section>
                <section className="split pad">
                  <img src="/dough.webp" alt="Préparation de la pâte" />
                  <div>
                    <h2>
                      De la pâte
                      <br />à la part.
                    </h2>
                    <p>
                      Une pâte étirée, une base tomate ou crème et des
                      garnitures généreuses. À vous de choisir la touche finale.
                    </p>
                    <A className="outline" href="/a-propos">
                      Notre histoire <ArrowRight />
                    </A>
                  </div>
                </section>
                <section className="pad light">
                  <h2>À partager</h2>
                  {cards(
                    products.filter((x) => x.cat === 4),
                    true,
                  )}
                  <A className="red" href="/offres">
                    Voir les menus et offres <ArrowRight />
                  </A>
                </section>
                {c.avis.map((a) => (
                  <blockquote key={a}>{a}</blockquote>
                ))}
                <section className="pad">
                  <h2>À table !</h2>
                  <p>
                    {c.adresse} {c.horaires}
                  </p>
                  <div className="actions">
                    {cta}
                    <A className="outline" href="/nous-trouver">
                      Infos pratiques
                    </A>
                  </div>
                </section>
              </>
            ) : (
              <section className={"pad page " + path}>
                <small className="eyebrow">MK PIZZA / {title}</small>
                <h1>{title}</h1>
                {["carte", "commander", "offres"].includes(path) && (
                  <>
                    {path === "commander" &&
                      (c.previewOnly ? (
                        <p className="notice">
                          Vous pouvez préparer votre panier. La prise de
                          commandes est temporairement indisponible.
                        </p>
                      ) : (
                        modes
                      ))}
                    {path !== "offres" && (
                      <div className="tabs">
                        {cats.map((x, j) => (
                          <button
                            className={cat === j ? "on" : ""}
                            key={x}
                            onClick={() => select(j)}
                          >
                            {x}
                          </button>
                        ))}
                      </div>
                    )}
                    {cards(
                      products.filter((x) =>
                        path === "offres" ? x.cat === 8 : !cat || x.cat === cat,
                      ),
                    )}
                  </>
                )}
                {path === "panier" && (
                  <div className="split">
                    <div>{basket}</div>
                    {count > 0 &&
                      !lines.some((x) => x.invalid) &&
                      (c.previewOnly ? (
                        <p className="notice">
                          Les commandes en ligne sont temporairement
                          indisponibles. Votre panier reste enregistré sur cet
                          appareil.
                        </p>
                      ) : (
                        <Checkout {...{ cart, c, modes, delivery }} />
                      ))}
                  </div>
                )}
                {["confirmation", "suivi-commande"].includes(path) && (
                  <Track {...{ id, path, update }} />
                )}
                {path === "contact" &&
                  (c.previewOnly ? (
                    <p>La messagerie est temporairement indisponible.</p>
                  ) : (
                    <Contact />
                  ))}
                {path === "a-propos" && (
                  <div className="split">
                    <img src="/dough.webp" alt="Pâte à pizza farinée" />
                    <div>
                      <h2>Le plaisir d’une part généreuse.</h2>
                      <p>
                        Chez MK Pizza, on aime le contraste entre une croûte
                        dorée et le cœur fondant d’une pizza. On choisit chaque
                        garniture pour ce qu’elle apporte à la bouchée.
                      </p>
                      <p>
                        Dans la MK Original, les poivrons grillés accompagnent
                        le poulet mariné et les oignons rouges. Dans la Black
                        Fire, les jalapeños relèvent le cheddar et le pepperoni.
                      </p>
                      {cta}
                    </div>
                  </div>
                )}
                {path === "nous-trouver" && (
                  <div className="split">
                    <div>
                      <h3>
                        <MapPin /> {c.adresse || "Adresse à venir"}
                      </h3>
                      <p>{c.horaires || "Horaires à confirmer"}</p>
                      <p>
                        {c.retrait ||
                          "Les informations de retrait seront précisées prochainement."}
                      </p>
                      {c.telephone && (
                        <a className="red" href={"tel:" + c.telephone}>
                          <Phone />
                          {c.telephone}
                        </a>
                      )}
                      <h3>Livraison</h3>
                      {Object.entries(c.zones).map(([k, v]) => (
                        <p key={k}>
                          {k} · {money(v)}
                        </p>
                      ))}
                      {!Object.keys(c.zones).length && "Zones à confirmer"}
                    </div>
                    {c.adresse ? (
                      <div>
                        <iframe
                          title="Localisation"
                          width="100%"
                          height="350"
                          src={
                            "https://maps.google.com/maps?output=embed&q=" +
                            encodeURIComponent(c.adresse)
                          }
                        />
                        <a
                          className="outline"
                          href={
                            "https://www.google.com/maps/dir/?api=1&destination=" +
                            encodeURIComponent(c.adresse)
                          }
                        >
                          Itinéraire Google Maps
                        </a>
                      </div>
                    ) : (
                      <A className="outline" href="/contact">
                        Nous contacter
                      </A>
                    )}
                  </div>
                )}
                {path === "reseaux-sociaux" && (
                  <div className="split">
                    <div>
                      {Object.entries(c.reseaux).map(([k, v]) =>
                        v ? (
                          <a className="row" href={v} key={k}>
                            {k} ↗
                          </a>
                        ) : (
                          <div className="row" key={k}>
                            {k} · À venir
                          </div>
                        ),
                      )}
                    </div>
                    <img src="/hero.webp" alt="Pizza pepperoni" />
                    {c.galerie.map((u) => (
                      <img key={u} src={u} alt="MK Pizza" />
                    ))}
                  </div>
                )}
                {Object.hasOwn(c.legal, path) && (
                  <p style={{ whiteSpace: "pre-line" }}>
                    {c.legal[path] ||
                      "Informations en attente de validation par MK Pizza."}
                  </p>
                )}
              </section>
            )}
          </main>
          <footer>
            {logo}
            {nav}
            <A href="/reseaux-sociaux">Nos réseaux</A>
            <A href="/suivi-commande">Suivre ma commande</A>
            <A href="/mentions-legales">Mentions légales</A>
            <A href="/cgv">CGV</A>
            <A href="/confidentialite">Confidentialité</A>
          </footer>
          {count > 0 && path !== "panier" && (
            <button className="bottom red" onClick={() => open("cart")}>
              Panier ({count}) · {money(total)}
            </button>
          )}
          {modal && (
            <Modal
              key={typeof modal}
              close={() => open(null)}
              drawer={typeof modal === "string"}
            >
              {modal === "nav" ? (
                <div className="menu">
                  {logo}
                  {nav}
                  <A href="/reseaux-sociaux">Nos réseaux</A>
                  <A href="/suivi-commande">Suivi de commande</A>
                  {cta}
                </div>
              ) : modal === "cart" ? (
                basket
              ) : (
                <Customize
                  start={modal}
                  c={c}
                  add={(l) => {
                    let a = [...cart];
                    a[modal.index ?? a.length] = l;
                    update(a);
                    open(path === "panier" ? null : "cart");
                  }}
                />
              )}
            </Modal>
          )}
        </>
      )}
    </>
  );
}
function Checkout({ cart, c, modes, delivery }) {
  let [zone, z] = state(""),
    [code, setCode] = state(""),
    [q, set] = state(),
    [err, error] = state(""),
    [busy, wait] = state(false);
  let data = { cart, delivery, zone, code };
  effect(() => {
    let active = true;
    set(null);
    error("");
    api("quote", data)
      .then((r) => active && set(r))
      .catch((e) => active && error(e.message));
    return () => {
      active = false;
    };
  }, [cart, delivery, zone, code]);
  return (
    <div>
      {modes}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          let b = Object.fromEntries(new FormData(e.target));
          wait(true);
          try {
            let r = await api("order", {
              ...data,
              ...b,
              total: q.total,
              card: b.pay === "card",
            });
            sessionStorage.pending = r.id || "stripe";
            location.assign(r.url || "/confirmation?id=" + r.id);
          } catch (e) {
            error(e.message);
            wait(false);
          }
        }}
      >
        {c.demo && (
          <p className="notice">
            Démonstration · Les commandes sont enregistrées pour test, sans
            préparation ni livraison. Créneaux fictifs.
          </p>
        )}
        <label>
          Nom complet
          <input required name="customer" autoComplete="name" />
        </label>
        <label>
          Téléphone
          <input required name="phone" type="tel" />
        </label>
        <label>
          E-mail
          <input required type="email" name="email" />
        </label>
        {delivery && (
          <>
            <label>
              Zone
              <select required value={zone} onChange={(e) => z(e.target.value)}>
                <option value="">
                  {Object.keys(c.zones).length
                    ? "Choisir"
                    : "Livraison indisponible"}
                </option>
                {Object.keys(c.zones).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              Adresse complète
              <input name="street" required />
            </label>
          </>
        )}
        <label>
          Créneau · heure de Paris
          <select required name="slot">
            <option value="">Sélectionner un créneau</option>
            {c.slots.map((s) => (
              <option key={s} value={s}>
                {date(s)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Paiement
          <select name="pay" required>
            {(!delivery || c.livraisonEspeces) && (
              <option value="cash">
                {delivery ? "À la livraison" : "Sur place"}
              </option>
            )}
            {c.card && <option value="card">Carte · Stripe</option>}
          </select>
        </label>
        <label>
          Code promotionnel
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().trim())}
          />
        </label>
        {q && (
          <p>
            Livraison {money(q.fee)} · Remise {money(q.discount)}
          </p>
        )}
        <p role="alert">
          {err ||
            (!c.slots.length
              ? "Aucun créneau disponible."
              : delivery && !c.livraisonEspeces && !c.card
                ? "Paiement à la livraison indisponible."
                : "")}
        </p>
        <button
          className="red"
          disabled={
            !q ||
            busy ||
            !c.slots.length ||
            (delivery && !c.livraisonEspeces && !c.card)
          }
        >
          Confirmer {q && money(q.total)}
        </button>
      </form>
    </div>
  );
}
function Track({ path, id, update }) {
  let [o, set] = state(),
    [err, error] = state("");
  effect(() => {
    if (!id) return;
    let live = true;
    function refresh() {
      api("track", { id })
        .then((r) => {
          if (!live) return;
          set(r);
          error("");
          if (
            !r.pending &&
            path === "confirmation" &&
            [id, "stripe"].includes(sessionStorage.pending)
          ) {
            update([]);
            delete sessionStorage.pending;
          }
        })
        .catch((e) => live && error(e.message));
    }
    refresh();
    let t = setInterval(refresh, 5000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [id]);
  if (!id || err)
    return (
      <form action="/suivi-commande">
        <label>
          Référence de commande
          <input required name="id" />
        </label>
        {err}
        <button className="red">Suivre</button>
      </form>
    );
  if (!o || o.pending)
    return (
      <p>
        {o
          ? "Paiement en attente de vérification"
          : "Recherche de la commande…"}
      </p>
    );
  return (
    <div className="track">
      {o.demo && <b>Démonstration sans préparation</b>}
      <h2>{o.delivery && o.status === 4 ? "En livraison" : steps[o.status]}</h2>
      <p>Référence à conserver · {id}</p>
      <p>
        {date(o.slot)} · {money(o.total)} ·{" "}
        {o.paid ? "Payée en ligne" : "À régler"}
      </p>
      {path === "confirmation" ? (
        <A href={"/suivi-commande?id=" + id} className="red">
          Suivre ma commande
        </A>
      ) : (
        o.status !== 6 &&
        steps.slice(0, 6).map((s, j) => (
          <div className={j <= o.status ? "done row" : "row"} key={j}>
            {j + 1} · {o.delivery && j === 4 ? "En livraison" : s}
          </div>
        ))
      )}
      {o.lines.map((l, j) => (
        <p key={j}>
          {l.q} × {l.name} · {l.detail.join(" / ")}
        </p>
      ))}
    </div>
  );
}
function Contact() {
  let [msg, set] = state("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        let f = e.target;
        try {
          await api("contact", Object.fromEntries(new FormData(f)));
          set("Message reçu dans la messagerie de MK Pizza.");
          f.reset();
        } catch (e) {
          set(e.message);
        }
      }}
    >
      {Object.entries({
        nom: "Nom",
        prenom: "Prénom",
        email: "E-mail",
        tel: "Téléphone (facultatif)",
        sujet: "Sujet",
      }).map(([k, v]) => (
        <label key={k}>
          {v}
          <input
            type={["email", "tel"].includes(k) ? k : "text"}
            name={k}
            required={k !== "tel"}
          />
        </label>
      ))}
      <input name="website" hidden />
      <label>
        Message
        <textarea name="message" required maxLength={4000} />
      </label>
      <button className="red">
        Envoyer <ArrowRight />
      </button>
      <p role="status">{msg}</p>
    </form>
  );
}
