/** Circular avatar: the photo when there is one, otherwise initials on a tinted background (per the design system). */
export function Avatar({
  src,
  firstName,
  lastName,
  size = 40,
  className = "",
}: {
  src?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  size?: number;
  className?: string;
}) {
  const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""}`.toUpperCase() || "?";
  // Stable tint per person so the same colleague always gets the same colour.
  const tints = ["bg-primary-fixed text-on-primary-fixed", "bg-secondary-fixed text-on-secondary-fixed", "bg-tertiary-fixed text-on-tertiary-fixed", "bg-surface-container-highest text-on-surface"];
  const tint = tints[(initials.charCodeAt(0) + (initials.charCodeAt(1) || 0)) % tints.length];
  const style = { width: size, height: size, fontSize: Math.max(11, size * 0.38) };

  if (src) {
     
    return <img src={src} alt="" style={style} className={`shrink-0 rounded-full object-cover ${className}`} />;
  }
  return (
    <span aria-hidden style={style} className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${tint} ${className}`}>
      {initials}
    </span>
  );
}
