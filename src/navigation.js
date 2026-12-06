// Only UI location goes in browser history; drink data stays in local storage.
export function navigationState(state) {
  const value = state?.nightcap;
  if (!value || !["scan", "taste", "saved"].includes(value.tab)) {
    return { tab: "scan", menuId: null, edit: null };
  }
  return {
    tab: value.tab,
    menuId: typeof value.menuId === "string" ? value.menuId : null,
    edit:
      typeof value.edit?.id === "string"
        ? { id: value.edit.id }
        : value.edit?.create === true
          ? { create: true }
          : null,
  };
}
