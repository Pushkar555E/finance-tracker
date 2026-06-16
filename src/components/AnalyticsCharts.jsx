import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { formatCurrency } from "../utils/helpers";
import { AlertCircle } from "lucide-react";

export default function AnalyticsCharts({ transactions, theme }) {
  const isDark = theme === "dark";
  const textColor = isDark ? "#a1a1aa" : "#71717a";
  const gridColor = isDark ? "rgba(63, 63, 70, 0.3)" : "rgba(228, 228, 231, 0.6)";

  // --- 1. Category Pie Chart Processing (Debits Only) ---
  const debitTransactions = transactions.filter((t) => t.type === "debit");
  
  const categoryDataMap = debitTransactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const pieData = Object.entries(categoryDataMap).map(([name, value]) => ({
    name,
    value
  })).sort((a, b) => b.value - a.value);

  // Custom colors for Pie chart
  const PIE_COLORS = [
    "#6366f1", // Indigo
    "#f59e0b", // Amber
    "#f43f5e", // Rose/Pink
    "#06b6d4", // Cyan
    "#8b5cf6", // Purple
    "#10b981", // Emerald
    "#ec4899", // Pink
    "#a1a1aa"  // Zinc
  ];

  // --- 2. Monthly Bar Chart Processing (Credits vs Debits) ---
  const monthlyDataMap = transactions.reduce((acc, t) => {
    if (!t.date) return acc;
    // Format: YYYY-MM
    const monthKey = t.date.substring(0, 7);
    if (!acc[monthKey]) {
      acc[monthKey] = { month: monthKey, credit: 0, debit: 0 };
    }
    acc[monthKey][t.type] += t.amount;
    return acc;
  }, {});

  // Format month label (e.g. "2026-06" -> "Jun 26")
  const formatMonthLabel = (monthStr) => {
    const [year, month] = monthStr.split("-").map(Number);
    const date = new Date(year, month - 1);
    return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
  };

  const barData = Object.values(monthlyDataMap)
    .map((item) => ({
      ...item,
      displayMonth: formatMonthLabel(item.month)
    }))
    // Sort chronologically by the YYYY-MM key
    .sort((a, b) => a.month.localeCompare(b.month))
    // Take the last 6 months to keep it clean
    .slice(-6);

  // Custom tooltips for Recharts
  const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-zinc-200 bg-white/95 p-3 shadow-md backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-50 mb-1.5">{label}</p>
          <div className="flex flex-col gap-1">
            <p className="text-xs flex items-center justify-between gap-4 font-medium text-emerald-600 dark:text-emerald-400">
              <span>Income:</span>
              <span>{formatCurrency(payload[0].value)}</span>
            </p>
            <p className="text-xs flex items-center justify-between gap-4 font-medium text-rose-600 dark:text-rose-400">
              <span>Expenses:</span>
              <span>{formatCurrency(payload[1].value)}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const { name, value } = payload[0];
      const totalDebits = pieData.reduce((sum, item) => sum + item.value, 0);
      const percentage = totalDebits > 0 ? ((value / totalDebits) * 100).toFixed(1) : 0;

      return (
        <div className="rounded-xl border border-zinc-200 bg-white/95 p-3 shadow-md backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-50 mb-1">{name}</p>
          <div className="flex flex-col gap-0.5">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Amount: {formatCurrency(value)}
            </p>
            <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
              Share: {percentage}% of total expenses
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      
      {/* Monthly Credit vs Debit Bar Chart */}
      <div className="rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-sm dark:border-zinc-800/50 dark:bg-zinc-950 lg:col-span-3">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Monthly Comparison</h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 mb-6">Credit vs Debit trends (Last 6 Months)</p>
        
        {barData.length === 0 ? (
          <div className="flex h-[260px] flex-col items-center justify-center gap-2 text-zinc-400">
            <AlertCircle className="h-8 w-8" />
            <span className="text-sm">No transaction history found</span>
          </div>
        ) : (
          <div className="h-[280px] w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis 
                  dataKey="displayMonth" 
                  axisLine={false} 
                  tickLine={false} 
                  stroke={textColor} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  stroke={textColor} 
                  tickFormatter={(val) => `$${val}`} 
                />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)" }} />
                <Legend 
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ paddingTop: "15px" }}
                  formatter={(value) => <span className="text-zinc-600 dark:text-zinc-400 capitalize">{value}</span>}
                />
                <Bar 
                  dataKey="credit" 
                  name="Income" 
                  fill="#10b981" 
                  radius={[4, 4, 0, 0]} 
                  maxBarSize={32}
                />
                <Bar 
                  dataKey="debit" 
                  name="Expenses" 
                  fill="#ef4444" 
                  radius={[4, 4, 0, 0]} 
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Spending by Category Pie Chart */}
      <div className="rounded-2xl border border-zinc-200/50 bg-white p-5 shadow-sm dark:border-zinc-800/50 dark:bg-zinc-950 lg:col-span-2">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Expense Distribution</h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 mb-6">Spending breakdown by category</p>
        
        {pieData.length === 0 ? (
          <div className="flex h-[260px] flex-col items-center justify-center gap-2 text-zinc-400">
            <AlertCircle className="h-8 w-8" />
            <span className="text-sm">No expense records found</span>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 h-[280px]">
            {/* Chart */}
            <div className="h-[200px] w-[200px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomPieTooltip />} />
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Total overlay in center */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-semibold">Total Debited</span>
                <span className="text-lg font-bold text-zinc-800 dark:text-zinc-200">
                  {formatCurrency(pieData.reduce((sum, item) => sum + item.value, 0))}
                </span>
              </div>
            </div>

            {/* Custom Legend */}
            <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[220px] pr-2 w-full sm:w-auto flex-1 text-xs">
              {pieData.slice(0, 5).map((item, index) => (
                <div key={item.name} className="flex items-center justify-between gap-3 text-zinc-600 dark:text-zinc-400">
                  <div className="flex items-center gap-2">
                    <span 
                      className="h-2 w-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                    />
                    <span className="truncate font-medium">{item.name}</span>
                  </div>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-300">
                    {formatCurrency(item.value)}
                  </span>
                </div>
              ))}
              {pieData.length > 5 && (
                <div className="text-[10px] text-zinc-400 italic text-center mt-1">
                  + {pieData.length - 5} more categories
                </div>
              )}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
