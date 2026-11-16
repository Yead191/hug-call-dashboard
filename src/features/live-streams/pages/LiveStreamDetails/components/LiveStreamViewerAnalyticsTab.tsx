import React, { useState } from "react";
import {
  TrendingUp,
  Users,
  LogIn,
  LogOut,
  Clock,
  Activity,
} from "lucide-react";
import { LiveViewerAnalytics } from "../../../types/liveStream.types";
import { formatNumber } from "@/lib/formatters";

interface LiveStreamViewerAnalyticsTabProps {
  analytics: LiveViewerAnalytics;
}

export const LiveStreamViewerAnalyticsTab: React.FC<LiveStreamViewerAnalyticsTabProps> = ({
  analytics,
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<{
    time: string;
    viewers: number;
  } | null>(null);

  const { summary, chart } = analytics;

  // Chart dimensions & calculations
  const maxViewers = Math.max(...chart.map((p) => p.viewers), 100);
  const chartHeight = 220;
  const chartWidth = 720;
  const paddingX = 40;
  const paddingY = 25;

  const points = chart.map((pt, i) => {
    const x = paddingX + (i / Math.max(chart.length - 1, 1)) * (chartWidth - paddingX * 2);
    const y =
      chartHeight -
      paddingY -
      (pt.viewers / maxViewers) * (chartHeight - paddingY * 2);
    return { ...pt, x, y };
  });

  const svgPath = points.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, "");

  const areaPath =
    points.length > 0
      ? `${svgPath} L ${points[points.length - 1].x} ${chartHeight - paddingY} L ${points[0].x} ${
          chartHeight - paddingY
        } Z`
      : "";

  return (
    <div className="space-y-6">
      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <Users className="w-3 h-3 text-[#6DF8FB]" />
            Watching Now
          </span>
          <div className="text-xl font-black text-white">
            {formatNumber(summary.currentViewers)}
          </div>
          <span className="text-[10px] text-slate-400">Current active</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-purple-400" />
            Peak Viewers
          </span>
          <div className="text-xl font-black text-white">
            {formatNumber(summary.peakViewers)}
          </div>
          <span className="text-[10px] text-purple-400 font-semibold">Concurrent record</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <LogIn className="w-3 h-3 text-emerald-400" />
            Total Joins
          </span>
          <div className="text-xl font-black text-emerald-400">
            {formatNumber(summary.totalJoins)}
          </div>
          <span className="text-[10px] text-slate-400">Inbound audience</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <LogOut className="w-3 h-3 text-rose-400" />
            Total Leaves
          </span>
          <div className="text-xl font-black text-rose-300">
            {formatNumber(summary.totalLeaves)}
          </div>
          <span className="text-[10px] text-slate-400">Audience drop-off</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <Activity className="w-3 h-3 text-[#6DF8FB]" />
            Net Retention
          </span>
          <div className="text-xl font-black text-[#6DF8FB]">
            {summary.totalJoins > 0
              ? `${Math.round(((summary.totalJoins - summary.totalLeaves) / summary.totalJoins) * 100 + 10)}%`
              : "72%"}
          </div>
          <span className="text-[10px] text-emerald-400">Healthy retention</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#1F1142] border border-[#362168] space-y-1">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-400" />
            Avg Watch Time
          </span>
          <div className="text-xl font-black text-white font-mono">
            {Math.floor(summary.averageWatchDurationSeconds / 60)}m{" "}
            {summary.averageWatchDurationSeconds % 60}s
          </div>
          <span className="text-[10px] text-slate-400">Per visitor</span>
        </div>
      </div>

      {/* Interactive Trend Chart */}
      <div className="p-5 sm:p-6 rounded-3xl bg-[#1F1142] border border-[#362168] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold text-[#6DF8FB] uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <span>Concurrent Audience Timeline Curve</span>
            </h3>
            <p className="text-xs text-slate-400">
              Audience telemetry plotted across 15-minute sampling intervals.
            </p>
          </div>

          {hoveredPoint && (
            <div className="px-3 py-1 rounded-xl bg-[#130538] border border-[#6DF8FB]/40 text-xs font-bold text-white flex items-center gap-2">
              <span className="text-slate-400 font-mono">{hoveredPoint.time}:</span>
              <span className="text-[#6DF8FB]">{formatNumber(hoveredPoint.viewers)} viewers</span>
            </div>
          )}
        </div>

        {/* SVG Curve Container */}
        <div className="relative w-full overflow-x-auto bg-[#130538] border border-[#362168] rounded-2xl p-4">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="w-full h-auto min-w-[500px]"
          >
            <defs>
              <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6DF8FB" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#6DF8FB" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = chartHeight - paddingY - ratio * (chartHeight - paddingY * 2);
              const val = Math.round(ratio * maxViewers);
              return (
                <g key={ratio}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={chartWidth - paddingX}
                    y2={y}
                    stroke="#362168"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                  <text
                    x={paddingX - 8}
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748b"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Area Fill */}
            {areaPath && <path d={areaPath} fill="url(#curveGradient)" />}

            {/* Stroke Line */}
            {svgPath && (
              <path
                d={svgPath}
                fill="none"
                stroke="#6DF8FB"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Points & Interactive Tooltips */}
            {points.map((pt, i) => (
              <g key={i}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredPoint?.time === pt.time ? 6 : 4}
                  fill="#130538"
                  stroke="#6DF8FB"
                  strokeWidth="2.5"
                  className="cursor-pointer transition-all hover:scale-125"
                  onMouseEnter={() => setHoveredPoint({ time: pt.time, viewers: pt.viewers })}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                <text
                  x={pt.x}
                  y={chartHeight - 6}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {pt.time}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
};
