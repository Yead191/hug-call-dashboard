import React from "react";
import { Loader2 } from "lucide-react";

export interface PageLoaderProps {
  message?: string;
  className?: string;
}

export const PageLoader: React.FC<PageLoaderProps> = ({
  message = "Loading platform...",
  className = "",
}) => {
  return (
    <div
      className={`min-h-[50vh] flex flex-col items-center justify-center p-6 text-center ${className}`}
    >
      <div className="relative flex items-center justify-center mb-4">
        <div className="w-12 h-12 rounded-full border-2 border-[#362168] border-t-[#6DF8FB] animate-spin" />
        <Loader2 className="w-6 h-6 text-[#6DF8FB] animate-spin absolute" />
      </div>
      <p className="text-sm font-medium text-slate-300 tracking-wide">{message}</p>
    </div>
  );
};

export default PageLoader;
