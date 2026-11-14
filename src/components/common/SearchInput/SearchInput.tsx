import React, { useState, useEffect } from "react";
import { Search, X } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { cn } from "@/lib/utils";

export interface SearchInputProps {
  value?: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  debounceMs?: number;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value: controlledValue = "",
  onChange,
  placeholder = "Search records...",
  className,
  debounceMs = 300,
}) => {
  const [searchTerm, setSearchTerm] = useState(controlledValue);
  const debouncedTerm = useDebounce(searchTerm, debounceMs);

  useEffect(() => {
    onChange(debouncedTerm);
  }, [debouncedTerm, onChange]);

  return (
    <div className={cn("relative flex items-center min-w-[220px] max-w-sm", className)}>
      <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 rounded-lg bg-[#1F1142] border border-[#362168] text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#6DF8FB] focus:ring-1 focus:ring-[#6DF8FB] transition-all"
      />
      {searchTerm && (
        <button
          type="button"
          onClick={() => setSearchTerm("")}
          className="absolute right-2.5 text-slate-400 hover:text-white p-0.5 rounded cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default SearchInput;
