export const cats = [
  "Toutes",
  "Pizzas classiques",
  "Pizzas gourmandes",
  "Signatures MK",
  "Snacking",
  "Desserts",
  "Glaces",
  "Boissons",
  "Menus",
];
export const steps = [
  "Commande reçue",
  "Commande acceptée",
  "En préparation",
  "Au four",
  "Prête à récupérer",
  "Terminée",
  "Refusée",
];
export const initial = {
  demo: true,
  adresse: "",
  telephone: "",
  horaires: "",
  retrait: "",
  creneaux: [],
  zones: {},
  livraisonEspeces: false,
  reseaux: {
    Instagram: "",
    TikTok: "",
    Facebook: "",
    Snapchat: "",
    WhatsApp: "",
  },
  galerie: [],
  avis: [],
  legal: { "mentions-legales": "", cgv: "", confidentialite: "" },
  tailles: { "Junior 26 cm": -200, "Senior 31 cm": 0, "Mega 40 cm": 500 },
  extras: {
    Mozzarella: 150,
    Cheddar: 150,
    Chèvre: 150,
    Champignons: 100,
    Jalapeños: 100,
    Poulet: 200,
    "Viande hachée": 200,
    Pepperoni: 200,
  },
  sauces: [
    "Barbecue",
    "Algérienne",
    "Samouraï",
    "Mayonnaise",
    "Ketchup",
    "Sauce fromagère",
  ],
  saucePrix: 50,
  glaces: { "Petit pot": 0, "Grand pot": 500 },
  promos: {},
  products: `Margherita|990|Sauce tomate, mozzarella, basilic
Regina|1190|Sauce tomate, mozzarella, jambon, champignons
Reine Blanche|1190|Crème fraîche, mozzarella, jambon, champignons
Quatre Fromages|1290|Crème fraîche, mozzarella, chèvre, emmental, bleu
Pepperoni|1290|Sauce tomate, mozzarella, pepperoni
Orientale|1290|Sauce tomate, mozzarella, merguez, poivrons, oignons
Végétarienne|1190|Sauce tomate, mozzarella, champignons, poivrons, oignons, olives
Chicken BBQ|1390|Sauce barbecue, mozzarella, poulet, oignons rouges
Chèvre Miel|1390|Crème fraîche, mozzarella, chèvre, miel
Savoyarde|1490|Crème fraîche, pommes de terre, reblochon, oignons, lardons
Boursin Chicken|1390|Crème fraîche, mozzarella, poulet, fromage ail et fines herbes
Américaine|1490|Sauce tomate, mozzarella, viande hachée, cheddar, oignons
MK Original|1590|Sauce tomate, mozzarella, poulet mariné, poivrons grillés, oignons rouges, sauce signature
MK Black Fire|1590|Sauce tomate épicée, mozzarella, pepperoni, jalapeños, cheddar
MK Royale|1690|Crème fraîche, mozzarella, viande hachée, poulet, cheddar, oignons caramélisés
Tenders|590|4 pièces
Wings|590|6 pièces
Nuggets|490|6 pièces
Mozzarella sticks|490|5 pièces
Jalapeños cheddar|490|5 pièces
Potatoes|350|1 portion
Tiramisu Kinder Bueno|390
Tiramisu Spéculoos|390
Tarte au Daim|350
Fondant au chocolat|390
Macadamia Nut Brittle|390|Häagen-Dazs
Belgian Chocolate|390|Häagen-Dazs
Salted Caramel|390|Häagen-Dazs
Vanilla|390|Häagen-Dazs
Coca-Cola Original|190|33 cl
Coca-Cola Zéro|190|33 cl
Coca-Cola Cherry|190|33 cl
Fanta Orange|190|33 cl
Oasis Tropical|190|33 cl
Lipton Ice Tea|190|33 cl
Orangina|190|33 cl
Sprite|190|33 cl
Coca-Cola|350|Grande bouteille
Fanta Orange|350|Grande bouteille
Oasis Tropical|350|Grande bouteille
Eau minérale|150|50 cl
Menu Solo|1490|1 pizza Senior classique, potatoes et 1 boisson 33 cl
Menu Duo|2490|2 pizzas Senior classiques et 2 boissons 33 cl
Menu Famille|3990|3 pizzas Senior classiques, 6 nuggets et 1 grande bouteille
MK Snack Box|1490|4 tenders, 4 wings, 4 mozzarella sticks, potatoes et 3 sauces`
    .split("\n")
    .map((line, id) => {
      let [name, price, desc = ""] = line.split("|");
      return {
        id,
        name,
        price: +price,
        desc,
        cat: [7, 12, 15, 21, 25, 29, 41, 45].findIndex((x) => id < x) + 1,
        img: "/" + id + ".webp",
        active: true,
        stock: true,
        allergènes: "",
      };
    }),
};
