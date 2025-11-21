
import React from 'react';
import { Expense, Homework, TimetableEntry, DayOfWeek } from '../types';

interface DashboardProps {
  expenses: Expense[];
  homeworks: Homework[];
  timetable: TimetableEntry[];
  allowance: number;
  totalSpent: number;
  setView: (view: 'DASHBOARD' | 'EXPENSES' | 'SCHOOL') => void;
}

const Card: React.FC<{ children: React.ReactNode, className?: string, title: string }> = ({ children, className, title }) => (
    <div className={`bg-white rounded-xl shadow-md p-4 md:p-6 ${className}`}>
        <h2 className="text-lg font-bold text-slate-700 mb-4">{title}</h2>
        {children}
    </div>
);

const PocketMoneyMonitor: React.FC<{ allowance: number, totalSpent: number, setView: DashboardProps['setView'] }> = ({ allowance, totalSpent, setView }) => {
    const remaining = allowance - totalSpent;
    const spentPercentage = allowance > 0 ? (totalSpent / allowance) * 100 : 0;

    return (
        <Card title="Pocket Money Monitor" className="bg-gradient-to-br from-primary to-sky-500 text-white">
            <div className="flex justify-between items-center mb-4">
                <div className="text-center">
                    <p className="text-sm opacity-80">Allowance</p>
                    <p className="text-2xl font-bold">${allowance.toFixed(2)}</p>
                </div>
                <div className="text-center">
                    <p className="text-sm opacity-80">Remaining</p>
                    <p className="text-3xl font-extrabold">${remaining.toFixed(2)}</p>
                </div>
                 <div className="text-center">
                    <p className="text-sm opacity-80">Spent</p>
                    <p className="text-2xl font-bold">${totalSpent.toFixed(2)}</p>
                </div>
            </div>
            <div className="w-full bg-sky-300 rounded-full h-2.5">
                <div className="bg-amber-400 h-2.5 rounded-full" style={{ width: `${Math.min(spentPercentage, 100)}%` }}></div>
            </div>
             <button onClick={() => setView('EXPENSES')} className="text-sm mt-4 font-semibold hover:underline">View All Expenses →</button>
        </Card>
    );
};

const UpcomingHomework: React.FC<{ homeworks: Homework[], setView: DashboardProps['setView'] }> = ({ homeworks, setView }) => {
    const upcoming = homeworks
        .filter(h => h.status === 'To Do')
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
        .slice(0, 3);

    return (
        <Card title="Upcoming Homework">
            {upcoming.length > 0 ? (
                <ul className="space-y-3">
                    {upcoming.map(h => (
                        <li key={h.id} className="flex justify-between items-center text-sm">
                            <div>
                                <p className="font-semibold">{h.task}</p>
                                <p className="text-slate-500">{h.subject}</p>
                            </div>
                            <p className="text-slate-600 font-medium">{new Date(h.dueDate).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-slate-500 text-sm">No upcoming homework. Great job!</p>
            )}
            <button onClick={() => setView('SCHOOL')} className="text-sm mt-4 font-semibold text-primary hover:underline">Manage Homework →</button>
        </Card>
    );
};

const TodaysClasses: React.FC<{ timetable: TimetableEntry[] }> = ({ timetable }) => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }) as DayOfWeek;
    const classesToday = timetable
        .filter(t => t.day === today)
        .sort((a, b) => a.period - b.period);
    
    return (
        <Card title={`Today's Classes (${today})`}>
             {classesToday.length > 0 ? (
                <div className="flex space-x-3 overflow-x-auto pb-2">
                    {classesToday.map(c => (
                        <div key={c.period} className="flex-shrink-0 text-center bg-secondary p-3 rounded-lg w-24">
                            <p className="font-bold text-primary text-sm">Period {c.period}</p>
                            <p className="text-slate-700 font-semibold mt-1">{c.subject}</p>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-slate-500 text-sm">No classes scheduled for today.</p>
            )}
        </Card>
    );
};

const RecentExpenses: React.FC<{ expenses: Expense[] }> = ({ expenses }) => {
    const recent = expenses.slice(0, 3);
    return (
        <Card title="Recent Expenses">
             {recent.length > 0 ? (
                <ul className="space-y-3">
                    {recent.map(e => (
                        <li key={e.id} className="flex justify-between items-center text-sm">
                            <div>
                                <p className="font-semibold">{e.note}</p>
                                <p className="text-slate-500">{e.category}</p>
                            </div>
                            <p className="font-bold text-red-500">-${e.amount.toFixed(2)}</p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-slate-500 text-sm">No recent expenses logged.</p>
            )}
        </Card>
    );
}

const Dashboard: React.FC<DashboardProps> = ({ expenses, homeworks, timetable, allowance, totalSpent, setView }) => {
  return (
    <div className="p-4 space-y-4">
        <h1 className="text-2xl font-bold text-slate-800 md:hidden">Dashboard</h1>
      <PocketMoneyMonitor allowance={allowance} totalSpent={totalSpent} setView={setView} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UpcomingHomework homeworks={homeworks} setView={setView} />
        <TodaysClasses timetable={timetable} />
        <RecentExpenses expenses={expenses} />
      </div>
    </div>
  );
};

export default Dashboard;