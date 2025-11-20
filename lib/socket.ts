import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

class SocketService {
  private static instance: SocketService;
  private io: SocketIOServer | null = null;

  private constructor() {}

  public static getInstance(): SocketService {
    if (!SocketService.instance) {
      SocketService.instance = new SocketService();
    }
    return SocketService.instance;
  }

  public initialize(httpServer: HTTPServer) {
    if (this.io) return;

    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });

    this.io.on('connection', (socket) => {
      console.log('User connected:', socket.id);

      // Join room based on user ID
      socket.on('join_room', (userId) => {
        socket.join(userId);
        console.log(`User ${userId} joined room`);
      });

      // Handle payment message
      socket.on('payment_message', async (data) => {
        console.log('Payment message received:', data);
        
        // Emit to recipient's room
        if (data.recipientId) {
          this.io?.to(data.recipientId).emit('new_payment_message', data);
        }
      });

      // Handle notification
      socket.on('notification', async (data) => {
        console.log('Notification event received:', data);
        
        // Emit to recipient's room
        if (data.recipientId) {
          this.io?.to(data.recipientId).emit('new_notification', data);
        }
      });

      // Handle typing indicator
      socket.on('typing', (data) => {
        if (data.recipientId) {
          this.io?.to(data.recipientId).emit('user_typing', data);
        }
      });

      socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
      });
    });
  }

  public emitToUser(userId: string, event: string, data: any) {
    if (this.io) {
      this.io.to(userId).emit(event, data);
    }
  }

  public getIO(): SocketIOServer | null {
    return this.io;
  }
}

export default SocketService.getInstance();