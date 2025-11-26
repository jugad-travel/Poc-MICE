"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export interface ButtonGroupOption {
  text: string;
  value: string;
  icon?: React.ElementType;
  description?: string;
  conditionalContent?: React.ReactNode;
}

interface ButtonGroupProps {
  options: ButtonGroupOption[];
  value?: string;
  onValueChange: (value: string) => void;
  variant?: "default" | "outline" | "secondary";
  size?: "default" | "sm" | "lg";
  className?: string;
  disabled?: boolean;
  multiSelect?: boolean;
  selectedValues?: string[];
}

export function ButtonGroup({
  options,
  value,
  onValueChange,
  variant = "outline",
  size = "default",
  className,
  disabled = false,
  multiSelect = false,
  selectedValues = [],
}: ButtonGroupProps) {
  const handleOptionClick = (optionValue: string) => {
    if (disabled) return;

    if (multiSelect) {
      const newValues = selectedValues.includes(optionValue)
        ? selectedValues.filter((v) => v !== optionValue)
        : [...selectedValues, optionValue];
      onValueChange(optionValue);
    } else {
      onValueChange(optionValue);
    }
  };

  const isSelected = (optionValue: string) => {
    if (multiSelect) {
      return selectedValues.includes(optionValue);
    }
    return value === optionValue;
  };

  return (
    <div className={cn("space-y-3", className)}>
      {options.map((option) => {
        const Icon = option.icon;
        const selected = isSelected(option.value);

        return (
          <div key={option.value} className="space-y-0">
            <Button
              type="button"
              variant={selected ? "default" : variant}
              size={size}
              onClick={() => handleOptionClick(option.value)}
              disabled={disabled}
              className={cn(
                "w-full justify-start text-left h-auto py-3 px-4 transition-colors duration-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-900",
                "min-h-[3rem] sm:min-h-[2.5rem]",
                selected && "ring-2 ring-primary ring-offset-2",
                option.description && "flex-col items-start space-y-2"
              )}
            >
              <div className="flex items-start space-x-3 w-full">
                {Icon && <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />}
                <div className="flex-1 text-left min-w-0">
                  <div className="font-medium text-sm sm:text-base break-words leading-snug text-wrap-safari">
                    {option.text}
                  </div>
                  {option.description && (
                    <div className="text-xs sm:text-sm text-muted-foreground mt-1 break-words leading-relaxed text-wrap-safari">
                      {option.description}
                    </div>
                  )}
                </div>
              </div>
            </Button>

            {/* Contenu conditionnel sous le bouton sélectionné */}
            {selected && option.conditionalContent && (
              <div className="animate-in slide-in-from-top-2 duration-150 ease-out">
                {option.conditionalContent}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
