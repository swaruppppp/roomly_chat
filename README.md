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

## Run locally on Windows

You need **two PowerShell terminals** open at the same time: one runs the backend and the other runs the frontend.

### 1. Open the project folder

Open PowerShell, then run this command:

```powershell
cd "C:\ALL DEPLOYABLE PROJ\project_chat_application-master\project_chat_application-master"
```

### 2. Start the backend

In the first PowerShell terminal, run these commands one at a time:

```powershell
cd server
npm.cmd install
npm.cmd start
```

Leave this terminal running. When it shows `Server has started.`, the backend is available at `http://localhost:5000`.

### 3. Start the frontend

Open a **second** PowerShell terminal and run:

```powershell
cd "C:\ALL DEPLOYABLE PROJ\project_chat_application-master\project_chat_application-master\client"
npm.cmd install
npm.cmd start
```

Wait until the browser opens automatically. If it does not, open this address yourself:

```text
http://localhost:3000
```

### 4. Use the app

Enter your name and a room name, then press **Enter** or select **Enter room**. Open another browser tab or window and join the same room with a different name to test real-time messaging.

### Stop the app

In each PowerShell terminal, press `Ctrl + C` to stop the running server.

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
