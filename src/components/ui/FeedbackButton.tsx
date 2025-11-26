"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeedbackButtonProps {
  children: React.ReactNode;
  onClick?: () => void | Promise<void>;
  variant?: "default" | "outline" | "secondary";
  size?: "default" | "sm" | "lg" | "xl" | "icon";
  className?: string;
  successMessage?: string;
  loadingMessage?: string;
}

export default function FeedbackButton({
  children,
  onClick,
  variant = "default",
  size = "default",
  className,
  successMessage = "Succès !",
  loadingMessage = "Chargement...",
}: FeedbackButtonProps) {
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");

  const handleClick = async () => {
    if (!onClick) return;
    
    setState("loading");
    try {
      await onClick();
      setState("success");
      setTimeout(() => setState("idle"), 2000);
    } catch (error) {
      setState("idle");
    }
  };

  const getButtonContent = () => {
    switch (state) {
      case "loading":
        return (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {loadingMessage}
          </>
        );
      case "success":
        return (
          <>
            <Check className="mr-2 h-4 w-4" />
            {successMessage}
          </>
        );
      default:
        return children;
    }
  };

  const getButtonVariant = () => {
    if (state === "success") return "secondary";
    return variant;
  };

  return (
    <Button
      variant={getButtonVariant()}
      size={size}
      onClick={handleClick}
      disabled={state === "loading"}
      className={cn(
        "transition-all duration-200",
        state === "success" && "bg-green-500 hover:bg-green-600",
        className
      )}
    >
      {getButtonContent()}
    </Button>
  );
}
