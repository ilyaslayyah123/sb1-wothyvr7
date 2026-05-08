import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { HelpCircle, Sparkles, Clock, CheckCircle, XCircle, ArrowRight, Trophy, BarChart3, Loader2, RotateCcw, Brain } from 'lucide-react';

interface Question { id: string; question_text: string; question_type: string; options: string[]; correct_answer: string; explanation: string; difficulty: string; marks: number; }

const topicBank: Record<string, Question[]> = {
  'Data Structures': [
    { id: '1', question_text: 'What is the time complexity of searching in a balanced BST?', question_type: 'mcq', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'], correct_answer: 'O(log n)', explanation: 'A balanced BST has height log n, so search takes O(log n) time.', difficulty: 'medium', marks: 1 },
    { id: '2', question_text: 'Which data structure uses LIFO principle?', question_type: 'mcq', options: ['Queue', 'Stack', 'Array', 'Linked List'], correct_answer: 'Stack', explanation: 'Stack follows Last In First Out (LIFO) principle.', difficulty: 'easy', marks: 1 },
    { id: '3', question_text: 'What is the worst-case time complexity of QuickSort?', question_type: 'mcq', options: ['O(n log n)', 'O(n)', 'O(n^2)', 'O(log n)'], correct_answer: 'O(n^2)', explanation: 'QuickSort has O(n^2) worst case when the pivot is always the smallest or largest element.', difficulty: 'medium', marks: 1 },
    { id: '4', question_text: 'A min-heap always has the smallest element at the ___', question_type: 'mcq', options: ['Leaf node', 'Root', 'Middle', 'Right child'], correct_answer: 'Root', explanation: 'In a min-heap, the root always contains the minimum element.', difficulty: 'easy', marks: 1 },
    { id: '5', question_text: 'Which sorting algorithm has the best average time complexity?', question_type: 'mcq', options: ['Bubble Sort', 'Merge Sort', 'Selection Sort', 'Insertion Sort'], correct_answer: 'Merge Sort', explanation: 'Merge Sort has O(n log n) average and worst-case time complexity.', difficulty: 'medium', marks: 1 },
  ],
  'Machine Learning': [
    { id: '6', question_text: 'Which algorithm is used for classification problems?', question_type: 'mcq', options: ['Linear Regression', 'Logistic Regression', 'K-Means', 'PCA'], correct_answer: 'Logistic Regression', explanation: 'Logistic Regression is used for binary classification problems.', difficulty: 'easy', marks: 1 },
    { id: '7', question_text: 'What does the bias-variance tradeoff describe?', question_type: 'mcq', options: ['Model complexity vs accuracy', 'Training error vs test error', 'Underfitting vs overfitting', 'All of the above'], correct_answer: 'All of the above', explanation: 'The bias-variance tradeoff captures the tension between underfitting and overfitting.', difficulty: 'medium', marks: 1 },
    { id: '8', question_text: 'Which activation function is most commonly used in hidden layers of deep networks?', question_type: 'mcq', options: ['Sigmoid', 'Tanh', 'ReLU', 'Softmax'], correct_answer: 'ReLU', explanation: 'ReLU is the most popular activation for hidden layers due to avoiding vanishing gradients.', difficulty: 'medium', marks: 1 },
    { id: '9', question_text: 'What is overfitting?', question_type: 'mcq', options: ['Model performs well on both train and test', 'Model performs well on train but poorly on test', 'Model performs poorly on both', 'Model has high bias'], correct_answer: 'Model performs well on train but poorly on test', explanation: 'Overfitting occurs when a model memorizes training data but fails to generalize.', difficulty: 'easy', marks: 1 },
    { id: '10', question_text: 'Which technique helps prevent overfitting?', question_type: 'mcq', options: ['Increasing model complexity', 'Removing training data', 'Dropout regularization', 'Increasing learning rate'], correct_answer: 'Dropout regularization', explanation: 'Dropout randomly deactivates neurons during training, preventing co-adaptation.', difficulty: 'medium', marks: 1 },
  ],
  'Web Development': [
    { id: '11', question_text: 'What does the "virtual DOM" refer to in React?', question_type: 'mcq', options: ['A browser API', 'An in-memory representation of the real DOM', 'A CSS framework', 'A server-side rendering technique'], correct_answer: 'An in-memory representation of the real DOM', explanation: 'React keeps a virtual DOM in memory and diffs it with the real DOM for efficient updates.', difficulty: 'medium', marks: 1 },
    { id: '12', question_text: 'Which HTTP method is idempotent?', question_type: 'mcq', options: ['POST', 'PUT', 'PATCH', 'None'], correct_answer: 'PUT', explanation: 'PUT is idempotent - making the same request multiple times produces the same result.', difficulty: 'medium', marks: 1 },
    { id: '13', question_text: 'What is CORS?', question_type: 'mcq', options: ['A CSS preprocessor', 'Cross-Origin Resource Sharing', 'A JavaScript framework', 'A database protocol'], correct_answer: 'Cross-Origin Resource Sharing', explanation: 'CORS is a mechanism that allows restricted resources on a web page to be requested from another domain.', difficulty: 'easy', marks: 1 },
    { id: '14', question_text: 'Which hook is used for side effects in React?', question_type: 'mcq', options: ['useState', 'useEffect', 'useContext', 'useReducer'], correct_answer: 'useEffect', explanation: 'useEffect is used for side effects like data fetching, subscriptions, and DOM manipulation.', difficulty: 'easy', marks: 1 },
    { id: '15', question_text: 'What does REST stand for?', question_type: 'mcq', options: ['Random Execution State Transfer', 'Representational State Transfer', 'Remote Execution Service Tool', 'Real-time Event Streaming'], correct_answer: 'Representational State Transfer', explanation: 'REST stands for Representational State Transfer, an architectural style for web services.', difficulty: 'easy', marks: 1 },
  ],
  'Python Programming': [
    { id: '16', question_text: 'What is the output of: list(map(lambda x: x**2, [1,2,3]))?', question_type: 'mcq', options: ['[1, 4, 9]', '[1, 2, 3]', '[2, 4, 6]', 'Error'], correct_answer: '[1, 4, 9]', explanation: 'map applies the lambda to each element: 1^2=1, 2^2=4, 3^2=9.', difficulty: 'medium', marks: 1 },
    { id: '17', question_text: 'Which Python keyword is used to define a generator function?', question_type: 'mcq', options: ['return', 'yield', 'generate', 'async'], correct_answer: 'yield', explanation: 'The yield keyword turns a function into a generator that produces values lazily.', difficulty: 'medium', marks: 1 },
    { id: '18', question_text: 'What is a decorator in Python?', question_type: 'mcq', options: ['A design pattern', 'A function that modifies another function', 'A class method', 'A type of loop'], correct_answer: 'A function that modifies another function', explanation: 'Decorators wrap another function to extend its behavior without modifying it directly.', difficulty: 'medium', marks: 1 },
    { id: '19', question_text: 'What does "self" refer to in a Python class method?', question_type: 'mcq', options: ['The class itself', 'The current instance', 'The parent class', 'A global variable'], correct_answer: 'The current instance', explanation: 'self refers to the current instance of the class, similar to "this" in other languages.', difficulty: 'easy', marks: 1 },
    { id: '20', question_text: 'Which data structure in Python is immutable?', question_type: 'mcq', options: ['List', 'Dictionary', 'Set', 'Tuple'], correct_answer: 'Tuple', explanation: 'Tuples are immutable sequences in Python, meaning their elements cannot be changed after creation.', difficulty: 'easy', marks: 1 },
  ],
};

export default function QuizPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState<any[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (user) { supabase.from('quiz_attempts').select('*, quizzes(title, topic)').eq('user_id', user.id).order('completed_at', { ascending: false }).limit(10).then(({ data }) => { setAttempts(data || []); }); }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [user]);

  const startQuiz = () => {
    if (!topic) { showToast('Select a topic first', 'error'); return; }
    setLoading(true);
    setTimeout(() => {
      const bank = topicBank[topic] || topicBank['Data Structures'];
      setQuestions(bank);
      setQuizStarted(true); setQuizFinished(false); setCurrentQ(0); setAnswers({}); setSelectedAnswer(''); setTimer(0);
      timerRef.current = window.setInterval(() => setTimer(t => t + 1), 1000);
      setLoading(false);
    }, 1000);
  };

  const submitAnswer = () => {
    if (!selectedAnswer) { showToast('Select an answer', 'error'); return; }
    const newAnswers = { ...answers, [currentQ]: selectedAnswer };
    setAnswers(newAnswers);
    if (currentQ < questions.length - 1) { setCurrentQ(currentQ + 1); setSelectedAnswer(''); }
    else { finishQuiz(newAnswers); }
  };

  const finishQuiz = async (finalAnswers: Record<number, string>) => {
    if (timerRef.current) clearInterval(timerRef.current);
    let correct = 0; const weakAreas: string[] = [];
    questions.forEach((q, i) => { if (finalAnswers[i] === q.correct_answer) correct++; else weakAreas.push(q.question_text.substring(0, 30) + '...'); });
    const percentage = Math.round((correct / questions.length) * 100);
    if (user) {
      const { data: quiz } = await supabase.from('quizzes').insert({ user_id: user.id, title: `${topic} Quiz`, topic, difficulty, duration_minutes: 30, is_completed: true }).select().single();
      if (quiz) { await supabase.from('quiz_attempts').insert({ user_id: user.id, quiz_id: quiz.id, score: correct, total_marks: questions.length, percentage, time_taken_seconds: timer, weak_areas: weakAreas, completed_at: new Date().toISOString() }); }
    }
    setQuizFinished(true);
    showToast(`Quiz completed! Score: ${percentage}%`, percentage >= 80 ? 'success' : 'info');
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  const score = questions.reduce((acc, q, i) => acc + (answers[i] === q.correct_answer ? 1 : 0), 0);
  const percentage = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-neon-green-gradient flex items-center justify-center"><HelpCircle className="w-5 h-5 text-white" /></div>
        <div><h1 className="section-title">AI Quiz Generator</h1><p className="section-subtitle">Test your knowledge with AI-generated quizzes</p></div>
      </div>

      {!quizStarted && !quizFinished && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Create New Quiz</h2>
            <div className="space-y-4">
              <div><label className="text-sm text-dark-300 mb-1.5 block">Topic</label><select value={topic} onChange={e => setTopic(e.target.value)} className="input-field"><option value="">Select a topic</option>{Object.keys(topicBank).map(t => <option key={t} value={t}>{t}</option>)}</select></div>
              <div><label className="text-sm text-dark-300 mb-1.5 block">Difficulty</label><div className="flex gap-2">{['easy', 'medium', 'hard'].map(d => (<button key={d} onClick={() => setDifficulty(d)} className={`px-4 py-2 rounded-xl text-sm capitalize transition-all ${difficulty === d ? 'bg-neon-gradient text-white' : 'bg-dark-800 text-dark-300 hover:bg-dark-700'}`}>{d}</button>))}</div></div>
              <button onClick={startQuiz} disabled={loading} className="gradient-btn w-full flex items-center justify-center gap-2 disabled:opacity-50">{loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Generating...</> : <><Sparkles className="w-5 h-5" /> Generate Quiz</>}</button>
            </div>
          </div>
          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Recent Attempts</h2>
            {attempts.length === 0 ? (<div className="text-center py-8"><BarChart3 className="w-8 h-8 text-dark-600 mx-auto mb-2" /><p className="text-sm text-dark-400">No quiz attempts yet</p></div>) : (
              <div className="space-y-2">{attempts.map((a: any, i: number) => (<div key={i} className="flex items-center justify-between p-3 rounded-xl bg-dark-800/30"><div><p className="text-sm font-medium text-white">{a.quizzes?.title || 'Quiz'}</p><p className="text-xs text-dark-400">{a.quizzes?.topic} - {Math.floor(a.time_taken_seconds / 60)}m</p></div><span className={`text-sm font-bold ${a.percentage >= 80 ? 'text-green-400' : a.percentage >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{a.percentage}%</span></div>))}</div>
            )}
          </div>
        </div>
      )}

      {quizStarted && !quizFinished && questions.length > 0 && (
        <div className="max-w-2xl mx-auto">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6"><div className="flex items-center gap-3"><Brain className="w-5 h-5 text-neon-blue" /><span className="text-sm text-dark-300">{topic}</span></div><div className="flex items-center gap-4"><span className="text-sm text-dark-400 flex items-center gap-1"><Clock className="w-4 h-4" /> {formatTime(timer)}</span><span className="text-sm text-dark-400">{currentQ + 1}/{questions.length}</span></div></div>
            <div className="h-1.5 bg-dark-800 rounded-full mb-6"><div className="h-full bg-neon-gradient rounded-full transition-all" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} /></div>
            <AnimatePresence mode="wait">
              <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="flex items-center gap-2 mb-4"><span className={`text-xs px-2 py-0.5 rounded ${questions[currentQ].difficulty === 'easy' ? 'bg-green-500/10 text-green-400' : questions[currentQ].difficulty === 'hard' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'}`}>{questions[currentQ].difficulty}</span><span className="text-xs text-dark-500">{questions[currentQ].marks} mark</span></div>
                <h3 className="text-lg font-medium text-white mb-6">{questions[currentQ].question_text}</h3>
                <div className="space-y-3">
                  {questions[currentQ].options.map((option, i) => (<button key={i} onClick={() => setSelectedAnswer(option)} className={`w-full text-left p-4 rounded-xl border transition-all ${selectedAnswer === option ? 'border-neon-blue/50 bg-neon-blue/10 text-white' : 'border-white/5 bg-dark-800/30 text-dark-300 hover:border-white/10 hover:bg-glass-light'}`}><span className="text-sm">{option}</span></button>))}
                </div>
                <button onClick={submitAnswer} className="gradient-btn w-full mt-6 flex items-center justify-center gap-2">{currentQ < questions.length - 1 ? 'Next Question' : 'Finish Quiz'} <ArrowRight className="w-4 h-4" /></button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}

      {quizFinished && (
        <div className="max-w-2xl mx-auto">
          <div className="glass-card p-8 text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}><Trophy className={`w-16 h-16 mx-auto mb-4 ${percentage >= 80 ? 'text-yellow-400' : percentage >= 60 ? 'text-blue-400' : 'text-dark-400'}`} /></motion.div>
            <h2 className="text-2xl font-bold text-white mb-2">Quiz Complete!</h2>
            <p className="text-4xl font-bold gradient-text mb-2">{percentage}%</p>
            <p className="text-dark-400 mb-6">{score}/{questions.length} correct in {formatTime(timer)}</p>
            <div className="space-y-3 text-left mb-6">
              {questions.map((q, i) => (<div key={i} className={`p-3 rounded-xl ${answers[i] === q.correct_answer ? 'bg-green-500/5 border border-green-500/20' : 'bg-red-500/5 border border-red-500/20'}`}>
                <div className="flex items-start gap-2">{answers[i] === q.correct_answer ? <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />}
                  <div><p className="text-sm text-white">{q.question_text}</p>{answers[i] !== q.correct_answer && <p className="text-xs text-dark-400 mt-1">Correct: {q.correct_answer}</p>}<p className="text-xs text-dark-500 mt-1">{q.explanation}</p></div>
                </div>
              </div>))}
            </div>
            <button onClick={() => { setQuizStarted(false); setQuizFinished(false); }} className="gradient-btn flex items-center gap-2 mx-auto"><RotateCcw className="w-4 h-4" /> Take Another Quiz</button>
          </div>
        </div>
      )}
    </div>
  );
}
