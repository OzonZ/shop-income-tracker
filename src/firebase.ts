// Firebase configuration - Replace with your Firebase project credentials
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBbgwPfRXF0QogfPixck8QEXfXwajtO7xI",
  authDomain: "project-urara.firebaseapp.com",
  projectId: "project-urara",
  storageBucket: "project-urara.firebasestorage.app",
  messagingSenderId: "653608668091",
  appId: "1:653608668091:web:7288ae45af748b67c7d29e",
  measurementId: "G-RP30BQVLKB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;
