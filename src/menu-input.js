export const MAX_MENU_TEXT = 20_000;
export const MAX_DRINK_NAME = 120;
export const MAX_DRINK_DESCRIPTION = 1000;
export const MENU_LENGTH_MESSAGE =
  "That menu is too long. Use 20,000 characters or fewer, or scan a smaller section.";

export function checkMenuText(text) {
  if (text.length > MAX_MENU_TEXT) throw new RangeError(MENU_LENGTH_MESSAGE);
  return text.replace(/[\p{Cc}\p{Cf}]/gu, (char) =>
    /[\n\r\t]/.test(char) ? char : "",
  );
}

// Keep unknown house cocktails editable, but do not recommend OCR fragments.
export function shortDrinkName(name) {
  return /^(?:b-?52|g[&+]t|b[&+]b|7[&+]7)$/i.test(name.replace(/\s/g, ""));
}

export function meaningfulDrinkName(name) {
  if (shortDrinkName(name)) return true;
  return (
    /\p{L}{3}/u.test(name) &&
    !/(.)\1{7}/u.test(name) &&
    !/\p{L}{41}/u.test(name) &&
    (name.match(/\p{L}/gu)?.length || 0) / name.replace(/[\s\d]/g, "").length >=
      0.6
  );
}
