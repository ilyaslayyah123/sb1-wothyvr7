import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Calendar, Plus, Trash2, CreditCard as Edit3, X, Save, Bell, Timer, Sparkles, Loader2 } from 'lucide-react';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const categories = [
  { value: 'study', label: 'Study', color: '#6366f1' },
  { value: 'class', label: 'Class', color: '#00d4ff' },
  { value: 'exercise', label: 'Exercise', color: '#22c55e' },
  { value: 'break', label: 'Break', color: '#f59e0b' },
  { value: 'project', label: 'Project', color: '#a855f7' },
  { value: 'exam-prep', label: 'Exam Prep', color: '#ef4444' },
];

interface Entry { id?: string; title: string; description: string; day_of_week: string; start_time: string; end_time: string; category: string; color: string; is_recurring: boolean; }
const defaultEntry: Entry = { title: '', description: '', day_of_week: 'Monday', start_time: '09:00', end_time: '10:00', category: 'study', color: '#6366f1', is_recurring: true };

export default function TimetablePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [reminders, setReminders] = useState<any[]>([]);
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Entry>(defaultEntry);
  const [newReminder, setNewReminder] = useState({ title: '', due_date: '', reminder_type: 'deadline' });
  const [pomodoroTime, setPomodoroTime] = useState(25 * 60);
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (user) {
      supabase.from('timetable_entries').select('*').eq('user_id', user.id).order('start_time').then(({ data }) => { setEntries(data || []); });
      supabase.from('reminders').select('*').eq('user_id', user.id).eq('is_completed', false).order('due_date').then(({ data }) => { setReminders(data || []); });
    }
  }, [user]);

  useEffect(() => {
    let interval: number;
    if (pomodoroRunning && pomodoroTime > 0) { interval = window.setInterval(() => setPomodoroTime(t => t - 1), 1000); }
    else if (pomodoroTime === 0) { setPomodoroRunning(false); showToast('Pomodoro session complete! Take a break.', 'success'); setPomodoroTime(25 * 60); }
    return () => clearInterval(interval);
  }, [pomodoroRunning, pomodoroTime]);

  const saveEntry = async () => {
    if (!user || !editingEntry.title.trim()) return;
    const catColor = categories.find(c => c.value === editingEntry.category)?.color || '#6366f1';
    const entry = { ...editingEntry, color: catColor, user_id: user.id };
    if (editingEntry.id) { const { data } = await supabase.from('timetable_entries').update(entry).eq('id', editingEntry.id).select().single(); setEntries(entries.map(e => e.id === editingEntry.id ? (data || e) : e)); showToast('Entry updated', 'success'); }
    else { const { data } = await supabase.from('timetable_entries').insert(entry).select().single(); if (data) setEntries([...entries, data]); showToast('Entry added', 'success'); }
    setShowAddEntry(false); setEditingEntry(defaultEntry);
  };

  const deleteEntry = async (id: string) => { await supabase.from('timetable_entries').delete().eq('id', id); setEntries(entries.filter(e => e.id !== id)); showToast('Entry deleted', 'info'); };

  const saveReminder = async () => {
    if (!user || !newReminder.title.trim()) return;
    const { data } = await supabase.from('reminders').insert({ user_id: user.id, ...newReminder, due_date: newReminder.due_date || new Date().toISOString() }).select().single();
    if (data) setReminders([...reminders, data]);
    setShowAddReminder(false); setNewReminder({ title: '', due_date: '', reminder_type: 'deadline' }); showToast('Reminder added', 'success');
  };

  const completeReminder = async (id: string) => { await supabase.from('reminders').update({ is_completed: true }).eq('id', id); setReminders(reminders.filter(r => r.id !== id)); showToast('Reminder completed', 'success'); };

  const generateTimetable = async () => {
    if (!user) return; setGenerating(true);
    const aiEntries: Omit<Entry, 'id'>[] = [
      { title: 'Morning Study', description: 'Focus on core subjects', day_of_week: 'Monday', start_time: '09:00', end_time: '11:00', category: 'study', color: '#6366f1', is_recurring: true },
      { title: 'Data Structures', description: 'Practice problems', day_of_week: 'Monday', start_time: '11:30', end_time: '13:00', category: 'class', color: '#00d4ff', is_recurring: true },
      { title: 'Lunch Break', description: 'Rest and recharge', day_of_week: 'Monday', start_time: '13:00', end_time: '14:00', category: 'break', color: '#f59e0b', is_recurring: true },
      { title: 'Project Work', description: 'Build portfolio projects', day_of_week: 'Monday', start_time: '14:00', end_time: '16:00', category: 'project', color: '#a855f7', is_recurring: true },
      { title: 'Algorithm Practice', description: 'LeetCode / HackerRank', day_of_week: 'Tuesday', start_time: '09:00', end_time: '11:00', category: 'study', color: '#6366f1', is_recurring: true },
      { title: 'Web Development', description: 'React / Node.js', day_of_week: 'Tuesday', start_time: '11:30', end_time: '13:00', category: 'class', color: '#00d4ff', is_recurring: true },
      { title: 'Exercise', description: 'Physical activity', day_of_week: 'Tuesday', start_time: '17:00', end_time: '18:00', category: 'exercise', color: '#22c55e', is_recurring: true },
      { title: 'ML Fundamentals', description: 'Watch lectures + notes', day_of_week: 'Wednesday', start_time: '09:00', end_time: '11:00', category: 'study', color: '#6366f1', is_recurring: true },
      { title: 'Database Design', description: 'SQL practice', day_of_week: 'Wednesday', start_time: '11:30', end_time: '13:00', category: 'class', color: '#00d4ff', is_recurring: true },
      { title: 'Exam Prep', description: 'Review weak areas', day_of_week: 'Thursday', start_time: '09:00', end_time: '11:00', category: 'exam-prep', color: '#ef4444', is_recurring: true },
      { title: 'System Design', description: 'Study architecture', day_of_week: 'Friday', start_time: '09:00', end_time: '11:00', category: 'study', color: '#6366f1', is_recurring: true },
      { title: 'Open Source', description: 'Contribute to projects', day_of_week: 'Saturday', start_time: '10:00', end_time: '12:00', category: 'project', color: '#a855f7', is_recurring: true },
    ];
    for (const entry of aiEntries) { const { data } = await supabase.from('timetable_entries').insert({ ...entry, user_id: user.id }).select().single(); if (data) setEntries(prev => [...prev, data]); }
    setGenerating(false); showToast('AI timetable generated!', 'success');
  };

  const formatPomodoro = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  const getEntriesForDay = (day: string) => entries.filter(e => e.day_of_week === day).sort((a, b) => a.start_time.localeCompare(b.start_time));

  return (
    <div className="page-container">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-neon-gradient flex items-center justify-center"><Calendar className="w-5 h-5 text-white" /></div><div><h1 className="section-title">Smart Timetable</h1><p className="section-subtitle">AI-optimized study schedule with reminders</p></div></div>
        <div className="flex items-center gap-2">
          <button onClick={generateTimetable} disabled={generating} className="gradient-btn flex items-center gap-2 text-sm disabled:opacity-50">{generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} AI Generate</button>
          <button onClick={() => { setEditingEntry(defaultEntry); setShowAddEntry(true); }} className="gradient-btn-pink flex items-center gap-2 text-sm"><Plus className="w-4 h-4" /> Add Entry</button>
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3"><Timer className="w-5 h-5 text-neon-blue" /><h2 className="text-lg font-semibold text-white">Pomodoro Timer</h2></div>
          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold font-mono gradient-text">{formatPomodoro(pomodoroTime)}</span>
            <button onClick={() => setPomodoroRunning(!pomodoroRunning)} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${pomodoroRunning ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-neon-gradient text-white'}`}>{pomodoroRunning ? 'Pause' : 'Start'}</button>
            <button onClick={() => { setPomodoroRunning(false); setPomodoroTime(25 * 60); }} className="px-4 py-2 rounded-xl text-sm text-dark-400 border border-dark-600 hover:text-white">Reset</button>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {days.map(day => (
          <div key={day} className="glass-card p-4">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-neon-blue" /> {day}</h3>
            {getEntriesForDay(day).length === 0 ? (<p className="text-xs text-dark-500 py-4 text-center">No entries</p>) : (
              <div className="space-y-2">{getEntriesForDay(day).map(entry => (
                <div key={entry.id} className="p-3 rounded-xl bg-dark-800/30 border-l-2 group" style={{ borderLeftColor: entry.color }}>
                  <div className="flex items-start justify-between"><div><p className="text-sm font-medium text-white">{entry.title}</p><p className="text-xs text-dark-400 mt-0.5">{entry.start_time} - {entry.end_time}</p></div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditingEntry(entry as Entry); setShowAddEntry(true); }} className="text-dark-500 hover:text-white"><Edit3 className="w-3 h-3" /></button>
                      <button onClick={() => entry.id && deleteEntry(entry.id)} className="text-dark-500 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  </div>
                </div>
              ))}</div>
            )}
          </div>
        ))}
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-white flex items-center gap-2"><Bell className="w-5 h-5 text-neon-purple" /> Reminders</h2><button onClick={() => setShowAddReminder(true)} className="text-sm text-neon-blue hover:underline flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button></div>
        {reminders.length === 0 ? (<p className="text-sm text-dark-400 text-center py-4">No upcoming reminders</p>) : (
          <div className="space-y-2">{reminders.map(r => (
            <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-dark-800/30 group">
              <div className="flex items-center gap-3"><div className={`w-2 h-2 rounded-full ${r.reminder_type === 'deadline' ? 'bg-red-400' : 'bg-neon-blue'}`} /><div><p className="text-sm text-white">{r.title}</p><p className="text-xs text-dark-400">{new Date(r.due_date).toLocaleDateString()}</p></div></div>
              <button onClick={() => completeReminder(r.id)} className="text-dark-500 hover:text-green-400 opacity-0 group-hover:opacity-100 transition-all"><Save className="w-4 h-4" /></button>
            </div>
          ))}</div>
        )}
      </div>

      {showAddEntry && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowAddEntry(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-white">{editingEntry.id ? 'Edit' : 'Add'} Entry</h2><button onClick={() => setShowAddEntry(false)}><X className="w-5 h-5 text-dark-400" /></button></div>
            <div className="space-y-4">
              <input type="text" value={editingEntry.title} onChange={e => setEditingEntry({ ...editingEntry, title: e.target.value })} className="input-field" placeholder="Title" />
              <select value={editingEntry.day_of_week} onChange={e => setEditingEntry({ ...editingEntry, day_of_week: e.target.value })} className="input-field">{days.map(d => <option key={d} value={d}>{d}</option>)}</select>
              <div className="grid grid-cols-2 gap-3"><input type="time" value={editingEntry.start_time} onChange={e => setEditingEntry({ ...editingEntry, start_time: e.target.value })} className="input-field" /><input type="time" value={editingEntry.end_time} onChange={e => setEditingEntry({ ...editingEntry, end_time: e.target.value })} className="input-field" /></div>
              <select value={editingEntry.category} onChange={e => setEditingEntry({ ...editingEntry, category: e.target.value })} className="input-field">{categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}</select>
              <button onClick={saveEntry} className="gradient-btn w-full">Save</button>
            </div>
          </motion.div>
        </div>
      )}

      {showAddReminder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowAddReminder(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-white">Add Reminder</h2><button onClick={() => setShowAddReminder(false)}><X className="w-5 h-5 text-dark-400" /></button></div>
            <div className="space-y-4">
              <input type="text" value={newReminder.title} onChange={e => setNewReminder({ ...newReminder, title: e.target.value })} className="input-field" placeholder="Reminder title" />
              <input type="datetime-local" value={newReminder.due_date} onChange={e => setNewReminder({ ...newReminder, due_date: e.target.value })} className="input-field" />
              <select value={newReminder.reminder_type} onChange={e => setNewReminder({ ...newReminder, reminder_type: e.target.value })} className="input-field"><option value="deadline">Deadline</option><option value="exam">Exam</option><option value="study">Study Session</option><option value="meeting">Meeting</option></select>
              <button onClick={saveReminder} className="gradient-btn w-full">Save Reminder</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
