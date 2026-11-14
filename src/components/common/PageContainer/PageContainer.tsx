import React from "react";
import { cn } from "@/lib/utils";

export interface PageContainerProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: "default" | "full" | "narrow";
}

export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  className,
  maxWidth = "default",
}) => {
  const maxWidthClasses = {
    default: "max-w-7xl",
    full: "max-w-full",
    narrow: "max-w-4xl",
  }[maxWidth];

  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6",
        maxWidthClasses,
        className
      )}
    >
      {children}
    </div>
  );
};

export default PageContainer;
