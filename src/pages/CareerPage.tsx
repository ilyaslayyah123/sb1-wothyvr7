import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Compass, Search, MapPin, TrendingUp, Award, Wrench, FolderOpen, BookOpen, ChevronRight, Sparkles, Loader2 } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';

const interestOptions = ['Programming', 'Design', 'Data Analysis', 'Marketing', 'Finance', 'Healthcare', 'AI/ML', 'Cybersecurity', 'Writing', 'Research', 'Management', 'Teaching', 'Music', 'Photography', 'Gaming'];
const skillOptions = ['Python', 'JavaScript', 'React', 'SQL', 'Figma', 'Excel', 'Public Speaking', 'Leadership', 'Problem Solving', 'Critical Thinking', 'Communication', 'Teamwork'];

interface CareerResult {
  id: string; title: string; field: string; description: string; match_percentage: number;
  required_skills: string[]; tools_to_learn: string[]; recommended_projects: string[];
  certifications: string[]; avg_salary: string; growth_outlook: string; icon_name: string;
}

export default function CareerPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [step, setStep] = useState(0);
  const [interests, setInterests] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [gpa, setGpa] = useState('');
  const [careerGoal, setCareerGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<CareerResult[]>([]);
  const [selectedCareer, setSelectedCareer] = useState<CareerResult | null>(null);
  const [careers, setCareers] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('careers').select('*').then(({ data }) => setCareers(data || []));
    if (user) {
      supabase.from('profiles').select('interests, skills, gpa, career_goals').eq('user_id', user.id).maybeSingle().then(({ data }) => {
        if (data) { setInterests(data.interests || []); setSkills(data.skills || []); setGpa(data.gpa?.toString() || ''); setCareerGoal(data.career_goals || ''); }
      });
    }
  }, [user]);

  const toggleItem = (item: string, list: string[], setList: (v: string[]) => void) => {
    setList(list.includes(item) ? list.filter(i => i !== item) : [...list, item]);
  };

  const generateRecommendations = async () => {
    setLoading(true);
    try {
      const scoredCareers = careers.map(career => {
        const allCareerTerms = [...(career.required_skills || []), ...(career.tools_to_learn || []), career.field.toLowerCase()];
        let matchScore = 0, maxScore = 0;
        interests.forEach(interest => { maxScore += 10; if (allCareerTerms.some(t => t.toLowerCase().includes(interest.toLowerCase()) || interest.toLowerCase().includes(t.toLowerCase()))) matchScore += 10; });
        skills.forEach(skill => { maxScore += 10; if (allCareerTerms.some(t => t.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(t.toLowerCase()))) matchScore += 10; });
        const gpaNum = parseFloat(gpa); if (gpaNum >= 3.5) matchScore += 10; else if (gpaNum >= 3.0) matchScore += 7; else if (gpaNum >= 2.5) matchScore += 4; maxScore += 10;
        if (careerGoal) { maxScore += 10; const goalLower = careerGoal.toLowerCase(); if (allCareerTerms.some(t => goalLower.includes(t.toLowerCase()) || t.toLowerCase().includes(goalLower))) matchScore += 10; }
        const percentage = maxScore > 0 ? Math.min(98, Math.round((matchScore / maxScore) * 100)) : Math.floor(Math.random() * 30 + 40);
        return { id: career.id, title: career.title, field: career.field, description: career.description, match_percentage: percentage, required_skills: career.required_skills, tools_to_learn: career.tools_to_learn, recommended_projects: career.recommended_projects, certifications: career.certifications, avg_salary: career.avg_salary, growth_outlook: career.growth_outlook, icon_name: career.icon_name };
      });
      scoredCareers.sort((a, b) => b.match_percentage - a.match_percentage);
      setResults(scoredCareers.slice(0, 6));
      if (user) { for (const result of scoredCareers.slice(0, 6)) { await supabase.from('career_recommendations').upsert({ user_id: user.id, career_id: result.id, match_percentage: result.match_percentage, reasoning: `Based on your interests in ${interests.join(', ')} and skills in ${skills.join(', ')}` }, { onConflict: 'user_id,career_id' }); } }
      setStep(3);
    } catch (err) { showToast('Failed to generate recommendations', 'error'); } finally { setLoading(false); }
  };

  const radarData = selectedCareer ? selectedCareer.required_skills.slice(0, 6).map(skill => ({ subject: skill, A: skills.includes(skill) ? 90 : 30, B: 60 })) : [];

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-neon-gradient flex items-center justify-center"><Compass className="w-5 h-5 text-white" /></div>
        <div><h1 className="section-title">AI Career Navigator</h1><p className="section-subtitle">Get personalized career recommendations powered by ML</p></div>
      </div>

      <div className="flex items-center gap-2 mb-8">
        {['Interests', 'Skills', 'Goals', 'Results'].map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i <= step ? 'bg-neon-gradient text-white' : 'bg-dark-800 text-dark-400'}`}>{i + 1}</div>
            <span className={`text-xs hidden sm:inline ${i <= step ? 'text-white' : 'text-dark-400'}`}>{label}</span>
            {i < 3 && <div className={`w-8 h-0.5 ${i < step ? 'bg-neon-blue' : 'bg-dark-700'}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="interests" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-2">What are you interested in?</h2>
              <p className="text-sm text-dark-400 mb-6">Select all that apply</p>
              <div className="flex flex-wrap gap-2 mb-6">
                {interestOptions.map(interest => (<button key={interest} onClick={() => toggleItem(interest, interests, setInterests)} className={`px-4 py-2 rounded-xl text-sm transition-all ${interests.includes(interest) ? 'bg-neon-gradient text-white shadow-neon-blue' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>{interest}</button>))}
              </div>
              <div className="flex justify-end"><button onClick={() => setStep(1)} disabled={interests.length === 0} className="gradient-btn disabled:opacity-50">Next <ChevronRight className="w-4 h-4" /></button></div>
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="skills" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-2">What skills do you have?</h2>
              <p className="text-sm text-dark-400 mb-6">Select all that apply</p>
              <div className="flex flex-wrap gap-2 mb-6">
                {skillOptions.map(skill => (<button key={skill} onClick={() => toggleItem(skill, skills, setSkills)} className={`px-4 py-2 rounded-xl text-sm transition-all ${skills.includes(skill) ? 'bg-neon-pink-gradient text-white shadow-neon-pink' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>{skill}</button>))}
              </div>
              <div className="flex justify-between">
                <button onClick={() => setStep(0)} className="px-6 py-3 rounded-xl border border-dark-600 text-dark-300 hover:text-white hover:border-dark-500 transition-all">Back</button>
                <button onClick={() => setStep(2)} disabled={skills.length === 0} className="gradient-btn disabled:opacity-50">Next <ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="goals" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-2">Tell us more about you</h2>
              <p className="text-sm text-dark-400 mb-6">This helps our AI give better recommendations</p>
              <div className="space-y-4 mb-6">
                <div><label className="text-sm text-dark-300 mb-1.5 block">GPA / Marks</label><input type="number" step="0.1" min="0" max="4" value={gpa} onChange={e => setGpa(e.target.value)} className="input-field" placeholder="e.g. 3.5" /></div>
                <div><label className="text-sm text-dark-300 mb-1.5 block">Career Goal</label><textarea value={careerGoal} onChange={e => setCareerGoal(e.target.value)} className="input-field min-h-[80px] resize-none" placeholder="e.g. I want to become a software engineer at a top tech company..." /></div>
              </div>
              <div className="flex justify-between">
                <button onClick={() => setStep(1)} className="px-6 py-3 rounded-xl border border-dark-600 text-dark-300 hover:text-white hover:border-dark-500 transition-all">Back</button>
                <button onClick={generateRecommendations} disabled={loading} className="gradient-btn-pink flex items-center gap-2 disabled:opacity-50">
                  {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing...</> : <><Sparkles className="w-5 h-5" /> Get Recommendations</>}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <h2 className="text-lg font-semibold text-white mb-2">Your Career Matches</h2>
                {results.map((career, i) => (
                  <motion.div key={career.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} onClick={() => setSelectedCareer(career)} className={`glass-card-hover p-5 cursor-pointer ${selectedCareer?.id === career.id ? 'neon-border' : ''}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div><h3 className="text-lg font-semibold text-white">{career.title}</h3><p className="text-xs text-dark-400">{career.field}</p></div>
                      <div className="text-right"><div className="text-2xl font-bold gradient-text">{career.match_percentage}%</div><p className="text-xs text-dark-400">Match</p></div>
                    </div>
                    <p className="text-sm text-dark-300 mb-3">{career.description}</p>
                    <div className="flex items-center gap-4 text-xs text-dark-400">
                      <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> {career.avg_salary}</span>
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {career.growth_outlook}</span>
                    </div>
                    <div className="mt-3 h-2 bg-dark-800 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${career.match_percentage}%` }} transition={{ duration: 1, delay: i * 0.2 }} className="h-full bg-neon-gradient rounded-full" />
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="space-y-4">
                {selectedCareer ? (
                  <>
                    <div className="glass-card p-5">
                      <h3 className="text-lg font-semibold text-white mb-1">{selectedCareer.title}</h3>
                      <p className="text-xs text-dark-400 mb-4">{selectedCareer.field}</p>
                      {radarData.length > 0 && (<div className="mb-4"><ResponsiveContainer width="100%" height={200}><RadarChart data={radarData}><PolarGrid stroke="rgba(255,255,255,0.1)" /><PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 10 }} /><Radar name="You" dataKey="A" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.2} /><Radar name="Required" dataKey="B" stroke="#a855f7" fill="#a855f7" fillOpacity={0.1} /></RadarChart></ResponsiveContainer></div>)}
                      <div className="space-y-4">
                        <div><h4 className="text-sm font-medium text-white flex items-center gap-2 mb-2"><Wrench className="w-4 h-4 text-neon-blue" /> Required Skills</h4><div className="flex flex-wrap gap-1.5">{selectedCareer.required_skills.map(s => (<span key={s} className={`text-xs px-2 py-1 rounded-lg ${skills.includes(s) ? 'bg-green-500/10 text-green-400' : 'bg-dark-800 text-dark-300'}`}>{s}</span>))}</div></div>
                        <div><h4 className="text-sm font-medium text-white flex items-center gap-2 mb-2"><BookOpen className="w-4 h-4 text-neon-purple" /> Tools to Learn</h4><div className="flex flex-wrap gap-1.5">{selectedCareer.tools_to_learn.map(t => (<span key={t} className="text-xs px-2 py-1 rounded-lg bg-neon-purple/10 text-neon-purple">{t}</span>))}</div></div>
                        <div><h4 className="text-sm font-medium text-white flex items-center gap-2 mb-2"><FolderOpen className="w-4 h-4 text-neon-green" /> Projects</h4><ul className="space-y-1">{selectedCareer.recommended_projects.map(p => (<li key={p} className="text-xs text-dark-300 flex items-start gap-2"><span className="text-neon-green mt-0.5">-</span> {p}</li>))}</ul></div>
                        <div><h4 className="text-sm font-medium text-white flex items-center gap-2 mb-2"><Award className="w-4 h-4 text-yellow-400" /> Certifications</h4><ul className="space-y-1">{selectedCareer.certifications.map(c => (<li key={c} className="text-xs text-dark-300 flex items-start gap-2"><span className="text-yellow-400 mt-0.5">-</span> {c}</li>))}</ul></div>
                      </div>
                    </div>
                    <button onClick={() => setStep(0)} className="w-full px-4 py-3 rounded-xl border border-dark-600 text-dark-300 hover:text-white hover:border-dark-500 transition-all text-sm">Start Over</button>
                  </>
                ) : (
                  <div className="glass-card p-8 text-center"><Search className="w-8 h-8 text-dark-600 mx-auto mb-3" /><p className="text-sm text-dark-400">Select a career to see details</p></div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
