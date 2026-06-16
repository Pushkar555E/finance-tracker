import React, { useState } from "react";
import { 
  Search, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  SlidersHorizontal,
  Calendar,
  AlertCircle
} from "lucide-react";
import { formatCurrency, formatDate, getCategoryStyles } from "../utils/helpers";
import { deleteTransaction } from "../firebase";

export default function TransactionList({ transactions, onOpenForm }) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all"); // 'all' | 'credit' | 'debit'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter & Search transactions
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = 
      (tx.category || "").toLowerCase().includes(search.toLowerCase()) ||
      (tx.note || "").toLowerCase().includes(search.toLowerCase());
    
    const matchesType = typeFilter === "all" || tx.type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page when filter changes
  const handleFilterChange = (filter) => {
    setTypeFilter(filter);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      try {
        await deleteTransaction(id);
        // Adjust pagination page if last item on current page is deleted
        if (paginatedTransactions.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      } catch (err) {
        console.error("Failed to delete transaction", err);
      }
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-200/50 bg-white shadow-sm dark:border-zinc-800/50 dark:bg-zinc-950">
      
      {/* List Header controls */}
      <div className="border-b border-zinc-200/50 px-5 py-4 dark:border-zinc-800/50">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-white">Recent Transactions</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Scannable history of all logs</p>
          </div>
          
          <button
            onClick={onOpenForm}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/10 hover:bg-indigo-500 active:scale-98 transition-all"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>

        {/* Search, Filter Tabs Bar */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search bar */}
          <div className="relative flex-1 max-w-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
            </div>
            <input
              type="text"
              placeholder="Search note or category..."
              value={search}
              onChange={handleSearchChange}
              className="block w-full rounded-xl border border-zinc-200 dark:border-zinc-800 py-2 pl-9 pr-4 text-xs bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* Filter Segment Tabs */}
          <div className="flex items-center gap-1.5 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900">
            <button
              onClick={() => handleFilterChange("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                typeFilter === "all"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-white"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              All
            </button>
            <button
              onClick={() => handleFilterChange("credit")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                typeFilter === "credit"
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              Income
            </button>
            <button
              onClick={() => handleFilterChange("debit")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                typeFilter === "debit"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              Expenses
            </button>
          </div>
        </div>
      </div>

      {/* Main Table (Desktop) & Cards (Mobile) */}
      <div className="overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center text-zinc-400">
            <AlertCircle className="h-10 w-10 text-zinc-300 dark:text-zinc-700 mb-2" />
            <p className="text-sm font-medium">No transactions match your search</p>
            <p className="text-xs text-zinc-500 mt-0.5">Try clearing filters or adding a new record</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-950/50 text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    <th className="px-6 py-3.5">Category</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Note</th>
                    <th className="px-6 py-3.5 text-right">Amount</th>
                    <th className="px-6 py-3.5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900 text-sm">
                  {paginatedTransactions.map((tx) => {
                    const styles = getCategoryStyles(tx.category);
                    const isCredit = tx.type === "credit";

                    return (
                      <tr key={tx.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-900/10 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles.bg} ${styles.text} ${styles.border}`}>
                            {tx.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400/80" />
                          {formatDate(tx.date)}
                        </td>
                        <td className="px-6 py-4 max-w-[200px] truncate text-zinc-700 dark:text-zinc-300 font-medium">
                          {tx.note || <span className="text-zinc-400 dark:text-zinc-600 italic">No description</span>}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right font-bold">
                          <span className={`inline-flex items-center gap-0.5 ${isCredit ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                            {isCredit ? (
                              <Plus className="h-3 w-3" />
                            ) : (
                              <span className="h-0.5 w-1.5 bg-rose-600 dark:bg-rose-400 inline-block mr-1" />
                            )}
                            {formatCurrency(tx.amount)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <button
                            onClick={() => handleDelete(tx.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:hover:text-rose-400 transition-all"
                            title="Delete record"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block md:hidden divide-y divide-zinc-100 dark:divide-zinc-900">
              {paginatedTransactions.map((tx) => {
                const styles = getCategoryStyles(tx.category);
                const isCredit = tx.type === "credit";

                return (
                  <div key={tx.id} className="p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles.bg} ${styles.text} ${styles.border}`}>
                        {tx.category}
                      </span>
                      <span className={`text-sm font-bold flex items-center ${isCredit ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                        {isCredit ? "+" : "-"} {formatCurrency(tx.amount)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 flex flex-col gap-0.5">
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          {tx.note || <span className="text-zinc-400 dark:text-zinc-600 italic">No description</span>}
                        </span>
                        <span className="flex items-center gap-1 mt-0.5 text-[10px]">
                          <Calendar className="h-3 w-3 text-zinc-400" />
                          {formatDate(tx.date)}
                        </span>
                      </div>

                      <button
                        onClick={() => handleDelete(tx.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:hover:text-rose-400 transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Pagination Footer Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-zinc-200/50 bg-zinc-50/30 px-5 py-3.5 dark:border-zinc-800/50 dark:bg-zinc-950/30">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Showing Page <span className="font-semibold">{currentPage}</span> of <span className="font-semibold">{totalPages}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 disabled:opacity-40 disabled:pointer-events-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 disabled:opacity-40 disabled:pointer-events-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
