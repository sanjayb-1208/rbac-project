import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import axios from 'axios';

// ==========================================
// GLOBAL AXIOS INTERCEPTOR
// ==========================================
axios.interceptors.response.use(
  (response) => {
    // If the backend sends a successful response, just pass it through
    return response;
  },
  (error) => {
    // If the backend throws an error, check if it's an Auth error (401 or 403)
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.warn("Token expired or invalid. Forcing logout...");
      
      // 1. Wipe the dead token from the browser
      localStorage.removeItem('token');
      
      window.location.href = '/login';
    }
    
    // If it's a different kind of error (like a 400 Bad Request), pass it down to the component
    return Promise.reject(error);
  }
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)