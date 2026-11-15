import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface DailyRevenuePoint {
  day: string;
  revenue: number;
}

export interface RevenueStreamCategory {
  name: string;
  value: number;
  color: string;
  percentage: string;
}

const DEFAULT_DAILY_REVENUE: DailyRevenuePoint[] = [
  { day: "Sat", revenue: 55000 },
  { day: "Sun", revenue: 35000 },
  { day: "Mon", revenue: 21000 },
  { day: "Tue", revenue: 41672 },
  { day: "Wed", revenue: 10000 },
  { day: "Thu", revenue: 25000 },
  { day: "Fri", revenue: 35000 },
];

const DEFAULT_REVENUE_CATEGORIES: RevenueStreamCategory[] = [
  { name: "Live Calls", value: 42.7, color: "#3B82F6", percentage: "42.7%" },
  { name: "Party Rooms", value: 23.5, color: "#EC4899", percentage: "23.5%" },
  { name: "Coin Purchase & Withdraw", value: 18.9, color: "#6366F1", percentage: "18.9%" },
  { name: "Gifts", value: 10.2, color: "#A855F7", percentage: "10.2%" },
  { name: "Games", value: 4.7, color: "#F59E0B", percentage: "4.7%" },
];

export const PlatformRevenueSection: React.FC = () => {
  const [revenueFilter, setRevenueFilter] = useState("7d");

  return (
    <div className="rounded-2xl bg-[#1F1142] border border-[#362168] p-5 sm:p-6 shadow-xl space-y-6">
      {/* Card Header */}
      <div className="flex items-center justify-between pb-2 border-b border-[#362168]/50">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
            Platform Revenue
          </h2>
          <p className="text-xs text-slate-400">
            Daily financial collections & segment breakdown
          </p>
        </div>

        {/* Local time filter */}
        <div className="w-[130px]">
          <Select value={revenueFilter} onValueChange={setRevenueFilter}>
            <SelectTrigger className="rounded-full bg-[#130538] border-[#362168] text-xs font-semibold text-slate-300 hover:text-white">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="this_month">This Month</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Grid: Bar Chart (Left) + Donut Breakdown (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Daily Revenue Bar Chart */}
        <div className="lg:col-span-7 h-72 w-full flex flex-col justify-between">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={DEFAULT_DAILY_REVENUE}
              margin={{ top: 20, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#2D1A56" vertical={false} />
              <XAxis
                dataKey="day"
                stroke="#64748B"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => (val === 0 ? "00" : `${val / 1000}k`)}
              />
              <Tooltip
                cursor={{ fill: "rgba(109, 248, 251, 0.05)" }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as DailyRevenuePoint;
                    return (
                      <div className="rounded-xl border border-[#362168] bg-[#130538] px-3 py-2 shadow-2xl text-xs space-y-0.5">
                        <span className="text-slate-400 font-medium">{data.day} Revenue:</span>
                        <div className="text-sm font-bold text-[#6DF8FB]">
                          ৳{data.revenue.toLocaleString()}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar
                dataKey="revenue"
                fill="#34D399"
                radius={[8, 8, 0, 0]}
                maxBarSize={38}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Right: Donut Chart & Category Percentage Legend */}
        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-center justify-center gap-6 pt-2 lg:pt-0 lg:border-l lg:border-[#362168]/50 lg:pl-6">
          {/* Donut Chart with Center Total */}
          <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DEFAULT_REVENUE_CATEGORIES}
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {DEFAULT_REVENUE_CATEGORIES.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Inner Total Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-base sm:text-lg font-bold text-white tracking-tight leading-none">
                ৳48,672
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-1 leading-none">
                Total Revenue
              </span>
            </div>
          </div>

          {/* Segment Breakdown Legend */}
          <div className="w-full space-y-2 text-xs">
            {DEFAULT_REVENUE_CATEGORIES.map((cat) => (
              <div
                key={cat.name}
                className="flex items-center justify-between text-slate-300 hover:text-white transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="truncate text-slate-300 font-medium">
                    {cat.name}
                  </span>
                </div>
                <span className="font-bold text-slate-200 ml-2 shrink-0">
                  {cat.percentage}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlatformRevenueSection;
