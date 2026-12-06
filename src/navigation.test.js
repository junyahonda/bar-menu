import { test } from "node:test";
import assert from "node:assert/strict";
import { navigationState } from "./navigation.js";
test("foreign history entries never select a protected app view", () => {
  assert.deepEqual(navigationState(null), {
    tab: "scan",
    menuId: null,
    edit: null,
  });
  assert.deepEqual(navigationState({ nightcap: { tab: "unknown" } }), {
    tab: "scan",
    menuId: null,
    edit: null,
  });
});
test("history restores the current menu, tab, and editor location without storing menu data", () => {
  const view = {
    tab: "scan",
    menuId: "menu-1",
    edit: { id: "drink-1", name: "Margarita" },
  };
  assert.deepEqual(navigationState({ nightcap: view }), view);
  assert.equal(
    navigationState({ nightcap: { tab: "taste", menuId: "menu-1" } }).edit,
    null,
  );
});
