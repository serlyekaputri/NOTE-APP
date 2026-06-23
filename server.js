// server.js - Server untuk Aplikasi Catatan Real-Time
// Menggunakan Express untuk HTTP dan Socket.IO untuk WebSocket

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

// Inisialisasi aplikasi
const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Menyajikan file statis dari folder 'public'
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// DATA STORE (Simulasi Database)
// ============================================
// Menyimpan catatan dalam memori
// Dalam implementasi nyata, bisa menggunakan database seperti MongoDB
let notes = [
    { id: 1, title: 'Selamat Datang', content: 'Ini adalah aplikasi catatan real-time!' },
    { id: 2, title: 'Contoh Catatan', content: 'Tulis catatan Anda di sini...' }
];
let nextId = 3;

// ============================================
// KONEKSI WEBSOCKET
// ============================================
io.on('connection', (socket) => {
    console.log(`Klien terhubung: ${socket.id}`);

    // 1. Kirim semua catatan ke klien yang baru terhubung
    socket.emit('initial-notes', notes);

    // 2. Fitur: Membuat Catatan Baru
    socket.on('create-note', (data) => {
        const newNote = {
            id: nextId++,
            title: data.title || 'Catatan Baru',
            content: data.content || ''
        };
        notes.push(newNote);
        
        // Broadcast ke SEMUA klien (termasuk pengirim)
        io.emit('note-created', newNote);
        console.log(`Catatan dibuat: "${newNote.title}" (ID: ${newNote.id})`);
    });

    // 3. Fitur: Mengupdate Catatan
    socket.on('update-note', (data) => {
        const index = notes.findIndex(n => n.id === data.id);
        if (index !== -1) {
            notes[index] = { ...notes[index], ...data };
            
            // Broadcast ke SEMUA klien
            io.emit('note-updated', notes[index]);
            console.log(`Catatan diupdate: "${notes[index].title}" (ID: ${data.id})`);
        }
    });

    // 4. Fitur: Menghapus Catatan
    socket.on('delete-note', (noteId) => {
        notes = notes.filter(n => n.id !== noteId);
        
        // Broadcast ke SEMUA klien
        io.emit('note-deleted', noteId);
        console.log(`Catatan dihapus (ID: ${noteId})`);
    });

    // 5. Penanganan Disconnect
    socket.on('disconnect', () => {
        console.log(`Klien terputus: ${socket.id}`);
    });
});

// ============================================
// START SERVER
// ============================================
const PORT = 3000;
server.listen(PORT, () => {
    console.log(` Server berjalan di http://localhost:${PORT}`);
    console.log(` WebSocket siap menerima koneksi`);
});