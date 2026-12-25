import { DatabaseSync } from "node:sqlite";
import pg from "pg";
import { initial } from "./seed";
const remote = process.env.DATABASE_URL;
const pool = remote
  ? (globalThis.mkPool ??= new pg.Pool({ connectionString: remote, max: 3 }))
  : null;
const db = remote ? null : new DatabaseSync(process.env.MK_DB || "mk.sqlite");
db?.exec(
  "PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS records(k TEXT PRIMARY KEY,v TEXT)",
);
export async function get(k) {
  if (pool)
    return (
      (await pool.query("select v from mk.records where k=$1", [k])).rows[0]
        ?.v ?? null
    );
  return JSON.parse(
    db.prepare("select v from records where k=?").get(k)?.v || "null",
  );
}
export async function save(k, value) {
  const v = JSON.stringify(value);
  if (pool)
    await pool.query(
      "insert into mk.records(k,v) values ($1,$2) on conflict(k) do update set v=excluded.v",
      [k, v],
    );
  else db.prepare("insert or replace into records values (?,?)").run(k, v);
}
export async function all(prefix) {
  if (pool)
    return (
      await pool.query(
        "select v from mk.records where k like $1 order by created desc",
        [prefix + "%"],
      )
    ).rows.map((x) => x.v);
  return db
    .prepare("select v from records where k like ? order by rowid desc")
    .all(prefix + "%")
    .map((r) => JSON.parse(r.v));
}
export const config = async () => (await get("config")) || initial;
export async function catalog() {
  let { promos, ...c } = await config();
  return {
    ...c,
    card:
      !!(
        process.env.STRIPE_SECRET_KEY &&
        process.env.SITE_URL &&
        process.env.STRIPE_WEBHOOK_SECRET
      ) &&
      (!c.demo || process.env.STRIPE_SECRET_KEY.startsWith("sk_test_")),
    slots: slots(c),
  };
}
export function slots(c) {
  let t = Date.now();
  return c.demo
    ? Array.from({ length: 20 }, (_, i) =>
        new Date((Math.ceil(t / 900000) + 2 + i) * 900000).toISOString(),
      )
    : c.creneaux.filter((x) => Date.parse(x) > t);
}
