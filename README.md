# Roomly — Realtime Chat Application

**Live: https://roomly011.netlify.app**

A real-time chat application built with React, Node.js, Express, and Socket.IO. Enter a display name and a room name, and you are talking to everyone else in that room instantly.

It is deployed and running, so there is nothing to install to use it — open the link. The local setup further down is only needed if you want to modify the code.

## Try it

Open the link, pick a name and a room name, and send the same room name to a friend. You will see each other in the participants list and messages arrive immediately, on different devices and different networks.

**The first load after a quiet period takes up to a minute.** The backend runs on Render's free tier, which puts the server to sleep after roughly 15 minutes of inactivity and has to wake it on the next request. During that wait the room shows "0 online" and looks broken. It isn't — give it a moment and it connects on its own.

## Features

Join any room by name, exchange messages in real time, see who else is currently in the room, get notified when people join or leave, and switch between light and dark themes.

## How it works

The project is two programs, deployed to two different places:

```text
client/  React frontend  — static files  → Netlify
server/  Express + Socket.IO backend     → Render
```

The split is not arbitrary. A Socket.IO server needs a process that stays alive holding open WebSocket connections. Netlify, Vercel, and serverless platforms generally tear functions down after each request, so they **cannot** host `server/` under any configuration. The frontend is just static files, which is exactly what Netlify is built for.

The frontend finds the backend through `client/src/components/Chat/Chat.js`, which resolves the endpoint in this order: `REACT_APP_SERVER_URL` if it was set at build time, otherwise `http://localhost:5000` but only when the page is genuinely being served from localhost, otherwise the deployed Render URL. That middle condition exists because of a real bug — see the note in `Chat.js` — where a production build with no environment variable told every visitor's browser to connect to port 5000 on *their own machine*, producing `ERR_CONNECTION_REFUSED`, an empty room, and no clue why.

### Why running it locally isn't enough to chat with someone

Worth understanding, because it explains why this needed deploying at all.

Run `npm start` in `server/` and you get *your own* Socket.IO server on *your own* machine, with the list of who is in which room held in an ordinary in-memory array inside that single process (`server/users.js`). A friend running the same commands gets a completely separate server with a completely separate list. Both browsers default to localhost, so each talks only to its own machine.

The deceptive part is that it looks like it works. You both type room `general`, you both get "welcome to room general", and you each see a room containing one person. Two separate rooms that happen to share a name; messages never cross. Chatting requires both browsers to point at **one shared server**, which is what the deployment provides.

If you ever need that without deploying, either put both machines on the same Wi-Fi and have everyone set `REACT_APP_SERVER_URL` to the host's LAN IP (`ipconfig` on Windows, plus an inbound firewall rule for TCP 5000), or expose a local server publicly with `cloudflared tunnel --url http://localhost:5000`.

## Behaviour to expect

**Messages are never stored.** The server forwards each message to whoever is connected at that instant and keeps no copy; there is no message array anywhere in the codebase. History exists only as React state in each browser, so refreshing the page clears *your* view of the conversation while everyone else keeps theirs. Someone joining late sees nothing that came before. There is no shared transcript — just one independent copy per browser.

**Room names are case-insensitive.** The server applies `room.trim().toLowerCase()`, so `General`, `general`, and ` GENERAL ` are all the same room. The header displays whatever you typed, which can make one room look like several.

**Display names must be unique within a room.** The second person to use a name in the same room is rejected with "Username is taken." Different rooms can reuse names freely.

**There are no passwords.** Anyone who knows a room name can enter it. The name is the only access control, so treat it like a shared secret if you want privacy.

## Known limitations

Room membership lives in a plain in-memory array, with two consequences.

Anything in memory is lost when the process restarts, and on Render's free tier the instance sleeps regularly, so the roster is wiped often. The client handles this by re-sending `join` on every socket reconnect rather than only once at page load, so users are placed back in their room automatically. The server also refuses to act on a message from a socket it does not recognise instead of dereferencing it — without that guard a single such message threw an uncaught `TypeError` and killed the whole process, dropping every other room along with it.

The same design prevents scaling beyond one server instance. Two instances would each keep their own user list and users on different instances would not see one another — the same problem as two people running it locally, one level up. Fixing it properly means moving shared state out of the process, using `socket.io-redis` as the adapter with a Redis instance behind it.

Note also that `socket.io` v2 defaults to `origins: '*:*'`, which is what permits the cross-domain Netlify-to-Render connection. Upgrading to v3 or v4 flips that default to blocking cross-origin requests and requires passing an explicit `cors` option.

## Local development

Only needed to work on the code.

Requires Node.js 18 or later and npm. You need **two terminals**, one per half. No configuration is necessary — the endpoint logic detects localhost automatically.

First terminal, backend:

```powershell
cd server
npm.cmd install
npm.cmd start
```

Leave it running; it prints `Server has started.` and listens on `http://localhost:5000`.

Second terminal, frontend:

```powershell
cd client
npm.cmd install
npm.cmd start
```

A browser opens at `http://localhost:3000`. To test messaging, open a second tab and join the *same* room with a *different* name — both tabs share the one local server, so this works, unlike two people on two machines.

`Ctrl + C` in each terminal to stop.

## Deploying your own copy

Deploy the backend first; the frontend needs its URL.

### Backend on Render

Go to [dashboard.render.com](https://dashboard.render.com) → **New → Web Service** → connect the repository, then set root directory `server`, build command `npm install`, start command `npm start`, and instance type **Free**. Optionally set health check path `/` and a `NODE_VERSION` of `20.11.1`. Do not set `PORT` — Render injects it and `server/index.js` already reads `process.env.PORT` with a fallback to 5000.

There is a `render.yaml` blueprint in the repo root with these exact values, but be aware that **deploying it as a Blueprint requires a payment method on file even when every service is on the free plan.** Creating the service manually as above reaches the free tier with no card.

When it deploys, open the service URL. You should see `{"response":"Server is up and running."}` before going any further; a dead backend shows up on the frontend as a chat window that silently does nothing.

### Frontend on Netlify

**Add new site → Import an existing project**, pick the repository, and **leave every build setting blank, including Base directory.** `netlify.toml` in the repo root supplies the base directory, build command, publish directory, Node version, and the SPA redirect that stops `/chat` from 404ing on refresh.

Leaving Base directory empty is deliberate: Netlify only reads the root `netlify.toml` when no base is set in the UI. Typing `client` there makes it look for `client/netlify.toml`, find nothing, and silently drop the redirect.

Then add the environment variable under **Site configuration → Environment variables**:

| Key | Value |
| --- | --- |
| `REACT_APP_SERVER_URL` | your Render URL, with **no trailing slash** |

And trigger a fresh deploy so it is picked up. Create React App inlines `REACT_APP_*` variables into the JavaScript bundle at **build** time, not run time — environment variables only affect builds that run *after* they are created, so adding one without rebuilding leaves the deployed site running whatever it was originally built with.

### Verify

Open the site in a private window (a normal one serves you the cached bundle and you will debug a problem you already fixed). Join a room and confirm the grey `welcome to room ...` line appears — that message is generated server-side and pushed back over the socket, so seeing it proves the connection end to end. Then refresh while on `/chat` to check the redirect, and have someone on a different network join the same room.

## Configuration

`REACT_APP_SERVER_URL` is the only setting, and it is optional in both environments now that the endpoint falls back sensibly. See `client/.env.example` for the possible values. For local development, copy it to `client/.env.local` (gitignored). Restart the dev server, or redeploy in production, after any change.

## Production build

```powershell
cd client
npm run build
```

Output goes to `client/build`. `react-scripts` 3.1.1 predates OpenSSL 3, so the npm scripts pass `--openssl-legacy-provider` to keep it working on modern Node, and `netlify.toml` pins `NODE_VERSION` for the same reason.
