import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseMenu,
  analyzeDrink,
  rankDrinks,
  defaultProfile,
  SAMPLES,
  matchDrink,
} from "./engine.js";
import { MAX_MENU_TEXT } from "./menu-input.js";
test("emoji, punctuation, and short OCR fragments never become drinks", () => {
  for (const input of [
    "🍸🌀✨🦖",
    "!?!?! 💥🛸🤷",
    "\\\n= nh A",
    "xxxxxxxxxxxxxxxxxxxx",
  ]) {
    assert.deepEqual(parseMenu(input), []);
    assert.deepEqual(parseMenu("MOCKTAILS\n" + input), []);
  }
  const drinks = parseMenu(
    "Margarita $14\nTequila, lime, triple sec\n\\\n= nh A",
  );
  assert.deepEqual(
    drinks.map((d) => d.name),
    ["Margarita"],
  );
});
test("established short drink names are not OCR noise or bare prices", () => {
  for (const name of ["G&T", "B&B", "7 & 7", "B-52"]) {
    assert.equal(parseMenu(name)[0]?.name, name);
    assert.equal(parseMenu(name + " $12")[0]?.name, name);
  }
});
test("leading abbreviations remain entries and carry their classic spirit warnings", () => {
  assert.deepEqual(
    parseMenu("G&T\nNorth Star — cucumber, lemon").map((d) => d.name),
    ["G&T", "North Star"],
  );
  for (const [name, avoid] of [
    ["G&T", "Gin"],
    ["G + T", "Gin"],
    ["B&B", "Brandy"],
    ["7 & 7", "Whiskey"],
    ["B-52", "Liqueur"],
  ]) {
    assert.equal(
      matchDrink({ name }, { ...defaultProfile, avoid: [avoid] }).avoided,
      true,
    );
  }
});
test("a fully listed B&B variation replaces brandy without losing the classic fallback", () => {
  const drink = { name: "B&B", description: "Bourbon, Bénédictine" };
  assert.deepEqual(analyzeDrink(drink).spirits, ["Whiskey", "Liqueur"]);
  assert.equal(
    matchDrink(drink, { ...defaultProfile, avoid: ["Brandy"] }).avoided,
    false,
  );
  assert.deepEqual(analyzeDrink({ name: "B&B" }).spirits, [
    "Brandy",
    "Liqueur",
  ]);
});
test("partial classic lists retain secondary categories without restoring replaced primary bases", () => {
  for (const [drink, avoided] of [
    [{ name: "Aperol Spritz", description: "Aperol, soda" }, "Wine"],
    [{ name: "B&B", description: "cognac" }, "Liqueur"],
  ]) {
    assert.equal(
      matchDrink(drink, { ...defaultProfile, avoid: [avoided] }).avoided,
      true,
    );
  }
  assert.deepEqual(
    analyzeDrink({
      name: "Aperol Spritz",
      description: "Tequila, Aperol, soda",
    }).spirits,
    ["Tequila", "Aperitif"],
  );
});
test("alcohol-free replacements suppress inferred categories but never explicit alcoholic additions", () => {
  for (const [drink, spirit] of [
    [
      {
        name: "Aperol Spritz",
        description: "Aperol, non-alcoholic prosecco, soda",
      },
      "Wine",
    ],
    [
      { name: "B&B", description: "cognac, alcohol-free herbal liqueur" },
      "Liqueur",
    ],
    [
      { name: "Vieux Carré", description: "rye, non-alcoholic brandy" },
      "Brandy",
    ],
  ]) {
    assert.ok(!analyzeDrink(drink).spirits.includes(spirit));
  }
  assert.ok(
    analyzeDrink({
      name: "Aperol Spritz",
      description: "Aperol, non-alcoholic prosecco, white wine",
    }).spirits.includes("Wine"),
  );
});
test("non-menu prose needs drink evidence before it can become a recommendation", () => {
  assert.deepEqual(
    parseMenu("HELLO WORLD\nWelcome to the park\nOpen every day"),
    [],
  );
  assert.equal(parseMenu("North Star $15")[0].name, "North Star");
  assert.equal(parseMenu("COCKTAILS\nNorth Star")[0].name, "North Star");
});
test("every recognized drink-section heading is usable evidence for unpriced house drinks", () => {
  for (const heading of [
    "SPRITZES",
    "HIGHBALLS",
    "ZERO PROOF",
    "ALCOHOL-FREE",
    "MOCKTAILS",
    "MENU",
  ]) {
    assert.equal(
      parseMenu(heading + "\nSunset")[0]?.name,
      /ZERO|ALCOHOL|MOCKTAIL/.test(heading) ? "Sunset (zero-proof)" : "Sunset",
    );
  }
});
test("zero-proof sections qualify names without hiding alcoholic ingredients", () => {
  const drinks = parseMenu(
    "ZERO PROOF\nGin & Tonic\nWhiskey Sour\nG&T — gin, lime\nCOCKTAILS\nG&T",
  );
  assert.deepEqual(
    drinks.map((d) => analyzeDrink(d).spirits),
    [["Alcohol-free"], ["Alcohol-free"], ["Gin"], ["Gin"]],
  );
  assert.equal(drinks[2].name, "G&T");
});
test("zero-proof provenance survives drink reconstruction and separates favorite identities", () => {
  const drinks = parseMenu("MOCKTAILS\nNegroni\nCLASSIC COCKTAILS\nNegroni");
  assert.equal(drinks.length, 2);
  assert.notEqual(drinks[0].name, drinks[1].name);
  const reconstructed = ({ name, description, price }) => ({
    name,
    description,
    price,
  });
  assert.deepEqual(analyzeDrink(reconstructed(drinks[0])).spirits, [
    "Alcohol-free",
  ]);
  assert.ok(analyzeDrink(reconstructed(drinks[1])).spirits.includes("Gin"));
});
test("an incidental virgin substring cannot prevent a mocktail section qualifier", () => {
  const drink = parseMenu("MOCKTAILS\nVirginia Old Fashioned")[0];
  assert.equal(drink.name, "Virginia Old Fashioned (zero-proof)");
  assert.deepEqual(analyzeDrink(drink).spirits, ["Alcohol-free"]);
});
test("menu text and individual drink fields have bounded lengths", () => {
  assert.throws(
    () => parseMenu("Margarita $14\nTequila, lime\n" + "x".repeat(50_000)),
    /too long/,
  );
  assert.throws(
    () => parseMenu("Margarita\n" + "fresh lime, ".repeat(120)),
    /description is too long/,
  );
  assert.throws(
    () => parseMenu("Blue ".repeat(30) + "$14"),
    /name is too long/,
  );
  assert.throws(() => parseMenu("a".repeat(MAX_MENU_TEXT + 1)), /20,000/);
  assert.equal(parseMenu("B-52 $10")[0].name, "B-52");
});
test("all three realistic menus parse with prices and ingredients", () => {
  for (const sample of SAMPLES) {
    const drinks = parseMenu(sample.text);
    assert.ok(drinks.length >= 6);
    assert.ok(
      drinks.every((d) => d.name && d.description && d.price.startsWith("$")),
    );
  }
  assert.equal(parseMenu(SAMPLES[0].text)[0].name, "Old Fashioned");
});
test("OCR-style name, ingredient and price lines are joined", () => {
  const drinks = parseMenu(
    "COCKTAILS\nOld Fashioned\nBourbon, bitters, sugar 16\nMargarita 15\nTequila, lime, agave",
  );
  assert.equal(drinks.length, 2);
  assert.equal(drinks[0].name, "Old Fashioned");
  assert.match(drinks[0].description, /Bourbon/);
  assert.equal(drinks[1].price, "15");
});
test("same-line descriptions, currency decimals and price-free names remain editable", () => {
  const drinks = parseMenu(
    "Garden Gimlet — Gin, lime, basil €15.50\nMargarita | Tequila, lime £14.00",
  );
  assert.equal(drinks.length, 2);
  assert.equal(drinks[0].description, "Gin, lime, basil");
  assert.equal(drinks[1].price, "£14.00");
  assert.equal(parseMenu("Mystery cocktail")[0].name, "Mystery cocktail");
  assert.deepEqual(parseMenu(""), []);
});
test("preferred flavors and strength improve rank; avoided spirits are always last", () => {
  const drinks = parseMenu(SAMPLES[0].text);
  const profile = {
    ...defaultProfile,
    sweetness: 10,
    preferred: ["Gin"],
    avoid: ["Whiskey"],
    strength: "Strong",
    flavors: ["Herbal", "Bitter"],
  };
  const ranked = rankDrinks(drinks, profile);
  assert.equal(ranked[0].name, "Negroni");
  assert.equal(ranked.at(-1).name, "Old Fashioned");
  assert.ok(ranked.at(-1).score <= 18);
  assert.match(ranked.at(-1).reason, /avoid/);
});
test("recipe knowledge distinguishes sweet, dry and strong classic cocktails", () => {
  assert.equal(analyzeDrink({ name: "Dry Martini" }).sweetness, 5);
  assert.equal(analyzeDrink({ name: "Espresso Martini" }).sweetness, 65);
  assert.equal(analyzeDrink({ name: "Piña Colada" }).spirits[0], "Rum");
  assert.equal(analyzeDrink({ name: "Old Fashioned" }).strength, "Strong");
});
test("ginger is not gin and ginger beer is not beer", () => {
  const traits = analyzeDrink({
    name: "Moscow Mule",
    description: "Vodka, ginger beer, lime",
  });
  assert.ok(!traits.spirits.includes("Gin"));
  assert.ok(!traits.spirits.includes("Beer"));
  assert.ok(traits.spirits.includes("Vodka"));
});
test("zero-proof recipes override their alcoholic classic names", () => {
  const drink = analyzeDrink({
    name: "Virgin Mojito",
    description: "Mint, lime, soda",
  });
  assert.deepEqual(drink.spirits, ["Alcohol-free"]);
  assert.equal(drink.strength, "None");
});
test("a non-alcoholic mixer cannot hide an alcoholic base", () => {
  const drink = {
    name: "Bourbon Mule",
    description: "Bourbon, non-alcoholic ginger beer, lime",
  };
  assert.ok(analyzeDrink(drink).spirits.includes("Whiskey"));
  assert.notEqual(analyzeDrink(drink).strength, "None");
  assert.equal(
    matchDrink(drink, { ...defaultProfile, avoid: ["Whiskey"] }).avoided,
    true,
  );
  assert.deepEqual(
    analyzeDrink({
      name: "Non-alcoholic Gin & Tonic",
      description: "Zero-proof gin, tonic",
    }).spirits,
    ["Alcohol-free"],
  );
});
test("an alcohol-free mixer in a title cannot suppress the preceding base", () => {
  const drink = {
    name: "Mezcal Margarita with non-alcoholic orange bitters",
    description: "Cointreau, lime",
  };
  assert.ok(analyzeDrink(drink).spirits.includes("Mezcal"));
  assert.equal(
    matchDrink(drink, { ...defaultProfile, avoid: ["Mezcal"] }).avoided,
    true,
  );
});
test("substitute qualifiers do not hide alcoholic additions in the same phrase", () => {
  const drink = {
    name: "House Paloma",
    description: "Tequila alternative and vodka, grapefruit",
  };
  assert.ok(analyzeDrink(drink).spirits.includes("Vodka"));
  assert.notEqual(analyzeDrink(drink).strength, "None");
  assert.equal(
    matchDrink(drink, { ...defaultProfile, avoid: ["Vodka"] }).avoided,
    true,
  );
});
test("a zero-proof qualifier applies to a whole conjoined drink name", () => {
  assert.deepEqual(
    analyzeDrink({ name: "Gin & Tonic (zero-proof)", description: "" }).spirits,
    ["Alcohol-free"],
  );
});
test("explicit spirit alternatives remain alcohol-free without hiding real spirit additions", () => {
  const drink = {
    name: "Zero-proof Paloma",
    description: "Ritual Tequila Alternative, grapefruit, lime, soda",
  };
  assert.deepEqual(analyzeDrink(drink).spirits, ["Alcohol-free"]);
  assert.equal(analyzeDrink(drink).strength, "None");
  assert.equal(
    matchDrink(drink, { ...defaultProfile, avoid: ["Tequila"] }).avoided,
    false,
  );
  assert.ok(
    analyzeDrink({
      ...drink,
      description: drink.description + ", vodka",
    }).spirits.includes("Vodka"),
  );
});
test("unknown ingredients are transparent and every score stays bounded", () => {
  const unknown = matchDrink(
    { name: "House Special", description: "Ask your bartender" },
    defaultProfile,
  );
  assert.match(unknown.reason, /Not enough ingredient detail/);
  for (const sample of SAMPLES)
    for (const drink of parseMenu(sample.text)) {
      const match = matchDrink(drink, defaultProfile);
      assert.ok(match.score >= 1 && match.score <= 99);
    }
});
test("the menu’s listed base replaces a classic recipe default", () => {
  const drink = {
    name: "Smoky Paloma",
    description: "Mezcal, grapefruit, lime, soda",
  };
  assert.deepEqual(analyzeDrink(drink).spirits, ["Mezcal"]);
  assert.equal(
    matchDrink(drink, { ...defaultProfile, avoid: ["Tequila"] }).avoided,
    false,
  );
  assert.equal(
    matchDrink(drink, { ...defaultProfile, avoid: ["Mezcal"] }).avoided,
    true,
  );
});
test("split-base classics preserve every expected base and recognize common brands", () => {
  const drink = {
    name: "Vieux Carré",
    description: "Rittenhouse, cognac, vermouth, Bénédictine",
  };
  assert.ok(analyzeDrink(drink).spirits.includes("Whiskey"));
  assert.ok(analyzeDrink(drink).spirits.includes("Brandy"));
  assert.equal(
    matchDrink(drink, { ...defaultProfile, avoid: ["Whiskey"] }).avoided,
    true,
  );
});
test("fully listed split-base variations override the classic bases", () => {
  const drink = {
    name: "Vieux Carré",
    description: "Rye whiskey, rum, vermouth, Bénédictine",
  };
  assert.ok(!analyzeDrink(drink).spirits.includes("Brandy"));
  assert.equal(
    matchDrink(drink, { ...defaultProfile, avoid: ["Brandy"] }).avoided,
    false,
  );
});
test("a multi-product distiller is not itself a whiskey ingredient", () => {
  const drink = {
    name: "Coffey Gimlet",
    description: "Nikka Coffey Gin, lime",
  };
  assert.deepEqual(analyzeDrink(drink).spirits, ["Gin"]);
  assert.equal(
    matchDrink(drink, { ...defaultProfile, avoid: ["Whiskey"] }).avoided,
    false,
  );
});
test("known whisky and cognac products remain recognized without category labels", () => {
  for (const product of ["Suntory Toki", "Nikka Coffey Malt"]) {
    assert.ok(
      analyzeDrink({
        name: "House highball",
        description: product + ", non-alcoholic ginger beer",
      }).spirits.includes("Whiskey"),
    );
  }
  assert.ok(
    analyzeDrink({
      name: "Vieux Carré",
      description: "Rye, Hennessy VS, rum",
    }).spirits.includes("Brandy"),
  );
});
test("adjacent multiline cocktail names do not become ingredients", () => {
  const drinks = parseMenu(
    "Margarita $15\nTequila, lime\nWhiskey Sour\nBourbon, lemon, sugar\n16",
  );
  assert.equal(drinks.length, 2);
  assert.equal(drinks[1].name, "Whiskey Sour");
  assert.equal(drinks[1].price, "16");
  assert.equal(drinks[0].description, "Tequila, lime");
});
test("inline separators beat a venue header and ingredient commas", () => {
  const drinks = parseMenu("Blue Lantern\nMargarita — Tequila, lime $15");
  assert.equal(drinks.length, 1);
  assert.equal(drinks[0].name, "Margarita");
  assert.equal(drinks[0].description, "Tequila, lime");
});
test("numbers in cocktail names are not prices", () => {
  const drinks = parseMenu(
    "French 75\nGin, Champagne, lemon\nNegroni $16\nGin, Campari, vermouth",
  );
  assert.equal(drinks[0].name, "French 75");
  assert.equal(drinks[0].price, "");
  assert.equal(drinks.length, 2);
});
test("mixed priced and unpriced drinks are all retained", () => {
  const drinks = parseMenu(
    "Margarita $15\nTequila, lime\nMystery Garden\nGin, cucumber, mint\nOld Fashioned $16\nBourbon, bitters\nMartini",
  );
  assert.deepEqual(
    drinks.map((d) => d.name),
    ["Margarita", "Mystery Garden", "Old Fashioned", "Martini"],
  );
  assert.equal(drinks[1].price, "");
  assert.equal(drinks[1].description, "Gin, cucumber, mint");
});
test("house drink names containing spirits are not ingredient lines", () => {
  const drinks = parseMenu(
    "Bourbon Smash\nBourbon, mint, lemon\n16\nGin Blossom\nGin, elderflower\n15",
  );
  assert.deepEqual(
    drinks.map((d) => d.name),
    ["Bourbon Smash", "Gin Blossom"],
  );
  assert.equal(drinks[0].price, "16");
});
test("priced drinks with qualifiers and spirit-based names remain separate", () => {
  const drinks = parseMenu(
    "COCKTAILS\nHouse Fizz\nMartini, extra dry $16\nCampari and Orange $12\nDark Rum — aged in oak, served neat $14",
  );
  assert.deepEqual(
    drinks.map((d) => d.name),
    ["House Fizz", "Martini, extra dry", "Campari and Orange", "Dark Rum"],
  );
  assert.equal(drinks[3].description, "aged in oak, served neat");
});
test("standalone modified ingredient phrases attach to the current drink", () => {
  const drinks = parseMenu(
    "Margarita\nTequila\nfresh lime juice\nagave syrup\n15",
  );
  assert.equal(drinks.length, 1);
  assert.equal(drinks[0].name, "Margarita");
  assert.equal(drinks[0].price, "15");
  assert.match(drinks[0].description, /fresh lime juice/);
});
test("priced juices remain drinks while nested ingredient lists attach", () => {
  const drinks = parseMenu(
    "COCKTAILS\nHouse Fizz\nPineapple Juice $6\nNegroni $16\nMartini, Campari, gin\nGarden Fizz $15\nGin — elderflower cordial, lime\nLime Gimlet $14\nGin and lime",
  );
  assert.deepEqual(
    drinks.map((d) => d.name),
    ["House Fizz", "Pineapple Juice", "Negroni", "Garden Fizz", "Lime Gimlet"],
  );
  assert.equal(drinks[0].price, "");
  assert.equal(drinks[1].price, "$6");
  assert.equal(drinks[2].description, "Martini, Campari, gin");
  assert.equal(drinks[3].description, "Gin — elderflower cordial, lime");
  assert.equal(drinks[4].description, "Gin and lime");
});
test("an explicit recipe name separator wins over a same-named ingredient brand", () => {
  const drinks = parseMenu(
    "COCKTAILS\nHouse Fizz\nMartini — gin, dry vermouth $16",
  );
  assert.deepEqual(
    drinks.map((d) => d.name),
    ["House Fizz", "Martini"],
  );
  assert.equal(drinks[1].price, "$16");
  assert.equal(drinks[1].description, "gin, dry vermouth");
});
test("ingredient separators and cocktail words inside ingredients do not create drinks", () => {
  const drinks = parseMenu(
    "Negroni $16\nGin – Campari – vermouth\nOld Fashioned $17\nBourbon, sugar, old fashioned bitters",
  );
  assert.equal(drinks.length, 2);
  assert.equal(drinks[0].description, "Gin – Campari – vermouth");
  assert.equal(drinks[1].description, "Bourbon, sugar, old fashioned bitters");
});
