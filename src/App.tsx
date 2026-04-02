import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  ReceiptText, 
  TrendingUp, 
  ShieldCheck, 
  ShieldAlert,
  Moon,
  Sun,
  Plus,
  LogOut,
  Menu,
  X,
  Loader2
} from 'lucide-react';
import { Transaction, Role } from './types';
import { cn } from './lib/utils';
import { api } from './services/api';
import SummaryCards from './components/SummaryCards';
import Charts from './components/Charts';
import TransactionTable from './components/TransactionTable';
import TransactionForm from './components/TransactionForm';
import Insights from './components/Insights';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [role, setRole] = useState<Role>('admin');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('fintrack_darkmode');
    return saved === 'true';
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions'>('dashboard');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();

  const isSidebarExpanded = isSidebarOpen || isSidebarHovered;

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const data = await api.getTransactions();
        setTransactions(data);
      } catch (error) {
        console.error('Failed to load transactions:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadTransactions();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };
    
    // Initial check
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('fintrack_darkmode', String(isDarkMode));
  }, [isDarkMode]);

  const stats = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    
    return {
      totalBalance: income - expenses,
      totalIncome: income,
      totalExpenses: expenses,
    };
  }, [transactions]);

  const handleAddTransaction = async (newTransaction: Omit<Transaction, 'id'>) => {
    setIsLoading(true);
    try {
      const transaction = await api.addTransaction(newTransaction);
      setTransactions(prev => [transaction, ...prev]);
      setIsFormOpen(false);
    } catch (error) {
      console.error('Failed to add transaction:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditTransaction = async (updatedTransaction: Transaction) => {
    setIsLoading(true);
    try {
      const transaction = await api.updateTransaction(updatedTransaction);
      setTransactions(prev => prev.map(t => t.id === transaction.id ? transaction : t));
      setEditingTransaction(undefined);
      setIsFormOpen(false);
    } catch (error) {
      console.error('Failed to update transaction:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (role !== 'admin') return;
    setIsLoading(true);
    try {
      await api.deleteTransaction(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
    } catch (error) {
      console.error('Failed to delete transaction:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openEditForm = (transaction: Transaction) => {
    if (role !== 'admin') return;
    setEditingTransaction(transaction);
    setIsFormOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {isSidebarOpen && window.innerWidth < 1024 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[45]"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside 
        onMouseEnter={() => !isSidebarOpen && window.innerWidth >= 1024 && setIsSidebarHovered(true)}
        onMouseLeave={() => setIsSidebarHovered(false)}
        className={cn(
          "fixed left-0 top-0 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 z-50",
          isSidebarExpanded ? "translate-x-0 w-64 shadow-2xl shadow-indigo-500/10" : "-translate-x-full lg:translate-x-0 lg:w-20"
        )}
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shrink-0">F</div>
          {isSidebarExpanded && <span className="font-bold text-xl tracking-tight whitespace-nowrap">FinTrack</span>}
        </div>

        <nav className="mt-6 px-4 space-y-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={cn(
              "w-full flex items-center gap-3 p-3 rounded-xl transition-all relative group",
              activeTab === 'dashboard' 
                ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400" 
                : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
            )}
          >
            {activeTab === 'dashboard' && (
              <motion.div 
                layoutId="active-nav"
                className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-indigo-600 rounded-r-full"
              />
            )}
            <LayoutDashboard size={20} className="shrink-0" />
            {isSidebarExpanded && <span className="font-medium whitespace-nowrap">Dashboard</span>}
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={cn(
              "w-full flex items-center gap-3 p-3 rounded-xl transition-all relative group",
              activeTab === 'transactions' 
                ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400" 
                : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
            )}
          >
            {activeTab === 'transactions' && (
              <motion.div 
                layoutId="active-nav"
                className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-indigo-600 rounded-r-full"
              />
            )}
            <ReceiptText size={20} className="shrink-0" />
            {isSidebarExpanded && <span className="font-medium whitespace-nowrap">Transactions</span>}
          </button>
        </nav>

        <div className="absolute bottom-6 left-0 w-full px-4 space-y-4">
          <div className={cn(
            "p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center gap-3",
            !isSidebarExpanded && "justify-center"
          )}>
            {role === 'admin' ? <ShieldCheck className="text-emerald-500 shrink-0" size={20} /> : <ShieldAlert className="text-amber-500 shrink-0" size={20} />}
            {isSidebarExpanded && (
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-semibold text-slate-400 uppercase">Role</p>
                <select 
                  value={role} 
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="bg-transparent text-sm font-bold w-full outline-none cursor-pointer dark:text-slate-200"
                >
                  <option value="admin" className="dark:bg-slate-800">Admin</option>
                  <option value="viewer" className="dark:bg-slate-800">Viewer</option>
                </select>
              </div>
            )}
          </div>
          
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={cn(
              "w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-all",
              !isSidebarExpanded && "justify-center"
            )}
          >
            {isDarkMode ? <Sun size={20} className="shrink-0" /> : <Moon size={20} className="shrink-0" />}
            {isSidebarExpanded && <span className="font-medium whitespace-nowrap">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "transition-all duration-300 pt-24 pb-10 px-4 sm:px-6 lg:px-10 min-h-screen relative",
        isSidebarOpen ? "lg:pl-72" : "lg:pl-28"
      )}>
        {/* Loading Overlay */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-white/40 dark:bg-slate-950/40 backdrop-blur-[2px] z-[60] flex items-center justify-center"
            >
              <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
                <Loader2 className="text-indigo-600 animate-spin" size={24} />
                <span className="font-bold text-sm">Processing...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <header className={cn(
          "fixed top-0 right-0 h-20 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md z-40 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 lg:px-10 transition-all",
          isSidebarOpen ? "lg:left-64 left-0" : "lg:left-20 left-0"
        )}>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="text-xl font-bold capitalize">{activeTab}</h1>
          </div>

          <div className="flex items-center gap-4">
            {role === 'admin' && (
              <button 
                onClick={() => {
                  setEditingTransaction(undefined);
                  setIsFormOpen(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-medium transition-all shadow-lg shadow-indigo-500/20"
              >
                <Plus size={18} />
                <span className="hidden sm:inline">New Transaction</span>
              </button>
            )}
            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center overflow-hidden border-2 border-indigo-500/20">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="avatar" />
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <SummaryCards stats={stats} />
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <Charts transactions={transactions} />
                </div>
                <div>
                  <Insights transactions={transactions} />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="transactions"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <TransactionTable 
                transactions={transactions} 
                role={role}
                onEdit={openEditForm}
                onDelete={handleDeleteTransaction}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Transaction Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <TransactionForm 
            onClose={() => setIsFormOpen(false)}
            onSubmit={editingTransaction ? handleEditTransaction : handleAddTransaction}
            initialData={editingTransaction}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
