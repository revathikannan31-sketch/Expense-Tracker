
export type ExpenseCategory = 'Personal' | 'School' | 'Other';

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
  note: string;
}

export interface Homework {
  id: string;
  task: string;
  subject: string;
  dueDate: string;
  status: 'To Do' | 'Done';
}

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

export interface TimetableEntry {
  day: DayOfWeek;
  period: number;
  subject: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
}