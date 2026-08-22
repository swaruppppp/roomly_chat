import React, { useState, useEffect } from 'react';
import queryString from 'query-string';
import io from 'socket.io-client';

import TextContainer from '../TextContainer/TextContainer';
import Messages from '../Messages/Messages';
import InfoBar from '../InfoBar/InfoBar';
import Input from '../Input/Input';

import './Chat.css';

const ENDPOINT = process.env.REACT_APP_SERVER_URL || 'http://localhost:5000';

let socket;

const Chat = ({ location, theme, onToggleTheme }) => {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const { name: nextName, room: nextRoom } = queryString.parse(location.search);

    socket = io(ENDPOINT);
    setRoom(nextRoom || '');
    setName(nextName || '');

    socket.emit('join', { name: nextName, room: nextRoom }, (error) => {
      if (error) alert(error);
    });

    return () => socket.disconnect();
  }, [location.search]);

  useEffect(() => {
    socket.on('message', (nextMessage) => {
      setMessages((currentMessages) => [...currentMessages, nextMessage]);
    });

    socket.on('roomData', ({ users: roomUsers }) => setUsers(roomUsers));
  }, []);

  const sendMessage = (event) => {
    event.preventDefault();

    if (message.trim()) {
      socket.emit('sendMessage', message.trim(), () => setMessage(''));
    }
  };

  return (
    <main className="chatPage">
      <section className="chatShell" aria-label="Chat room">
        <div className="conversationPanel">
          <InfoBar room={room} userCount={users.length} theme={theme} onToggleTheme={onToggleTheme} />
          <Messages messages={messages} name={name} />
          <Input message={message} setMessage={setMessage} sendMessage={sendMessage} />
        </div>
        <TextContainer users={users} room={room} />
      </section>
    </main>
  );
};

export default Chat;
