import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';

export const useSocket = (username) => {
  const [isConnected, setIsConnected] = useState(false);
  const [users, setUsers] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!username) return;

    // Create single instance
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5
    });
    
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('✅ Connected with ID:', socket.id);
      socket.emit('join', { 
        username,
        x: 400,
        y: 300
      });
    });

    socket.on('current_users', (allUsers) => {
      console.log('👥 Current Users:', allUsers.length);
      setUsers(allUsers);
    });

    socket.on('user_joined', (user) => {
      console.log('👋 User joined:', user.userId);
      setUsers(prev => [...prev.filter(u => u.id !== user.id), user]);
    });

    socket.on('user_moved', (data) => {
      setUsers(prev => prev.map(u => u.id === data.id ? { ...u, x: data.x, y: data.y } : u));
    });

    socket.on('user_left', (id) => {
      console.log('🚶 User left:', id);
      setUsers(prev => prev.filter(u => u.id !== id));
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('❌ Disconnected from Cosmos');
    });

    return () => {
      console.log('🧹 Cleaning up socket...');
      socket.disconnect();
      socketRef.current = null;
    };
  }, [username]);

  const updateLocalPosition = (pos) => {
    if (!socketRef.current || !socketRef.current.connected) return;
    const id = socketRef.current.id;
    // Local Optimistic Update
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...pos } : u));
    socketRef.current.emit('move', pos);
  };

  return { socket: socketRef.current, isConnected, users, updateLocalPosition };
};
