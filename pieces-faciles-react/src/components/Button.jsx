/**
 * PF / Bouton — variantes Primaire (fond violet) et Secondaire (contour).
 * Cible tactile 48 px.
 */
export default function Button({
  variant = "primary",
  as: Tag = "button",
  className = "",
  children,
  ...props
}) {
  const extra = Tag === "button" && !props.type ? { type: "button" } : {};
  return (
    <Tag className={`pf-btn pf-btn--${variant} ${className}`} {...extra} {...props}>
      {children}
    </Tag>
  );
}
