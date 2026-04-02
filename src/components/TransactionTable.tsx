import { useState, useMemo } from 'react';
import { Search, Filter, ArrowUpDown, Edit2, Trash2, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, Role } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { format } from 'date-fns';

interface TransactionTableProps {
  transactions: Transaction[];
  role: Role;
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
}

export default function TransactionTable({ transactions, role, onEdit, onDelete }: TransactionTableProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Transaction; direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(t => {
        const matchesSearch = t.description.toLowerCase().includes(search.toLowerCase()) || 
                             t.category.toLowerCase().includes(search.toLowerCase());
        const matchesType = typeFilter === 'all' || t.type === typeFilter;
        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        if (!sortConfig) return new Date(b.date).getTime() - new Date(a.date).getTime();
        
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
  }, [transactions, search, typeFilter, sortConfig]);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTransactions.slice(start, start + itemsPerPage);
  }, [filteredTransactions, currentPage]);

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  const handleSort = (key: keyof Transaction) => {
    setSortConfig(prev => ({
      key,
      direction: prev?.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Description', 'Category', 'Amount', 'Type'];
    const rows = filteredTransactions.map(t => [
      t.date,
      t.description,
      t.category,
      t.amount,
      t.type
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `transactions_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4 items-center flex-1 w-full">
          <div className="relative w-full sm:w-64 lg:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
            />
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="text-slate-400 shrink-0" size={18} />
            <select 
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full sm:w-auto bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl border-none outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer text-sm dark:text-slate-200"
            >
              <option value="all" className="dark:bg-slate-800">All Types</option>
              <option value="income" className="dark:bg-slate-800">Income</option>
              <option value="expense" className="dark:bg-slate-800">Expense</option>
            </select>
          </div>
        </div>

        <button 
          onClick={exportToCSV}
          className="flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-xl transition-all"
        >
          <Download size={18} />
          Export
        </button>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                <th className="p-5 font-semibold text-slate-400 text-sm uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => handleSort('date')}>
                  <div className="flex items-center gap-2">Date <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-5 font-semibold text-slate-400 text-sm uppercase tracking-wider">Description</th>
                <th className="p-5 font-semibold text-slate-400 text-sm uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors hidden sm:table-cell" onClick={() => handleSort('category')}>
                  <div className="flex items-center gap-2">Category <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-5 font-semibold text-slate-400 text-sm uppercase tracking-wider cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => handleSort('amount')}>
                  <div className="flex items-center gap-2">Amount <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-5 font-semibold text-slate-400 text-sm uppercase tracking-wider hidden md:table-cell">Type</th>
                {role === 'admin' && <th className="p-5 font-semibold text-slate-400 text-sm uppercase tracking-wider text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <AnimatePresence initial={false}>
                {paginatedTransactions.length > 0 ? (
                  paginatedTransactions.map((t) => (
                    <motion.tr 
                      key={t.id}
                      layout
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group"
                    >
                      <td className="p-5 text-sm font-medium whitespace-nowrap">{format(new Date(t.date), 'MMM dd, yyyy')}</td>
                      <td className="p-5">
                        <p className="font-semibold text-sm line-clamp-1">{t.description}</p>
                      </td>
                      <td className="p-5 hidden sm:table-cell">
                        <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full text-xs font-bold whitespace-nowrap">
                          {t.category}
                        </span>
                      </td>
                      <td className={cn(
                        "p-5 font-bold text-sm whitespace-nowrap",
                        t.type === 'income' ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                      )}>
                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                      </td>
                      <td className="p-5 hidden md:table-cell">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          t.type === 'income' ? "bg-emerald-500" : "bg-rose-500"
                        )} />
                      </td>
                      {role === 'admin' && (
                        <td className="p-5 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => onEdit(t)}
                              className="p-2 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg transition-all"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              onClick={() => onDelete(t.id)}
                              className="p-2 hover:bg-rose-50 dark:hover:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-lg transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </motion.tr>
                  ))
                ) : (
                  <motion.tr
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={role === 'admin' ? 6 : 5} className="p-10 text-center text-slate-400">
                      No transactions found matching your criteria.
                    </td>
                  </motion.tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredTransactions.length)} of {filteredTransactions.length}
            </p>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-all"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-sm font-bold px-4">Page {currentPage} of {totalPages}</span>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-all"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
