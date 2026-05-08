import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  GraduationCap, Compass, BookOpen, HelpCircle, Calendar,
  BarChart3, MessageCircle, ArrowRight, Star, ChevronDown,
  Zap
} from 'lucide-react';
import { useState } from 'react';

const features = [
  { icon: Compass, title: 'AI Career Navigator', desc: 'Get personalized career recommendations based on your skills, interests, and goals with ML-powered analysis.' },
  { icon: BookOpen, title: 'Smart Study Planner', desc: 'AI generates personalized weekly and daily study plans with curated free resources.' },
  { icon: HelpCircle, title: 'AI Quiz Generator', desc: 'Auto-generate MCQs, short questions, and coding challenges with instant grading and feedback.' },
  { icon: Calendar, title: 'Smart Timetable', desc: 'AI-optimized study schedules with Pomodoro sessions, exam prep mode, and deadline reminders.' },
  { icon: BarChart3, title: 'Progress Analytics', desc: 'Track your growth with interactive charts, AI insights, and productivity scores.' },
  { icon: MessageCircle, title: 'AI Assistant', desc: 'Chat with your AI study companion for instant help, explanations, and guidance.' },
];

const stats = [
  { value: '10K+', label: 'Students' },
  { value: '50+', label: 'Career Paths' },
  { value: '95%', label: 'Accuracy' },
  { value: '4.9', label: 'Rating' },
];

const testimonials = [
  { name: 'Sarah Chen', role: 'CS Student, MIT', text: 'EduNavigator helped me discover my passion for UX design. The career recommendations were spot-on!', avatar: 'SC' },
  { name: 'Raj Patel', role: 'Data Science Major', text: 'The AI quiz generator is incredible. It adapts to my weak areas and helps me improve systematically.', avatar: 'RP' },
  { name: 'Emily Rodriguez', role: 'Software Engineer', text: 'The study planner kept me on track during finals. My grades improved by 30% in one semester.', avatar: 'ER' },
];

const faqs = [
  { q: 'How does the AI career recommendation work?', a: 'Our ML model analyzes your interests, skills, GPA, and career goals using a decision tree algorithm to match you with the best career paths and provide personalized roadmaps.' },
  { q: 'Is EduNavigator free to use?', a: 'Yes! EduNavigator offers a free tier with access to all core features including career recommendations, study planning, and quiz generation.' },
  { q: 'Can I use it for any field of study?', a: 'Absolutely. EduNavigator covers technology, data science, design, business, healthcare, finance, marketing, and many more fields.' },
  { q: 'How accurate are the AI recommendations?', a: 'Our career recommendation engine achieves 95% accuracy based on validation against career outcomes of 10,000+ professionals.' },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-dark-950 overflow-x-hidden">
      <nav className="fixed top-0 w-full z-50 bg-dark-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/APP_imgn.png" alt="EduNavigator" className="w-9 h-9" />
            <span className="text-lg font-bold text-white">EduNavigator</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-dark-300 hover:text-white transition-colors">Features</a>
            <a href="#testimonials" className="text-sm text-dark-300 hover:text-white transition-colors">Testimonials</a>
            <a href="#faq" className="text-sm text-dark-300 hover:text-white transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-dark-300 hover:text-white transition-colors px-4 py-2">Sign In</Link>
            <Link to="/register" className="gradient-btn text-sm !py-2 !px-5">Get Started</Link>
          </div>
        </div>
      </nav>

      <section className="relative pt-32 pb-20 px-6">
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-blue/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-purple/5 rounded-full blur-3xl" />
        <div className="relative max-w-7xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-glass-medium border border-white/10 mb-8">
              <Zap className="w-4 h-4 text-neon-blue" />
              <span className="text-sm text-dark-300">AI-Powered Career & Study Platform</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
              <span className="text-white">Navigate Your </span><span className="gradient-text">Career</span><br />
              <span className="text-white">with AI </span><span className="gradient-text">Intelligence</span>
            </h1>
            <p className="text-lg md:text-xl text-dark-300 max-w-2xl mx-auto mb-10 leading-relaxed">
              Get personalized career recommendations, smart study plans, AI-generated quizzes, and track your progress — all powered by machine learning.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="gradient-btn text-base flex items-center gap-2">Start Free <ArrowRight className="w-5 h-5" /></Link>
              <a href="#features" className="px-6 py-3 rounded-xl border border-white/10 text-white hover:bg-glass-medium transition-all">Explore Features</a>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl md:text-4xl font-bold gradient-text">{stat.value}</div>
                <div className="text-sm text-dark-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Everything You Need to <span className="gradient-text">Succeed</span></h2>
            <p className="text-dark-400 max-w-xl mx-auto">AI-powered tools designed to guide your academic journey and career path.</p>
          </motion.div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass-card-hover p-6 group">
                <div className="w-12 h-12 rounded-xl bg-neon-gradient/10 flex items-center justify-center mb-4 group-hover:shadow-neon-blue transition-all">
                  <feature.icon className="w-6 h-6 text-neon-blue" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-dark-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-20 px-6 bg-dark-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Loved by <span className="gradient-text">Students</span></h2>
            <p className="text-dark-400">See what students are saying about EduNavigator.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="glass-card p-6">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (<Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" />))}
                </div>
                <p className="text-sm text-dark-300 mb-6 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-neon-gradient flex items-center justify-center text-sm font-bold">{t.avatar}</div>
                  <div>
                    <div className="text-sm font-semibold text-white">{t.name}</div>
                    <div className="text-xs text-dark-400">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Frequently Asked <span className="gradient-text">Questions</span></h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="glass-card overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-5 text-left">
                  <span className="text-sm font-medium text-white">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-dark-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="px-5 pb-5">
                    <p className="text-sm text-dark-400 leading-relaxed">{faq.a}</p>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass-card p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-neon-gradient opacity-5" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Navigate Your Future?</h2>
              <p className="text-dark-400 mb-8 max-w-lg mx-auto">Join thousands of students using AI to make smarter career and study decisions.</p>
              <Link to="/register" className="gradient-btn text-base inline-flex items-center gap-2">Get Started Free <ArrowRight className="w-5 h-5" /></Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-neon-gradient flex items-center justify-center"><GraduationCap className="w-5 h-5 text-white" /></div>
                <span className="text-lg font-bold text-white">EduNavigator</span>
              </div>
              <p className="text-sm text-dark-400">AI-powered career and study companion for students.</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Product</h4>
              <div className="space-y-2">
                {['Career Navigator', 'Study Planner', 'Quiz Generator', 'Analytics'].map(item => (
                  <p key={item} className="text-sm text-dark-400 hover:text-white cursor-pointer transition-colors">{item}</p>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Resources</h4>
              <div className="space-y-2">
                {['Documentation', 'Blog', 'Community', 'Support'].map(item => (
                  <p key={item} className="text-sm text-dark-400 hover:text-white cursor-pointer transition-colors">{item}</p>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Company</h4>
              <div className="space-y-2">
                {['About', 'Careers', 'Privacy', 'Terms'].map(item => (
                  <p key={item} className="text-sm text-dark-400 hover:text-white cursor-pointer transition-colors">{item}</p>
                ))}
              </div>
            </div>
          </div>
          <div className="border-t border-white/5 pt-8 text-center">
            <p className="text-sm text-dark-500">2026 EduNavigator. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
