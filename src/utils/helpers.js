/**
 * Formats a number as a currency string (USD).
 * @param {Number} value 
 * @returns {String}
 */
export const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

/**
 * Formats a YYYY-MM-DD date string into a clean, human-readable date.
 * @param {String} dateString 
 * @returns {String} e.g. "Jun 16, 2026"
 */
export const formatDate = (dateString) => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-").map(Number);
  // Using UTC date parameters to avoid timezone shift on local parse
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  });
};

/**
 * Returns a color class and icon container design for each category.
 * @param {String} category 
 * @returns {Object} { bgClass, textClass, borderClass }
 */
export const getCategoryStyles = (category) => {
  const normalized = (category || "").toLowerCase();
  
  switch (normalized) {
    case "salary":
      return {
        bg: "bg-emerald-50 dark:bg-emerald-950/30",
        text: "text-emerald-600 dark:text-emerald-400",
        border: "border-emerald-100 dark:border-emerald-900/50"
      };
    case "freelance":
      return {
        bg: "bg-indigo-50 dark:bg-indigo-950/30",
        text: "text-indigo-600 dark:text-indigo-400",
        border: "border-indigo-100 dark:border-indigo-900/50"
      };
    case "investments":
      return {
        bg: "bg-cyan-50 dark:bg-cyan-950/30",
        text: "text-cyan-600 dark:text-cyan-400",
        border: "border-cyan-100 dark:border-cyan-900/50"
      };
    case "food":
      return {
        bg: "bg-amber-50 dark:bg-amber-950/30",
        text: "text-amber-600 dark:text-amber-400",
        border: "border-amber-100 dark:border-amber-900/50"
      };
    case "utilities":
      return {
        bg: "bg-blue-50 dark:bg-blue-950/30",
        text: "text-blue-600 dark:text-blue-400",
        border: "border-blue-100 dark:border-blue-900/50"
      };
    case "entertainment":
      return {
        bg: "bg-purple-50 dark:bg-purple-950/30",
        text: "text-purple-600 dark:text-purple-400",
        border: "border-purple-100 dark:border-purple-900/50"
      };
    case "housing":
      return {
        bg: "bg-rose-50 dark:bg-rose-950/30",
        text: "text-rose-600 dark:text-rose-400",
        border: "border-rose-100 dark:border-rose-900/50"
      };
    case "transport":
    case "fuel":
      return {
        bg: "bg-orange-50 dark:bg-orange-950/30",
        text: "text-orange-600 dark:text-orange-400",
        border: "border-orange-100 dark:border-orange-900/50"
      };
    default:
      return {
        bg: "bg-zinc-50 dark:bg-zinc-800/50",
        text: "text-zinc-600 dark:text-zinc-400",
        border: "border-zinc-100 dark:border-zinc-700/50"
      };
  }
};
