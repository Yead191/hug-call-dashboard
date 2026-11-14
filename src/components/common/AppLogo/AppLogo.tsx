import React from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/routes/routePaths";
import { cn } from "@/lib/utils";

export interface AppLogoProps {
  className?: string;
  iconOnly?: boolean;
  linkToDashboard?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  orientation?: "horizontal" | "vertical";
  title?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  className = "",
  iconOnly = false,
  linkToDashboard = true,
  size = "md",
  orientation = "horizontal",
  title = "HugCall",
}) => {
  const iconSizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: orientation === "vertical" ? "w-12 h-12" : "w-10 h-10",
    xl: "w-16 h-16",
  }[size];

  const textSizeClasses = {
    sm: "text-base font-bold",
    md: "text-xl font-bold",
    lg: "text-2xl font-extrabold",
    xl: "text-3xl font-extrabold",
  }[size];

  const isVertical = orientation === "vertical";

  const content = (
    <div
      className={cn(
        isVertical
          ? "flex flex-col items-center justify-center gap-2 text-center"
          : "inline-flex items-center gap-2.5",
        "select-none",
        className
      )}
    >
      {/* Favicon Icon */}
      <div className="relative flex items-center justify-center shrink-0">
        <img
          src="/favicon.png"
          alt={title}
          className={cn(
            iconSizeClasses,
            "object-contain",
            isVertical
              ? "drop-shadow-[0_0_16px_rgba(255,255,255,0.25)]"
              : "drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]"
          )}
        />
      </div>

      {/* Brand Title (Pure White Text) */}
      {!iconOnly && (
        <div className="flex items-center justify-center leading-none">
          <span className={cn("tracking-tight text-white font-bold", textSizeClasses)}>
            {title}
          </span>
        </div>
      )}
    </div>
  );

  if (linkToDashboard) {
    return (
      <Link to={ROUTES.DASHBOARD} className="inline-flex items-center hover:opacity-90 transition-opacity">
        {content}
      </Link>
    );
  }

  return content;
};

export default AppLogo;
