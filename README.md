# Virtual Cosmos 🌌
A real-time 2D virtual environment where users interact via proximity-based chat.

## ✨ Objective
This project implements a 2D virtual space ("Cosmos") where users can move around and interact in real-time. The core feature is proximity-based interaction: when users move close to each other, a chat link is established; when they move away, it disconnects.

## 🚀 Key Features
- **Real-time Multiplayer**: Powered by **Socket.io** to synchronize user positions and chat messages instantly.
- **High-Performance 2D Graphics**: Built with **PixiJS v8** for smooth canvas rendering and high-density resolution support.
- **Intelligent Proximity Detection**: Automatic "Orbit Chat" connection when users enter each other's radius range.
- **MongoDB Tracking**: All user sessions, identities, and last-known positions are tracked and persisted in **MongoDB Atlas**.
- **Premium UI/UX**: Modern dark-themed interface with **Glassmorphism**, soft glows, and **Framer Motion** animations.
- **Responsive Controls**: Supports both **WASD** and **Arrow Keys** for intuitive navigation.

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite 8, PixiJS 8, Tailwind CSS v4, Framer Motion, Lucide Icons.
- **Backend**: Node.js, Express, Socket.io, MongoDB Atlas.
- **Real-time**: WebSocket (Socket.io) for low-latency synchronization.

## 📦 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- npm or yarn
- MongoDB Atlas account (or local MongoDB)

### 2. Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file and add your `MONGO_URI`:
   ```bash
   PORT=5001
   MONGO_URI=your_mongodb_atlas_uri_here
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Update `.env` with your backend URL (default is `http://localhost:5001`):
   ```bash
   VITE_BACKEND_URL=http://localhost:5001
   ```
4. Start the frontend:
   ```bash
   npm run dev
   ```

## 🕹️ Controls
- **Movement**: Use `WASD` or `Arrow Keys` to move your avatar.
- **Chat**: Get close to another user to automatically open the **Orbit Chat** panel.
- **Interactive UI**: Click on chat input to send messages only to those within your current orbit.

---
Built with ❤️ for the Virtual Cosmos Assignment.
