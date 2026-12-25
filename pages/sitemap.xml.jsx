export function getServerSideProps({ res, req }) {
  let root =
    process.env.SITE_URL ||
    "http://" + req.headers.host.replace(/[^\w.:-]/g, "");
  res.setHeader("Content-Type", "application/xml");
  res.end(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      [
        "",
        "carte",
        "offres",
        "commander",
        "a-propos",
        "nous-trouver",
        "reseaux-sociaux",
        "contact",
      ]
        .map((p) => "<url><loc>" + root + "/" + p + "</loc></url>")
        .join("") +
      "</urlset>",
  );
  return { props: {} };
}
export default function Map() {
  return null;
}
