import React from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "@/routes/routePaths";

export interface AppLogoProps {
  className?: string;
  iconOnly?: boolean;
  linkToDashboard?: boolean;
  size?: "sm" | "md" | "lg";
  title?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  className = "",
  iconOnly = false,
  linkToDashboard = true,
  size = "md",
  title = "HugCall",
}) => {
  const iconSizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-10 h-10",
  }[size];

  const textSizeClasses = {
    sm: "text-base font-bold",
    md: "text-xl font-bold",
    lg: "text-2xl font-extrabold",
  }[size];

  const content = (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative flex items-center justify-center shrink-0">
        <img
          src="/favicon.png"
          alt={title}
          className={`${iconSizeClasses} object-contain drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]`}
        />
      </div>

      {!iconOnly && (
        <div className="flex items-center leading-none">
          <span className={`tracking-tight text-white font-bold ${textSizeClasses}`}>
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
