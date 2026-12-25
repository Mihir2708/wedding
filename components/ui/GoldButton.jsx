/**
 * GoldButton: pill button in maroon with a gold inlay ("primary"), solid gold ("gilded") or gold outline ("outline").
 * Renders a link when `href` is given. Set `external` to open a new tab.
 */

const base =
  "inline-flex items-center justify-center gap-3 rounded-full text-center font-title font-semibold transition duration-300 ease-royal motion-safe:hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50";

const variants = {
  primary:
    "bg-maroon text-ivory shadow-[inset_0_0_0_2px_var(--color-maroon),inset_0_0_0_3px_var(--color-gold-light),0_12px_28px_-12px_rgb(120_30_41/0.65)] hover:brightness-115",
  gilded:
    "bg-linear-to-b from-[#fff0c4] via-gold-light to-gold text-maroon shadow-[0_8px_22px_-8px_rgb(0_0_0/0.7)] hover:brightness-108",
  outline:
    "border border-gold bg-ivory/80 text-maroon hover:border-maroon hover:bg-ivory",
};

const sizes = {
  sm: "min-h-11 px-5 py-1.5 text-label",
  md: "min-h-13 px-8 py-2.5 text-lead",
};

export default function GoldButton({
  variant = "primary",
  size = "md",
  href,
  external = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;

  if (href) {
    const target = external
      ? { target: "_blank", rel: "noopener noreferrer" }
      : null;
    return (
      <a href={href} className={classes} {...target} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
