import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Profile, EvaluationResult } from '../types';
import { sendChatMessage } from '../lib/gemini';
import { cn } from '../lib/utils';
import Markdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface HRAssistantProps {
  profiles: Profile[];
  results: EvaluationResult[];
}

export function HRAssistant({ profiles, results }: HRAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', text: 'مرحباً! أنا مساعدك الذكي للموارد البشرية. كيف يمكنني مساعدتك اليوم في تحليل السير الذاتية أو الوظائف؟' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      window.dispatchEvent(new CustomEvent('ai-chat-opened'));
    } else {
      window.dispatchEvent(new CustomEvent('ai-chat-closed'));
    }
  }, [messages, isOpen]);

  useEffect(() => {
    const handleOpenChat = (e: CustomEvent<string>) => {
      setIsOpen(true);
      if (e.detail) {
        setInput(e.detail);
      }
    };
    const handleCloseChat = () => setIsOpen(false);
    
    window.addEventListener('open-ai-chat', handleOpenChat as EventListener);
    window.addEventListener('close-ai-chat', handleCloseChat);
    return () => {
      window.removeEventListener('open-ai-chat', handleOpenChat as EventListener);
      window.removeEventListener('close-ai-chat', handleCloseChat);
    };
  }, []);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    const newMessages: Message[] = [
      ...messages,
      { id: Date.now().toString(), role: 'user', text: userMsg }
    ];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      // Exclude the initial greeting from the history sent to the API to save tokens
      const historyForApi = newMessages.slice(1).map(m => ({ role: m.role, text: m.text }));
      
      const responseText = await sendChatMessage(userMsg, historyForApi, { profiles, results });
      
      setMessages(prev => [
        ...prev,
        { id: Date.now().toString(), role: 'model', text: responseText || 'عذراً، لم أتمكن من الرد.' }
      ]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [
        ...prev,
        { id: Date.now().toString(), role: 'model', text: 'حدث خطأ أثناء الاتصال بالخادم. يرجى المحاولة مرة أخرى.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 left-6 w-[380px] h-[600px] max-h-[80vh] bg-white dark:bg-[#0B1120] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800/60 flex flex-col z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex items-center justify-between text-white border-b border-transparent">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">المساعد الذكي (HR AI)</h3>
                  <p className="text-[10px] text-blue-100">متصل وجاهز للمساعدة</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-[#020817]">
              {messages.map((msg) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={msg.id}
                  className={cn(
                    "flex gap-3 max-w-[85%]",
                    msg.role === 'user' ? "mr-auto flex-row-reverse" : "ml-auto"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                    msg.role === 'user' 
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white" 
                      : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  )}>
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={cn(
                    "p-3 rounded-2xl text-sm",
                    msg.role === 'user' 
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tl-sm" 
                      : "bg-white dark:bg-[#0B1120] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800/60 rounded-tr-sm"
                  )}>
                    {msg.role === 'user' ? (
                      msg.text
                    ) : (
                      <div className="markdown-body text-right" dir="rtl">
                        <Markdown>{msg.text}</Markdown>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3 max-w-[85%] ml-auto"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800/60 rounded-tr-sm flex items-center gap-2">
                    <div className="w-2 h-2 bg-slate-400 dark:bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-slate-400 dark:bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-slate-400 dark:bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            <div className="px-3 pt-3 pb-1 flex gap-2 overflow-x-auto hide-scrollbar bg-white dark:bg-[#0B1120] border-t border-slate-200 dark:border-slate-800/60">
              {["مين أفضل مرشح؟", "اعمل أسئلة انترفيو", "هل المرشح مناسب؟"].map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setInput(prompt)}
                  className="whitespace-nowrap px-3 py-1.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 dark:bg-[#020817] dark:hover:bg-blue-500/10 dark:hover:text-blue-400 text-slate-700 dark:text-slate-300 text-xs rounded-full transition-colors border border-transparent dark:border-slate-800/60"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-3 bg-white dark:bg-[#0B1120] flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="اسأل عن المرشحين، الوظائف..."
                className="flex-1 bg-slate-100 dark:bg-[#020817] border-transparent focus:bg-white dark:focus:bg-[#0B1120] focus:border-blue-500 dark:focus:border-blue-400 border rounded-xl px-4 py-2.5 text-sm outline-none transition-all dark:text-slate-200"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-300 dark:disabled:from-slate-800 dark:disabled:to-slate-800 text-white rounded-xl flex items-center justify-center transition-all shrink-0"
              >
                <Send className="w-4 h-4 rtl:-scale-x-100" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
