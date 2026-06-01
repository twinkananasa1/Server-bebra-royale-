// Простейший сервер на Node.js + Socket.IO
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, { cors: { origin: "*" } });

let waitingPlayer = null; // Тот, кто ждет игру

io.on('connection', (socket) => {
    console.log('Подключился игрок:', socket.id);

    // Простая система матчмейкинга (Соло -> Игра с другом)
    socket.on('find_match', (nickname) => {
        if (waitingPlayer) {
            // Нашли пару!
            const roomName = 'room_' + socket.id;
            socket.join(roomName);
            waitingPlayer.join(roomName);

            // Говорим первому, что он синий, второму - что красный
            io.to(waitingPlayer.id).emit('start_game', { role: 'blue', opponent: nickname });
            io.to(socket.id).emit('start_game', { role: 'red', opponent: waitingPlayer.nickname });
            
            waitingPlayer = null;
        } else {
            // Ждем второго
            socket.nickname = nickname;
            waitingPlayer = socket;
        }
    });

    // Пересылка данных спавна и эмодзи оппоненту
    socket.on('spawn', (data) => {
        socket.broadcast.to(Array.from(socket.rooms)[1]).emit('spawn', data);
    });

    socket.on('emote', (data) => {
        socket.broadcast.to(Array.from(socket.rooms)[1]).emit('emote', data);
    });

    socket.on('sync', (data) => {
        socket.broadcast.to(Array.from(socket.rooms)[1]).emit('sync', data);
    });

    socket.on('disconnect', () => {
        if (waitingPlayer === socket) waitingPlayer = null;
    });
});

http.listen(3000, () => console.log('Сервер запущен на порту 3000'));

