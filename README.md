# Realtime Chat Application

A simple real-time chat application built with React, Node.js, Express, and Socket.IO. Users can join a room and exchange messages instantly with everyone in that room.

## Features

- Join a chat room with a display name
- Send and receive messages in real time
- See the people currently in the room
- Receive join and leave notifications

## Project structure

```text
client/  React frontend (runs on http://localhost:3000)
server/  Express and Socket.IO backend (runs on http://localhost:5000)
```

## Requirements

- Node.js 18 or later
- npm

## Run locally

Install and start the backend in one terminal:

```powershell
cd server
npm install
npm start
```

In a second terminal, install and start the frontend:

```powershell
cd client
npm install
npm start
```

Open http://localhost:3000 in your browser.

> On Windows, if PowerShell blocks `npm`, use `npm.cmd` in place of `npm`.

## Configuration

The frontend connects to `http://localhost:5000` by default. To use a different backend URL, create `client/.env.local` with:

```env
REACT_APP_SERVER_URL=https://your-server.example.com
```

Restart the frontend after changing this value.

## Production build

Create an optimized frontend build with:

```powershell
cd client
npm run build
```

The generated files are placed in `client/build`.
