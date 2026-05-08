import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { BarChart3, TrendingUp, Clock, Target, Zap, Brain, Award, BookOpen } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';

const weeklyData = [
  { day: 'Mon', hours: 3.5, score: 72, topics: 2 }, { day: 'Tue', hours: 4.2, score: 78, topics: 3 },
  { day: 'Wed', hours: 2.8, score: 65, topics: 1 }, { day: 'Thu', hours: 5.1, score: 85, topics: 4 },
  { day: 'Fri', hours: 3.9, score: 80, topics: 2 }, { day: 'Sat', hours: 6.0, score: 90, topics: 5 },
  { day: 'Sun', hours: 4.5, score: 82, topics: 3 },
];
const subjectData = [
  { subject: 'Data Structures', score: 85 }, { subject: 'Algorithms', score: 72 },
  { subject: 'Machine Learning', score: 90 }, { subject: 'Web Dev', score: 88 },
  { subject: 'Databases', score: 65 }, { subject: 'System Design', score: 70 },
];
const pieData = [
  { name: 'Programming', value: 35, color: '#00d4ff' }, { name: 'Theory', value: 25, color: '#a855f7' },
  { name: 'Projects', value: 20, color: '#22c55e' }, { name: 'Quizzes', value: 20, color: '#f59e0b' },
];
const monthlyProgress = [
  { week: 'W1', score: 65 }, { week: 'W2', score: 70 }, { week: 'W3', score: 75 }, { week: 'W4', score: 78 },
  { week: 'W5', score: 82 }, { week: 'W6', score: 85 }, { week: 'W7', score: 83 }, { week: 'W8', score: 88 },
];
const aiInsights = [
  { icon: TrendingUp, text: 'Your programming skills are improving rapidly. You scored 15% higher this week.', color: 'text-green-400' },
  { icon: Target, text: 'Data Structures needs more practice. Consider scheduling extra study sessions.', color: 'text-yellow-400' },
  { icon: Zap, text: 'You have a 7-day study streak! Keep it up for maximum retention.', color: 'text-neon-blue' },
  { icon: Brain, text: 'Your ML quiz scores suggest strong conceptual understanding. Try advanced topics.', color: 'text-neon-purple' },
];

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [, setAnalytics] = useState<any[]>([]);

  useEffect(() => {
    if (user) { supabase.from('analytics').select('*').eq('user_id', user.id).order('date', { ascending: false }).limit(30).then(({ data }) => { setAnalytics(data || []); }); }
  }, [user]);

  const tooltipStyle = { contentStyle: { background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }, labelStyle: { color: '#fff' } };

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-2"><div className="w-10 h-10 rounded-xl bg-neon-gradient flex items-center justify-center"><BarChart3 className="w-5 h-5 text-white" /></div><div><h1 className="section-title">Progress Analytics</h1><p className="section-subtitle">Track your learning journey with AI insights</p></div></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Clock, label: 'Total Study Hours', value: '142h', change: '+12%', color: 'text-neon-blue' },
          { icon: Target, label: 'Quizzes Completed', value: '48', change: '+8%', color: 'text-neon-purple' },
          { icon: Award, label: 'Average Score', value: '82%', change: '+5%', color: 'text-green-400' },
          { icon: BookOpen, label: 'Topics Mastered', value: '23', change: '+3', color: 'text-yellow-400' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
            <div className="flex items-center justify-between"><stat.icon className={`w-5 h-5 ${stat.color}`} /><span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">{stat.change}</span></div>
            <div className="text-2xl font-bold text-white">{stat.value}</div><div className="text-xs text-dark-400">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Weekly Study Hours</h3>
          <ResponsiveContainer width="100%" height={250}><BarChart data={weeklyData}><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} /><Tooltip {...tooltipStyle} /><Bar dataKey="hours" fill="#00d4ff" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Quiz Score Trend</h3>
          <ResponsiveContainer width="100%" height={250}><AreaChart data={weeklyData}><defs><linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} /><stop offset="95%" stopColor="#a855f7" stopOpacity={0} /></linearGradient></defs><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} /><Tooltip {...tooltipStyle} /><Area type="monotone" dataKey="score" stroke="#a855f7" fill="url(#scoreGrad)" strokeWidth={2} /></AreaChart></ResponsiveContainer>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Subject Proficiency</h3>
          <ResponsiveContainer width="100%" height={250}><RadarChart data={subjectData}><PolarGrid stroke="rgba(255,255,255,0.1)" /><PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 10 }} /><Radar name="Score" dataKey="score" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.2} /></RadarChart></ResponsiveContainer>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Study Distribution</h3>
          <ResponsiveContainer width="100%" height={250}><PieChart><Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={4}>{pieData.map((entry, i) => (<Cell key={i} fill={entry.color} />))}</Pie><Tooltip {...tooltipStyle} /></PieChart></ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-3 mt-2">{pieData.map((d, i) => (<div key={i} className="flex items-center gap-1.5 text-xs"><div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} /><span className="text-dark-400">{d.name}</span></div>))}</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Monthly Progress</h3>
          <ResponsiveContainer width="100%" height={250}><AreaChart data={monthlyProgress}><defs><linearGradient id="monthGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} /><stop offset="95%" stopColor="#22c55e" stopOpacity={0} /></linearGradient></defs><XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} /><Tooltip {...tooltipStyle} /><Area type="monotone" dataKey="score" stroke="#22c55e" fill="url(#monthGrad)" strokeWidth={2} /></AreaChart></ResponsiveContainer>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Brain className="w-5 h-5 text-neon-purple" /> AI Insights</h2>
        <div className="grid md:grid-cols-2 gap-4">{aiInsights.map((insight, i) => (<div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-dark-800/30"><insight.icon className={`w-5 h-5 ${insight.color} shrink-0 mt-0.5`} /><p className="text-sm text-dark-300 leading-relaxed">{insight.text}</p></div>))}</div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Skill Progress</h2>
        <div className="space-y-4">{subjectData.map((subject, i) => (
          <div key={i}><div className="flex items-center justify-between mb-1.5"><span className="text-sm text-dark-300">{subject.subject}</span><span className="text-sm font-medium text-white">{subject.score}%</span></div>
            <div className="h-2 bg-dark-800 rounded-full overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: `${subject.score}%` }} transition={{ duration: 1, delay: 0.8 + i * 0.1 }} className="h-full bg-neon-gradient rounded-full" /></div>
          </div>
        ))}</div>
      </motion.div>
    </div>
  );
}
