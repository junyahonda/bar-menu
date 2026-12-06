import {
  checkMenuText,
  meaningfulDrinkName,
  shortDrinkName,
  MAX_DRINK_NAME,
  MAX_DRINK_DESCRIPTION,
} from "./menu-input.js";

export const SPIRITS = [
  "Gin",
  "Tequila",
  "Mezcal",
  "Rum",
  "Vodka",
  "Whiskey",
  "Brandy",
  "Wine",
  "Beer",
  "Aperitif",
  "Liqueur",
  "Alcohol-free",
];
export const FLAVORS = [
  "Citrus",
  "Bitter",
  "Herbal",
  "Smoky",
  "Fruity",
  "Refreshing",
  "Spiced",
  "Coffee",
  "Floral",
  "Creamy",
];
export const defaultProfile = {
  sweetness: 45,
  preferred: [],
  avoid: [],
  strength: "Medium",
  flavors: [],
};
const recipe = (names, spirit, sweetness, strength, flavors, ingredients) => ({
  names: names.split("|"),
  spirit,
  sweetness,
  strength,
  flavors: flavors.split(","),
  ingredients,
});
export const RECIPES = [
  recipe(
    "old fashioned",
    "Whiskey",
    30,
    "Strong",
    "Spiced",
    "bourbon, sugar, aromatic bitters",
  ),
  recipe(
    "negroni",
    "Gin",
    30,
    "Strong",
    "Bitter,Herbal",
    "gin, Campari, sweet vermouth",
  ),
  recipe(
    "margarita|tommy’s margarita|tommys margarita",
    "Tequila",
    45,
    "Medium",
    "Citrus,Refreshing",
    "tequila, lime, orange liqueur, agave",
  ),
  recipe(
    "paloma",
    "Tequila",
    45,
    "Medium",
    "Citrus,Refreshing",
    "tequila, grapefruit, soda",
  ),
  recipe(
    "mezcal margarita",
    "Mezcal",
    40,
    "Medium",
    "Smoky,Citrus",
    "mezcal, lime, orange liqueur",
  ),
  recipe(
    "martini|dry martini",
    "Gin",
    5,
    "Strong",
    "Herbal",
    "gin, dry vermouth",
  ),
  recipe(
    "dirty martini",
    "Gin",
    5,
    "Strong",
    "Herbal",
    "gin, dry vermouth, olive brine",
  ),
  recipe(
    "vodka martini",
    "Vodka",
    5,
    "Strong",
    "Refreshing",
    "vodka, dry vermouth",
  ),
  recipe(
    "espresso martini",
    "Vodka",
    65,
    "Strong",
    "Coffee",
    "vodka, coffee liqueur, espresso, syrup",
  ),
  recipe(
    "manhattan",
    "Whiskey",
    35,
    "Strong",
    "Spiced,Herbal",
    "rye whiskey, sweet vermouth, bitters",
  ),
  recipe(
    "whiskey sour|bourbon sour",
    "Whiskey",
    50,
    "Medium",
    "Citrus",
    "bourbon, lemon, sugar",
  ),
  recipe(
    "daiquiri",
    "Rum",
    45,
    "Medium",
    "Citrus,Refreshing",
    "rum, lime, sugar",
  ),
  recipe(
    "mojito",
    "Rum",
    55,
    "Medium",
    "Herbal,Citrus,Refreshing",
    "rum, mint, lime, sugar, soda",
  ),
  recipe(
    "mai tai",
    "Rum",
    65,
    "Strong",
    "Fruity,Citrus",
    "rum, curaçao, orgeat, lime",
  ),
  recipe(
    "piña colada|pina colada",
    "Rum",
    85,
    "Medium",
    "Fruity,Creamy",
    "rum, coconut cream, pineapple",
  ),
  recipe(
    "aperol spritz",
    "Wine",
    60,
    "Light",
    "Bitter,Citrus,Refreshing",
    "Aperol, prosecco, soda",
  ),
  recipe(
    "hugo spritz",
    "Wine",
    65,
    "Light",
    "Floral,Herbal,Refreshing",
    "prosecco, elderflower, mint, soda",
  ),
  recipe(
    "french 75",
    "Gin",
    40,
    "Medium",
    "Citrus,Refreshing",
    "gin, Champagne, lemon, sugar",
  ),
  recipe(
    "boulevardier",
    "Whiskey",
    35,
    "Strong",
    "Bitter,Spiced",
    "bourbon, Campari, sweet vermouth",
  ),
  recipe(
    "paper plane",
    "Whiskey",
    50,
    "Strong",
    "Bitter,Citrus",
    "bourbon, Aperol, amaro, lemon",
  ),
  recipe(
    "last word",
    "Gin",
    50,
    "Strong",
    "Herbal,Citrus",
    "gin, green Chartreuse, maraschino, lime",
  ),
  recipe("gimlet", "Gin", 45, "Medium", "Citrus", "gin, lime, sugar"),
  recipe(
    "tom collins",
    "Gin",
    45,
    "Medium",
    "Citrus,Refreshing",
    "gin, lemon, sugar, soda",
  ),
  recipe(
    "gin and tonic|gin & tonic|g&t|g+t",
    "Gin",
    35,
    "Medium",
    "Bitter,Refreshing,Herbal",
    "gin, tonic",
  ),
  recipe(
    "moscow mule",
    "Vodka",
    55,
    "Medium",
    "Spiced,Citrus,Refreshing",
    "vodka, ginger beer, lime",
  ),
  recipe(
    "dark and stormy|dark & stormy",
    "Rum",
    55,
    "Medium",
    "Spiced,Refreshing",
    "dark rum, ginger beer, lime",
  ),
  recipe(
    "penicillin",
    "Whiskey",
    50,
    "Medium",
    "Smoky,Spiced,Citrus",
    "Scotch, smoky whisky, honey, ginger, lemon",
  ),
  recipe(
    "sazerac",
    "Whiskey",
    20,
    "Strong",
    "Herbal,Spiced",
    "rye, absinthe, sugar, bitters",
  ),
  recipe(
    "vieux carré|vieux carre",
    "Whiskey+Brandy",
    35,
    "Strong",
    "Herbal,Spiced",
    "rye, cognac, vermouth, Bénédictine",
  ),
  recipe(
    "sidecar",
    "Brandy",
    45,
    "Strong",
    "Citrus",
    "cognac, orange liqueur, lemon",
  ),
  recipe(
    "bramble",
    "Gin",
    65,
    "Medium",
    "Fruity,Citrus",
    "gin, blackberry liqueur, lemon, sugar",
  ),
  recipe(
    "aviation",
    "Gin",
    50,
    "Strong",
    "Floral,Citrus",
    "gin, violet, maraschino, lemon",
  ),
  recipe(
    "jungle bird",
    "Rum",
    60,
    "Medium",
    "Bitter,Fruity",
    "rum, Campari, pineapple, lime",
  ),
  recipe(
    "naked and famous",
    "Mezcal",
    45,
    "Strong",
    "Smoky,Herbal,Citrus",
    "mezcal, Aperol, Chartreuse, lime",
  ),
  recipe(
    "bees knees|bee’s knees|bee's knees",
    "Gin",
    55,
    "Medium",
    "Floral,Citrus",
    "gin, honey, lemon",
  ),
  recipe(
    "mint julep",
    "Whiskey",
    40,
    "Strong",
    "Herbal,Refreshing",
    "bourbon, mint, sugar",
  ),
  recipe(
    "cosmopolitan",
    "Vodka",
    55,
    "Medium",
    "Fruity,Citrus",
    "vodka, cranberry, orange liqueur, lime",
  ),
  recipe(
    "bloody mary",
    "Vodka",
    15,
    "Medium",
    "Spiced",
    "vodka, tomato, hot sauce, lemon",
  ),
  recipe(
    "amaretto sour",
    "Liqueur",
    75,
    "Medium",
    "Citrus,Spiced",
    "amaretto, lemon, sugar",
  ),
  recipe(
    "white russian",
    "Vodka",
    80,
    "Strong",
    "Creamy,Coffee",
    "vodka, coffee liqueur, cream",
  ),
  recipe(
    "b&b|b+b|b and b",
    "Brandy+Liqueur",
    60,
    "Strong",
    "Herbal,Spiced",
    "brandy, Bénédictine",
  ),
  recipe(
    "7 & 7|7+7|seven and seven",
    "Whiskey",
    65,
    "Light",
    "Citrus,Refreshing",
    "whiskey, lemon-lime soda",
  ),
  recipe(
    "b-52|b52|b 52",
    "Liqueur",
    85,
    "Strong",
    "Coffee,Creamy",
    "coffee liqueur, Irish cream, orange liqueur",
  ),
  recipe(
    "ranch water",
    "Tequila",
    10,
    "Light",
    "Citrus,Refreshing",
    "tequila, lime, sparkling water",
  ),
  recipe(
    "bamboo",
    "Wine",
    15,
    "Light",
    "Herbal",
    "sherry, dry vermouth, bitters",
  ),
  recipe(
    "americano",
    "Wine",
    35,
    "Light",
    "Bitter,Refreshing",
    "Campari, vermouth, soda",
  ),
];
const aliases = {
  Gin: ["gin", "london dry", "botanist", "hendrick", "tanqueray", "beefeater"],
  Tequila: [
    "tequila",
    "blanco",
    "reposado",
    "añejo",
    "anejo",
    "patrón",
    "patron",
    "espolon",
  ],
  Mezcal: ["mezcal", "del maguey", "espadin", "espadín"],
  Rum: ["rum", "rhum", "cachaça", "cachaca", "bacardi"],
  Vodka: ["vodka", "tito’s", "titos", "ketel one"],
  Whiskey: [
    "whiskey",
    "whisky",
    "bourbon",
    "rye",
    "scotch",
    "jameson",
    "bulleit",
    "woodford",
    "rittenhouse",
    "makers mark",
    "wild turkey",
    "buffalo trace",
    "jack daniels",
    "suntory whisky",
    "nikka whisky",
    "suntory toki",
    "nikka coffey malt",
    "nikka coffey grain",
  ],
  Brandy: [
    "brandy",
    "cognac",
    "armagnac",
    "calvados",
    "pisco",
    "hennessy",
    "rémy martin",
    "remy martin",
    "courvoisier",
  ],
  Wine: ["wine", "prosecco", "champagne", "sherry", "vermouth"],
  Beer: ["beer", "lager", "ipa", "stout", "pilsner", "ale"],
  Aperitif: ["aperol", "campari", "amaro", "lillet", "cocchi"],
  Liqueur: [
    "amaretto",
    "liqueur",
    "chartreuse",
    "cointreau",
    "curaçao",
    "curacao",
    "maraschino",
    "kahlua",
    "benedictine",
  ],
  "Alcohol-free": [
    "alcohol-free",
    "non-alcoholic",
    "zero-proof",
    "zero proof",
    "mocktail",
    "virgin",
    "0.0%",
  ],
};
const ingredients = [
  [["lime", "lemon", "grapefruit", "orange", "yuzu", "citrus"], "Citrus"],
  [["campari", "aperol", "amaro", "bitters", "tonic"], "Bitter"],
  [
    [
      "mint",
      "basil",
      "rosemary",
      "thyme",
      "chartreuse",
      "absinthe",
      "vermouth",
      "sage",
    ],
    "Herbal",
  ],
  [["mezcal", "peated", "smoky", "smoked", "islay"], "Smoky"],
  [
    [
      "pineapple",
      "passion fruit",
      "berry",
      "blackberry",
      "strawberry",
      "peach",
      "mango",
      "cranberry",
      "coconut",
    ],
    "Fruity",
  ],
  [
    ["soda", "tonic", "cucumber", "sparkling", "mint", "ginger beer"],
    "Refreshing",
  ],
  [["ginger", "cinnamon", "clove", "spiced", "nutmeg"], "Spiced"],
  [["coffee", "espresso", "kahlua"], "Coffee"],
  [["elderflower", "lavender", "violet", "hibiscus", "rose"], "Floral"],
  [["cream", "milk", "egg white", "aquafaba"], "Creamy"],
];
const normalize = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const contains = (text, word) =>
  ` ${normalize(text)} `.includes(` ${normalize(word)} `);
export function analyzeDrink(drink) {
  const named = RECIPES.flatMap((item) =>
    item.names.map((name) => ({ item, name })),
  )
    .sort((a, b) => b.name.length - a.name.length)
    .find(({ name }) => contains(drink.name, name))?.item;
  const text = `${drink.name} ${drink.description || ""}`;
  const declaresAlcoholFree = (value) =>
    aliases["Alcohol-free"].some((word) => contains(value, word)) ||
    /\b(?:spirit|tequila|gin|whisk(?:ey|y)|rum|vodka|mezcal|bourbon|brandy)\s+(?:alternative|substitute)\b/i.test(
      value,
    );
  // A zero-proof mixer does not make the whole cocktail alcohol-free.
  const parts = [drink.name, drink.description || ""].flatMap((part, index) =>
    index === 0
      ? part.split(/\s+with\s+/i)
      : part.split(/[,;|]|\s+(?:and|with|[+&])\s+/i),
  );
  const alcoholFreeText = parts.filter(declaresAlcoholFree).join(" ");
  const substitutedSpirits = SPIRITS.filter((spirit) =>
    aliases[spirit].some((word) => contains(alcoholFreeText, word)),
  );
  const alcoholicText = parts
    .filter((part) => !declaresAlcoholFree(part))
    .join(" ");
  const explicitSpirits = SPIRITS.filter(
    (spirit) =>
      spirit !== "Alcohol-free" &&
      aliases[spirit].some((word) =>
        contains(
          spirit === "Beer"
            ? alcoholicText.replace(/(?:ginger|root) beer/gi, "")
            : alcoholicText,
          word,
        ),
      ),
  );
  const alcoholFree = declaresAlcoholFree(text) && !explicitSpirits.length;
  const listedBases = explicitSpirits.filter((spirit) =>
    ["Gin", "Tequila", "Mezcal", "Rum", "Vodka", "Whiskey", "Brandy"].includes(
      spirit,
    ),
  );
  const namedBases = named?.spirit.split("+") || [];
  const namedPrimaryBases = namedBases.filter((spirit) =>
    ["Gin", "Tequila", "Mezcal", "Rum", "Vodka", "Whiskey", "Brandy"].includes(
      spirit,
    ),
  );
  // Infer only missing components, never override a fully listed variation.
  const inferredPrimary =
    listedBases.length < namedPrimaryBases.length ? namedPrimaryBases : [];
  const inferredSecondary = namedBases.filter(
    (spirit) =>
      !namedPrimaryBases.includes(spirit) &&
      (namedPrimaryBases.length || !listedBases.length),
  );
  const spirits = alcoholFree
    ? ["Alcohol-free"]
    : [
        ...new Set([
          ...inferredPrimary.filter((s) => !substitutedSpirits.includes(s)),
          ...explicitSpirits,
          ...inferredSecondary.filter((s) => !substitutedSpirits.includes(s)),
        ]),
      ];
  const tags = [
    ...new Set([
      ...(named?.flavors || []),
      ...ingredients
        .filter(([words]) => words.some((word) => contains(text, word)))
        .map(([, tag]) => tag),
    ]),
  ];
  let sweetness = named?.sweetness ?? 45;
  if (!named) {
    if (/syrup|sugar|honey|agave|liqueur|orgeat|sweet/i.test(text))
      sweetness += 20;
    if (/cream|pineapple|mango|passion fruit/i.test(text)) sweetness += 15;
    if (/dry|brine|soda/i.test(text)) sweetness -= 20;
  }
  const strength = alcoholFree
    ? "None"
    : named?.strength ||
      (/soda|spritz|tonic|beer|lager/i.test(text)
        ? "Light"
        : spirits.length
          ? "Medium"
          : "Unknown");
  return {
    spirits,
    tags,
    sweetness: Math.max(0, Math.min(100, sweetness)),
    strength,
    known: !!named || explicitSpirits.length > 0 || alcoholFree,
    inferred: !!named && !drink.description,
  };
}
export function matchDrink(drink, profile = defaultProfile) {
  const traits = analyzeDrink(drink);
  const avoided = traits.spirits.filter((s) => profile.avoid.includes(s));
  const likes = traits.spirits.filter((s) => profile.preferred.includes(s));
  const flavors = traits.tags.filter((t) => profile.flavors.includes(t));
  const distance = Math.abs(traits.sweetness - Number(profile.sweetness));
  let score = 95 - distance * 0.48;
  if (profile.preferred.length) score += likes.length ? 5 : -15;
  if (traits.strength !== profile.strength)
    score -=
      traits.strength === "Unknown"
        ? 8
        : traits.strength === "None"
          ? 12
          : Math.abs(
              ["Light", "Medium", "Strong"].indexOf(traits.strength) -
                ["Light", "Medium", "Strong"].indexOf(profile.strength),
            ) * 10;
  if (profile.flavors.length)
    score += flavors.length ? Math.min(10, flavors.length * 5) : -8;
  if (!traits.known) score -= 15;
  if (avoided.length) score = Math.min(18, score - 65);
  const reason = avoided.length
    ? `Contains ${avoided.join(" and ")}, which you prefer to avoid.`
    : !traits.known
      ? "Not enough ingredient detail for a confident match. Edit this drink to improve its ranking."
      : [
          likes.length
            ? `${likes[0]} is one of your favorites.`
            : profile.preferred.length
              ? "Outside your usual spirits."
              : "",
          distance < 22
            ? `${traits.sweetness < 35 ? "Dry" : traits.sweetness > 65 ? "Sweet" : "Balanced"} enough for your taste.`
            : traits.sweetness > profile.sweetness
              ? "May be sweeter than you like."
              : "May be drier than you like.",
          flavors.length
            ? `${flavors.slice(0, 2).join(" and ")} notes you enjoy.`
            : "",
          traits.strength === profile.strength
            ? `Your preferred ${traits.strength.toLowerCase()} strength.`
            : traits.strength === "None"
              ? "Alcohol-free."
              : `Estimated ${traits.strength.toLowerCase()} strength.`,
        ]
          .filter(Boolean)
          .join(" ");
  return {
    ...drink,
    traits,
    score: Math.round(Math.max(1, Math.min(99, score))),
    reason,
    avoided: avoided.length > 0,
  };
}
export function rankDrinks(drinks, profile) {
  return drinks
    .map((drink) => matchDrink(drink, profile))
    .sort((a, b) => a.avoided - b.avoided || b.score - a.score);
}
export function parseMenu(text) {
  const lines = checkMenuText(text)
    .split(/\r?\n/)
    .map((l) => l.replace(/\t/g, " ").trim())
    .filter(Boolean);
  const drinks = [];
  let current = null;
  let alcoholFreeSection = false;
  const sectionHeading =
    /^(?:(?:classic|signature|house|seasonal|tropical|alcoholic) (?:cocktails|drinks)|cocktails?|mocktails?|classics?|signatures?|drinks?|menu|highballs?|spritz(?:es)?|zero[- ]proof(?: (?:cocktails|drinks))?|alcohol.free(?: (?:cocktails|drinks))?|non.alcoholic(?: (?:cocktails|drinks))?)$/i;
  const heading = (line) =>
    sectionHeading.test(line) ||
    /^(?:nightcap|the .+ (?:bar|room|club)|prices? .*)$/i.test(line);
  const separator = /\s*[|–—]\s*|\s+-\s+/;
  const knownName = (line) =>
    shortDrinkName(line) ||
    RECIPES.some((recipe) => recipe.names.some((name) => contains(line, name)));
  const ingredientWords = new Set(
    [
      ...Object.values(aliases).flat(),
      ...ingredients.flatMap(([words]) => words),
      "sugar",
      "syrup",
      "agave",
      "honey",
      "orgeat",
      "olive",
      "olives",
      "brine",
      "water",
      "juice",
      "coconut cream",
      "orange curaçao",
      "demerara",
      "demerara sugar",
      "aromatic bitters",
      "old fashioned bitters",
      "martini",
    ].map(normalize),
  );
  const isIngredient = (value) => {
    const word = normalize(value);
    return (
      ingredientWords.has(word) ||
      ingredientWords.has(
        word
          .replace(
            /^(?:(?:white|dark|aged|fresh|dry|sweet|blended|peated|london|simple)\s+)+/,
            "",
          )
          .replace(/\s+(?:juice|syrup|liqueur|cordial)$/, ""),
      )
    );
  };
  const ingredientList = (line) =>
    line
      .split(separator)
      .flatMap((part) => part.split(/[,;]|\s+(?:and|[+&])\s+/i))
      .every(isIngredient);
  const hasInlineName = (line) =>
    separator.test(line) &&
    (RECIPES.some((recipe) =>
      recipe.names.some(
        (name) => normalize(name) === normalize(line.split(separator)[0]),
      ),
    ) ||
      !ingredientList(line));
  const descriptionLine = (line, priced = false) => {
    if (/[,;]/.test(line)) {
      if (ingredientList(line)) return true;
      const first = normalize(line.split(/[,;]/)[0]);
      return !RECIPES.some((recipe) =>
        recipe.names.some((name) => normalize(name) === first),
      );
    }
    if (separator.test(line)) return ingredientList(line);
    if (knownName(line)) return false;
    return !priced && ingredientList(line);
  };
  const flush = () => {
    if (current?.name && meaningfulDrinkName(current.name)) {
      if (
        alcoholFreeSection &&
        !/\b(?:zero.proof|alcohol.free|non.alcoholic|mocktail|virgin)\b/i.test(
          current.name,
        )
      ) {
        const qualified = { ...current, name: current.name + " (zero-proof)" };
        // Do not manufacture an alcohol-free claim when listed ingredients
        // contradict the section. The normal spirit warning takes precedence.
        if (analyzeDrink(qualified).spirits.includes("Alcohol-free"))
          current = qualified;
      }
      if (current.name.length > MAX_DRINK_NAME)
        throw new RangeError(
          "A drink name is too long. Use 120 characters or fewer per name.",
        );
      if (current.description.length > MAX_DRINK_DESCRIPTION)
        throw new RangeError(
          "A drink description is too long. Use 1,000 characters or fewer per drink.",
        );
      drinks.push(current);
    }
    current = null;
  };
  const start = (name, description = "", price = "") => {
    flush();
    // A section qualifier must never turn an invalid OCR fragment into a name.
    if (!meaningfulDrinkName(name.trim())) return;
    current = {
      id: crypto.randomUUID(),
      name: name.trim(),
      description,
      price,
    };
  };
  for (const [index, line] of lines.entries()) {
    if (heading(line)) {
      flush();
      alcoholFreeSection =
        /^(?:mocktails?|zero[- ]proof|alcohol.free|non.alcoholic)/i.test(line);
      continue;
    }
    // Ignore an introductory venue line, but never a recognized cocktail name.
    if (
      index === 0 &&
      !knownName(line) &&
      !descriptionLine(line) &&
      !/[$€£\d]|[|–—]/.test(line) &&
      lines[1] &&
      (knownName(lines[1]) || separator.test(lines[1]) || heading(lines[1]))
    )
      continue;
    let price = line.match(
      /\s*(?:[.·]{2,}\s*)?(?:[$€£]\s*\d{1,3}(?:[.,]\d{2})?|\d{1,3}[.,]\d{2}|\d{1,2})\s*$/,
    );
    // Numbers that are part of a classic name are not a bare menu price.
    if (
      price &&
      !/[$€£.,]/.test(price[0]) &&
      (shortDrinkName(line) ||
        RECIPES.some((r) =>
          r.names.some((name) => normalize(name) === normalize(line)),
        ))
    )
      price = null;
    if (price) {
      const before = line
        .slice(0, price.index)
        .replace(/[.·\s|–—-]+$/, "")
        .trim();
      const amount = price[0].replace(/^[.·\s]+/, "").trim();
      // Explicit name/description separators take precedence over ingredient commas.
      if (hasInlineName(before)) {
        const [name, ...rest] = before.split(separator);
        start(name, rest.join(", "), amount);
      } else if (
        current &&
        !current.price &&
        (!before || descriptionLine(before, true))
      ) {
        current.description = [current.description, before]
          .filter(Boolean)
          .join(", ");
        current.price = amount;
      } else if (before) {
        start(before, "", amount);
      } else {
        if (current) current.price = amount;
      }
    } else if (hasInlineName(line)) {
      const [name, ...rest] = line.split(separator);
      start(name, rest.join(", "));
    } else if (descriptionLine(line)) {
      if (current)
        current.description = [current.description, line]
          .filter(Boolean)
          .join(", ");
    } else start(line);
  }
  flush();
  // Alphabetic prose is not necessarily a menu: require at least one menu
  // signal, while keeping unknown house names inside a real menu editable.
  const menuEvidence =
    lines.some((line) => sectionHeading.test(line)) ||
    drinks.some(
      (drink) =>
        drink.price ||
        shortDrinkName(drink.name) ||
        analyzeDrink(drink).known ||
        /\b(?:cocktail|mocktail|fizz|sour|smash|spritz|highball|mule|gimlet|cooler|sling|tonic|toddy|punch|special)\b/i.test(
          drink.name,
        ),
    );
  return menuEvidence ? drinks.slice(0, 100) : [];
}
export const SAMPLES = [
  {
    name: "The Amber Room",
    type: "Cocktail bar",
    vibe: "The classics, with a little character.",
    text: `THE AMBER ROOM\nCOCKTAILS\nOld Fashioned $16\nBourbon, demerara sugar, aromatic bitters\nNegroni $16\nLondon dry gin, Campari, sweet vermouth\nGarden Gimlet $15\nGin, lime, basil, cucumber\nSpicy Margarita $16\nBlanco tequila, lime, agave, jalapeño\nEspresso Martini $17\nVodka, espresso, coffee liqueur\nSmoky Paloma $17\nMezcal, grapefruit, lime, soda\nGolden Hour Spritz $14\nProsecco, Aperol, orange, soda\nOrchard Fizz (zero-proof) $10\nAlcohol-free, apple, rosemary, lemon, soda`,
  },
  {
    name: "Palm Social",
    type: "Tropical hideaway",
    vibe: "A small escape, served over ice.",
    text: `PALM SOCIAL\nMai Tai $17\nAged rum, lime, orange curaçao, orgeat\nJungle Bird $16\nDark rum, Campari, pineapple, lime\nPiña Colada $16\nRum, coconut cream, pineapple\nMojito $15\nWhite rum, mint, lime, sugar, soda\nDaiquiri $14\nWhite rum, fresh lime, sugar\nMango Cooler (zero-proof) $10\nAlcohol-free, mango, lime, soda`,
  },
  {
    name: "Lowlight Club",
    type: "Neighborhood lounge",
    vibe: "Spirit-forward evenings. No rush.",
    text: `LOWLIGHT CLUB\nManhattan $18\nRye whiskey, sweet vermouth, aromatic bitters\nDry Martini $18\nLondon dry gin, dry vermouth, olive\nPenicillin $17\nBlended Scotch, peated whisky, lemon, ginger, honey\nPaper Plane $17\nBourbon, Aperol, amaro, lemon\nHugo Spritz $15\nProsecco, elderflower, mint, soda\nGinger Highball (zero-proof) $10\nAlcohol-free, ginger, lime, soda`,
  },
];
