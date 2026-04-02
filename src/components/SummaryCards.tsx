import { Wallet, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

interface SummaryCardsProps {
  stats: {
    totalBalance: number;
    totalIncome: number;
    totalExpenses: number;
  };
}

export default function SummaryCards({ stats }: SummaryCardsProps) {
  const cards = [
    {
      title: 'Total Balance',
      value: stats.totalBalance,
      icon: Wallet,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-900/20',
      border: 'border-indigo-100 dark:border-indigo-900/30',
    },
    {
      title: 'Total Income',
      value: stats.totalIncome,
      icon: ArrowUpCircle,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-900/20',
      border: 'border-emerald-100 dark:border-emerald-900/30',
    },
    {
      title: 'Total Expenses',
      value: stats.totalExpenses,
      icon: ArrowDownCircle,
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-900/20',
      border: 'border-rose-100 dark:border-rose-900/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card) => (
        <div 
          key={card.title}
          className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border ${card.border} shadow-sm hover:shadow-md transition-all duration-300 group`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-2xl ${card.bg} ${card.color} transition-transform group-hover:scale-110`}>
              <card.icon size={24} />
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{card.title}</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {formatCurrency(card.value)}
          </h3>
        </div>
      ))}
    </div>
  );
}
