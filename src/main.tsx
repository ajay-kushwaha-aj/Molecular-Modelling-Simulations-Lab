import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { installGlobalErrorTracking } from './lib/errorTracker';
import './index.css';

installGlobalErrorTracking();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
