import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Mail, GraduationCap, Target, CreditCard as Edit3, Save, BookOpen, Award } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({});
  const [stats, setStats] = useState({ quizzes: 0, avgScore: 0, studyPlans: 0, recommendations: 0 });

  useEffect(() => {
    if (user) {
      supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle().then(({ data }) => { setProfile(data); setForm(data || {}); });
      Promise.all([
        supabase.from('quiz_attempts').select('percentage').eq('user_id', user.id),
        supabase.from('study_plans').select('id').eq('user_id', user.id),
        supabase.from('career_recommendations').select('id').eq('user_id', user.id),
      ]).then(([quizzes, plans, recs]) => {
        const quizData = quizzes.data || [];
        const avg = quizData.length > 0 ? quizData.reduce((a: number, b: any) => a + (b.percentage || 0), 0) / quizData.length : 0;
        setStats({ quizzes: quizData.length, avgScore: Math.round(avg), studyPlans: plans.data?.length || 0, recommendations: recs.data?.length || 0 });
      });
    }
  }, [user]);

  const saveProfile = async () => {
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ full_name: form.full_name, bio: form.bio, university: form.university, major: form.major, year_of_study: form.year_of_study, gpa: form.gpa, interests: form.interests, skills: form.skills, career_goals: form.career_goals, phone: form.phone }).eq('user_id', user.id);
    if (error) { showToast('Failed to update profile', 'error'); return; }
    setProfile({ ...form }); setEditing(false); showToast('Profile updated!', 'success');
  };

  const toggleArrayItem = (field: string, item: string) => {
    const arr: string[] = form[field] || [];
    setForm({ ...form, [field]: arr.includes(item) ? arr.filter((i: string) => i !== item) : [...arr, item] });
  };

  const interestOptions = ['Programming', 'Design', 'Data Analysis', 'Marketing', 'Finance', 'Healthcare', 'AI/ML', 'Cybersecurity', 'Writing', 'Research'];
  const skillOptions = ['Python', 'JavaScript', 'React', 'SQL', 'Figma', 'Excel', 'Public Speaking', 'Leadership', 'Problem Solving', 'Communication'];

  if (!profile) return null;

  return (
    <div className="page-container max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-neon-gradient opacity-5" />
        <div className="relative flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-neon-gradient flex items-center justify-center text-2xl font-bold shadow-neon-blue">{(profile.full_name || user?.email || 'U')[0].toUpperCase()}</div>
            <div>
              <h1 className="text-2xl font-bold text-white">{profile.full_name || 'Student'}</h1>
              <p className="text-sm text-dark-400 flex items-center gap-1"><Mail className="w-3 h-3" /> {user?.email}</p>
              {profile.university && <p className="text-sm text-dark-400 flex items-center gap-1 mt-0.5"><GraduationCap className="w-3 h-3" /> {profile.university}</p>}
            </div>
          </div>
          <button onClick={() => editing ? saveProfile() : setEditing(true)} className={editing ? 'gradient-btn text-sm flex items-center gap-2' : 'px-4 py-2 rounded-xl border border-dark-600 text-dark-300 hover:text-white text-sm flex items-center gap-2'}>
            {editing ? <><Save className="w-4 h-4" /> Save</> : <><Edit3 className="w-4 h-4" /> Edit</>}
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[{ icon: BookOpen, label: 'Quizzes', value: stats.quizzes, color: 'text-neon-blue' }, { icon: Award, label: 'Avg Score', value: `${stats.avgScore}%`, color: 'text-neon-purple' }, { icon: Target, label: 'Study Plans', value: stats.studyPlans, color: 'text-green-400' }, { icon: GraduationCap, label: 'Career Matches', value: stats.recommendations, color: 'text-yellow-400' }].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.1 }} className="stat-card">
            <stat.icon className={`w-5 h-5 ${stat.color}`} /><div className="text-2xl font-bold text-white">{stat.value}</div><div className="text-xs text-dark-400">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Profile Details</h2>
        {editing ? (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div><label className="text-sm text-dark-300 mb-1.5 block">Full Name</label><input type="text" value={form.full_name || ''} onChange={e => setForm({ ...form, full_name: e.target.value })} className="input-field" /></div>
              <div><label className="text-sm text-dark-300 mb-1.5 block">University</label><input type="text" value={form.university || ''} onChange={e => setForm({ ...form, university: e.target.value })} className="input-field" /></div>
              <div><label className="text-sm text-dark-300 mb-1.5 block">Major</label><input type="text" value={form.major || ''} onChange={e => setForm({ ...form, major: e.target.value })} className="input-field" /></div>
              <div><label className="text-sm text-dark-300 mb-1.5 block">Year of Study</label><select value={form.year_of_study || ''} onChange={e => setForm({ ...form, year_of_study: e.target.value })} className="input-field"><option value="">Select</option><option value="Freshman">Freshman</option><option value="Sophomore">Sophomore</option><option value="Junior">Junior</option><option value="Senior">Senior</option><option value="Graduate">Graduate</option></select></div>
              <div><label className="text-sm text-dark-300 mb-1.5 block">GPA</label><input type="number" step="0.1" min="0" max="4" value={form.gpa || ''} onChange={e => setForm({ ...form, gpa: e.target.value })} className="input-field" /></div>
              <div><label className="text-sm text-dark-300 mb-1.5 block">Phone</label><input type="tel" value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} className="input-field" /></div>
            </div>
            <div><label className="text-sm text-dark-300 mb-1.5 block">Bio</label><textarea value={form.bio || ''} onChange={e => setForm({ ...form, bio: e.target.value })} className="input-field min-h-[80px] resize-none" /></div>
            <div><label className="text-sm text-dark-300 mb-1.5 block">Career Goals</label><textarea value={form.career_goals || ''} onChange={e => setForm({ ...form, career_goals: e.target.value })} className="input-field min-h-[80px] resize-none" /></div>
            <div><label className="text-sm text-dark-300 mb-2 block">Interests</label><div className="flex flex-wrap gap-2">{interestOptions.map(i => (<button key={i} onClick={() => toggleArrayItem('interests', i)} className={`px-3 py-1.5 rounded-lg text-xs transition-all ${(form.interests || []).includes(i) ? 'bg-neon-gradient text-white' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>{i}</button>))}</div></div>
            <div><label className="text-sm text-dark-300 mb-2 block">Skills</label><div className="flex flex-wrap gap-2">{skillOptions.map(s => (<button key={s} onClick={() => toggleArrayItem('skills', s)} className={`px-3 py-1.5 rounded-lg text-xs transition-all ${(form.skills || []).includes(s) ? 'bg-neon-pink-gradient text-white' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>{s}</button>))}</div></div>
            <div className="flex justify-end gap-2"><button onClick={() => { setForm(profile); setEditing(false); }} className="px-4 py-2 rounded-xl border border-dark-600 text-dark-300 text-sm">Cancel</button><button onClick={saveProfile} className="gradient-btn text-sm">Save Changes</button></div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {[{ label: 'University', value: profile.university }, { label: 'Major', value: profile.major }, { label: 'Year', value: profile.year_of_study }, { label: 'GPA', value: profile.gpa }, { label: 'Phone', value: profile.phone }, { label: 'Email', value: user?.email }].map((item, i) => (
                <div key={i}><span className="text-xs text-dark-500">{item.label}</span><p className="text-sm text-white">{item.value || 'Not set'}</p></div>
              ))}
            </div>
            {profile.bio && <div><span className="text-xs text-dark-500">Bio</span><p className="text-sm text-dark-200 mt-1">{profile.bio}</p></div>}
            {profile.career_goals && <div><span className="text-xs text-dark-500">Career Goals</span><p className="text-sm text-dark-200 mt-1">{profile.career_goals}</p></div>}
            {(profile.interests || []).length > 0 && <div><span className="text-xs text-dark-500">Interests</span><div className="flex flex-wrap gap-1.5 mt-1">{profile.interests.map((i: string) => (<span key={i} className="text-xs px-2 py-1 rounded-lg bg-neon-blue/10 text-neon-blue">{i}</span>))}</div></div>}
            {(profile.skills || []).length > 0 && <div><span className="text-xs text-dark-500">Skills</span><div className="flex flex-wrap gap-1.5 mt-1">{profile.skills.map((s: string) => (<span key={s} className="text-xs px-2 py-1 rounded-lg bg-neon-purple/10 text-neon-purple">{s}</span>))}</div></div>}
          </div>
        )}
      </div>
    </div>
  );
}
