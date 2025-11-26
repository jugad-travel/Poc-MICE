"use client";

import React, { useState, useEffect } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface TableOfContentsItem {
  id: string;
  label: string;
  level: number;
}

interface TableOfContentsProps {
  items: TableOfContentsItem[];
  className?: string;
}

export default function TableOfContents({ items, className }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -80% 0px" }
    );

    items.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [items]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav className={cn("space-y-2", className)}>
      <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-4">
        Table des matières
      </h3>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <button
              onClick={() => scrollToSection(item.id)}
              className={cn(
                "flex items-center w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 hover:bg-accent/50",
                activeId === item.id
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:text-foreground"
              )}
              style={{ paddingLeft: `${item.level * 12 + 12}px` }}
            >
              <ChevronRight 
                size={12} 
                className={cn(
                  "mr-2 transition-transform duration-200",
                  activeId === item.id ? "rotate-90" : "rotate-0"
                )} 
              />
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
