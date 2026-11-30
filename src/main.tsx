import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './presentacion/App';
import './index.css';
import { contenedor } from './composicion';

contenedor.init();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);