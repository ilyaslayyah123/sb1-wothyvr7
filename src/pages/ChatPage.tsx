import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { MessageCircle, Send, Bot, User, Trash2, Mic, MicOff } from 'lucide-react';

const aiResponses: Record<string, string[]> = {
  'career': ['Based on your interests, I recommend exploring Software Engineering or Data Science. Both fields have excellent growth prospects and align well with your skill set.', 'For career growth in tech, focus on building a strong portfolio with 3-5 projects, contributing to open source, and getting relevant certifications like AWS or Google Cloud.'],
  'study': ['I recommend the Pomodoro technique: 25 minutes of focused study followed by a 5-minute break. After 4 cycles, take a longer 15-30 minute break.', 'For effective studying, try active recall and spaced repetition. Use flashcards for key concepts and review them at increasing intervals.'],
  'quiz': ['To improve your quiz scores, focus on understanding concepts rather than memorizing. Practice with similar questions and review your mistakes thoroughly.', 'Your weak areas based on recent quizzes seem to be Data Structures and Algorithms. I recommend dedicating extra study time to these topics.'],
  'default': ["I'm your AI study companion! I can help with career guidance, study tips, quiz preparation, and more. What would you like to know?", "That's a great question! Let me think about that. For the best results, I'd recommend breaking this down into smaller steps and tackling them one at a time.", "I'd suggest checking out the Resources Library for curated learning materials on this topic. You can also use the Study Planner to create a structured approach.", "Remember, consistency is key in learning. Even 30 minutes of focused study daily is better than cramming for hours once a week."],
};

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (user) { supabase.from('chat_messages').select('*').eq('user_id', user.id).order('created_at', { ascending: true }).limit(50).then(({ data }) => { setMessages(data || []); }); } }, [user]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const getAIResponse = (userMessage: string): string => {
    const lower = userMessage.toLowerCase();
    if (lower.includes('career') || lower.includes('job') || lower.includes('profession')) return aiResponses.career[Math.floor(Math.random() * aiResponses.career.length)];
    if (lower.includes('study') || lower.includes('learn') || lower.includes('read')) return aiResponses.study[Math.floor(Math.random() * aiResponses.study.length)];
    if (lower.includes('quiz') || lower.includes('test') || lower.includes('exam')) return aiResponses.quiz[Math.floor(Math.random() * aiResponses.quiz.length)];
    return aiResponses.default[Math.floor(Math.random() * aiResponses.default.length)];
  };

  const sendMessage = async () => {
    if (!input.trim() || !user) return;
    const userMsg = { user_id: user.id, role: 'user', content: input.trim() };
    const { data } = await supabase.from('chat_messages').insert(userMsg).select().single();
    if (data) setMessages(prev => [...prev, data]);
    setInput('');
    setIsTyping(true);
    setTimeout(async () => {
      const response = getAIResponse(input);
      const aiMsg = { user_id: user.id, role: 'assistant', content: response };
      const { data: aiData } = await supabase.from('chat_messages').insert(aiMsg).select().single();
      if (aiData) setMessages(prev => [...prev, aiData]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1500);
  };

  const clearChat = async () => { if (!user) return; await supabase.from('chat_messages').delete().eq('user_id', user.id); setMessages([]); };

  const toggleVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) return;
    if (isListening) { setIsListening(false); return; }
    setIsListening(true);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false; recognition.interimResults = false;
    recognition.onresult = (event: any) => { setInput(event.results[0][0].transcript); setIsListening(false); };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  return (
    <div className="page-container !p-0 !m-0 h-[calc(100vh-64px)] flex flex-col">
      <div className="flex items-center justify-between p-4 lg:p-6 border-b border-white/5">
        <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-neon-gradient flex items-center justify-center"><MessageCircle className="w-5 h-5 text-white" /></div><div><h1 className="section-title !text-xl">AI Assistant</h1><p className="section-subtitle">Your personal study companion</p></div></div>
        <button onClick={clearChat} className="text-dark-400 hover:text-red-400 transition-colors p-2"><Trash2 className="w-5 h-5" /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-2xl bg-neon-gradient/10 flex items-center justify-center mb-4"><Bot className="w-8 h-8 text-neon-blue" /></div>
            <h2 className="text-lg font-semibold text-white mb-2">Start a Conversation</h2>
            <p className="text-sm text-dark-400 max-w-md">Ask me about career guidance, study tips, quiz preparation, or anything related to your learning journey.</p>
            <div className="flex flex-wrap gap-2 mt-6 justify-center">{['Career advice', 'Study tips', 'Quiz help', 'Resource recommendations'].map(q => (<button key={q} onClick={() => { setInput(q); }} className="text-xs px-3 py-1.5 rounded-lg bg-glass-medium border border-white/5 text-dark-300 hover:text-white hover:border-neon-blue/30 transition-all">{q}</button>))}</div>
          </div>
        )}
        {messages.map((msg, i) => (
          <motion.div key={msg.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-neon-pink-gradient' : 'bg-neon-gradient'}`}>{msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}</div>
            <div className={`max-w-[75%] p-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-neon-purple/10 text-white rounded-tr-sm' : 'bg-glass-light text-dark-200 rounded-tl-sm'}`}>{msg.content}</div>
          </motion.div>
        ))}
        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-neon-gradient flex items-center justify-center"><Bot className="w-4 h-4 text-white" /></div>
            <div className="bg-glass-light p-3 rounded-2xl rounded-tl-sm"><div className="flex gap-1">{[0, 1, 2].map(i => (<motion.div key={i} className="w-2 h-2 bg-dark-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} />))}</div></div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 lg:p-6 border-t border-white/5">
        <div className="flex items-center gap-2 max-w-3xl mx-auto">
          <button onClick={toggleVoice} className={`p-2.5 rounded-xl transition-all ${isListening ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'text-dark-400 hover:text-white bg-dark-800/50'}`}>{isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}</button>
          <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} className="input-field flex-1" placeholder="Ask me anything..." />
          <button onClick={sendMessage} disabled={!input.trim()} className="gradient-btn !py-2.5 !px-4 disabled:opacity-50"><Send className="w-5 h-5" /></button>
        </div>
      </div>
    </div>
  );
}
