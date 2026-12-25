/** Time left until the wedding, shared by the 3D arches and the page. */
import { toIndianTimestamp } from "@/lib/gujarati";
import siteContent from "@/lib/siteContent";

const { date, time } = siteContent.wedding;

/** Without a date the arches run a labelled sample count instead. */
export const isSample = !toIndianTimestamp(date, time);

let sampleEnd;

export function timeLeft() {
  sampleEnd ??= Date.now() + ((45 * 24 + 6) * 60 + 43) * 60000 + 20000;
  const target = toIndianTimestamp(date, time) ?? sampleEnd;
  const seconds = Math.max(0, Math.floor((target - Date.now()) / 1000));
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
}
