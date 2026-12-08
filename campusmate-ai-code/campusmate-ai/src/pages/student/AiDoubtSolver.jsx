import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Trash2, Sparkles, Globe, BookOpen, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { askAiDoubt } from '../../services/aiService';
import { getAiChatHistory, saveAiChatHistory } from '../../services/storageService';
import { sanitizeMultiline, formatDateTime } from '../../utils/validators';
import { PageHeader } from '../../components/common/UIPrimitives';

const SUBJECTS = [
  'Programming',
  'Mathematics',
  'Engineering Mathematics',
  'Machine Learning',
  'AIML',
  'C Programming',
  'Python',
  'Data Structures & Algorithms',
  'DBMS',
  'Operating Systems',
  'Aptitude',
  'Engineering',
  'General'
];
const LANGUAGES = [
  { id: 'English', label: 'English' },
  { id: 'Hindi', label: 'हिंदी (Hindi)' },
  { id: 'Marathi', label: 'मराठी (Marathi)' }
];

const SAMPLE_PROMPTS = [
  'Explain Dijkstra algorithm with Python code and time complexity',
  'Difference between BCNF and 3NF with an example',
  'How do eigenvalues and eigenvectors work intuitively?',
  'Explain Banker deadlock avoidance algorithm step-by-step'
];

export default function AiDoubtSolver() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [subject, setSubject] = useState('Programming');
  const [language, setLanguage] = useState('English');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [aiMode, setAiMode] = useState('unknown'); // 'live' | 'demo' | 'unknown'
  const bottomRef = useRef(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await getAiChatHistory(user?.id);
      if (active) setMessages(saved);
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const sendQuestion = async (rawPrompt) => {
    const clean = sanitizeMultiline(rawPrompt ?? input, 1800);
    if (!clean || thinking) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: clean,
      subject,
      language,
      timestamp: new Date().toISOString()
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setThinking(true);

    try {
      const result = await askAiDoubt({
        question: clean,
        subject,
        language,
        history: nextHistory
      });

      setAiMode(result.mode === 'live' ? 'live' : 'demo');

      const botMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: result.answer,
        mode: result.mode,
        model: result.model || '',
        subject,
        language,
        timestamp: new Date().toISOString()
      };

      const finalHistory = [...nextHistory, botMsg];
      setMessages(finalHistory);
      await saveAiChatHistory(user?.id, finalHistory);
    } catch (err) {
      showToast(err?.message || 'Failed to get AI response.', 'error');
    } finally {
      setThinking(false);
    }
  };

  const handleClear = async () => {
    setMessages([]);
    await saveAiChatHistory(user?.id, []);
    showToast('Conversation history cleared.', 'info');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Study Assistant & Doubt Solver"
        subtitle="Ask subject-wise programming, math, or engineering questions and get step-by-step explanations in English, Hindi, or Marathi."
        actions={
          messages.length > 0 && (
            <button type="button" onClick={handleClear} className="btn-secondary text-xs py-2">
              <Trash2 className="h-3.5 w-3.5" />
              Clear Chat
            </button>
          )
        }
      />

      {/* Controls & Mode Transparency Banner */}
      <div className="glass-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-purple-400" />
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="input-field py-2 text-xs w-40"
              aria-label="Subject focus"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-sky-400" />
            <div className="inline-flex rounded-xl border border-slate-700/80 bg-navy-950 p-1">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setLanguage(lang.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    language === lang.id
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium ${
            aiMode === 'live'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
          }`}
        >
          {aiMode === 'live' ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Live AI Connected (Server Key)
            </>
          ) : (
            <>
              <AlertCircle className="h-3.5 w-3.5" />
              {aiMode === 'demo'
                ? 'Demo AI Mode (No server GEMINI_API_KEY configured)'
                : 'Ready — Uses Live Server AI when GEMINI_API_KEY is set, else Demo Mode'}
            </>
          )}
        </div>
      </div>

      {/* Chat Container */}
      <div className="glass-card flex flex-col h-[560px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-purple-500/30 text-purple-300 mb-4">
                <Bot className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-white">Your Personal Academic AI Tutor</h3>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Choose a subject and preferred language ({language}), then ask any question or click a starter prompt below.
              </p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2 max-w-2xl w-full">
                {SAMPLE_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendQuestion(prompt)}
                    className="text-left rounded-xl border border-slate-800 bg-navy-950/70 p-3 text-xs text-slate-300 hover:border-purple-500/50 hover:text-white transition-colors"
                  >
                    <Sparkles className="inline h-3.5 w-3.5 text-purple-400 mr-1.5" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-sm'
                      : 'bg-navy-950/90 border border-slate-800 text-slate-200 rounded-bl-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-1.5 text-[11px] opacity-80">
                    <span className="font-semibold">
                      {msg.role === 'user'
                        ? 'You'
                        : msg.mode === 'live'
                        ? `CampusMate AI (${msg.model || 'Live'})`
                        : 'CampusMate AI [Demo Mode]'}
                    </span>
                    <span>
                      {msg.subject} • {msg.language} • {formatDateTime(msg.timestamp)}
                    </span>
                  </div>
                  <div className="whitespace-pre-wrap break-words font-sans">{msg.content}</div>
                </div>
              </div>
            ))
          )}

          {thinking && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-navy-950/90 border border-slate-800 px-4 py-3 text-xs text-purple-300 flex items-center gap-2">
                <Bot className="h-4 w-4 animate-pulse" />
                Preparing step-by-step explanation in {language}...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion();
          }}
          className="border-t border-slate-800 bg-navy-950/80 p-3.5 flex items-end gap-3"
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendQuestion();
              }
            }}
            placeholder={`Ask a ${subject} doubt in ${language}... (Press Enter to send)`}
            className="input-field resize-none flex-1"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            className="btn-primary h-11 px-5 shrink-0"
          >
            <Send className="h-4 w-4" />
            Ask AI
          </button>
        </form>
      </div>
    </div>
  );
}
