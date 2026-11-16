import React, { useState } from "react";
import { formatNumber } from "@/lib/formatters";

export interface DiamondAmountProps {
  amount: number;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  showExact?: boolean;
  prefix?: string;
}

export const DiamondAmount: React.FC<DiamondAmountProps> = ({
  amount,
  size = "md",
  className = "",
  showExact = false,
  prefix = "",
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  // Format compact representation
  const formatCompact = (val: number): string => {
    if (Math.abs(val) >= 1_000_000) {
      return (val / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
    }
    if (Math.abs(val) >= 1_000) {
      return (val / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
    }
    return val.toLocaleString();
  };

  const displayText = showExact ? formatNumber(amount) : formatCompact(amount);
  const fullFormatted = `${formatNumber(amount)} Diamonds`;

  const sizeClasses = {
    xs: {
      text: "text-[11px] font-bold",
      icon: "w-3 h-3",
      gap: "gap-1",
    },
    sm: {
      text: "text-xs font-bold",
      icon: "w-3.5 h-3.5",
      gap: "gap-1",
    },
    md: {
      text: "text-sm font-bold",
      icon: "w-4 h-4",
      gap: "gap-1.5",
    },
    lg: {
      text: "text-base font-bold",
      icon: "w-5 h-5",
      gap: "gap-1.5",
    },
    xl: {
      text: "text-xl sm:text-2xl font-bold",
      icon: "w-6 h-6",
      gap: "gap-2",
    },
  }[size];

  return (
    <div
      className="relative inline-flex items-center select-none"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <span
        className={`inline-flex items-center ${sizeClasses.gap} text-white tracking-tight ${sizeClasses.text} ${className}`}
      >
        <img
          src="/images/diamond.png"
          alt="Diamond"
          className={`${sizeClasses.icon} object-contain shrink-0 drop-shadow-[0_2px_4px_rgba(30,144,255,0.4)]`}
          loading="lazy"
        />
        <span>
          {prefix}
          {displayText}
        </span>
      </span>

      {/* Floating Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-[#130538] border border-[#362168] rounded-lg shadow-2xl text-[11px] font-bold text-[#6DF8FB] whitespace-nowrap z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center gap-1.5">
            <img src="/images/diamond.png" alt="" className="w-3 h-3 object-contain" />
            <span>{fullFormatted}</span>
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-[#130538]" />
        </div>
      )}
    </div>
  );
};

export default DiamondAmount;
