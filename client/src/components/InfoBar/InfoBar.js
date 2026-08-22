import React from 'react';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import './InfoBar.css';

const InfoBar = ({ room, userCount, theme, onToggleTheme }) => (
  <header className="infoBar">
    <div className="roomIdentity">
      <span className="roomAvatar" aria-hidden="true">#</span>
      <div>
        <p className="eyebrow">Chat room</p>
        <h1>{room || 'Your room'}</h1>
      </div>
    </div>
    <div className="headerActions">
      <span className="memberCount" title="People online">
        <span className="presenceDot" /> {userCount} online
      </span>
      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      <a className="leaveButton" href="/" aria-label="Leave chat room">×</a>
    </div>
  </header>
);

export default InfoBar;
