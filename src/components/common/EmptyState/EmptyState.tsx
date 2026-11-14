import React from "react";
import { FolderSearch } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ElementType;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = "No records found",
  description = "There is no data matching your criteria at this moment.",
  icon: Icon = FolderSearch,
  action,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center rounded-xl bg-[#2A1A50]/40 border border-[#362168]/70 border-dashed my-4",
        className
      )}
    >
      <div className="p-3 rounded-full bg-[#1F1142] text-slate-400 border border-[#362168] mb-4">
        <Icon className="w-8 h-8 text-[#A78BFA]" />
      </div>
      <h3 className="text-base font-semibold text-white tracking-tight mb-1">
        {title}
      </h3>
      <p className="text-sm text-slate-400 max-w-sm mb-5 leading-normal">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
};

export default EmptyState;
