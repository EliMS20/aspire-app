// firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBMxy0AWAFAmrbWmGJd6TCKvzuw3G_5d5M",
  authDomain: "aspire-app-79635.firebaseapp.com",
  projectId: "aspire-app-79635",
  storageBucket: "aspire-app-79635.firebasestorage.app",
  messagingSenderId: "187145811829",
  appId: "1:187145811829:web:c2d447e3621d3b309f453c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// firebase services that will be used
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);