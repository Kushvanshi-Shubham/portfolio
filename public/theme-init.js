// Applies the saved (or system) colour theme before first paint to avoid a flash.
(function () {
  var themes = { paper: false, ink: true, visionos: true, neon: true, matte: true };
  var theme;
  try {
    theme = localStorage.getItem("theme");
  } catch (e) {}
  if (!(theme in themes)) {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "visionos" : "paper";
  }
  var root = document.documentElement;
  root.setAttribute("data-theme", theme);
  if (themes[theme]) root.classList.add("dark");
})();
