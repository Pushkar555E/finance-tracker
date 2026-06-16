import React from "react";
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, DollarSign } from "lucide-react";
import { formatCurrency } from "../utils/helpers";

export default function MetricCards({ transactions }) {
  // Calculate totals
  const totalIncome = transactions
    .filter((tx) => tx.type === "credit")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpense = transactions
    .filter((tx) => tx.type === "debit")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const balance = totalIncome - totalExpense;

  return (
    <div className="grid gap-5 sm:grid-cols-3">
      
      {/* Total Balance Card */}
      <div className="hover-card group relative overflow-hidden rounded-2xl border border-zinc-200/50 bg-white p-6 shadow-sm dark:border-zinc-800/50 dark:bg-zinc-950">
        <div className="absolute -right-6 -bottom-6 opacity-5 dark:opacity-10">
          <DollarSign className="h-32 w-32 text-indigo-500" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total Balance</span>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className={`text-2xl font-bold tracking-tight sm:text-3xl ${
            balance >= 0 
              ? "text-zinc-900 dark:text-white" 
              : "text-rose-600 dark:text-rose-400"
          }`}>
            {formatCurrency(balance)}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
            Available funds across accounts
          </p>
        </div>
      </div>

      {/* Income (Credit) Card */}
      <div className="hover-card glow-green group relative overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/20 p-6 shadow-sm dark:border-emerald-950/30 dark:bg-emerald-950/10">
        <div className="absolute -right-6 -bottom-6 opacity-5 dark:opacity-10">
          <TrendingUp className="h-32 w-32 text-emerald-500" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-emerald-700/80 dark:text-emerald-400">Total Income</span>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
            <ArrowUpRight className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className="text-2xl font-bold tracking-tight text-emerald-700 dark:text-emerald-400 sm:text-3xl">
            {formatCurrency(totalIncome)}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-emerald-600/80 dark:text-emerald-400/80">
            Total credits logged
          </p>
        </div>
      </div>

      {/* Expense (Debit) Card */}
      <div className="hover-card glow-red group relative overflow-hidden rounded-2xl border border-rose-100 bg-rose-50/20 p-6 shadow-sm dark:border-rose-950/30 dark:bg-rose-950/10">
        <div className="absolute -right-6 -bottom-6 opacity-5 dark:opacity-10">
          <TrendingDown className="h-32 w-32 text-rose-500" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-rose-700/80 dark:text-rose-400">Total Expenses</span>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
            <ArrowDownRight className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-4">
          <h3 className="text-2xl font-bold tracking-tight text-rose-700 dark:text-rose-400 sm:text-3xl">
            {formatCurrency(totalExpense)}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-rose-600/80 dark:text-rose-400/80">
            Total debits logged
          </p>
        </div>
      </div>

    </div>
  );
}
