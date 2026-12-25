import Reveal from "@/components/motion/Reveal";
import Words from "@/components/motion/Words";
import OrnamentDivider from "@/components/ornaments/OrnamentDivider";

/** Shared section heading: small line, title, ornament, intro. */
export default function SectionHeading({ id, kicker, title, subtitle, className = "" }) {
  return (
    <Reveal className={`mx-auto max-w-3xl text-center ${className}`}>
      {kicker && (
        <p className="font-title text-lead font-medium text-royal"><Words>{kicker}</Words></p>
      )}
      <h2 id={id} className="mt-2 text-title font-semibold text-maroon">
        <Words>{title}</Words>
      </h2>
      <div data-draw>
        <OrnamentDivider className="mx-auto mt-5 w-64 md:w-80" />
      </div>
      {subtitle && (
        <p className="mx-auto mt-6 max-w-2xl text-lead text-royal"><Words>{subtitle}</Words></p>
      )}
    </Reveal>
  );
}
