
import React, { useState, useMemo } from 'react';
import useLocalStorage from './hooks/useLocalStorage';
import { Expense, Homework, Note, TimetableEntry, DayOfWeek } from './types';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ExpenseTracker from './components/ExpenseTracker';
import SchoolHelper from './components/SchoolHelper';
import { HomeIcon, WalletIcon, AcademicCapIcon } from './components/icons';

type View = 'DASHBOARD' | 'EXPENSES' | 'SCHOOL';

// Initial data for a better first-time user experience
const initialExpenses: Expense[] = [
    { id: crypto.randomUUID(), date: new Date(Date.now() - 86400000 * 2).toISOString(), category: 'School', amount: 12.50, note: 'Stationery' },
    { id: crypto.randomUUID(), date: new Date(Date.now() - 86400000).toISOString(), category: 'Personal', amount: 7.00, note: 'Coffee with friends' },
];

const initialHomework: Homework[] = [
    { id: crypto.randomUUID(), task: 'Chapter 5 questions', subject: 'History', dueDate: new Date(Date.now() + 86400000 * 3).toISOString(), status: 'To Do' },
    { id: crypto.randomUUID(), task: 'Complete lab report', subject: 'Science', dueDate: new Date(Date.now() + 86400000 * 5).toISOString(), status: 'To Do' },
];

const initialTimetable: TimetableEntry[] = [
    { day: 'Monday', period: 1, subject: 'Math' },
    { day: 'Monday', period: 2, subject: 'History' },
    { day: 'Tuesday', period: 1, subject: 'Science' },
];

const initialNotes: Note[] = [
    { id: crypto.randomUUID(), title: 'Exam Revision', content: 'Focus on chapters 3, 4, and 7.', date: new Date().toISOString() },
];

const Sidebar: React.FC<{ currentView: View; setView: (view: View) => void }> = ({ currentView, setView }) => {
    const navItems = [
        { view: 'DASHBOARD', label: 'Dashboard', icon: <HomeIcon className="w-5 h-5 mr-3" /> },
        { view: 'EXPENSES', label: 'Expenses', icon: <WalletIcon className="w-5 h-5 mr-3" /> },
        { view: 'SCHOOL', label: 'School', icon: <AcademicCapIcon className="w-5 h-5 mr-3" /> },
    ];

    return (
        <aside className="hidden md:block w-64 bg-white shadow-md h-screen fixed top-0 left-0 p-4">
            <h1 className="text-2xl font-bold text-primary mb-8">Student Hub</h1>
            <nav>
                <ul>
                    {navItems.map(item => (
                        <li key={item.view}>
                            <button
                                onClick={() => setView(item.view as View)}
                                className={`w-full text-left flex items-center px-4 py-3 my-1 rounded-lg transition-colors duration-200 ${
                                    currentView === item.view ? 'bg-sky-100 text-primary font-semibold' : 'text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                {item.icon}
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
};


const App: React.FC = () => {
  const [view, setView] = useState<View>('DASHBOARD');
  
  const [expenses, setExpenses] = useLocalStorage<Expense[]>('expenses', initialExpenses);
  const [allowance, setAllowance] = useLocalStorage<number>('allowance', 100);
  const [homeworks, setHomeworks] = useLocalStorage<Homework[]>('homeworks', initialHomework);
  const [timetable, setTimetable] = useLocalStorage<TimetableEntry[]>('timetable', initialTimetable);
  const [notes, setNotes] = useLocalStorage<Note[]>('notes', initialNotes);
  
  const totalSpent = useMemo(() => {
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      return expenses
          .filter(e => {
              const expenseDate = new Date(e.date);
              return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
          })
          .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);
  
  const addExpense = (expense: Omit<Expense, 'id'>) => {
    setExpenses(prev => [{ ...expense, id: crypto.randomUUID() }, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };
  
  const deleteExpense = (id: string) => {
      setExpenses(prev => prev.filter(e => e.id !== id));
  };
  
  const addHomework = (homework: Omit<Homework, 'id' | 'status'>) => {
      setHomeworks(prev => [...prev, { ...homework, id: crypto.randomUUID(), status: 'To Do' }]);
  };
  
  const updateHomework = (updatedHomework: Homework) => {
      setHomeworks(prev => prev.map(h => h.id === updatedHomework.id ? updatedHomework : h));
  };

  const deleteHomework = (id: string) => {
      setHomeworks(prev => prev.filter(h => h.id !== id));
  };

  const addNote = (note: Omit<Note, 'id'>) => {
    setNotes(prev => [{ ...note, id: crypto.randomUUID() }, ...prev]);
  };

  const updateNote = (updatedNote: Note) => {
    setNotes(prev => prev.map(n => n.id === updatedNote.id ? updatedNote : n));
  };
  
  const deleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  };
  
  const updateTimetable = (day: DayOfWeek, period: number, subject: string) => {
    setTimetable(prev => {
      const existing = prev.find(t => t.day === day && t.period === period);
      if (existing) {
        return prev.map(t => (t.day === day && t.period === period ? { ...t, subject } : t));
      } else {
        return [...prev, { day, period, subject }];
      }
    });
  };

  const renderView = () => {
    switch (view) {
      case 'DASHBOARD':
        return <Dashboard 
                  expenses={expenses} 
                  homeworks={homeworks}
                  timetable={timetable}
                  allowance={allowance}
                  totalSpent={totalSpent}
                  setView={setView}
                />;
      case 'EXPENSES':
        return <ExpenseTracker 
                  expenses={expenses} 
                  addExpense={addExpense}
                  deleteExpense={deleteExpense}
                  allowance={allowance} 
                  setAllowance={setAllowance}
                  totalSpent={totalSpent}
                />;
      case 'SCHOOL':
        return <SchoolHelper 
                  homeworks={homeworks}
                  addHomework={addHomework}
                  updateHomework={updateHomework}
                  deleteHomework={deleteHomework}
                  timetable={timetable}
                  updateTimetable={updateTimetable}
                  notes={notes}
                  addNote={addNote}
                  updateNote={updateNote}
                  deleteNote={deleteNote}
                />;
      default:
        return <Dashboard 
                  expenses={expenses} 
                  homeworks={homeworks}
                  timetable={timetable}
                  allowance={allowance}
                  totalSpent={totalSpent}
                  setView={setView}
                />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
        <Sidebar currentView={view} setView={setView} />
        <main className="md:ml-64 pb-20 md:pb-4">
            {renderView()}
        </main>
        <Navbar currentView={view} setView={setView} />
    </div>
  );
};

export default App;