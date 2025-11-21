
import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Expense, ExpenseCategory } from '../types';
import { PlusIcon, XMarkIcon, TrashIcon } from './icons';

interface ExpenseTrackerProps {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  allowance: number;
  setAllowance: (allowance: number) => void;
  totalSpent: number;
}

const AddExpenseForm: React.FC<{ onAdd: (expense: Omit<Expense, 'id'>) => void; onClose: () => void; }> = ({ onAdd, onClose }) => {
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState<ExpenseCategory>('Personal');
    const [note, setNote] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (amount && category && note && date) {
            onAdd({ amount: parseFloat(amount), category, note, date: new Date(date).toISOString() });
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Add Expense</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800"><XMarkIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Amount</label>
                        <input type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm" placeholder="0.00" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Category</label>
                        <select value={category} onChange={e => setCategory(e.target.value as ExpenseCategory)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm" required>
                            <option>Personal</option>
                            <option>School</option>
                            <option>Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Note</label>
                        <input type="text" value={note} onChange={e => setNote(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm" required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Date</label>
                        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm" required />
                    </div>
                    <div className="flex justify-end pt-2">
                        <button type="submit" className="bg-primary text-white px-4 py-2 rounded-md hover:bg-sky-700">Add Expense</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const ExpenseList: React.FC<{ expenses: Expense[], deleteExpense: (id: string) => void }> = ({ expenses, deleteExpense }) => {
    return (
        <div className="space-y-3">
            {expenses.length > 0 ? expenses.map(e => (
                <div key={e.id} className="bg-white p-3 rounded-lg shadow-sm flex items-center justify-between">
                    <div>
                        <p className="font-semibold">{e.note}</p>
                        <p className="text-sm text-slate-500">{e.category} · {new Date(e.date).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <p className="font-bold text-red-500 text-lg">-${e.amount.toFixed(2)}</p>
                        <button onClick={() => deleteExpense(e.id)} className="text-slate-400 hover:text-red-500">
                           <TrashIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )) : <p className="text-center text-slate-500 mt-8">No expenses yet. Add one!</p>}
        </div>
    );
};

const ExpenseCharts: React.FC<{ expenses: Expense[] }> = ({ expenses }) => {
    const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');

    const chartData = useMemo(() => {
        if (timeframe === 'weekly') {
            const last7Days = Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - i);
                return d;
            }).reverse();

            return last7Days.map(day => {
                const total = expenses
                    .filter(e => new Date(e.date).toDateString() === day.toDateString())
                    .reduce((sum, e) => sum + e.amount, 0);
                return { name: day.toLocaleDateString(undefined, { weekday: 'short' }), amount: total };
            });
        } else { // monthly
             const last4Weeks = Array.from({ length: 4 }, (_, i) => {
                const end = new Date();
                end.setDate(end.getDate() - i * 7);
                const start = new Date(end);
                start.setDate(start.getDate() - 6);
                return { start, end, label: `Week ${4-i}`};
            }).reverse();

            return last4Weeks.map(week => {
                const total = expenses
                    .filter(e => {
                        const expenseDate = new Date(e.date);
                        return expenseDate >= week.start && expenseDate <= week.end;
                    })
                    .reduce((sum, e) => sum + e.amount, 0);
                return { name: week.label, amount: total };
            });
        }
    }, [expenses, timeframe]);
    
    return (
        <div className="bg-white p-4 rounded-lg shadow-sm">
            <div className="flex justify-center mb-4">
                <div className="bg-slate-100 p-1 rounded-lg">
                    <button onClick={() => setTimeframe('weekly')} className={`px-3 py-1 text-sm rounded-md ${timeframe === 'weekly' ? 'bg-white shadow' : ''}`}>Weekly</button>
                    <button onClick={() => setTimeframe('monthly')} className={`px-3 py-1 text-sm rounded-md ${timeframe === 'monthly' ? 'bg-white shadow' : ''}`}>Monthly</button>
                </div>
            </div>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="amount" fill="#0284c7" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};


const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({ expenses, addExpense, deleteExpense, allowance, setAllowance, totalSpent }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'chart'>('list');
  const [currentAllowance, setCurrentAllowance] = useState(allowance.toString());

  const handleAllowanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentAllowance(e.target.value);
  };
  
  const handleAllowanceSave = () => {
      const newAllowance = parseFloat(currentAllowance);
      if(!isNaN(newAllowance)) {
          setAllowance(newAllowance);
      }
  };

  return (
    <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold text-slate-800">Expense Tracker</h1>
        
        <div className="bg-white p-4 rounded-lg shadow-sm">
            <h2 className="text-lg font-bold text-slate-700 mb-2">Monthly Allowance</h2>
            <div className="flex items-center space-x-2">
                <span className="text-slate-500">$</span>
                <input 
                    type="number"
                    value={currentAllowance}
                    onChange={handleAllowanceChange}
                    onBlur={handleAllowanceSave}
                    className="font-bold text-2xl w-32 border-b-2 border-slate-200 focus:border-primary focus:outline-none"
                />
            </div>
            <p className="text-sm text-slate-500 mt-2">
                You have <span className="font-bold text-primary">${(allowance - totalSpent).toFixed(2)}</span> remaining this month.
            </p>
        </div>

        <div className="flex justify-center">
            <div className="bg-slate-200 p-1 rounded-full">
                <button onClick={() => setViewMode('list')} className={`px-4 py-1.5 text-sm rounded-full ${viewMode === 'list' ? 'bg-white shadow text-primary font-semibold' : 'text-slate-600'}`}>List</button>
                <button onClick={() => setViewMode('chart')} className={`px-4 py-1.5 text-sm rounded-full ${viewMode === 'chart' ? 'bg-white shadow text-primary font-semibold' : 'text-slate-600'}`}>Charts</button>
            </div>
        </div>
        
        {viewMode === 'list' ? <ExpenseList expenses={expenses} deleteExpense={deleteExpense} /> : <ExpenseCharts expenses={expenses} />}
        
        <button
            onClick={() => setIsAdding(true)}
            className="fixed bottom-20 right-4 md:bottom-6 md:right-6 bg-primary text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center hover:bg-sky-700 transition-transform transform hover:scale-110"
        >
            <PlusIcon className="w-8 h-8" />
        </button>
        {isAdding && <AddExpenseForm onAdd={addExpense} onClose={() => setIsAdding(false)} />}
    </div>
  );
};

export default ExpenseTracker;