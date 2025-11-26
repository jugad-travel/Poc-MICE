"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SwipeableCardsProps {
  children: React.ReactNode;
  className?: string;
}

export default function SwipeableCards({
  children,
  className,
}: SwipeableCardsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleCards, setVisibleCards] = useState(3);

  // Compter le nombre d'enfants
  const childrenArray = Array.isArray(children) ? children : [children];
  const totalCards = childrenArray.length;

  // Nombre de cartes visibles selon l'écran
  const getVisibleCards = () => {
    if (typeof window === "undefined") return 3; // SSR fallback
    if (window.innerWidth >= 1024) return 3; // lg: 3 cards
    if (window.innerWidth >= 768) return 2; // md: 2 cards
    return 1; // mobile: 1 card
  };

  useEffect(() => {
    const updateVisibleCards = () => {
      setVisibleCards(getVisibleCards());
      setCurrentIndex(0); // Reset position when screen size changes
    };

    updateVisibleCards();
    window.addEventListener("resize", updateVisibleCards);
    return () => window.removeEventListener("resize", updateVisibleCards);
  }, []);

  const needsNavigation = totalCards > visibleCards;
  const maxIndex = Math.max(0, totalCards - visibleCards);

  const nextCard = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const prevCard = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  if (totalCards === 0) return null;

  return (
    <div className={className}>
      {/* Navigation */}
      {needsNavigation && (
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={prevCard}
            disabled={currentIndex === 0}
            className="h-8 w-8 p-0"
          >
            <ChevronLeft size={16} />
          </Button>

          <div className="flex space-x-2">
            {Array.from({ length: maxIndex + 1 }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? "bg-primary"
                    : "bg-muted hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={nextCard}
            disabled={currentIndex === maxIndex}
            className="h-8 w-8 p-0"
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      )}

      {/* Conteneur des cartes */}
      <div className="relative overflow-hidden">
        <div
          className="flex gap-6 transition-transform duration-300 ease-in-out my-4"
          style={{
            transform: `translateX(calc(-${currentIndex} * (100% / ${visibleCards} + ${
              24 / visibleCards
            }px)))`,
          }}
        >
          {childrenArray.map((child, index) => (
            <div
              key={index}
              className="flex-shrink-0"
              style={{
                width:
                  visibleCards === 1
                    ? "100%"
                    : `calc(${100 / visibleCards}% - ${
                        ((visibleCards - 1) * 24) / visibleCards
                      }px)`,
              }}
            >
              {child}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
