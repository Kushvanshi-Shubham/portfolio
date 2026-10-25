import "@testing-library/jest-dom/vitest";

// jsdom has no canvas; report "no WebGL" so the site uses its CSS fallback in tests.
if (typeof HTMLCanvasElement !== "undefined") {
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
}
