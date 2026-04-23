/**
 * SocketContext.js — Provides Socket.io connection to all components
 * Usage: const { socket } = useSocket();
 */
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Lazy-load socket.io-client to avoid issues if not installed
    import('socket.io-client').then(({ io }) => {
      const socket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
      });

      socket.on('connect', () => {
        setConnected(true);
        // Join personal room so server can send targeted notifications
        socket.emit('join', user._id);
      });

      socket.on('disconnect', () => setConnected(false));

      socketRef.current = socket;

      return () => {
        socket.disconnect();
        socketRef.current = null;
      };
    }).catch(() => {
      // socket.io-client not installed — silently skip real-time features
      console.info('Socket.io-client not available. Real-time features disabled.');
    });
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
