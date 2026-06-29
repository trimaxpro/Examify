import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { store } from './store/store';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          gutter={8}
          containerClassName=""
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '14px',
              background: '#18181b',
              color: '#fafafa',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              padding: '14px 18px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2), 0 2px 8px rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.06)'
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#fff' },
              style: { borderLeft: '3px solid #10b981' }
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#fff' },
              style: { borderLeft: '3px solid #ef4444' }
            }
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
