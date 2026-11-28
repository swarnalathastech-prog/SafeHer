
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// SafeHer Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyAqM_9ip3MHjyUniWIZ1cgCfFnvr6AG2dM",
  authDomain: "safeher-57efa.firebaseapp.com",
  projectId: "safeher-57efa",
  storageBucket: "safeher-57efa.firebasestorage.app",
  messagingSenderId: "434371695669",
  appId: "1:434371695669:web:c903e2964911f2b9c60d7c",
  measurementId: "G-QXK6QJSFTH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

export default app;
