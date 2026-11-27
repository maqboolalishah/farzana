/**
 * Tiny mutable store shared between the DOM and the WebGL scene.
 * The canvas reads it every frame, so writing here never re-renders React.
 */
export const SHAPES = ["galaxy", "globe", "bars", "helix", "surface", "decision"] as const;
export type ShapeName = (typeof SHAPES)[number];

export const scene = {
  target: 0,
  pointer: { x: 0, y: 0 },
  velocity: 0,
  loaded: false,
};

export function setShape(name: ShapeName) {
  scene.target = SHAPES.indexOf(name);
}

export const LOADED_EVENT = "app:loaded";
export function markLoaded() {
  scene.loaded = true;
  window.dispatchEvent(new Event(LOADED_EVENT));
}
