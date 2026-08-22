import React, { useState } from 'react';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import './Join.css';

export default function Join({ theme, onToggleTheme, history }) {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');
  const canJoin = name.trim() && room.trim();
  const joinRoom = (event) => {
    event.preventDefault();
    if (canJoin) history.push(`/chat?name=${encodeURIComponent(name.trim())}&room=${encodeURIComponent(room.trim())}`);
  };

  return (
    <main className="joinPage">
      <section className="joinCard" aria-labelledby="join-title">
        <div className="joinTopBar"><span className="brandMark" aria-hidden="true">◒</span><ThemeToggle theme={theme} onToggle={onToggleTheme} /></div>
        <p className="brandName">Roomly</p>
        <h1 id="join-title">Join the conversation</h1>
        <p className="joinSubtitle">Connect with your team, friends, or community in a private room.</p>
        <form className="joinFields" onSubmit={joinRoom}>
          <label htmlFor="name">Your name</label>
          <input id="name" placeholder="e.g. Alex Morgan" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
          <label htmlFor="room">Room name</label>
          <input id="room" placeholder="e.g. Weekend plans" value={room} onChange={(event) => setRoom(event.target.value)} />
          <button className="joinButton" type="submit" disabled={!canJoin}>Enter room <span aria-hidden="true">→</span></button>
        </form>
        <p className="joinNote"><span aria-hidden="true">●</span> Your room is ready when you are</p>
      </section>
    </main>
  );
}
