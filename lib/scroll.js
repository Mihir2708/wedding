/** Access to the one Lenis instance, so menus and scenes can steer scrolling. */

let lenis = null;

export const setScroller = (instance) => {
  lenis = instance;
};

export const pauseScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();

/** Glides to a page position in pixels. Jumps when reduced motion is asked for. */
export function glideTo(top, duration = 1.4) {
  if (lenis) lenis.scrollTo(top, { duration });
  else window.scrollTo({ top });
}

/** Glides to a point of a pinned track, given as 0 to 1. */
export function glideToTrack(name, progress, duration) {
  const track = document.querySelector(`[data-track="${name}"]`);
  if (!track) return;
  const top = track.getBoundingClientRect().top + window.scrollY;
  glideTo(top + (track.offsetHeight - window.innerHeight) * progress, duration);
}
