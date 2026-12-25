import { catalog } from "../db";
import Site from "../site";
const titles = {
  "": "Accueil",
  carte: "Notre carte",
  commander: "Commander",
  offres: "Menus et offres",
  "a-propos": "Notre histoire",
  "nous-trouver": "Nous trouver",
  "reseaux-sociaux": "Nos réseaux",
  contact: "Contact",
  panier: "Votre panier",
  confirmation: "Confirmation",
  "suivi-commande": "Suivi de commande",
  admin: "Administration",
  "mentions-legales": "Mentions légales",
  cgv: "Conditions générales de vente",
  confidentialite: "Politique de confidentialité",
};
export async function getServerSideProps({ params, query, res }) {
  let path = params.slug?.join("/") || "";
  if (!Object.hasOwn(titles, path)) return { notFound: true };
  res.setHeader("Cache-Control", "private, no-store");
  return {
    props: {
      path,
      title: titles[path],
      c: await catalog(),
      id: String(query.id || ""),
      filter: Number(query.cat) || 0,
    },
  };
}
export default Site;
