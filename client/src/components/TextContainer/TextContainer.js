import React from 'react';
import './TextContainer.css';

const TextContainer = ({ users, room }) => (
  <aside className="membersPanel" aria-label="Room members">
    <div className="membersHeader">
      <p className="eyebrow">Participants</p>
      <h2>In this room</h2>
      <p>{room ? `Everyone in #${room}` : 'Live room members'}</p>
    </div>
    <div className="memberList">
      {users.length ? users.map(({ name }) => (
        <div key={name} className="memberItem">
          <span className="memberAvatar">{name.charAt(0).toUpperCase()}</span>
          <span className="memberName">{name}</span>
          <span className="memberOnline" aria-label="Online" />
        </div>
      )) : <p className="emptyMembers">Waiting for members…</p>}
    </div>
    <div className="membersTip"><span aria-hidden="true">✦</span> Messages appear instantly for everyone here.</div>
  </aside>
);

export default TextContainer;
