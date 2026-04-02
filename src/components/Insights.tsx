import { useMemo } from 'react';
import { Lightbulb, TrendingDown, TrendingUp, AlertCircle } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency, cn } from '../lib/utils';

interface InsightsProps {
  transactions: Transaction[];
}

export default function Insights({ transactions }: InsightsProps) {
  const insights = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    if (expenses.length === 0) return [];

    const categories: Record<string, number> = {};
    expenses.forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    });

    const highestCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
    
    const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);
    const avgExpense = totalExpense / (expenses.length || 1);

    const results = [
      {
        title: 'Highest Spending',
        value: highestCategory[0],
        subValue: formatCurrency(highestCategory[1]),
        icon: TrendingUp,
        color: 'text-rose-500',
        bg: 'bg-rose-50 dark:bg-rose-900/20',
      },
      {
        title: 'Average Expense',
        value: formatCurrency(avgExpense),
        subValue: 'Per transaction',
        icon: Lightbulb,
        color: 'text-amber-500',
        bg: 'bg-amber-50 dark:bg-amber-900/20',
      },
    ];

    // Add a warning if expenses are too high compared to income
    const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    if (totalExpense > income * 0.8) {
      results.push({
        title: 'Budget Alert',
        value: 'High Spending',
        subValue: 'Expenses > 80% of income',
        icon: AlertCircle,
        color: 'text-rose-600',
        bg: 'bg-rose-100 dark:bg-rose-900/40',
      });
    } else {
      results.push({
        title: 'Savings Health',
        value: 'Excellent',
        subValue: 'You are saving well',
        icon: TrendingDown,
        color: 'text-emerald-500',
        bg: 'bg-emerald-50 dark:bg-emerald-900/20',
      });
    }

    return results;
  }, [transactions]);

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-bold flex items-center gap-2">
        <Lightbulb className="text-amber-500" size={20} />
        Smart Insights
      </h3>
      <div className="space-y-4">
        {insights.map((insight, i) => (
          <div 
            key={i}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-4 hover:shadow-md transition-all"
          >
            <div className={cn("p-3 rounded-2xl", insight.bg, insight.color)}>
              <insight.icon size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{insight.title}</p>
              <p className="text-lg font-bold">{insight.value}</p>
              <p className="text-sm text-slate-500">{insight.subValue}</p>
            </div>
          </div>
        ))}
        {insights.length === 0 && (
          <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
            <p className="text-slate-400 text-sm italic">Add some transactions to see insights.</p>
          </div>
        )}
      </div>
    </div>
  );
}
