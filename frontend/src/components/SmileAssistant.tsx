import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { sendMessageToGemini } from '../services/geminiService';
import { useBackClose } from '../utils/backButton';
import { Flag } from 'lucide-react';
import API_BASE_URL from '../config';

// Markdown renderer is fairly heavy — only download it once the chat is opened.
const ReactMarkdown = lazy(() => import('react-markdown'));

interface Message {
  role: 'user' | 'model';
  text: string;
}

const SmileAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  useBackClose(isOpen, () => setIsOpen(false));

  // Report state per message index
  const [reported, setReported] = useState<Record<number, 'sending' | 'done' | 'error'>>({});
  useEffect(() => { if (isOpen) setHasOpened(true); }, [isOpen]);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Hello! I'm Dr. Md suleman's virtual consultant. How can I help you with your smile today?" }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Send an AI reply (and the question that prompted it) to the clinic for review.
  const reportReply = async (i: number) => {
    if (reported[i] === 'sending' || reported[i] === 'done') return;
    setReported((r) => ({ ...r, [i]: 'sending' }));
    const question = messages.slice(0, i).reverse().find((m) => m.role === 'user')?.text || '';
    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply: messages[i].text, question }),
      });
      setReported((r) => ({ ...r, [i]: res.ok ? 'done' : 'error' }));
    } catch {
      setReported((r) => ({ ...r, [i]: 'error' }));
    }
  };

 const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue.trim();
    
    setInputValue('');
    const newHistory = [...messages, { role: 'user', text: userText } as Message];
    setMessages(newHistory);
    setIsLoading(true);

    try {
      const historyForService = newHistory.map(msg => ({
        role: msg.role,
        text: msg.text
      }));

      const responseText = await sendMessageToGemini(userText, historyForService);

      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      console.error("Failed to send message", error);
      setMessages(prev => [...prev, { role: 'model', text: "I'm having trouble connecting right now. Please call our office." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-20 right-5 md:bottom-8 md:right-8 z-[60] w-14 h-14 md:w-16 md:h-16 bg-indigo-700 rounded-full shadow-2xl flex items-center justify-center text-white hover:scale-110 transition-transform active:scale-95 group"
      >
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <div className="relative">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <span className="absolute -top-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-indigo-500"></span>
            </span>
          </div>
        )}
      </button>

      {/* Assistant Modal */}
      <div className={`fixed bottom-36 right-5 md:bottom-28 md:right-8 z-[60] w-[calc(100vw-2.5rem)] sm:w-[400px] h-[min(500px,60vh)] md:h-[500px] bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-90 opacity-0 pointer-events-none'}`}>
        <div className="bg-indigo-900 p-5 text-white shrink-0 relative">
          <div className="absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-gold-400/60 to-transparent"></div>
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h4 className="serif text-lg">Maxillofacial Specialist</h4>
              <p className="text-xs text-indigo-200">Virtual assistant · Powered by AI</p>
            </div>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50">
          {hasOpened && messages.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-700 text-white rounded-tr-none' 
                  : 'bg-white text-slate-700 shadow-sm rounded-tl-none border border-slate-200'
              }`}>
                <Suspense fallback={<p className="whitespace-pre-line">{msg.text}</p>}>
                <ReactMarkdown
                  components={{
                    p: ({node, ...props}) => <p className={`mb-2 last:mb-0 ${msg.role === 'user' ? 'text-white' : 'text-slate-700'}`} {...props} />,
                    strong: ({node, ...props}) => <span className="font-bold" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
                    li: ({node, ...props}) => <li className="" {...props} />,
                    a: ({node, ...props}) => <a className="underline hover:text-indigo-500" {...props} />,
                  }}
                >
                  {msg.text}
                </ReactMarkdown>
                </Suspense>
              </div>
              {/* In-app reporting of AI replies (required by Google Play's AI content policy) */}
              {msg.role === 'model' && i > 0 && (
                <button
                  type="button"
                  onClick={() => reportReply(i)}
                  disabled={reported[i] === 'sending' || reported[i] === 'done'}
                  className="mt-1 ml-1 inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-red-600 disabled:hover:text-slate-400 transition-colors"
                >
                  <Flag size={11} />
                  {reported[i] === 'done'
                    ? 'Reported — thank you'
                    : reported[i] === 'sending'
                      ? 'Reporting…'
                      : reported[i] === 'error'
                        ? "Couldn't report — tap to retry"
                        : 'Report this reply'}
                </button>
              )}
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white p-4 rounded-2xl shadow-sm rounded-tl-none border border-slate-200 flex gap-1">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-slate-100 flex gap-2">
          <input 
            type="text" 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about whitening, veneers..." 
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
          />
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-10 h-10 bg-indigo-700 text-white rounded-xl flex items-center justify-center hover:bg-indigo-800 transition-colors disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </form>
        <p className="px-4 pb-3 bg-white text-[10.5px] leading-snug text-slate-400 text-center">
          AI replies are general information, not medical advice. For diagnosis or treatment, please consult Dr. Khan.
        </p>
      </div>
    </>
  );
};

export default SmileAssistant;