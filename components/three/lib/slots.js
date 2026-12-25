/**
 * Where things are on the page, for the 3D stage.
 * Slots (`data-stage-slot`) are boxes that a model fills and scrolls with.
 * Tracks (`data-track`) are tall sections whose content stays pinned.
 */

const slots = new Map();
const tracks = new Map();

export function measureSlots() {
  const scroll = window.scrollY;
  slots.clear();
  tracks.clear();
  /* offset* ignores running CSS transforms, unlike getBoundingClientRect. */
  const box = (element) => {
    let left = 0;
    let top = 0;
    for (let node = element; node; node = node.offsetParent) {
      left += node.offsetLeft;
      top += node.offsetTop;
    }
    return { left, top, width: element.offsetWidth, height: element.offsetHeight };
  };
  document.querySelectorAll("[data-stage-slot]").forEach((element) => {
    slots.set(element.dataset.stageSlot, box(element));
  });
  document.querySelectorAll("[data-track]").forEach((element) => {
    const { top, height } = element.getBoundingClientRect();
    tracks.set(element.dataset.track, { top: top + scroll, height });
  });
}

export const getSlot = (name) => slots.get(name);

/**
 * `enter` 0→1 while the track rises into view, `exit` 0→1 while it leaves, and
 * `offset` is how far, in screens, its pinned content sits below centre.
 */
export function readTrack(name, screenHeight) {
  const track = tracks.get(name);
  if (!track) return null;
  const { scrollY } = window;
  const end = track.top + Math.max(0, track.height - screenHeight);
  const below = (track.top - scrollY) / screenHeight;
  const above = (scrollY - end) / screenHeight;
  return {
    enter: Math.min(1, Math.max(0, 1 - below)),
    exit: Math.min(1, Math.max(0, above)),
    offset: Math.max(0, below) - Math.max(0, above),
    visible: below < 1.05 && above < 1.05,
  };
}

export function watchSlots() {
  measureSlots();
  const observer = new ResizeObserver(measureSlots);
  observer.observe(document.body);
  window.addEventListener("resize", measureSlots);
  document.fonts?.ready.then(measureSlots);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", measureSlots);
    slots.clear();
    tracks.clear();
  };
}
