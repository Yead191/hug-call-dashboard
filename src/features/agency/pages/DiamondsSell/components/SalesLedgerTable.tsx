import React, { useState, useMemo } from "react";
import {
  Search,
  Download,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import {
  AgencySaleRecord,
  PAYMENT_METHOD_LABEL,
  RecipientType,
} from "../types/diamondSales.types";
import { DiamondAmount } from "@/components/common/DiamondAmount";
import { formatBdt } from "@/features/diamond-packages";

interface SalesLedgerTableProps {
  sales: AgencySaleRecord[];
}

export const SalesLedgerTable: React.FC<SalesLedgerTableProps> = ({ sales }) => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<RecipientType | "ALL">("ALL");

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      if (typeFilter !== "ALL" && sale.recipientType !== typeFilter) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        sale.reference.toLowerCase().includes(q) ||
        sale.recipientName.toLowerCase().includes(q) ||
        sale.recipientUsername.toLowerCase().includes(q) ||
        sale.recipientCode.toLowerCase().includes(q)
      );
    });
  }, [sales, search, typeFilter]);

  const handleExportCsv = () => {
    const headers = [
      "Reference",
      "Date",
      "Recipient Name",
      "Recipient Username",
      "Recipient Type",
      "Diamonds",
      "Selling Price BDT",
      "Wholesale Cost BDT",
      "Profit BDT",
      "Payment Channel",
      "Note",
    ];

    const rows = filteredSales.map((s) => [
      s.reference,
      new Date(s.createdAt).toISOString(),
      `"${s.recipientName}"`,
      s.recipientUsername,
      s.recipientType,
      s.diamonds,
      s.sellingPriceBdt,
      s.wholesaleCostBdt,
      s.profitBdt,
      s.paymentMethod,
      `"${(s.note || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `diamond_sales_ledger_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Sales ledger exported to CSV!");
  };

  return (
    <div className="space-y-3">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, recipient name or handle..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#6DF8FB]"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Recipient Filter Pills */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#130538] border border-[#362168] text-xs">
            <button
              onClick={() => setTypeFilter("ALL")}
              className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                typeFilter === "ALL"
                  ? "bg-[#6DF8FB] text-[#130538] font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              All Sales ({sales.length})
            </button>
            <button
              onClick={() => setTypeFilter("HOST")}
              className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                typeFilter === "HOST"
                  ? "bg-[#6DF8FB] text-[#130538] font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Hosts
            </button>
            <button
              onClick={() => setTypeFilter("USER")}
              className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                typeFilter === "USER"
                  ? "bg-[#6DF8FB] text-[#130538] font-bold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Users
            </button>
          </div>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1F1142] border border-[#362168] text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#1F1142] border border-[#362168] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#362168] bg-[#130538]/70 text-slate-400 font-bold uppercase text-[10px] tracking-wider select-none">
                <th className="py-2.5 px-3.5">Ref / Date</th>
                <th className="py-2.5 px-3.5">Recipient</th>
                <th className="py-2.5 px-3.5">Diamonds</th>
                <th className="py-2.5 px-3.5">Selling Price</th>
                <th className="py-2.5 px-3.5">Agency Margin</th>
                <th className="py-2.5 px-3.5">Payment Method</th>
                <th className="py-2.5 px-3.5">Note</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#362168]/50">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No diamond sales match your query. Click "Transfer" above to distribute diamonds.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-[#2A1A50]/40 transition-colors">
                    {/* Ref & Date */}
                    <td className="py-2.5 px-3.5">
                      <div className="font-mono font-bold text-white text-[11px]">
                        {sale.reference}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(sale.createdAt).toLocaleDateString([], {
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        ·{" "}
                        {new Date(sale.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </td>

                    {/* Recipient */}
                    <td className="py-2.5 px-3.5">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={sale.recipientAvatar}
                          alt=""
                          className="w-8 h-8 rounded-xl object-cover border border-[#362168]"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-white truncate">
                              {sale.recipientName}
                            </span>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                sale.recipientType === "HOST"
                                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                  : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                              }`}
                            >
                              {sale.recipientType}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            @{sale.recipientUsername} · {sale.recipientCode}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Diamonds */}
                    <td className="py-2.5 px-3.5">
                      <DiamondAmount amount={sale.diamonds} size="sm" showExact />
                    </td>

                    {/* Selling Price */}
                    <td className="py-2.5 px-3.5">
                      <div className="font-bold text-white">
                        {formatBdt(sale.sellingPriceBdt)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Cost: {formatBdt(sale.wholesaleCostBdt)}
                      </div>
                    </td>

                    {/* Margin */}
                    <td className="py-2.5 px-3.5">
                      {sale.profitBdt > 0 ? (
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[#22c55e] text-xs font-bold">
                          <TrendingUp className="w-3 h-3" />
                          <span>+{formatBdt(sale.profitBdt)}</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          ৳0 (Incentive)
                        </span>
                      )}
                    </td>

                    {/* Channel */}
                    <td className="py-2.5 px-3.5">
                      <span className="text-[11px] text-slate-300 bg-[#130538] px-2 py-0.5 rounded border border-[#362168]">
                        {PAYMENT_METHOD_LABEL[sale.paymentMethod]}
                      </span>
                    </td>

                    {/* Note */}
                    <td className="py-2.5 px-3.5 text-slate-400 max-w-[160px] truncate">
                      {sale.note || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
