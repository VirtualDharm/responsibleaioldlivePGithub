import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// These are declared here because they are loaded from a script tag in index.html
declare global {
  interface Window {
    firebaseAuth: any;
    firebaseDb: any;
    firebaseSignIn: () => Promise<void>;
    onFirebaseAuthStateChanged: any;
    DOMPurify: {
      sanitize: (dirty: string, cfg?: object) => string;
    };
    Papa: {
      parse: (file: File | string, config: any) => void;
    };
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);