// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDKpsW5A3A9rPn4wN3I2IbfRwkvApgoE3w",
  authDomain: "inocare-e4062.firebaseapp.com",
  projectId: "inocare-e4062",
  storageBucket: "inocare-e4062.firebasestorage.app",
  messagingSenderId: "123369949426",
  appId: "1:123369949426:web:9efdab8f86dfca76d6286b",
  measurementId: "G-ZCRKLZ8K5D",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

let analytics = null;
if (typeof window !== "undefined") {
  try {
    analytics = getAnalytics(app);
  } catch {
    analytics = null;
  }
}

export { app, auth, analytics };
export default app;
