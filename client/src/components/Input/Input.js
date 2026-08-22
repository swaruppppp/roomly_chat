import React from 'react';
import './Input.css';

const Input = ({ setMessage, sendMessage, message }) => (
  <form className="messageForm" onSubmit={sendMessage}>
    <label className="srOnly" htmlFor="message">Message</label>
    <input
      id="message"
      className="messageInput"
      type="text"
      placeholder="Write a message…"
      value={message}
      autoComplete="off"
      onChange={({ target: { value } }) => setMessage(value)}
    />
    <button className="sendButton" type="submit" disabled={!message.trim()}>
      <span>Send</span><span aria-hidden="true">↑</span>
    </button>
  </form>
);

export default Input;
