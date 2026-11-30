import { PointerEvent } from "react";

export const ripple = (event: PointerEvent<HTMLElement>) => {
  if (event.button !== 0) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const target = event.currentTarget;
  if (target.matches(":disabled, [aria-disabled='true'], [data-disabled]")) {
    return;
  }

  const rect = target.getBoundingClientRect();
  const style = getComputedStyle(target);

  const overlay = document.createElement("span");
  Object.assign(overlay.style, {
    position: "fixed",
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: style.borderRadius,
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: "2147483000",
    color: style.color,
  });

  const size = Math.hypot(rect.width, rect.height) * 2;
  const wave = document.createElement("span");
  Object.assign(wave.style, {
    position: "absolute",
    left: `${event.clientX - rect.left - size / 2}px`,
    top: `${event.clientY - rect.top - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "9999px",
    background: "currentColor",
    opacity: "0",
  });
  overlay.appendChild(wave);
  document.body.appendChild(overlay);

  const animation = wave.animate(
    [
      { transform: "scale(0)", opacity: 0.3 },
      { transform: "scale(1)", opacity: 0 },
    ],
    { duration: 600, easing: "ease-out" },
  );
  animation.onfinish = () => overlay.remove();
  animation.oncancel = () => overlay.remove();
};
