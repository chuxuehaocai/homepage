(() => {
  const root = document.documentElement;
  const storageKey = "chuxue-theme";
  let saved;
  try {
    saved = localStorage.getItem(storageKey);
  } catch {
    // Keep the default palette when storage is unavailable.
  }

  function apply(theme) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    const color = document.querySelector('meta[name="theme-color"]');
    color.content = color.dataset[theme];
    document.dispatchEvent(new Event("themechange"));
  }

  apply(saved === "light" ? "light" : "dark");

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("theme-toggle");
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
