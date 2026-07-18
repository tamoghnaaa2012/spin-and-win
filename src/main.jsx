import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

// We use HashRouter (URLs like /#/admin) instead of BrowserRouter because
// GitHub Pages serves static files with no server-side rewrite rules --
// HashRouter guarantees deep links and page refreshes always work correctly
// without any extra server configuration.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
