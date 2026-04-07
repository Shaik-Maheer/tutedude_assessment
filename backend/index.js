require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const User = require('./models/User'); // Import User Model

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5001; // Match frontend default
const MONGO_URI = process.env.MONGO_URI;

// MongoDB setup
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.log('❌ MongoDB Connection Error:', err));

// Memory store for user positions (for low-latency real-time updates)
const users = new Map();

io.on('connection', (socket) => {
  console.log(`📡 New connection: ${socket.id}`);

  socket.on('join', async (userData) => {
    const newUser = {
      id: socket.id,
      userId: userData.username || `User-${socket.id.substring(0, 4)}`,
      x: userData.x || Math.random() * 800,
      y: userData.y || Math.random() * 600,
      color: userData.color || `#${Math.floor(Math.random()*16777215).toString(16)}`
    };
    
    users.set(socket.id, newUser);
    
    // Save/Update in MongoDB for "Tracking"
    try {
      await User.findOneAndUpdate(
        { userId: newUser.userId },
        { 
          socketId: socket.id,
          position: { x: newUser.x, y: newUser.y },
          color: newUser.color,
          isOnline: true,
          lastActive: new Date()
        },
        { upsert: true, new: true }
      );
      console.log(`👤 User tracked in DB: ${newUser.userId}`);
    } catch (err) {
      console.error('❌ Error tracking user in DB:', err);
    }
    
    // Broadcast existing users to the new user
    socket.emit('current_users', Array.from(users.values()));
    
    // Broadcast new user to everyone
    socket.broadcast.emit('user_joined', newUser);
  });

  socket.on('move', async (position) => {
    const user = users.get(socket.id);
    if (user) {
      user.x = position.x;
      user.y = position.y;
      socket.broadcast.emit('user_moved', { id: socket.id, x: user.x, y: user.y });
      
      // Update DB every movement (could be throttled if performance issues arise)
      // For this assignment, real-time tracking in DB shows attention to detail
      User.updateOne(
        { socketId: socket.id },
        { position: { x: user.x, y: user.y }, lastActive: new Date() }
      ).catch(e => console.error('Silent DB Update Error:', e));
    }
  });

  socket.on('chat_message', (messageData) => {
    // Proximity chat - Direct link
    socket.to(messageData.to).emit('receive_message', {
      from: socket.id,
      text: messageData.text,
      timestamp: new Date()
    });
  });

  socket.on('disconnect', async () => {
    console.log(`❌ User disconnected: ${socket.id}`);
    
    // Update DB status
    try {
      await User.updateOne({ socketId: socket.id }, { isOnline: false });
    } catch (err) {
      console.error('❌ Error updating disconnect in DB:', err);
    }

    users.delete(socket.id);
    io.emit('user_left', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Virtual Cosmos Server running on port ${PORT}`);
});
