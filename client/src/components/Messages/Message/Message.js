import React from 'react';
import ReactEmoji from 'react-emoji';
import './Message.css';

const Message = ({ message: { text, user }, name }) => {
  const currentUser = name.trim().toLowerCase();
  const isSystemMessage = user.toLowerCase() === 'admin';
  const isSentByCurrentUser = user === currentUser;

  if (isSystemMessage) {
    return <div className="systemMessage"><span>Room update</span>{ReactEmoji.emojify(text)}</div>;
  }

  return (
    <article className={`messageContainer ${isSentByCurrentUser ? 'messageOwn' : 'messageOther'}`}>
      {!isSentByCurrentUser && <div className="messageAvatar" aria-hidden="true">{user.charAt(0).toUpperCase()}</div>}
      <div className="messageContent">
        <p className="senderName">{isSentByCurrentUser ? 'You' : user}</p>
        <div className="messageBox"><p>{ReactEmoji.emojify(text)}</p></div>
      </div>
    </article>
  );
};

export default Message;
