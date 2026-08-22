const http = require('http');
const express = require('express');
const socketio = require('socket.io');
const cors = require('cors');

const { addUser, removeUser, getUser, getUsersInRoom } = require('./users');

const router = require('./router');

const app = express();
const server = http.createServer(app);

// socket.io v2 defaults to `origins: '*:*'`, which is what lets the Vercel-hosted
// frontend talk to this server on a different domain. Stated explicitly so it is
// clearly deliberate: if you ever upgrade to socket.io v3/v4, the default flips to
// BLOCKING cross-origin requests and you must pass an explicit `cors` option instead.
const io = socketio(server, { origins: '*:*' });

app.use(cors());
app.use(router);

io.on('connect', (socket) => {
  socket.on('join', ({ name, room }, callback) => {
    if (typeof callback !== 'function') callback = () => {};

    const { error, user } = addUser({ id: socket.id, name, room });

    if(error) return callback(error);

    socket.join(user.room);

    socket.emit('message', { user: 'admin', text: `${user.name}, welcome to room ${user.room}.`});
    socket.broadcast.to(user.room).emit('message', { user: 'admin', text: `${user.name} has joined!` });

    io.to(user.room).emit('roomData', { room: user.room, users: getUsersInRoom(user.room) });

    callback();
  });

  socket.on('sendMessage', (message, callback) => {
    if (typeof callback !== 'function') callback = () => {};

    const user = getUser(socket.id);

    // Without this guard the server CRASHES. `users` is an in-memory array, so any
    // restart (Render free instances sleep after ~15 min idle) empties it. The browser's
    // socket auto-reconnects with a fresh id but never re-sends 'join', so getUser returns
    // undefined and `user.room` throws an uncaught TypeError that takes the whole process
    // down — kicking every other room offline too. The client now re-joins on reconnect,
    // and this is the belt-and-braces backstop.
    if (!user) {
      return callback('You are no longer connected to this room. Please refresh the page.');
    }

    io.to(user.room).emit('message', { user: user.name, text: message });

    callback();
  });

  socket.on('disconnect', () => {
    const user = removeUser(socket.id);

    if(user) {
      io.to(user.room).emit('message', { user: 'Admin', text: `${user.name} has left.` });
      io.to(user.room).emit('roomData', { room: user.room, users: getUsersInRoom(user.room)});
    }
  })
});

server.listen(process.env.PORT || 5000, () => console.log(`Server has started.`));