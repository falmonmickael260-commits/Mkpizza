export async function api(action, data = {}) {
  let r = await fetch("/api/store", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, action }),
  });
  let v = await r.json();
  if (v.error) throw Error(v.error);
  return v;
}
