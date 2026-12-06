export function readStored(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(`nightcap-${key}`));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}
export function writeStored(key, value) {
  try {
    localStorage.setItem(`nightcap-${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
