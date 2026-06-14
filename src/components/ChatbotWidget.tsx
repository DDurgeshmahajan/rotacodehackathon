import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Bot, User, Loader2, Sparkles, RotateCcw } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// 🔧 CONFIG — Replace this with your HuggingFace Spaces URL
// e.g. "https://yourname-rotaract-chatbot.hf.space"
// ─────────────────────────────────────────────────────────────────────────────
const CHATBOT_API_BASE = 'https://yashodeep2006-rotabot.hf.space';

interface Message {
  id: string;
  role: 'user' | 'bot';
  text: string;
  timestamp: Date;
  loading?: boolean;
}

const WELCOME: Message = {
  id: 'welcome',
  role: 'bot',
  text: "👋 Hi! I'm **RotaractBot**, your smart event assistant.\n\nAsk me about upcoming events, volunteer opportunities, schedules, or anything about our Rotaract club activities!",
  timestamp: new Date(),
};

const SUGGESTIONS = [
  'What events are coming up?',
  'How can I volunteer?',
  'Tell me about the Blood Drive',
  'What is Rotaract?',
];

// ── Markdown-lite renderer (bold + newlines only) ──────────────────────────
const renderText = (text: string) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part.split('\n').map((line, j) => (
      <span key={`${i}-${j}`}>{line}{j < part.split('\n').length - 1 && <br />}</span>
    ));
  });
};

// ── Individual message bubble ─────────────────────────────────────────────
const MessageBubble = ({ msg }: { msg: Message }) => {
  const isBot = msg.role === 'bot';
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', flexDirection: isBot ? 'row' : 'row-reverse' }}
    >
      {/* Avatar */}
      <div style={{
        width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: isBot ? 'linear-gradient(135deg, #C51A4A, #F7B500)' : 'var(--bg-tertiary)',
        boxShadow: isBot ? '0 2px 8px rgba(197,26,74,0.3)' : 'none',
        marginBottom: '2px',
      }}>
        {isBot
          ? <Bot size={16} color="white" />
          : <User size={16} color="var(--text-secondary)" />
        }
      </div>

      {/* Bubble */}
      <div style={{ maxWidth: '78%' }}>
        {msg.loading ? (
          <div style={{
            padding: '12px 16px',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: '18px 18px 18px 4px',
            border: '1px solid var(--border-light)',
            display: 'flex', gap: '6px', alignItems: 'center',
          }}>
            {[0, 0.2, 0.4].map((delay) => (
              <motion.div key={delay}
                animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
                transition={{ repeat: Infinity, duration: 0.9, delay }}
                style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--color-cranberry)' }}
              />
            ))}
          </div>
        ) : (
          <div style={{
            padding: '12px 16px',
            backgroundColor: isBot ? 'var(--bg-secondary)' : 'var(--color-cranberry)',
            color: isBot ? 'var(--text-primary)' : 'white',
            borderRadius: isBot ? '18px 18px 18px 4px' : '18px 18px 4px 18px',
            border: isBot ? '1px solid var(--border-light)' : 'none',
            fontSize: '0.88rem',
            lineHeight: 1.65,
            boxShadow: isBot ? 'none' : '0 2px 12px rgba(197,26,74,0.25)',
          }}>
            {renderText(msg.text)}
          </div>
        )}
        <p style={{
          margin: '4px 6px 0',
          fontSize: '0.68rem',
          color: 'var(--text-tertiary)',
          textAlign: isBot ? 'left' : 'right',
        }}>
          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </motion.div>
  );
};

// ── Main Chatbot Widget ───────────────────────────────────────────────────
const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 300);
  }, [isOpen]);

  const sendMessage = async (text?: string) => {
    const msgText = (text || inputText).trim();
    if (!msgText || isLoading) return;

    setApiError(false);
    setInputText('');

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: msgText,
      timestamp: new Date(),
    };
    const loadingMsg: Message = {
      id: `l-${Date.now()}`,
      role: 'bot',
      text: '',
      timestamp: new Date(),
      loading: true,
    };

    setMessages(prev => [...prev, userMsg, loadingMsg]);
    setIsLoading(true);

    try {
      const res = await fetch(`${CHATBOT_API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msgText }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      const botReply = data.response || 'Sorry, I could not get a response right now.';

      setMessages(prev => [
        ...prev.filter(m => !m.loading),
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: botReply,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      console.error('Chatbot API error:', err);
      setApiError(true);
      setMessages(prev => [
        ...prev.filter(m => !m.loading),
        {
          id: `err-${Date.now()}`,
          role: 'bot',
          text: "⚠️ I'm having trouble connecting right now. Please try again in a moment!",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleReset = () => {
    setMessages([WELCOME]);
    setApiError(false);
  };

  return (
    <>
      {/* ── Chat Panel ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20, transformOrigin: 'bottom right' }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
            style={{
              position: 'fixed',
              bottom: '96px',
              right: '24px',
              width: '380px',
              maxWidth: 'calc(100vw - 48px)',
              height: '520px',
              maxHeight: 'calc(100vh - 140px)',
              borderRadius: '24px',
              backgroundColor: 'white',
              border: '1px solid var(--border-light)',
              boxShadow: '0 32px 80px rgba(0,0,0,0.15), 0 8px 24px rgba(0,0,0,0.08)',
              display: 'flex',
              flexDirection: 'column',
              zIndex: 9999,
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div style={{
              padding: '16px 20px',
              background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 60%, rgba(197,26,74,0.3) 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexShrink: 0,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ position: 'relative' }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, #C51A4A, #F7B500)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(197,26,74,0.4)',
                  }}>
                    <Bot size={20} color="white" />
                  </div>
                  {/* Online indicator */}
                  <div style={{
                    position: 'absolute', bottom: '1px', right: '1px',
                    width: '10px', height: '10px', borderRadius: '50%',
                    backgroundColor: '#10B981', border: '2px solid #1E293B',
                  }} />
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: 700, color: 'white', fontSize: '0.95rem', fontFamily: 'Outfit' }}>RotaractBot</p>
                  <p style={{ margin: 0, fontSize: '0.72rem', color: 'rgba(255,255,255,0.55)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Sparkles size={10} />
                    AI-powered event assistant
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={handleReset}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Reset chat"
                >
                  <RotateCcw size={14} />
                </motion.button>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setIsOpen(false)}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={16} />
                </motion.button>
              </div>
            </div>

            {/* Messages */}
            <div style={{
              flex: 1, overflowY: 'auto', padding: '20px 16px',
              display: 'flex', flexDirection: 'column', gap: '16px',
              backgroundColor: '#FAFBFD',
            }}>
              {messages.map(msg => (
                <MessageBubble key={msg.id} msg={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions (show only at start) */}
            {messages.length <= 2 && (
              <div style={{ padding: '0 12px 12px', display: 'flex', flexWrap: 'wrap', gap: '6px', flexShrink: 0 }}>
                {SUGGESTIONS.map(s => (
                  <motion.button key={s} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => sendMessage(s)}
                    style={{
                      padding: '6px 12px', borderRadius: '99px', border: '1px solid var(--border-light)',
                      backgroundColor: 'white', color: 'var(--text-secondary)', fontSize: '0.75rem',
                      fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => {
                      (e.target as HTMLButtonElement).style.borderColor = '#C51A4A';
                      (e.target as HTMLButtonElement).style.color = '#C51A4A';
                    }}
                    onMouseLeave={e => {
                      (e.target as HTMLButtonElement).style.borderColor = 'var(--border-light)';
                      (e.target as HTMLButtonElement).style.color = 'var(--text-secondary)';
                    }}
                  >
                    {s}
                  </motion.button>
                ))}
              </div>
            )}

            {/* Input Bar */}
            <div style={{
              padding: '12px 16px',
              borderTop: '1px solid var(--border-light)',
              backgroundColor: 'white',
              display: 'flex', gap: '10px', alignItems: 'center',
              flexShrink: 0,
            }}>
              <input
                ref={inputRef}
                type="text"
                placeholder="Ask about events, volunteering..."
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                style={{
                  flex: 1, padding: '10px 14px', borderRadius: '99px',
                  border: '1.5px solid var(--border-light)',
                  fontSize: '0.88rem', outline: 'none', fontFamily: 'Inter',
                  color: 'var(--text-primary)', backgroundColor: 'var(--bg-secondary)',
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = '#C51A4A'}
                onBlur={e => e.target.style.borderColor = 'var(--border-light)'}
              />
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => sendMessage()}
                disabled={!inputText.trim() || isLoading}
                style={{
                  width: '40px', height: '40px', borderRadius: '50%',
                  background: inputText.trim() && !isLoading
                    ? 'linear-gradient(135deg, #C51A4A, #F7B500)'
                    : 'var(--bg-tertiary)',
                  border: 'none', cursor: inputText.trim() && !isLoading ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s',
                  boxShadow: inputText.trim() && !isLoading ? '0 4px 12px rgba(197,26,74,0.3)' : 'none',
                  flexShrink: 0,
                }}
              >
                {isLoading
                  ? <Loader2 size={17} color="var(--text-tertiary)" className="spin" />
                  : <Send size={16} color={inputText.trim() ? 'white' : 'var(--text-tertiary)'} style={{ marginLeft: '2px' }} />
                }
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Floating Trigger Button ── */}
      <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999 }}>
        {/* Pulse ring when closed */}
        {!isOpen && (
          <motion.div
            animate={{ scale: [1, 1.6, 1], opacity: [0.4, 0, 0.4] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
            style={{
              position: 'absolute', inset: 0,
              borderRadius: '50%',
              backgroundColor: '#C51A4A',
              zIndex: -1,
            }}
          />
        )}

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.93 }}
          onClick={() => setIsOpen(prev => !prev)}
          style={{
            width: '60px', height: '60px', borderRadius: '50%',
            background: isOpen
              ? 'linear-gradient(135deg, #1E293B, #0F172A)'
              : 'linear-gradient(135deg, #C51A4A 0%, #F7B500 100%)',
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: isOpen
              ? '0 8px 24px rgba(15,23,42,0.35)'
              : '0 8px 32px rgba(197,26,74,0.45), 0 2px 8px rgba(197,26,74,0.2)',
            transition: 'background 0.3s ease, box-shadow 0.3s ease',
            position: 'relative',
          }}
          title={isOpen ? 'Close chat' : 'Chat with RotaractBot'}
        >
          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <X size={24} color="white" />
              </motion.div>
            ) : (
              <motion.div key="bot" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <Bot size={26} color="white" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Unread badge */}
          {!isOpen && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.5, type: 'spring', stiffness: 400 }}
              style={{
                position: 'absolute', top: '-2px', right: '-2px',
                width: '18px', height: '18px', borderRadius: '50%',
                backgroundColor: '#10B981', border: '2px solid white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.6rem', fontWeight: 800, color: 'white',
              }}
            >
              1
            </motion.div>
          )}
        </motion.button>
      </div>

      {/* Spin animation for loader */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } .spin { animation: spin 1s linear infinite; }`}</style>
    </>
  );
};

export default ChatbotWidget;
