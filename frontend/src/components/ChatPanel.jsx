import React, { useState, useRef, useEffect } from 'react';
import { Send, X, User, Wifi, Users, MessageSquareText, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ChatPanel = ({ nearbyUsers, socket }) => {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!socket) return;
    socket.on('receive_message', (msg) => {
      setChatHistory(prev => [...prev, msg]);
    });
    return () => socket.off('receive_message');
  }, [socket]);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [chatHistory]);

  const handleSend = () => {
    if (!message.trim()) return;
    nearbyUsers.forEach(user => {
      socket.emit('chat_message', { to: user.id, text: message });
    });
    setChatHistory(prev => [...prev, { from: 'me', text: message, timestamp: new Date() }]);
    setMessage('');
  };

  return (
    <motion.div 
      initial={{ x: 400, opacity: 0, scale: 0.95 }}
      animate={{ x: 0, opacity: 1, scale: 1 }}
      exit={{ x: 400, opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed right-8 top-8 bottom-8 w-[400px] glass rounded-[2.5rem] flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.8)] z-50 border border-white/5 overflow-hidden"
    >
      {/* Dynamic Header */}
      <div className="p-8 pb-6 border-b border-white/5 bg-white/5 backdrop-blur-2xl">
        <div className="flex items-center justify-between mb-2">
           <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-3">
              <Radio className="w-6 h-6 text-cosmos-success animate-pulse" />
              Orbit Chat
           </h2>
           <div className="px-3 py-1 bg-white/5 rounded-full border border-white/5 flex items-center gap-2">
              <div className="h-1.5 w-1.5 bg-cosmos-success rounded-full" />
              <span className="text-[10px] font-bold text-white uppercase tracking-widest">{nearbyUsers.length} Near</span>
           </div>
        </div>
        <p className="text-white/30 text-xs font-bold leading-relaxed tracking-wide">
           Transmission established via proximity link
        </p>
      </div>

      {/* Connection List: Horizontal Avatars */}
      <div className="px-8 py-4 bg-black/40 flex gap-4 overflow-x-auto no-scrollbar border-b border-white/5">
        {nearbyUsers.map(user => (
          <div key={user.id} className="flex-shrink-0 group flex flex-col items-center gap-2">
             <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center transition-all group-hover:scale-105 group-hover:border-cosmos-accent/30 shadow-lg" style={{ borderColor: `${user.color}33` }}>
                <span className="text-sm font-black uppercase text-white/50 group-hover:text-white transition-colors">{user.userId?.[0]}</span>
             </div>
             <span className="text-[8px] font-black uppercase tracking-tighter text-white/20 group-hover:text-white/40">{user.userId}</span>
          </div>
        ))}
      </div>

      {/* Chat Scroller */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 scroll-smooth">
        {chatHistory.length === 0 && (
           <div className="h-full flex flex-col items-center justify-center text-center p-10 space-y-4">
              <div className="p-5 bg-white/5 rounded-3xl border border-white/5 text-white/10 scale-110">
                 <MessageSquareText className="w-12 h-12" />
              </div>
              <p className="text-sm font-bold text-white/20 uppercase tracking-[0.2em] leading-relaxed">
                 Silence in the void.<br/>Start a conversation.
              </p>
           </div>
        )}
        {chatHistory.map((msg, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={idx} 
            className={`flex flex-col ${msg.from === 'me' ? 'items-end' : 'items-start'}`}
          >
            <div className={`max-w-[85%] px-6 py-3 rounded-[1.5rem] shadow-xl text-sm leading-relaxed ${
              msg.from === 'me' 
              ? 'bg-cosmos-accent text-white font-bold rounded-tr-none shadow-cosmos-accent/20' 
              : 'bg-white/10 text-white/90 font-medium rounded-tl-none border border-white/5 backdrop-blur-md'
            }`}>
              {msg.text}
            </div>
            <div className={`mt-2 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-white/20`}>
               {msg.from === 'me' ? 'Local Orbit' : (nearbyUsers.find(u => u.id === msg.from)?.userId || 'Citizen')} 
               <div className="h-1 w-1 bg-white/10 rounded-full" />
               {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Input Stage */}
      <div className="p-8 bg-white/5 border-t border-white/5">
        <div className="relative flex items-center group">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Send transmission..."
              className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] px-6 py-4 text-sm font-medium focus:outline-none focus:border-cosmos-accent/50 focus:bg-white/[0.08] transition-all pr-16 text-white placeholder-white/20"
            />
            <button 
              onClick={handleSend}
              className="absolute right-3 p-3 bg-cosmos-accent hover:bg-cosmos-accent/80 rounded-xl text-white transition-all shadow-lg active:scale-95 group-hover:shadow-cosmos-accent/40"
            >
              <Send className="w-5 h-5" />
            </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ChatPanel;
