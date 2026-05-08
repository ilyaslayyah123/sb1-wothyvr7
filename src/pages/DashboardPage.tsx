import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Compass, BookOpen, HelpCircle, Clock, TrendingUp, Target, ArrowRight, Zap, Calendar, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const weeklyData = [
  { day: 'Mon', hours: 3.5, score: 72 },
  { day: 'Tue', hours: 4.2, score: 78 },
  { day: 'Wed', hours: 2.8, score: 65 },
  { day: 'Thu', hours: 5.1, score: 85 },
  { day: 'Fri', hours: 3.9, score: 80 },
  { day: 'Sat', hours: 6.0, score: 90 },
  { day: 'Sun', hours: 4.5, score: 82 },
];

const quickActions = [
  { icon: Compass, label: 'Career Navigator', to: '/career', color: 'from-blue-500 to-cyan-400' },
  { icon: BookOpen, label: 'Study Planner', to: '/study-planner', color: 'from-purple-500 to-pink-400' },
  { icon: HelpCircle, label: 'Take Quiz', to: '/quiz', color: 'from-green-500 to-emerald-400' },
  { icon: Calendar, label: 'Timetable', to: '/timetable', color: 'from-orange-500 to-yellow-400' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [recentQuizzes, setRecentQuizzes] = useState<any[]>([]);
  const [upcomingReminders, setUpcomingReminders] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle().then(({ data }) => setProfile(data));
      supabase.from('quiz_attempts').select('*, quizzes(title)').eq('user_id', user.id).order('completed_at', { ascending: false }).limit(5).then(({ data }) => setRecentQuizzes(data || []));
      supabase.from('reminders').select('*').eq('user_id', user.id).eq('is_completed', false).order('due_date').limit(5).then(({ data }) => setUpcomingReminders(data || []));
    }
  }, [user]);

  const firstName = profile?.full_name?.split(' ')[0] || 'Student';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white">{greeting}, {firstName}!</h1>
        <p className="text-dark-400 mt-1">Here's your learning overview for today.</p>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Link to={action.to} className="glass-card-hover p-5 flex flex-col items-center gap-3 group">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium text-white">{action.label}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Clock, label: 'Study Hours', value: '29.5h', change: '+12%', color: 'text-neon-blue' },
          { icon: Target, label: 'Quizzes Taken', value: '24', change: '+8%', color: 'text-neon-purple' },
          { icon: TrendingUp, label: 'Avg Score', value: '82%', change: '+5%', color: 'text-green-400' },
          { icon: Zap, label: 'Streak', value: '7 days', change: 'Best!', color: 'text-yellow-400' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }} className="stat-card">
            <div className="flex items-center justify-between">
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
              <span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">{stat.change}</span>
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
            <div className="text-xs text-dark-400">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div><h3 className="text-lg font-semibold text-white">Study Hours</h3><p className="text-xs text-dark-400">This week</p></div>
            <BarChart3 className="w-5 h-5 text-neon-blue" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weeklyData}>
              <defs><linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} /><stop offset="95%" stopColor="#00d4ff" stopOpacity={0} /></linearGradient></defs>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} labelStyle={{ color: '#fff' }} />
              <Area type="monotone" dataKey="hours" stroke="#00d4ff" fill="url(#colorHours)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <div><h3 className="text-lg font-semibold text-white">Quiz Scores</h3><p className="text-xs text-dark-400">This week</p></div>
            <TrendingUp className="w-5 h-5 text-neon-purple" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weeklyData}>
              <defs><linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} /><stop offset="95%" stopColor="#a855f7" stopOpacity={0} /></linearGradient></defs>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} labelStyle={{ color: '#fff' }} />
              <Area type="monotone" dataKey="score" stroke="#a855f7" fill="url(#colorScore)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Recent Quizzes</h3>
            <Link to="/quiz" className="text-xs text-neon-blue hover:underline flex items-center gap-1">View All <ArrowRight className="w-3 h-3" /></Link>
          </div>
          {recentQuizzes.length === 0 ? (
            <div className="text-center py-8"><HelpCircle className="w-8 h-8 text-dark-600 mx-auto mb-2" /><p className="text-sm text-dark-400">No quizzes taken yet</p><Link to="/quiz" className="text-xs text-neon-blue hover:underline mt-2 inline-block">Take your first quiz</Link></div>
          ) : (
            <div className="space-y-3">
              {recentQuizzes.map((q: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-glass-light hover:bg-glass-medium transition-colors">
                  <div><p className="text-sm font-medium text-white">{q.quizzes?.title || 'Quiz'}</p><p className="text-xs text-dark-400">{new Date(q.completed_at).toLocaleDateString()}</p></div>
                  <div className={`text-sm font-bold ${q.percentage >= 80 ? 'text-green-400' : q.percentage >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{q.percentage}%</div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Upcoming Deadlines</h3>
            <Link to="/timetable" className="text-xs text-neon-blue hover:underline flex items-center gap-1">View All <ArrowRight className="w-3 h-3" /></Link>
          </div>
          {upcomingReminders.length === 0 ? (
            <div className="text-center py-8"><Calendar className="w-8 h-8 text-dark-600 mx-auto mb-2" /><p className="text-sm text-dark-400">No upcoming deadlines</p><Link to="/timetable" className="text-xs text-neon-blue hover:underline mt-2 inline-block">Add a reminder</Link></div>
          ) : (
            <div className="space-y-3">
              {upcomingReminders.map((r: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-glass-light hover:bg-glass-medium transition-colors">
                  <div><p className="text-sm font-medium text-white">{r.title}</p><p className="text-xs text-dark-400">{new Date(r.due_date).toLocaleDateString()}</p></div>
                  <span className="text-xs px-2 py-1 rounded-full bg-neon-purple/10 text-neon-purple">{r.reminder_type}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="glass-card p-6 border-neon-blue/20">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-neon-gradient flex items-center justify-center shrink-0"><Zap className="w-5 h-5 text-white" /></div>
          <div>
            <h3 className="text-sm font-semibold text-white mb-1">AI Insight</h3>
            <p className="text-sm text-dark-300 leading-relaxed">Your programming skills are improving rapidly! You've scored 15% higher on quizzes this week. Consider focusing more on Data Structures — it's your weakest area based on recent attempts. Try scheduling a dedicated study session for it this week.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
