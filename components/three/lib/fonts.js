/** Resolves once the Gujarati title font can be drawn onto a texture. */

let ready;

export function titleFont() {
  if (!ready) {
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-noto-serif-gujarati");
    ready = document.fonts.load(`600 48px ${family}`, "દિવસ").catch(() => {});
  }
  return ready;
}
