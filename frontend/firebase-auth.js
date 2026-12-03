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
  apiKey: 'AIzaSyCtOjxB3SgLmShp7ok1RultdC4SjDnYIW4',
  authDomain: 'sih26032.firebaseapp.com',
  projectId: 'sih26032',
  storageBucket: 'sih26032.firebasestorage.app',
  messagingSenderId: '771485003169',
  appId: '1:771485003169:web:bd3b1cb0497abd4fee6fe0'
};

export const auth = getAuth(initializeApp(firebaseConfig));
export const googleProvider = new GoogleAuthProvider();
export const firebaseAuth = { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile };
export const authReady = new Promise(resolve => {
  const unsubscribe = onAuthStateChanged(auth, user => { unsubscribe(); resolve(user); }, () => resolve(null));
});
