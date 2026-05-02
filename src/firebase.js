import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestForToken = async () => {
  return requestForTokenWithOptions();
};

export const requestForTokenWithOptions = async ({ interactive = true } = {}) => {
  if (!('serviceWorker' in navigator)) {
    return { token: null, permission: 'unsupported', supported: false };
  }

  try {
    const notificationSupported = typeof window !== 'undefined' && 'Notification' in window;
    if (!notificationSupported) {
      return { token: null, permission: 'unsupported', supported: false };
    }

    let permission = Notification.permission;
    if (interactive && permission !== 'granted') {
      permission = await Notification.requestPermission();
    }

    if (permission !== 'granted') {
      return { token: null, permission, supported: true };
    }

    const configParams = new URLSearchParams({
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    }).toString();

    const registration = await navigator.serviceWorker.register(`/firebase-messaging-sw.js?${configParams}`, {
      scope: '/'
    });

    const currentToken = await getToken(messaging, {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: registration
    });

    return { token: currentToken || null, permission, supported: true };
  } catch (err) {
    console.error('Firebase FCM error:', err);
    return {
      token: null,
      permission: typeof Notification !== 'undefined' ? Notification.permission : 'default',
      supported: typeof window !== 'undefined' && 'Notification' in window,
      error: err,
    };
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    onMessage(messaging, (payload) => {
      resolve(payload);
    });
  });
