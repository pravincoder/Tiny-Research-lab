interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  as?: "h1" | "h2" | "h3";
  dark?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  as = "h2",
  dark = false,
  className = "",
}: SectionHeadingProps) {
  const Tag = as;

  return (
    <div className={`max-w-3xl ${className}`}>
      {eyebrow ? (
        <p
          className={`font-mono text-xs font-medium uppercase tracking-[0.16em] ${
            dark ? "text-teal" : "text-violet"
          }`}
        >
          {eyebrow}
        </p>
      ) : null}
      <Tag
        className={`mt-2 font-heading font-semibold tracking-tight ${
          as === "h1"
            ? "text-3xl sm:text-4xl lg:text-5xl leading-[1.12]"
            : "text-2xl sm:text-3xl leading-[1.2]"
        } ${dark ? "text-white" : "text-navy"}`}
      >
        {title}
      </Tag>
      {description ? (
        <p
          className={`mt-3 text-base sm:text-lg leading-relaxed ${
            dark ? "text-slate-muted" : "text-ink-secondary"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
