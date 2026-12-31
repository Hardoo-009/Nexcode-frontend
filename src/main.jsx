import { GoogleOAuthProvider } from '@react-oauth/google';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';
import { clearAuthState } from './authSlice.js';
import './index.css';
import { store } from './store/store.js';
import { registerUnauthorizedHandler } from './utils/axiosClient.js';

registerUnauthorizedHandler(() => {
  store.dispatch(clearAuthState());
  if (!window.location.pathname.startsWith('/login')) {
    window.location.replace('/login?reason=expired');
  }
});

createRoot(document.getElementById('root')).render(
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </GoogleOAuthProvider>,
);
