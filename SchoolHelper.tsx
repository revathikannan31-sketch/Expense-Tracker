
import React, { useState, useMemo } from 'react';
import { Homework, TimetableEntry, Note, DayOfWeek } from '../types';
import { PlusIcon, XMarkIcon, TrashIcon, PencilIcon } from './icons';

// Props for the whole component
interface SchoolHelperProps {
  homeworks: Homework[];
  addHomework: (homework: Omit<Homework, 'id' | 'status'>) => void;
  updateHomework: (homework: Homework) => void;
  deleteHomework: (id: string) => void;
  timetable: TimetableEntry[];
  updateTimetable: (day: DayOfWeek, period: number, subject: string) => void;
  notes: Note[];
  addNote: (note: Omit<Note, 'id'>) => void;
  updateNote: (note: Note) => void;
  deleteNote: (id: string) => void;
}

// Homework Section
const HomeworkForm: React.FC<{ onSave: (data: Omit<Homework, 'id' | 'status'>) => void, onClose: () => void }> = ({ onSave, onClose }) => {
    const [task, setTask] = useState('');
    const [subject, setSubject] = useState('');
    const [dueDate, setDueDate] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (task && subject && dueDate) {
            onSave({ task, subject, dueDate: new Date(dueDate).toISOString() });
            onClose();
        }
    };
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg w-full max-w-md space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold">Add Homework</h2>
                    <button type="button" onClick={onClose}><XMarkIcon className="w-6 h-6" /></button>
                </div>
                <input value={task} onChange={e => setTask(e.target.value)} placeholder="Task" className="w-full border-slate-300 rounded-md" required />
                <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject" className="w-full border-slate-300 rounded-md" required />
                <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full border-slate-300 rounded-md" required />
                <button type="submit" className="w-full bg-primary text-white py-2 rounded-md">Add</button>
            </form>
        </div>
    );
};

const HomeworkList: React.FC<Pick<SchoolHelperProps, 'homeworks' | 'addHomework' | 'updateHomework' | 'deleteHomework'>> = ({ homeworks, addHomework, updateHomework, deleteHomework }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [statusFilter, setStatusFilter] = useState<'all' | 'To Do' | 'Done'>('all');
    const [subjectFilter, setSubjectFilter] = useState<string>('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const subjects = useMemo(() => ['all', ...Array.from(new Set(homeworks.map(h => h.subject)))], [homeworks]);

    const filteredAndSorted = useMemo(() => {
        return [...homeworks]
            .filter(h => {
                if (subjectFilter !== 'all' && h.subject !== subjectFilter) return false;
                if (startDate && new Date(h.dueDate) < new Date(startDate)) return false;
                if (endDate) {
                    const endOfDay = new Date(endDate);
                    endOfDay.setHours(23, 59, 59, 999);
                    if (new Date(h.dueDate) > endOfDay) return false;
                }
                return true;
            })
            .sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    }, [homeworks, subjectFilter, startDate, endDate]);

    const todo = filteredAndSorted.filter(h => h.status === 'To Do');
    const done = filteredAndSorted.filter(h => h.status === 'Done');

    const toggleStatus = (h: Homework) => {
        updateHomework({ ...h, status: h.status === 'To Do' ? 'Done' : 'To Do' });
    }
    
    const showTodo = statusFilter === 'all' || statusFilter === 'To Do';
    const showDone = statusFilter === 'all' || statusFilter === 'Done';
    const noResults = (showTodo && todo.length === 0) && (showDone && done.length === 0);

    return (
        <div className="space-y-4">
             {isAdding && <HomeworkForm onSave={addHomework} onClose={() => setIsAdding(false)} />}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                    <label htmlFor="status-filter" className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                    <select
                        id="status-filter"
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value as any)}
                        className="block w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                    >
                        <option value="all">All Statuses</option>
                        <option value="To Do">To Do</option>
                        <option value="Done">Done</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="subject-filter" className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                    <select
                        id="subject-filter"
                        value={subjectFilter}
                        onChange={e => setSubjectFilter(e.target.value)}
                        className="block w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
                    >
                        {subjects.map(s => (
                            <option key={s} value={s}>{s === 'all' ? 'All Subjects' : s}</option>
                        ))}
                    </select>
                </div>
                 <div>
                    <label htmlFor="start-date" className="block text-sm font-medium text-slate-700 mb-1">Due After</label>
                    <input 
                        type="date" 
                        id="start-date" 
                        value={startDate} 
                        onChange={e => setStartDate(e.target.value)} 
                        className="block w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm" 
                    />
                </div>
                <div>
                    <label htmlFor="end-date" className="block text-sm font-medium text-slate-700 mb-1">Due Before</label>
                    <input 
                        type="date" 
                        id="end-date" 
                        value={endDate} 
                        onChange={e => setEndDate(e.target.value)} 
                        className="block w-full rounded-md border-slate-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm" 
                    />
                </div>
            </div>

            {showTodo && (
                <div className="space-y-2">
                    <h3 className="font-bold text-lg">To Do</h3>
                    {todo.length > 0 ? todo.map(h => (
                        <div key={h.id} className="bg-white p-3 rounded-lg flex items-center shadow-sm">
                            <input type="checkbox" checked={false} onChange={() => toggleStatus(h)} className="h-5 w-5 rounded text-primary focus:ring-primary mr-4" />
                            <div className="flex-grow">
                                <p className="font-semibold">{h.task}</p>
                                <p className="text-sm text-slate-500">{h.subject} - Due {new Date(h.dueDate).toLocaleDateString()}</p>
                            </div>
                            <button onClick={() => deleteHomework(h.id)} className="text-slate-400 hover:text-red-500 ml-2"><TrashIcon className="w-5 h-5"/></button>
                        </div>
                    )) : <p className="text-slate-500 text-sm pl-4">No 'To Do' items match your filters.</p>}
                </div>
            )}
            
            {showDone && (
                <div className="space-y-2">
                    <h3 className="font-bold text-lg">Done</h3>
                     {done.length > 0 ? done.map(h => (
                        <div key={h.id} className="bg-white p-3 rounded-lg flex items-center opacity-60 shadow-sm">
                            <input type="checkbox" checked={true} onChange={() => toggleStatus(h)} className="h-5 w-5 rounded text-primary focus:ring-primary mr-4" />
                            <div className="flex-grow">
                                <p className="font-semibold line-through">{h.task}</p>
                                <p className="text-sm text-slate-500">{h.subject}</p>
                            </div>
                            <button onClick={() => deleteHomework(h.id)} className="text-slate-400 hover:text-red-500 ml-2"><TrashIcon className="w-5 h-5"/></button>
                        </div>
                    )) : <p className="text-slate-500 text-sm pl-4">No 'Done' items match your filters.</p>}
                </div>
            )}

            {noResults && <p className="text-center text-slate-500 mt-8">No homework matches your current filters.</p>}

            <button onClick={() => setIsAdding(true)} className="fixed bottom-20 right-4 md:bottom-6 md:right-6 bg-primary text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center hover:bg-sky-700 transition-transform transform hover:scale-110 z-30">
                <PlusIcon className="w-8 h-8"/>
            </button>
        </div>
    )
}

// Timetable Section
const Timetable: React.FC<Pick<SchoolHelperProps, 'timetable' | 'updateTimetable'>> = ({ timetable, updateTimetable }) => {
    const days: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const periods = Array.from({ length: 5 }, (_, i) => i + 1);

    const getSubject = (day: DayOfWeek, period: number) => {
        return timetable.find(t => t.day === day && t.period === period)?.subject || '';
    };

    const handleSubjectChange = (day: DayOfWeek, period: number, subject: string) => {
        updateTimetable(day, period, subject);
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm overflow-x-auto">
            <table className="w-full border-collapse text-center">
                <thead>
                    <tr>
                        <th className="p-2 border border-slate-200">Day</th>
                        {periods.map(p => <th key={p} className="p-2 border border-slate-200">P{p}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {days.map(day => (
                        <tr key={day}>
                            <td className="p-2 border border-slate-200 font-semibold">{day.substring(0,3)}</td>
                            {periods.map(period => (
                                <td key={period} className="p-0 border border-slate-200">
                                    <input 
                                        type="text" 
                                        value={getSubject(day, period)}
                                        onChange={(e) => handleSubjectChange(day, period, e.target.value)}
                                        className="w-full h-full text-center border-none focus:ring-2 focus:ring-primary rounded-none p-2 text-sm"
                                        placeholder="-"
                                    />
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// Notes Section
const NoteForm: React.FC<{ note?: Note; onSave: (data: Omit<Note, 'id'>) => void; onClose: () => void }> = ({ note, onSave, onClose }) => {
    const [title, setTitle] = useState(note?.title || '');
    const [content, setContent] = useState(note?.content || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(title && content) {
            onSave({ title, content, date: new Date().toISOString() });
            onClose();
        }
    };
    
    return (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg w-full max-w-md space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold">{note ? 'Edit Note' : 'Add Note'}</h2>
                    <button type="button" onClick={onClose}><XMarkIcon className="w-6 h-6" /></button>
                </div>
                <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" className="w-full border-slate-300 rounded-md" required />
                <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Content" className="w-full border-slate-300 rounded-md" rows={5} required />
                <button type="submit" className="w-full bg-primary text-white py-2 rounded-md">Save</button>
            </form>
        </div>
    );
};


const Notes: React.FC<Pick<SchoolHelperProps, 'notes' | 'addNote' | 'updateNote' | 'deleteNote'>> = ({ notes, addNote, updateNote, deleteNote }) => {
    const [editingNote, setEditingNote] = useState<Note | null>(null);
    const [isAdding, setIsAdding] = useState(false);

    const handleSave = (data: Omit<Note, 'id'>) => {
        if (editingNote) {
            updateNote({ ...editingNote, ...data });
        } else {
            addNote(data);
        }
    };
    
    return (
        <div className="space-y-4">
            {isAdding && <NoteForm onSave={handleSave} onClose={() => setIsAdding(false)} />}
            {editingNote && <NoteForm note={editingNote} onSave={handleSave} onClose={() => setEditingNote(null)} />}
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {notes.map(note => (
                <div key={note.id} className="bg-white p-4 rounded-lg shadow-sm flex flex-col justify-between">
                    <div>
                        <h3 className="font-bold truncate">{note.title}</h3>
                        <p className="text-sm text-slate-600 mt-1 line-clamp-3">{note.content}</p>
                    </div>
                    <div className="flex justify-end items-center mt-4 space-x-2">
                        <button onClick={() => setEditingNote(note)} className="text-slate-400 hover:text-primary"><PencilIcon className="w-4 h-4" /></button>
                        <button onClick={() => deleteNote(note.id)} className="text-slate-400 hover:text-red-500"><TrashIcon className="w-4 h-4" /></button>
                    </div>
                </div>
            ))}
            </div>
             {notes.length === 0 && <p className="text-center text-slate-500 mt-8">You have no notes. Create one!</p>}
            <button onClick={() => setIsAdding(true)} className="fixed bottom-20 right-4 md:bottom-6 md:right-6 bg-primary text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center hover:bg-sky-700 transition-transform transform hover:scale-110 z-30">
                <PlusIcon className="w-8 h-8"/>
            </button>
        </div>
    );
}


// Main Component
const SchoolHelper: React.FC<SchoolHelperProps> = (props) => {
  const [activeTab, setActiveTab] = useState<'homework' | 'timetable' | 'notes'>('homework');

  const tabs = [
    { id: 'homework', label: 'Homework' },
    { id: 'timetable', label: 'Timetable' },
    { id: 'notes', label: 'Notes' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'homework':
        return <HomeworkList {...props} />;
      case 'timetable':
        return <Timetable {...props} />;
      case 'notes':
        return <Notes {...props} />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-2xl font-bold text-slate-800">School Helper</h1>
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
      <div>{renderContent()}</div>
    </div>
  );
};

export default SchoolHelper;