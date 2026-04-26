import { Server } from 'socket.io';

let io;

export const initSockets = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Join an RFQ room
    socket.on('join_rfq', (rfqId) => {
      socket.join(`rfq_${rfqId}`);
      console.log(`Socket ${socket.id} joined room rfq_${rfqId}`);
    });

    socket.on('leave_rfq', (rfqId) => {
      socket.leave(`rfq_${rfqId}`);
      console.log(`Socket ${socket.id} left room rfq_${rfqId}`);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
};

export const getIo = () => {
  if (!io) {
    throw new Error('Socket.io is not initialized!');
  }
  return io;
};
