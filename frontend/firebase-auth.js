import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

const firebaseConfig = {
  apiKey: "AIzaSyDeABLGbOrm4MqGviOYADmYpg_bRv01Jxc",
  authDomain: "campus-connect-9dad2.firebaseapp.com",
  projectId: "campus-connect-9dad2",
  storageBucket: "campus-connect-9dad2.firebasestorage.app",
  messagingSenderId: "1041319641340",
  appId: "1:1041319641340:web:191a683b74bec2a2401779"
};

export const auth = getAuth(initializeApp(firebaseConfig));
export const googleProvider = new GoogleAuthProvider();
export const firebaseAuth = { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile };
export const authReady = new Promise(resolve => {
  const unsubscribe = onAuthStateChanged(auth, user => { unsubscribe(); resolve(user); }, () => resolve(null));
});
