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

    let hasJoinedOnce = false;

    // Emit 'join' on connect rather than once at mount. socket.io fires 'connect' on the
    // first connection AND on every automatic reconnection, and that second case is the
    // one that matters: the server stores its user list in memory, so if it restarts (free
    // hosting tiers sleep when idle) or we drop off the network long enough to time out,
    // our entry is gone. Re-announcing puts us back in the room; without it the server no
    // longer knows what room we are in and our messages silently go nowhere.
    const joinRoom = () => {
      socket.emit('join', { name: nextName, room: nextRoom }, (error) => {
        // Only surface an error on the initial attempt — a failed re-join after a blip
        // should not throw a modal in the user's face mid-conversation.
        if (error && !hasJoinedOnce) alert(error);
        else if (error) console.warn('Re-join after reconnect failed:', error);
        hasJoinedOnce = true;
      });
    };

    socket.on('connect', joinRoom);

    return () => {
      socket.off('connect', joinRoom);
      socket.disconnect();
    };
  }, [location.search]);

  useEffect(() => {
    const onMessage = (nextMessage) => {
      setMessages((currentMessages) => [...currentMessages, nextMessage]);
    };
    const onRoomData = ({ users: roomUsers }) => setUsers(roomUsers);

    socket.on('message', onMessage);
    socket.on('roomData', onRoomData);

    return () => {
      socket.off('message', onMessage);
      socket.off('roomData', onRoomData);
    };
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
