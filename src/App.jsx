import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import MetricCards from "./components/MetricCards";
import AnalyticsCharts from "./components/AnalyticsCharts";
import TransactionList from "./components/TransactionList";
import TransactionForm from "./components/TransactionForm";
import { subscribeToTransactions } from "./firebase";
import { Sparkles, Calendar, DollarSign, Wallet } from "lucide-react";

export default function App() {
  // Theme management: Default to dark mode for a stunning modern look
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("apexfinance_theme");
    return saved ? saved : "dark";
  });

  const [transactions, setTransactions] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Sync theme with DOM document element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("apexfinance_theme", theme);
  }, [theme]);

  // Subscribe to real-time transactions
  useEffect(() => {
    const unsubscribe = subscribeToTransactions((data) => {
      setTransactions(data);
    });
    return () => unsubscribe();
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <div className="relative min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100 overflow-x-hidden">
      
      {/* Decorative Glow Elements (Premium Fintech Feel) */}
      <div className="absolute top-0 left-1/4 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[120px] dark:bg-indigo-500/5 animate-float-1 pointer-events-none" />
      <div className="absolute top-1/3 right-10 h-[350px] w-[350px] rounded-full bg-emerald-500/10 blur-[100px] dark:bg-emerald-500/5 animate-float-2 pointer-events-none" />
      
      {/* Navbar */}
      <Navbar theme={theme} toggleTheme={toggleTheme} />

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Welcome Section */}
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Financial Dashboard
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Analyze, track, and optimize your credits and debits in real-time.
            </p>
          </div>
          
          {/* Quick Info bar */}
          <div className="hidden sm:flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4 text-zinc-400" />
              <span>Today: {new Date().toLocaleDateString("en-US", { weekday: 'long', month: 'short', day: 'numeric' })}</span>
            </div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="flex flex-col gap-6">
          
          {/* Top Metric Cards */}
          <MetricCards transactions={transactions} />

          {/* Visual Charts section */}
          <AnalyticsCharts transactions={transactions} theme={theme} />

          {/* Scannable Transaction List */}
          <TransactionList 
            transactions={transactions} 
            onOpenForm={() => setIsFormOpen(true)} 
          />

        </div>
      </main>

      {/* Modal Transaction Logger Form */}
      <TransactionForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
      />

      {/* Footer */}
      <footer className="border-t border-zinc-200/50 py-6 text-center text-xs text-zinc-400 dark:border-zinc-800/50 dark:text-zinc-500 mt-12 bg-white/30 dark:bg-zinc-950/30">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} ApexFinance. All rights reserved.</span>
          <div className="flex items-center justify-center gap-4">
            <span className="hover:text-zinc-900 dark:hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-zinc-900 dark:hover:text-white cursor-pointer transition-colors">Terms of Service</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
