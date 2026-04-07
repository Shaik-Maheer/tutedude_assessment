import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useSocket } from './hooks/useSocket';
import PixiCosmos from './components/PixiCosmos';
import ChatPanel from './components/ChatPanel';
import { Sparkles, ArrowRight, User, Terminal, Users, Radio, Map as MapIcon, Ghost, Activity } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

function App() {
  const [username, setUsername] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const { socket, isConnected, users, updateLocalPosition } = useSocket(username);

  useEffect(() => {
    const handleMouse = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  const handleJoin = (e) => {
    e.preventDefault();
    if (username.trim()) {
      setIsJoined(true);
    }
  };

  const onPlayerMove = useCallback((pos) => {
    updateLocalPosition(pos);
  }, [updateLocalPosition]);

  const handleProximityChange = useCallback((nearby) => {
    setNearbyUsers(prev => {
        const pIds = prev.map(u => u.id).sort().join(',');
        const nIds = nearby.map(u => u.id).sort().join(',');
        if (pIds !== nIds) return nearby;
        return prev;
    });
  }, []);

  if (!isJoined) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-cosmos-dark text-white p-6 relative overflow-hidden font-outfit">
        {/* Animated Background Blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cosmos-accent/15 rounded-full blur-[150px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cosmos-success/15 rounded-full blur-[150px] animate-pulse-slow" />
        
        {/* Starfield effect placeholder */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent opacity-20 pointer-events-none" />

        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full max-w-md glass p-10 rounded-[2.5rem] z-10 border border-white/5 shadow-[0_0_80px_rgba(0,0,0,0.5)] text-center relative"
        >
          {/* Subtle Glow Header */}
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 bg-cosmos-accent/30 rounded-full blur-2xl" />
          
          <div className="w-20 h-20 bg-gradient-to-tr from-cosmos-accent to-purple-400 rounded-3xl flex items-center justify-center mx-auto mb-10 rotate-[5deg] shadow-[0_15px_30px_rgba(124,77,255,0.3)] border border-white/20">
             <Radio className="w-10 h-10 text-white animate-pulse" />
          </div>
          
          <h1 className="text-5xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
            Virtual Cosmos
          </h1>
          <p className="text-white/40 mb-12 text-sm uppercase tracking-[0.25em] font-medium leading-relaxed">
            A proximity-based<br/>multiplayer sandbox
          </p>

          <form onSubmit={handleJoin} className="space-y-8">
            <div className="text-left space-y-2">
              <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/30 ml-2">Cosmic Identity</label>
              <div className="relative group">
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Tell us who you are..."
                  className="input-cosmos focus:ring-4 focus:ring-cosmos-accent/10 pr-12 transition-all duration-300"
                  autoFocus
                />
                <User className="absolute right-5 top-1/2 -translate-y-1/2 w-6 h-6 text-white/20 group-focus-within:text-cosmos-accent transition-colors duration-300" />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn-cosmos w-full group active:scale-[0.98]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
              <span className="flex items-center justify-center gap-3 text-lg tracking-wide">
                Join the Cosmos
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          </form>

          <div className="mt-14 flex items-center justify-center gap-8 border-t border-white/5 pt-8 opacity-20">
             <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"><Terminal className="w-3 h-3"/> Vite</div>
             <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"><Activity className="w-3 h-3"/> React</div>
             <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest"><Ghost className="w-3 h-3"/> PixiJS</div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen bg-cosmos-dark overflow-hidden font-outfit selection:bg-cosmos-accent/30 selection:text-white">
      {/* Cosmos Main Scene - Zero-Z Index Container */}
      <PixiCosmos 
        users={users} 
        currentPlayerId={socket?.id} 
        onPlayerMove={onPlayerMove}
        onProximityChange={handleProximityChange}
      />

      {/* Modern Overlay HUD: Left Top */}
      <div className="fixed top-8 left-8 z-50 pointer-events-none">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="glass-hover glass px-6 py-4 rounded-[2rem] flex items-center gap-4 pointer-events-auto shadow-[0_10px_40px_rgba(0,0,0,0.4)]"
        >
          <div className="relative flex items-center justify-center h-12 w-12 rounded-full bg-gradient-to-br from-cosmos-accent to-purple-600 shadow-[0_5px_15px_rgba(124,77,255,0.4)]">
             <span className="text-lg font-black text-white">{username[0]?.toUpperCase()}</span>
             <div className="absolute bottom-0 right-0 h-3.5 w-3.5 bg-cosmos-success rounded-full border-2 border-[#050508] shadow-[0_0_10px_rgba(76,175,80,0.5)]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">{username}</h3>
            <span className="text-[10px] text-white/40 font-bold uppercase tracking-[0.15em] flex items-center gap-2">
               {isConnected ? 'Sync Established' : 'Connecting Orbit...'}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Floating Controls Hint */}
      <div className="fixed top-8 right-8 z-40 pointer-events-none">
        <motion.div 
           initial={{ y: -20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           className="glass px-6 py-4 rounded-[1.5rem] border border-white/5 pointer-events-auto"
        >
           <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.25em] mb-4 flex items-center gap-2">
              <MapIcon className="w-3.5 h-3.5" /> Navigation
           </p>
           <div className="flex gap-4">
              <div className="flex flex-col items-center gap-1">
                 <div className="bg-white/10 px-3 py-1.5 rounded-lg text-[10px] font-bold text-white border border-white/10 uppercase mb-1">WASD</div>
              </div>
              <div className="w-[1px] h-8 bg-white/5 my-auto" />
              <div className="flex flex-col items-center gap-1">
                 <div className="bg-white/10 px-3 py-1.5 rounded-lg text-[10px] font-bold text-white border border-white/10 uppercase mb-1">ARROWS</div>
              </div>
           </div>
        </motion.div>
      </div>

      {/* Bottom Global Status */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 pointer-events-none w-full max-w-sm">
        <motion.div 
           initial={{ y: 20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           className="glass px-8 py-3 rounded-full flex items-center justify-between border border-white/5 pointer-events-auto group backdrop-blur-[20px]"
        >
           <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-cosmos-accent group-hover:scale-110 transition-transform" />
              <div className="flex flex-col">
                 <span className="text-white text-xs font-bold">{users.length}</span>
                 <span className="text-[8px] uppercase tracking-widest text-white/30 font-bold">Populated</span>
              </div>
           </div>
           <div className="w-[1px] h-6 bg-white/10" />
           <div className="flex items-center gap-3">
              <Activity className="w-4 h-4 text-cosmos-success animate-pulse" />
              <div className="flex flex-col text-right">
                 <span className="text-white text-xs font-bold">{nearbyUsers.length}</span>
                 <span className="text-[8px] uppercase tracking-widest text-white/30 font-bold">Nearby</span>
              </div>
           </div>
        </motion.div>
      </div>

      {/* Chat Space */}
      <AnimatePresence>
        {nearbyUsers.length > 0 && (
          <ChatPanel nearbyUsers={nearbyUsers} socket={socket} />
        )}
      </AnimatePresence>
      {/* Custom Mouse Cursor */}
      <motion.div 
        className="fixed top-0 left-0 w-8 h-8 rounded-full border-2 border-cosmos-accent/50 pointer-events-none z-[9999] flex items-center justify-center p-1 mix-blend-screen"
        animate={{
          x: mousePos.x - 16,
          y: mousePos.y - 16,
          scale: nearbyUsers.length > 0 ? 1.5 : 1,
        }}
        transition={{ type: "spring", damping: 25, stiffness: 200, mass: 0.5 }}
      >
         <div className="w-1 h-1 bg-cosmos-accent rounded-full animate-ping" />
      </motion.div>
    </div>
  );
}

export default App;
