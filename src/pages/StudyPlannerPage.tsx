import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { BookOpen, Plus, Sparkles, Trash2, CheckCircle, Calendar, Loader2, ExternalLink } from 'lucide-react';

const freeResources = [
  { title: 'CS50 - Harvard', type: 'Course', url: 'https://cs50.harvard.edu/', tags: ['Programming', 'CS'] },
  { title: 'freeCodeCamp', type: 'Course', url: 'https://freecodecamp.org', tags: ['Web Dev', 'JavaScript'] },
  { title: 'Khan Academy', type: 'Course', url: 'https://khanacademy.org', tags: ['Math', 'Science'] },
  { title: 'MIT OpenCourseWare', type: 'Course', url: 'https://ocw.mit.edu', tags: ['CS', 'Engineering'] },
  { title: 'The Odin Project', type: 'Course', url: 'https://theodinproject.com', tags: ['Web Dev', 'Ruby'] },
  { title: 'Coursera (Free Courses)', type: 'Course', url: 'https://coursera.org', tags: ['Data Science', 'AI'] },
];

interface DayPlan { day: string; tasks: { time: string; task: string; duration: string; done: boolean }[]; }

export default function StudyPlannerPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [plans, setPlans] = useState<any[]>([]);
  const [activePlan, setActivePlan] = useState<any>(null);
  const [generating, setGenerating] = useState(false);
  const [careerField, setCareerField] = useState('');
  const [showNewPlan, setShowNewPlan] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<DayPlan[]>([]);

  useEffect(() => {
    if (user) {
      supabase.from('study_plans').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).then(({ data }) => {
        setPlans(data || []);
        if (data && data.length > 0) setActivePlan(data[0]);
      });
    }
  }, [user]);

  const generatePlan = async () => {
    if (!careerField.trim()) { showToast('Please enter a career field', 'error'); return; }
    setGenerating(true);
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const topics: Record<string, string[]> = {
      'software': ['Data Structures & Algorithms', 'System Design', 'React/Node.js', 'Database Design', 'API Development', 'Testing & CI/CD', 'Project Work'],
      'data': ['Statistics & Probability', 'Python for Data Science', 'Machine Learning Basics', 'Data Visualization', 'SQL & Databases', 'Deep Learning', 'Kaggle Project'],
      'design': ['UX Research Methods', 'Figma Prototyping', 'Design Systems', 'User Testing', 'Visual Design', 'Interaction Design', 'Portfolio Project'],
      'cybersecurity': ['Network Fundamentals', 'Linux & Scripting', 'Vulnerability Assessment', 'Cryptography', 'Incident Response', 'Cloud Security', 'CTF Practice'],
      'ai': ['Linear Algebra Review', 'Neural Networks', 'NLP Fundamentals', 'Computer Vision', 'PyTorch/TensorFlow', 'Model Deployment', 'Research Paper'],
    };
    const key = Object.keys(topics).find(k => careerField.toLowerCase().includes(k)) || 'software';
    const selectedTopics = topics[key];
    const plan: DayPlan[] = days.map((day, i) => ({
      day,
      tasks: [
        { time: '09:00', task: selectedTopics[i], duration: '2h', done: false },
        { time: '11:30', task: 'Practice Problems / Exercises', duration: '1.5h', done: false },
        { time: '14:00', task: 'Watch Tutorial / Read Documentation', duration: '1h', done: false },
        { time: '16:00', task: 'Hands-on Project Work', duration: '2h', done: false },
      ],
    }));
    setGeneratedPlan(plan);
    setGenerating(false);
  };

  const savePlan = async () => {
    if (!user) return;
    const planData = { user_id: user.id, title: `${careerField} Study Plan`, career_field: careerField, plan_type: 'weekly', plan_data: generatedPlan, is_active: true };
    const { data, error } = await supabase.from('study_plans').insert(planData).select().single();
    if (error) { showToast('Failed to save plan', 'error'); return; }
    setPlans([data, ...plans]);
    setActivePlan(data);
    setGeneratedPlan([]);
    setShowNewPlan(false);
    showToast('Study plan saved!', 'success');
  };

  const deletePlan = async (id: string) => {
    await supabase.from('study_plans').delete().eq('id', id);
    setPlans(plans.filter(p => p.id !== id));
    if (activePlan?.id === id) setActivePlan(plans[0] || null);
    showToast('Plan deleted', 'info');
  };

  const toggleTask = async (dayIndex: number, taskIndex: number) => {
    if (!activePlan) return;
    const updated = { ...activePlan };
    const plan = Array.isArray(updated.plan_data) ? [...updated.plan_data] : [];
    if (plan[dayIndex]?.tasks[taskIndex]) {
      plan[dayIndex].tasks[taskIndex].done = !plan[dayIndex].tasks[taskIndex].done;
      updated.plan_data = plan;
      setActivePlan(updated);
      await supabase.from('study_plans').update({ plan_data: plan }).eq('id', updated.id);
    }
  };

  return (
    <div className="page-container">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-neon-pink-gradient flex items-center justify-center"><BookOpen className="w-5 h-5 text-white" /></div>
          <div><h1 className="section-title">AI Study Planner</h1><p className="section-subtitle">Generate personalized weekly learning plans</p></div>
        </div>
        <button onClick={() => setShowNewPlan(true)} className="gradient-btn-pink flex items-center gap-2 text-sm"><Plus className="w-4 h-4" /> New Plan</button>
      </div>

      {showNewPlan && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowNewPlan(false)}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-white mb-4">Generate Study Plan</h2>
            <div className="space-y-4">
              <div><label className="text-sm text-dark-300 mb-1.5 block">Career Field</label><input type="text" value={careerField} onChange={e => setCareerField(e.target.value)} className="input-field" placeholder="e.g. Software Engineering, Data Science, UX Design" /></div>
              <button onClick={generatePlan} disabled={generating} className="gradient-btn w-full flex items-center justify-center gap-2 disabled:opacity-50">
                {generating ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><Sparkles className="w-5 h-5" /> Generate with AI</>}
              </button>
            </div>
            {generatedPlan.length > 0 && (
              <div className="mt-6 max-h-80 overflow-y-auto space-y-3">
                {generatedPlan.map((day, di) => (
                  <div key={di} className="p-3 rounded-xl bg-dark-800/50">
                    <h4 className="text-sm font-semibold text-white mb-2">{day.day}</h4>
                    <div className="space-y-1.5">{day.tasks.map((task, ti) => (<div key={ti} className="flex items-center gap-2 text-xs"><span className="text-dark-400 w-12">{task.time}</span><span className="text-dark-300 flex-1">{task.task}</span><span className="text-dark-500">{task.duration}</span></div>))}</div>
                  </div>
                ))}
                <button onClick={savePlan} className="gradient-btn w-full text-sm mt-2">Save This Plan</button>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {activePlan && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div><h2 className="text-lg font-semibold text-white">{activePlan.title}</h2><p className="text-xs text-dark-400">{activePlan.career_field}</p></div>
            <button onClick={() => deletePlan(activePlan.id)} className="text-dark-400 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
          </div>
          <div className="space-y-4">
            {(Array.isArray(activePlan.plan_data) ? activePlan.plan_data : []).map((day: DayPlan, di: number) => (
              <div key={di} className="p-4 rounded-xl bg-dark-800/30 border border-white/5">
                <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><Calendar className="w-4 h-4 text-neon-blue" /> {day.day}</h4>
                <div className="space-y-2">
                  {day.tasks.map((task, ti) => (
                    <div key={ti} onClick={() => toggleTask(di, ti)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-glass-light cursor-pointer transition-colors">
                      <CheckCircle className={`w-4 h-4 ${task.done ? 'text-green-400' : 'text-dark-600'}`} />
                      <span className={`text-sm ${task.done ? 'text-dark-500 line-through' : 'text-dark-200'}`}>{task.task}</span>
                      <span className="text-xs text-dark-500 ml-auto">{task.time} - {task.duration}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><ExternalLink className="w-5 h-5 text-neon-blue" /> Free Learning Resources</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {freeResources.map((r, i) => (
            <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" className="p-4 rounded-xl bg-dark-800/30 border border-white/5 hover:border-neon-blue/30 transition-all group">
              <div className="flex items-center justify-between mb-2"><span className="text-sm font-medium text-white group-hover:text-neon-blue transition-colors">{r.title}</span><ExternalLink className="w-3 h-3 text-dark-500 group-hover:text-neon-blue transition-colors" /></div>
              <div className="flex items-center gap-2"><span className="text-xs px-2 py-0.5 rounded bg-neon-blue/10 text-neon-blue">{r.type}</span>{r.tags.map(tag => (<span key={tag} className="text-xs text-dark-500">{tag}</span>))}</div>
            </a>
          ))}
        </div>
      </div>

      {plans.length > 1 && (
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">All Plans</h2>
          <div className="space-y-2">
            {plans.map(plan => (
              <div key={plan.id} onClick={() => setActivePlan(plan)} className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${activePlan?.id === plan.id ? 'bg-glass-medium border border-neon-blue/20' : 'bg-dark-800/30 hover:bg-glass-light'}`}>
                <div><p className="text-sm font-medium text-white">{plan.title}</p><p className="text-xs text-dark-400">{new Date(plan.created_at).toLocaleDateString()}</p></div>
                <button onClick={(e) => { e.stopPropagation(); deletePlan(plan.id); }} className="text-dark-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
