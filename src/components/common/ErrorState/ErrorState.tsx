import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Failed to load data",
  message = "An error occurred while fetching data from the service. Please try again.",
  onRetry,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center rounded-xl bg-rose-950/20 border border-rose-800/40 my-4",
        className
      )}
    >
      <div className="p-3 rounded-full bg-rose-900/30 text-rose-400 border border-rose-800/50 mb-4">
        <AlertCircle className="w-8 h-8 text-rose-400" />
      </div>
      <h3 className="text-base font-semibold text-white tracking-tight mb-1">
        {title}
      </h3>
      <p className="text-sm text-slate-300 max-w-sm mb-5 leading-normal">
        {message}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          type="button"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2A1A50] text-[#6DF8FB] hover:bg-[#362168] border border-[#362168] text-sm font-medium transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Request
        </button>
      )}
    </div>
  );
};

export default ErrorState;
