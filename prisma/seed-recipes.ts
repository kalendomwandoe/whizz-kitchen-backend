import "dotenv/config";
import { prisma } from "../src/constants/index.ts";

const MANAGED_SLUGS = [
  "japanese-beef-tataki",
  "japanese-beef-with-gochujang",
  "spiced-lamb-meatballs-with-cranberry-glaze",
  "mini-beef-sliders",
  "mini-lamb-sticks-with-lemongrass",
  "whizz-burger",
];

async function main() {
  await prisma.recipe.deleteMany({ where: { slug: { in: MANAGED_SLUGS } } });

  await prisma.recipe.create({
    data: {
      title: "Japanese Beef Tataki",
      slug: "japanese-beef-tataki",
      description: "Canapé-style seared beef tataki. Serves 15 canapés. Keeps 12 hours, refrigerated.",
      imageUrl: "https://res.cloudinary.com/efkyxljf/image/upload/v1791287579/Japaneese_Beef_Tataki.jpg",
      isPublished: true,
      ingredients: [
        "Beef tenderloin — 450 g",
        "Soy sauce — 60 ml",
        "Mirin — 40 ml",
        "Rice vinegar — 20 ml",
        "Sesame oil — 10 ml",
        "Fresh ginger (grated) — 10 g",
        "Spring onions (fine julienne) — 30 g",
        "Sesame seeds (toasted) — 10 g",
      ],
      steps: [
        "Sear the beef tenderloin briefly on all sides in a smoking-hot pan.",
        "Shock it immediately in an ice bath to stop the cooking.",
        "Slice it thinly with a sharp knife.",
        "Combine the soy sauce, mirin, vinegar, sesame oil and ginger.",
        "Arrange the beef, brush lightly with the sauce, then garnish with spring onions and sesame seeds.",
        "Tip: A sharp knife is critical, because ragged cuts ruin the texture. The sauce should glaze lightly and never pool.",
      ],
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Japanese Beef with Gochujang",
      slug: "japanese-beef-with-gochujang",
      description: "Caramelised gochujang beef canapés. Serves 15 canapés. Keeps 24 hours, refrigerated.",
      imageUrl: "https://res.cloudinary.com/efkyxljf/image/upload/v1791287580/Japaneese_Beef_with_Gochujang.jpg",
      isPublished: true,
      ingredients: [
        "Beef striploin — 420 g",
        "Gochujang paste — 60 g",
        "Soy sauce — 30 ml",
        "Honey — 25 g",
        "Garlic (minced) — 10 g",
        "Sesame oil — 10 ml",
        "Sesame seeds — 10 g",
      ],
      steps: [
        "Slice the beef thinly. Marinate it with the gochujang, soy sauce, honey, garlic and sesame oil.",
        "Sauté quickly over high heat until caramelised.",
        "Finish with the sesame seeds.",
        "Tip: High heat is essential, and gochujang burns easily. Cook in small batches for controlled caramelisation.",
      ],
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Spiced Lamb Meatballs with Cranberry Glaze",
      slug: "spiced-lamb-meatballs-with-cranberry-glaze",
      description: "Warm-spiced lamb meatballs glazed with cranberry. Serves 15 canapés. Keeps 48 hours, refrigerated.",
      imageUrl: "https://res.cloudinary.com/efkyxljf/image/upload/v1791287833/Spiced_Lamb_Meatballs_with_Cranberry_Glaze.jpg",
      isPublished: true,
      ingredients: [
        "Lamb mince — 500 g",
        "Onion (grated) — 80 g",
        "Garlic (minced) — 10 g",
        "Ground cumin — 8 g",
        "Ground coriander — 6 g",
        "Cranberry sauce — 150 g",
        "Breadcrumbs — 60 g",
        "Egg — 1 pc",
        "Salt — 6 g",
        "Black pepper — 3 g",
      ],
      steps: [
        "Mix the lamb with the spices, onion, garlic, breadcrumbs, egg and seasoning.",
        "Roll into 20 g balls.",
        "Bake at 190°C for 12–15 minutes.",
        "Warm the cranberry sauce and glaze the meatballs.",
        "Tip: Avoid overworking the lamb mince, as this tightens the texture. Rest the mixture for 30 minutes before rolling.",
      ],
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Mini Beef Sliders",
      slug: "mini-beef-sliders",
      description: "Classic mini beef sliders with melted cheddar. Serves 15 canapés. Keeps 24 hours, refrigerated.",
      imageUrl: "https://res.cloudinary.com/efkyxljf/image/upload/v1791287634/Beef_Sliders.jpg",
      isPublished: true,
      ingredients: [
        "Beef mince (20% fat) — 600 g",
        "Mini brioche buns — 15 pcs",
        "Cheddar cheese — 150 g",
        "Butter — 40 g",
        "Salt — 6 g",
        "Black pepper — 3 g",
      ],
      steps: [
        "Season the beef and form 40 g patties.",
        "Grill the patties to medium.",
        "Melt the cheese over the patties.",
        "Butter the buns and toast them lightly.",
        "Assemble the sliders.",
        "Tip: Fat below 20% gives dry sliders. Press the patties lightly and do not compact them.",
      ],
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Mini Lamb Sticks with Lemongrass",
      slug: "mini-lamb-sticks-with-lemongrass",
      description: "Fragrant lemongrass lamb skewers. Serves 15 canapés. Keeps 48 hours, refrigerated.",
      imageUrl: "https://res.cloudinary.com/efkyxljf/image/upload/v1791287581/Mini_Lamb_Sticks_with_Lemongrass.jpg",
      isPublished: true,
      ingredients: [
        "Lamb mince — 500 g",
        "Lemongrass (finely minced) — 20 g",
        "Garlic — 10 g",
        "Fish sauce — 20 ml",
        "Sugar — 15 g",
        "Wooden sticks — 15 pcs",
      ],
      steps: [
        "Mix the lamb with the lemongrass, garlic, fish sauce and sugar.",
        "Mould the mixture evenly onto the sticks.",
        "Grill over medium heat until caramelised.",
        "Tip: Keep your hands lightly oiled while shaping, so the mixture doesn't stick and the sticks stay uniform.",
      ],
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Whizz Burger",
      slug: "whizz-burger",
      description: "A layered signature burger — double beef patty, slow-cooked shredded beef, red cabbage slaw and special sauce.",
      imageUrl: "https://res.cloudinary.com/efkyxljf/image/upload/v1791287620/Whizz_Burger.jpg",
      isPublished: true,
      ingredients: [
        "— Buns —",
        "Brioche burger buns",
        "Butter",
        "— Beef Patty —",
        "Ground beef (80/20 mix recommended for juiciness)",
        "Salt and black pepper",
        "— Shredded Beef —",
        "Chuck roast or brisket",
        "Your favorite BBQ rub",
        "BBQ sauce",
        "— Red Cabbage Slaw —",
        "Shredded red cabbage",
        "Shredded carrot (optional, for color and crunch)",
        "Finely chopped red onion (optional)",
        "Cilantro (optional)",
        "Dressing: mayonnaise, vinegar (apple cider or white), sugar, salt, pepper",
        "— Special Sauce —",
        "Mayonnaise base (e.g., 1 cup)",
        "Flavor mix: 1 tbsp mustard, 1 tbsp sweet relish, 1 tsp onion powder, 1 tsp garlic powder, 1 tsp paprika, 1 tsp white vinegar — adjust to taste",
        "— Assembly —",
        "Cheddar cheese slices",
      ],
      steps: [
        "Prepare the Special Sauce: whisk together the mayonnaise and flavor mix ingredients until smooth. Cover and refrigerate for at least 30 minutes to let the flavors meld.",
        "Make the Red Cabbage Slaw: combine the shredded cabbage, carrot, and onion. Whisk together the dressing ingredients separately, pour over the vegetables, toss to combine, and refrigerate.",
        "Cook the Shredded Beef: rub the beef roast with BBQ rub. Slow cook on low for 8–10 hours until very tender. Shred with two forks, discard excess fat, and toss with BBQ sauce.",
        "Prepare the Beef Patties: form the ground beef into patties about 1/2-inch thick, seasoning both sides generously with salt and pepper.",
        "Toast the Buns: slice the brioche buns, butter the cut sides, and toast until golden brown.",
        "Grill the Patties: grill over high heat for 4–5 minutes per side. During the last minute, top each patty with a slice of cheddar cheese.",
        "Assemble the burger, layer by layer: toasted bottom bun, Special Sauce, cheese-topped grilled beef patty, second grilled beef patty, slow-cooked shredded beef, red cabbage slaw, more Special Sauce, toasted top brioche bun.",
      ],
    },
  });

  console.log("Recipes seeded.");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());