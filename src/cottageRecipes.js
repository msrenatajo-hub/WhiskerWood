/** the recipe book — [dish, icon, ingredients {key: n}, tier 1-3, hearts] */
export const DISHES = [
  { key: "strawberry pie", name: "Strawberry Pie", icon: "🥧", needs: { strawberry: 2, "oat grain": 1 }, tier: 2, heal: 40 },
  { key: "lemonade", name: "Lemonade", icon: "🍋", needs: { lemon: 2 }, tier: 1, heal: 20 },
  { key: "lavender biscuit", name: "Lavender Biscuits", icon: "🍪", needs: { "lavender flower": 1, "oat grain": 1 }, tier: 2, heal: 35 },
  { key: "orchard crumble", name: "Orchard Crumble", icon: "🍎", needs: { apple: 1, pear: 1, "oat grain": 1 }, tier: 3, heal: 50 },
  { key: "garden salad", name: "Garden Salad", icon: "🥗", needs: { tomato: 1, radish: 1, carrot: 1 }, tier: 2, heal: 35 },
  { key: "carrot cake", name: "Carrot Cake", icon: "🥕", needs: { carrot: 2, egg: 1, "honey drop": 1 }, tier: 2, heal: 40 },
  { key: "pumpkin soup", name: "Pumpkin Soup", icon: "🎃", needs: { pumpkin: 1, milk: 1 }, tier: 2, heal: 40 },
  { key: "berry pie", name: "Berry Pie", icon: "🥧", needs: { berry: 3, butter: 1 }, tier: 2, heal: 45 },
  { key: "cheese pasty", name: "Cheese Pasty", icon: "🧀", needs: { "cheese wheel": 1, egg: 1 }, tier: 3, heal: 60 },
  { key: "mushroom stew", name: "Mushroom Stew", icon: "🍄", needs: { mushroom: 2, milk: 1 }, tier: 1, heal: 30 },
  { key: "fisherman's pie", name: "Fisherman's Pie", icon: "🐟", needs: { fish: 2, butter: 1 }, tier: 3, heal: 60 },
  { key: "strawberry shortcake", name: "Strawberry Shortcake", icon: "🍓", needs: { strawberry: 2, milk: 1, egg: 1 }, tier: 3, heal: 55 },
  { key: "sunflower bread", name: "Sunflower Bread", icon: "🌻", needs: { sunflower: 1, "oat grain": 2 }, tier: 1, heal: 25 },
  { key: "honey oat cake", name: "Honey Oat Cakes", icon: "🍯", needs: { "oat grain": 2, "honey drop": 1 }, tier: 1, heal: 25 },
  { key: "harvest stew", name: "Harvest Stew", icon: "🍲", needs: { carrot: 1, pumpkin: 1, mushroom: 1 }, tier: 2, heal: 45 },
];

// Reserve space for the result before removing any ingredients.
export function makeRecipe(recipe,pack){
  if(!recipe||!Object.entries(recipe.needs).every(([key,n])=>pack.packCount(key)>=n))return 'missing';
  if(pack.addToPack(recipe.name,1)===false)return 'full';
  for(const [key,n] of Object.entries(recipe.needs))pack.packTake(key,n);
  pack.savePack();
  return 'made';
}

export const bouquet={key:"garden bouquet",icon:"💐",name:"Garden Bouquet",needs:{rose:1,tulip:1,"lavender flower":1}};
