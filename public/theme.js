(() => {
  const root = document.documentElement;
  const preference = matchMedia("(prefers-color-scheme: dark)");
  const storageKey = "chuxue-theme";
  let saved;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // System preferences also work when storage is unavailable.
  }

  let toggle;
  function apply(theme) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    const color = document.querySelector('meta[name="theme-color"]');
    color.content = theme === "dark" ? (color.dataset.dark || "#111210") : (color.dataset.light || "#f7f7f4");
    if (toggle) {
      const label = theme === "dark" ? "切换到亮色模式" : "切换到暗色模式";
      toggle.setAttribute("aria-label", label);
      toggle.title = label;
    }
  }

  const systemTheme = () => preference.matches ? "dark" : "light";
  apply(saved === "dark" || saved === "light" ? saved : systemTheme());
  preference.addEventListener("change", () => {
    if (saved !== "dark" && saved !== "light") apply(systemTheme());
  });

  document.addEventListener("DOMContentLoaded", () => {
    toggle = document.getElementById("theme-toggle");
    apply(root.dataset.theme);
    toggle.addEventListener("click", () => {
      saved = root.dataset.theme === "dark" ? "light" : "dark";
      apply(saved);
      try {
        localStorage.setItem(storageKey, saved);
      } catch {
        // Keep the selected theme for this page.
      }
    });
    root.classList.add("has-js");
  });
})();
