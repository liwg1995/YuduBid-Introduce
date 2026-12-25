import { playFireworks } from "./fireworks.js";

const GREETING_EXIT_MS = 1450;

// Clone only the illustration, so the page stays clear while the greeting folds away.
function animateGreetingToDock(dialog, dock) {
  const source = dialog.querySelector(".zodiac-traveller .zodiac-sprite, .festival-stage > .festival-art");
  const target = dock.querySelector(".zodiac-sprite, .festival-art");
  let flight;
  const previousVisibility = dock.style.visibility;
  dock.style.visibility = "hidden";
  dock.hidden = false;
  if (source && target) {
    const start = source.getBoundingClientRect();
    const end = target.getBoundingClientRect();
    if (start.width > 0 && end.width > 0) {
      flight = document.createElement("div");
      flight.className = "greeting-flight";
      flight.setAttribute("aria-hidden", "true");
      flight.style.cssText = `position:fixed;left:${start.left}px;top:${start.top}px;width:${start.width}px;height:${start.height}px;z-index:46;pointer-events:none;transform-origin:center`;
      const clone = source.cloneNode(true);
      clone.style.cssText += ";width:100%;height:100%;animation:none;transform:none;object-fit:contain";
      flight.append(clone);
      document.body.append(flight);
      const x = end.left + end.width / 2 - start.left - start.width / 2;
      const y = end.top + end.height / 2 - start.top - start.height / 2;
      const scale = target.offsetWidth / start.width;
      flight.animate([
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
        { offset: .5, transform: `translate(${x * .55}px,${y * .45 - 24}px) scale(${.55 + scale * .45}) rotate(-5deg)`, opacity: 1 },
        { transform: `translate(${x}px,${y}px) scale(${scale}) rotate(-12deg)`, opacity: 1 }
      ], { duration: 1350, easing: "cubic-bezier(.3,.05,.18,1)", fill: "forwards" });
    }
  }
  // Release the native modal and scroll lock in this click, not at the end
  // of the flight. The closed dialog is painted only for its short fade.
  dialog.setAttribute("aria-busy", "true");
  dialog.close();
  dialog.inert = true;
  const fade = dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 380, easing: "ease-out", fill: "forwards"
  });
  fade.onfinish = () => { dialog.removeAttribute("aria-busy"); };
  return () => {
    fade.cancel();
    flight?.remove();
    dock.style.visibility = previousVisibility;
    dialog.removeAttribute("aria-busy");
    dialog.inert = false;
  };
}

// The home page and guides share the same dismissal and replay behavior.
export function mountGreeting({ dialog, dock, accept, replay, storageKey, theme, artwork }) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let timer, stopFireworks, cancelExit;
  document.body.append(dock, dialog);

  function completeExit(celebrate = false) {
    clearTimeout(timer);
    document.removeEventListener("keydown", onEscape);
    cancelExit?.();
    cancelExit = null;
    dock.hidden = false;
    if (celebrate) stopFireworks = playFireworks(theme);
  }

  function onEscape(event) {
    if (event.key === "Escape") completeExit();
  }

  function finish(animate = true) {
    if (!dialog.open) return;
    clearTimeout(timer);
    stopFireworks?.();
    stopFireworks = null;
    try { sessionStorage.setItem(storageKey, "seen"); } catch { /* Storage is optional. */ }
    if (!animate || motion.matches) {
      dock.hidden = false;
      dialog.close();
      return;
    }
    cancelExit = animateGreetingToDock(dialog, dock);
    document.addEventListener("keydown", onEscape);
    timer = setTimeout(() => completeExit(true), GREETING_EXIT_MS);
  }

  function play() {
    if (dialog.open || cancelExit) return;
    stopFireworks?.();
    dock.hidden = true;
    dialog.showModal();
    dialog.scrollTop = 0;
    stopFireworks = playFireworks(theme, dialog);
    timer = setTimeout(() => finish(), 9600);
  }

  function onMotionChange() {
    if (!motion.matches) return;
    if (dialog.open) finish(false);
    else if (cancelExit) completeExit();
    else stopFireworks?.();
  }
  replay.addEventListener("click", play);
  accept.addEventListener("click", () => finish());
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); finish(false); });
  motion.addEventListener("change", onMotionChange);

  const asset = new Image();
  asset.onload = () => {
    let seen = false;
    try { seen = sessionStorage.getItem(storageKey) === "seen"; } catch { /* Private browsing. */ }
    if (seen || motion.matches) dock.hidden = false;
    else play();
  };
  asset.src = artwork;

  return () => {
    clearTimeout(timer);
    asset.onload = null;
    document.removeEventListener("keydown", onEscape);
    motion.removeEventListener("change", onMotionChange);
    cancelExit?.();
    stopFireworks?.();
    if (dialog.open) dialog.close();
    dialog.remove();
    dock.remove();
  };
}
