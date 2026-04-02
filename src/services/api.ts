import { Transaction } from '../types';
import { MOCK_TRANSACTIONS } from '../mockData';

const DELAY = 800; // Simulate network latency

const getStoredTransactions = (): Transaction[] => {
  const saved = localStorage.getItem('fintrack_transactions');
  return saved ? JSON.parse(saved) : MOCK_TRANSACTIONS;
};

const setStoredTransactions = (transactions: Transaction[]) => {
  localStorage.setItem('fintrack_transactions', JSON.stringify(transactions));
};

export const api = {
  getTransactions: async (): Promise<Transaction[]> => {
    await new Promise(resolve => setTimeout(resolve, DELAY));
    return getStoredTransactions();
  },

  addTransaction: async (transaction: Omit<Transaction, 'id'>): Promise<Transaction> => {
    await new Promise(resolve => setTimeout(resolve, DELAY));
    const newT: Transaction = {
      ...transaction,
      id: Math.random().toString(36).substr(2, 9),
    };
    const current = getStoredTransactions();
    const updated = [newT, ...current];
    setStoredTransactions(updated);
    return newT;
  },

  updateTransaction: async (transaction: Transaction): Promise<Transaction> => {
    await new Promise(resolve => setTimeout(resolve, DELAY));
    const current = getStoredTransactions();
    const updated = current.map(t => t.id === transaction.id ? transaction : t);
    setStoredTransactions(updated);
    return transaction;
  },

  deleteTransaction: async (id: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, DELAY));
    const current = getStoredTransactions();
    const updated = current.filter(t => t.id !== id);
    setStoredTransactions(updated);
  }
};
