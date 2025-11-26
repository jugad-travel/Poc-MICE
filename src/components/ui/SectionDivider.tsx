import React from "react";
import { cn } from "@/lib/utils";

interface SectionDividerProps {
  className?: string;
  variant?: "default" | "subtle" | "gradient";
}

export default function SectionDivider({ 
  className, 
  variant = "default" 
}: SectionDividerProps) {
  const variants = {
    default: "h-px bg-gradient-to-r from-transparent via-border to-transparent",
    subtle: "h-px bg-border/50",
    gradient: "h-px bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20"
  };

  return (
    <div className={cn("w-full my-16", className)}>
      <div className={cn(variants[variant])} />
    </div>
  );
}
