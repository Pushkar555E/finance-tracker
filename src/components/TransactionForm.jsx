import React, { useState, useEffect } from "react";
import { Plus, X, Calendar, DollarSign, Tag, FileText } from "lucide-react";
import { addTransaction } from "../firebase";

export default function TransactionForm({ isOpen, onClose }) {
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("debit"); // 'credit' | 'debit'
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Categories list based on transaction type
  const creditCategories = ["Salary", "Freelance", "Investments", "Gifts", "Others"];
  const debitCategories = ["Food", "Utilities", "Entertainment", "Housing", "Transport", "Shopping", "Healthcare", "Others"];
  const categories = type === "credit" ? creditCategories : debitCategories;

  // Sync default category when type changes or on modal open
  useEffect(() => {
    setCategory(categories[0]);
  }, [type, isOpen]);

  // Set default date to today
  useEffect(() => {
    if (isOpen) {
      setDate(new Date().toISOString().split("T")[0]);
      setAmount("");
      setNote("");
      setType("debit");
      setErrors({});
    }
  }, [isOpen]);

  const validate = () => {
    const tempErrors = {};
    if (!amount || Number(amount) <= 0) {
      tempErrors.amount = "Amount must be a positive number";
    }
    if (!date) {
      tempErrors.date = "Please select a date";
    }
    if (!category) {
      tempErrors.category = "Please select a category";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await addTransaction({
        amount: parseFloat(amount),
        type,
        category,
        date,
        note
      });
      onClose();
    } catch (err) {
      console.error("Failed to add transaction", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="glass-modal relative w-full max-w-lg transform rounded-3xl p-6 shadow-2xl transition-all duration-300 animate-[fadeIn_0.2s_ease-out] scale-100 sm:p-8 dark:bg-zinc-900/90">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-400 hover:text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:text-zinc-200 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Log Transaction</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Record a new credit or debit in your ledger.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Type Selector (Custom Segmented Control) */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2">Transaction Type</label>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800/60">
              <button
                type="button"
                onClick={() => setType("debit")}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 ${
                  type === "debit"
                    ? "bg-rose-500 text-white shadow-sm shadow-rose-500/10"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                Expense / Debit
              </button>
              <button
                type="button"
                onClick={() => setType("credit")}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 ${
                  type === "credit"
                    ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/10"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                Income / Credit
              </button>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label htmlFor="amount" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">Amount ($)</label>
            <div className="relative rounded-xl shadow-sm">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                <DollarSign className="h-4.5 w-4.5 text-zinc-400 dark:text-zinc-500" />
              </div>
              <input
                type="number"
                step="0.01"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className={`block w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${
                  errors.amount 
                    ? "border-rose-500 ring-2 ring-rose-500/10" 
                    : "border-zinc-200 dark:border-zinc-800"
                }`}
              />
            </div>
            {errors.amount && (
              <p className="mt-1 text-xs text-rose-500 font-medium">{errors.amount}</p>
            )}
          </div>

          {/* Grid Layout for Category and Date */}
          <div className="grid gap-4 sm:grid-cols-2">
            
            {/* Category Dropdown */}
            <div>
              <label htmlFor="category" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">Category</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <Tag className="h-4.5 w-4.5 text-zinc-400 dark:text-zinc-500" />
                </div>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="block w-full rounded-xl border border-zinc-200 dark:border-zinc-800 py-2.5 pl-10 pr-10 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 appearance-none"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                  {/* Select arrow */}
                  <svg className="h-4 w-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Date Input */}
            <div>
              <label htmlFor="date" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">Date</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <Calendar className="h-4.5 w-4.5 text-zinc-400 dark:text-zinc-500" />
                </div>
                <input
                  type="date"
                  id="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`block w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${
                    errors.date 
                      ? "border-rose-500 ring-2 ring-rose-500/10" 
                      : "border-zinc-200 dark:border-zinc-800"
                  }`}
                />
              </div>
              {errors.date && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.date}</p>
              )}
            </div>

          </div>

          {/* Note Input */}
          <div>
            <label htmlFor="note" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1.5">Note (Optional)</label>
            <div className="relative rounded-xl shadow-sm">
              <div className="pointer-events-none absolute top-3.5 left-0 flex items-start pl-3.5">
                <FileText className="h-4.5 w-4.5 text-zinc-400 dark:text-zinc-500" />
              </div>
              <textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What was this for?"
                rows="2"
                className="block w-full rounded-xl border border-zinc-200 dark:border-zinc-800 py-2.5 pl-10 pr-4 text-sm bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-8 flex items-center justify-end gap-3 border-t border-zinc-200/50 pt-5 dark:border-zinc-800/50">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/10 hover:bg-indigo-500 active:scale-98 disabled:opacity-50 disabled:pointer-events-none transition-all"
            >
              {isSubmitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Saving...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Add Transaction
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
