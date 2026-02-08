
import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, Sparkles, User, Bot } from 'lucide-react';
import { getChatResponse } from '../services/geminiService';
import { ChatMessage } from '../types';

const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: "Hata Anvi jaan! Kya haal hai princess? Main tumhari guardian bestie hoon. Aaj kaisa feel kar rahi ho? Talk to me baby! ❤️",
      timestamp: Date.now()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    const aiResponseText = await getChatResponse(messages, userMsg.text);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: aiResponseText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-50 bg-primary-600 text-white w-16 h-16 rounded-3xl shadow-2xl hover:scale-110 transition-transform flex items-center justify-center border-4 border-white dark:border-aura-dark animate-in slide-in-from-bottom-6 duration-500"
      >
        <MessageCircle size={32} />
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-rose-500"></span>
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-8 right-8 z-50 w-[90vw] md:w-[420px] h-[650px] max-h-[85vh] glass-premium rounded-[3rem] shadow-2xl border border-white/40 dark:border-white/5 flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 fade-in duration-500">
      {/* Header */}
      <div className="bg-slate-900 dark:bg-aura-dark p-8 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary-500 flex items-center justify-center shadow-lg">
            <Sparkles className="text-white" size={24} />
          </div>
          <div>
            <h3 className="font-bold text-white font-display text-lg tracking-tight">Anvi's Bestie 🍂</h3>
            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-[0.2em] flex items-center gap-1">
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Private Mode
            </p>
          </div>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-white/40 hover:text-white transition-colors p-2 bg-white/5 rounded-xl"><X size={20} /></button>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar bg-slate-50/30 dark:bg-aura-dark/30">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-slate-200 dark:bg-white/10' : 'bg-primary-100 dark:bg-primary-900/20'}`}>
                {msg.role === 'user' ? <User size={14} className="text-slate-500"/> : <Bot size={14} className="text-primary-500"/>}
            </div>
            <div className={`max-w-[85%] rounded-[2rem] p-5 text-sm leading-relaxed shadow-sm border ${
              msg.role === 'user' 
                ? 'bg-slate-900 dark:bg-primary-600 text-white rounded-tr-none border-transparent' 
                : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 border-white/40 dark:border-white/5 rounded-tl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex items-center gap-2 px-4 py-2 bg-white/50 dark:bg-white/5 rounded-full w-fit">
             <div className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce"></div>
             <div className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
             <div className="w-1.5 h-1.5 bg-primary-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-2">Bestie is typing...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-white dark:bg-aura-dark border-t border-slate-100 dark:border-white/5 flex gap-3 items-center">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Bolo princess, kya baat hai?..."
          className="flex-1 bg-slate-50 dark:bg-white/5 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-primary-500 dark:text-white outline-none border border-transparent focus:border-primary-100 transition-all"
        />
        <button 
          onClick={handleSend}
          disabled={!inputText.trim() || isTyping}
          className="w-14 h-14 rounded-2xl bg-slate-900 dark:bg-primary-600 hover:bg-black dark:hover:bg-primary-500 disabled:opacity-50 flex items-center justify-center text-white transition-all shadow-xl active:scale-95 shrink-0"
        >
          <Send size={24} />
        </button>
      </div>
    </div>
  );
};

const Bot = ({ size, className }: { size: number, className?: string }) => <Sparkles size={size} className={className} />;

export default ChatBot;
