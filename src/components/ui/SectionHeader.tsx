"use client";

type Props = {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  contrast?: boolean; // si true, passe en blanc + drop shadow
  className?: string;
};

export default function SectionHeader({
  title,
  subtitle,
  align = "center",
  contrast = false,
  className,
}: Props) {
  return (
    <div
      className={`mb-8 ${align === "center" ? "text-center" : "text-left"} ${
        className ?? ""
      }`}
    >
      <h2
        className={`text-2xl md:text-3xl font-display font-bold tracking-tight font-heading ${
          contrast ? "text-white drop-shadow-2xl" : "text-primary"
        }`}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          className={`${
            contrast ? "text-white/80 drop-shadow" : "text-muted-foreground"
          } mt-3 font-heading`}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
