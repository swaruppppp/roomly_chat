# Roomly — Realtime Chat Application

A real-time chat application built with React, Node.js, Express, and Socket.IO. Users join a named room and exchange messages instantly with everyone else in that room.

## How it is put together

The project is two separate programs that must both be running:

```text
client/  React frontend  — static files, runs in the browser (dev: http://localhost:3000)
server/  Express + Socket.IO backend — holds the live connections (dev: http://localhost:5000)
```

The frontend decides which backend to talk to through a single environment variable, `REACT_APP_SERVER_URL`. Everything about who-can-chat-with-whom follows from that one value, which is worth understanding before you deploy — see the next section.

## Can two people on different computers chat with each other?

Not if you both just run the project locally. This trips up almost everyone, and the reason is worth knowing.

When you run `npm start` in `server/`, you get *your own* Socket.IO server on *your own* machine, and the list of who is in which room lives in an ordinary in-memory array inside that one process (`server/users.js`). Your friend running the same commands gets a completely separate server with a completely separate list. Since `REACT_APP_SERVER_URL` defaults to `http://localhost:5000` — which means "the server on this machine" — your browser talks to your server and theirs talks to theirs.

The confusing part is that it looks like it is working. You both type room `general`, you both get "welcome to room general", and you each see a room with one person in it. Two separate rooms that happen to share a name. Messages never cross.

To actually chat, both browsers must point at **one shared server**. Three ways to arrange that:

**Same Wi-Fi, one person hosts.** The host runs the server and shares their LAN IP (`ipconfig` on Windows). Everyone else sets `REACT_APP_SERVER_URL=http://192.168.1.42:5000` using the host's real IP. The host must also allow inbound TCP port 5000 through Windows Firewall. Takes two minutes; stops working when the host closes their laptop.

**A tunnel, for a quick demo across the internet.** Run the server locally, then `cloudflared tunnel --url http://localhost:5000` (or `ngrok http 5000`) and use the public HTTPS URL it prints as `REACT_APP_SERVER_URL`. Still depends on your machine staying awake.

**Deploy it.** One always-on server, one public frontend URL, anyone can join. Covered below.

## Requirements

- Node.js 18 or later
- npm

## Run locally on Windows

You need **two PowerShell terminals** open at the same time: one for the backend, one for the frontend.

### 1. Start the backend

```powershell
cd "C:\ALL DEPLOYABLE PROJ\project_chat_application-master\project_chat_application-master\server"
npm.cmd install
npm.cmd start
```

Leave this running. When it prints `Server has started.`, the backend is live on `http://localhost:5000`.

### 2. Start the frontend

In a **second** terminal:

```powershell
cd "C:\ALL DEPLOYABLE PROJ\project_chat_application-master\project_chat_application-master\client"
npm.cmd install
npm.cmd start
```

A browser should open at `http://localhost:3000` automatically. If not, open it yourself.

### 3. Use the app

Enter a name and a room name, then select **Enter room**. To test real-time messaging, open a second browser tab, join the *same* room with a *different* name, and send a message. Both tabs share one server, so this works — unlike two people on two machines.

Press `Ctrl + C` in each terminal to stop.

## Deployment

The two halves deploy to two different places, and the split is not arbitrary. A Socket.IO server needs a process that stays alive holding open WebSocket connections. Netlify (and Vercel, and any serverless platform) tears functions down after each request, so it **cannot** host `server/` no matter how it is configured. The frontend, being static files, is exactly what Netlify is good at.

So: **backend on Render, frontend on Netlify.** Deploy the backend first, because the frontend needs its URL.

### Step 1 — Backend on Render

1. Push your code to GitHub.
2. Go to [dashboard.render.com](https://dashboard.render.com) and choose **New → Blueprint**.
3. Select the `roomly_chat` repository. Render reads `render.yaml` from the repo root and configures the service itself — root directory `server`, `npm install`, `npm start`, health check on `/`. Nothing to fill in by hand.
4. Click **Apply** and wait for the first deploy.
5. Copy the service URL, something like `https://roomly-chat-server.onrender.com`. Open it in a browser: you should see `{"response":"Server is up and running."}`. If you see that, the backend is good.

Do not set `PORT` yourself. Render injects it, and `server/index.js` already reads `process.env.PORT` with a fallback to 5000 for local development.

### Step 2 — Frontend on Netlify

1. In Netlify, **Add new site → Import an existing project**, and pick the same repository.
2. Leave the build settings alone. `netlify.toml` in the repo root already sets the base directory to `client`, the build command, the publish directory, and the SPA redirect.
3. Before the first deploy finishes, add the environment variable under **Site configuration → Environment variables**:

   | Key | Value |
   | --- | --- |
   | `REACT_APP_SERVER_URL` | `https://roomly-chat-server.onrender.com` |

   Use your real Render URL, with **no trailing slash**.
4. Trigger a redeploy so the variable is picked up.

That last point matters more than it sounds. Create React App inlines `REACT_APP_*` variables into the JavaScript bundle at **build** time, not at run time. If you add or change the variable without rebuilding, the deployed site keeps whatever value it was built with — usually `localhost:5000`, which fails silently for every visitor. Any time you change it, redeploy.

### Step 3 — Verify

Open your Netlify URL, join a room, and have someone on a different network join the same room. Also refresh the page while on `/chat` — if that returns a 404, the redirect rule in `netlify.toml` is not being applied.

The first message after a period of inactivity may take up to a minute. That is Render's free tier waking the server from sleep, not a bug.

## Configuration

`REACT_APP_SERVER_URL` is the only setting. See `client/.env.example` for the options. For local development, copy it to `client/.env.local` (gitignored) and edit as needed. Restart the dev server after any change.

## Known limitations

Room membership lives in a plain in-memory array, which has two consequences worth knowing before you rely on this.

Anything in memory is lost when the process restarts. On Render's free tier the instance sleeps after roughly 15 minutes of inactivity, so the roster is wiped regularly. The client handles this: it re-sends `join` on every reconnect rather than only once at page load, so users are put back into their room automatically. The server also refuses to act on a message from a socket it does not recognise instead of crashing — without that guard, one such message would take down the whole process and drop every other room with it.

The same design means the app cannot be scaled to more than one server instance. Two instances would each have their own user list, and users on different instances would not see each other — the same problem as two people running it locally, one level up. Fixing that properly means moving shared state out of the process, using `socket.io-redis` as the adapter with a Redis instance behind it.

Messages are also never stored. History exists only in each browser tab for the life of that tab; refreshing clears it.

## Production build

```powershell
cd client
npm run build
```

Output goes to `client/build`. Note that `react-scripts` 3.1.1 predates OpenSSL 3, so the npm scripts pass `--openssl-legacy-provider` to keep it working on modern Node. `netlify.toml` pins `NODE_VERSION` for the same reason.
