import React, { useEffect, useState } from 'react';

import Chat from './components/Chat/Chat';
import Join from './components/Join/Join';

import { BrowserRouter as Router, Route } from "react-router-dom";

const App = () => {
  const [theme, setTheme] = useState(() => localStorage.getItem('roomly-theme') || 'light');

  useEffect(() => localStorage.setItem('roomly-theme', theme), [theme]);

  const toggleTheme = () => setTheme((currentTheme) => currentTheme === 'light' ? 'dark' : 'light');

  return (
    <div className="app" data-theme={theme}>
      <Router>
        <Route path="/" exact render={(routeProps) => <Join {...routeProps} theme={theme} onToggleTheme={toggleTheme} />} />
        <Route path="/chat" render={(routeProps) => <Chat {...routeProps} theme={theme} onToggleTheme={toggleTheme} />} />
      </Router>
    </div>
  );
}

export default App;
