const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev, hostname: '0.0.0.0', port: 3001 });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = express();
  const httpServer = http.createServer(server);
  
  // Initialize Socket.IO
  const io = socketIo(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // Socket.IO connection handling
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join room based on user ID
    socket.on('join_room', (userId) => {
      socket.join(userId);
      console.log(`User ${userId} joined room`);
    });

    // Handle payment message
    socket.on('payment_message', (data) => {
      console.log('Payment message received:', data);
      
      // Emit to recipient's room
      if (data.recipientId) {
        io.to(data.recipientId).emit('new_payment_message', data);
      }
    });

    // Handle notification
    socket.on('notification', (data) => {
      console.log('Notification event received:', data);
      
      // Emit to recipient's room
      if (data.recipientId) {
        io.to(data.recipientId).emit('new_notification', data);
      }
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
      if (data.recipientId) {
        io.to(data.recipientId).emit('user_typing', data);
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  // Pass socket.io instance to API routes
  server.use('/api/transactions/messages', (req, res, next) => {
    req.io = io;
    next();
  });

  // Handle Next.js requests
  server.all('*', (req, res) => {
    return handle(req, res);
  });

  const PORT = process.env.PORT || 3001;
  httpServer.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${PORT}`);
  });
});