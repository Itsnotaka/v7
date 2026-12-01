/** A mouse on a screen that can hover: the only pointer the sheet's tiles grow for. */
export function isHoverPointer(event: { pointerType: string }) {
  return event.pointerType === "mouse" && window.matchMedia("(hover: hover)").matches;
}
