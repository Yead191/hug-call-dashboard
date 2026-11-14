import React from "react";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
  showTitle?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  actions,
  className,
  showTitle = false,
}) => {
  // If no description, no actions, and title is hidden inside pages, render nothing
  if (!description && !actions && !showTitle) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-center md:justify-between gap-3 pb-4",
        className
      )}
    >
      <div className="space-y-0.5">
        {showTitle && title && (
          <h1 className="text-xl font-bold tracking-tight text-white md:text-2xl">
            {title}
          </h1>
        )}
        {description && (
          <p className="text-xs text-slate-400 font-normal leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-3 shrink-0 flex-wrap md:ml-auto">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;
