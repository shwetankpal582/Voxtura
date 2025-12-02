import { Server, Socket } from 'socket.io';
import User from '../models/User';

const socketHandler = (io: Server, socket: Socket) => {
    console.log(`User Connected: ${socket.id}`);

    socket.on('user-joined', async (userId) => {
        try {
            await User.findByIdAndUpdate(userId, { isOnline: true, socketId: socket.id });
            const onlineUsers = await User.find({ isOnline: true }).select('-password');
            io.emit('get-users', onlineUsers);
        } catch (error) {
            console.error(error);
        }
    });

    socket.on('call-user', ({ userToCall, signalData, from, name }) => {
        io.to(userToCall).emit('call-user', { signal: signalData, from, name });
    });

    socket.on('answer-call', (data) => {
        io.to(data.to).emit('call-accepted', data.signal);
    });

    socket.on('ice-candidate', ({ to, candidate }) => {
        io.to(to).emit('ice-candidate', { candidate });
    });

    socket.on('end-call', ({ to }) => {
        io.to(to).emit('call-ended');
    });

    socket.on('disconnect', async () => {
        console.log('User Disconnected', socket.id);
        try {
            await User.findOneAndUpdate({ socketId: socket.id }, { isOnline: false, socketId: null });
            const onlineUsers = await User.find({ isOnline: true }).select('-password');
            io.emit('get-users', onlineUsers);
        } catch (error) {
            console.error(error);
        }
    });
};

export default socketHandler;
