import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy 
} from "firebase/firestore";

// Read environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Check if variables are valid and not placeholders
const isConfigValid = 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== "" && 
  !firebaseConfig.apiKey.startsWith("YOUR_") &&
  firebaseConfig.projectId &&
  !firebaseConfig.projectId.startsWith("YOUR_");

let app;
let db = null;
let isFirebaseConfigured = false;

if (isConfigValid) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
    isFirebaseConfigured = true;
    console.log("🔥 Firebase initialized successfully.");
  } catch (error) {
    console.error("❌ Firebase initialization failed. Falling back to LocalStorage.", error);
  }
} else {
  console.log("ℹ️ Firebase credentials missing or placeholder. Running in LocalStorage fallback mode.");
}

// --- LocalStorage Fallback System ---
const LOCAL_STORAGE_KEY = "apexfinance_transactions";
const fallbackSubscribers = new Set();

// Get transactions from local storage
const getLocalTransactions = () => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!data) {
      // Seed initial dummy data if empty for a beautiful first-time dashboard experience
      const seedData = [
        {
          id: "seed-1",
          amount: 5000,
          type: "credit",
          category: "Salary",
          date: new Date().toISOString().split('T')[0],
          note: "Monthly base salary"
        },
        {
          id: "seed-2",
          amount: 120,
          type: "debit",
          category: "Food",
          date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
          note: "Dinner with team"
        },
        {
          id: "seed-3",
          amount: 850,
          type: "credit",
          category: "Freelance",
          date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
          note: "Landing page design work"
        },
        {
          id: "seed-4",
          amount: 45,
          type: "debit",
          category: "Fuel",
          date: new Date(Date.now() - 259200000).toISOString().split('T')[0],
          note: "Gas station"
        },
        {
          id: "seed-5",
          amount: 15,
          type: "debit",
          category: "Utilities",
          date: new Date(Date.now() - 345600000).toISOString().split('T')[0],
          note: "Music subscription"
        }
      ];
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seedData));
      return seedData;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error("Error reading local storage", e);
    return [];
  }
};

// Save transactions to local storage and notify subscribers
const saveLocalTransactions = (transactions) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(transactions));
  notifyFallbackSubscribers();
};

const notifyFallbackSubscribers = () => {
  const transactions = getLocalTransactions();
  // Sort descending by date (secondary sort by ID just for consistency)
  const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
  fallbackSubscribers.forEach((callback) => callback(sorted));
};

// Handle cross-tab sync for LocalStorage
window.addEventListener("storage", (e) => {
  if (e.key === LOCAL_STORAGE_KEY) {
    notifyFallbackSubscribers();
  }
});

// --- Public Unified Database API ---

/**
 * Subscribes to transaction list changes (Real-time).
 * Works with Firestore if enabled, otherwise falls back to LocalStorage.
 * @param {Function} callback - Called with (transactionsArray) whenever database updates.
 * @returns {Function} Unsubscribe function.
 */
export const subscribeToTransactions = (callback) => {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, "transactions"), orderBy("date", "desc"));
    return onSnapshot(q, (snapshot) => {
      const transactions = [];
      snapshot.forEach((docSnap) => {
        transactions.push({
          id: docSnap.id,
          ...docSnap.data()
        });
      });
      callback(transactions);
    }, (error) => {
      console.error("Firestore snapshot error, falling back to local storage", error);
      // Fallback in case firestore listener fails (e.g. permission issues)
      fallbackSubscribers.add(callback);
      callback(getLocalTransactions());
    });
  } else {
    fallbackSubscribers.add(callback);
    // Initial call
    const transactions = getLocalTransactions();
    const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    callback(sorted);

    return () => {
      fallbackSubscribers.delete(callback);
    };
  }
};

/**
 * Adds a new transaction.
 * @param {Object} transaction - { amount, type, category, date, note }
 */
export const addTransaction = async (transaction) => {
  const formattedTransaction = {
    amount: Number(transaction.amount),
    type: transaction.type, // 'credit' | 'debit'
    category: transaction.category,
    date: transaction.date,
    note: transaction.note || ""
  };

  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, "transactions"), formattedTransaction);
    } catch (error) {
      console.error("Error adding to Firestore, saving locally instead", error);
      saveLocalTransactionFallback(formattedTransaction);
    }
  } else {
    saveLocalTransactionFallback(formattedTransaction);
  }
};

const saveLocalTransactionFallback = (formattedTransaction) => {
  const transactions = getLocalTransactions();
  const newTx = {
    id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ...formattedTransaction
  };
  transactions.push(newTx);
  saveLocalTransactions(transactions);
};

/**
 * Deletes a transaction by ID.
 * @param {String} id 
 */
export const deleteTransaction = async (id) => {
  if (isFirebaseConfigured && db && !id.startsWith("tx-") && !id.startsWith("seed-")) {
    try {
      await deleteDoc(doc(db, "transactions", id));
    } catch (error) {
      console.error("Error deleting from Firestore, deleting locally instead", error);
      deleteLocalTransactionFallback(id);
    }
  } else {
    deleteLocalTransactionFallback(id);
  }
};

const deleteLocalTransactionFallback = (id) => {
  const transactions = getLocalTransactions();
  const updated = transactions.filter((tx) => tx.id !== id);
  saveLocalTransactions(updated);
};

export { isFirebaseConfigured };
