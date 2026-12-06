// Port of the Ember `tooltip-fit` modifier. Keeps the tooltip inside the viewport: slides the box
// back in at an edge and shifts the arrow the other way so it still points at the trigger.
const EDGE = 8;
const ARROW_INSET = 12;

export function tooltipFit(element: HTMLElement, placement: string): void {
  // Measure unshifted, otherwise each run compounds the previous shift.
  element.style.setProperty('--wu-tooltip--ShiftX', '0px');
  element.style.setProperty('--wu-tooltip--ShiftY', '0px');
  element.style.setProperty('--wu-tooltip--ArrowShiftX', '0px');
  element.style.setProperty('--wu-tooltip--ArrowShiftY', '0px');
  element.style.removeProperty('max-inline-size');

  const available = window.innerWidth - EDGE * 2;
  if (element.getBoundingClientRect().width > available) {
    element.style.maxInlineSize = `${available}px`;
  }

  const rect = element.getBoundingClientRect();
  let shiftX = 0;
  let shiftY = 0;

  if (rect.left < EDGE) {
    shiftX = EDGE - rect.left;
  } else if (rect.right > window.innerWidth - EDGE) {
    shiftX = window.innerWidth - EDGE - rect.right;
  }

  if (rect.top < EDGE) {
    shiftY = EDGE - rect.top;
  } else if (rect.bottom > window.innerHeight - EDGE) {
    shiftY = window.innerHeight - EDGE - rect.bottom;
  }

  if (!shiftX && !shiftY) return;

  element.style.setProperty('--wu-tooltip--ShiftX', `${shiftX}px`);
  element.style.setProperty('--wu-tooltip--ShiftY', `${shiftY}px`);

  // The arrow travels back, but never past the rounded corner.
  const horizontal = placement === 'left' || placement === 'right';
  const limit = Math.max(0, (horizontal ? rect.height : rect.width) / 2 - ARROW_INSET);
  const clamp = (value: number) => Math.max(-limit, Math.min(limit, -value));
  element.style.setProperty('--wu-tooltip--ArrowShiftX', `${horizontal ? 0 : clamp(shiftX)}px`);
  element.style.setProperty('--wu-tooltip--ArrowShiftY', `${horizontal ? clamp(shiftY) : 0}px`);
}
