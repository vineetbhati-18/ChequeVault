import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword as realCreateUserWithEmailAndPassword, 
  signInWithEmailAndPassword as realSignInWithEmailAndPassword, 
  signOut as realSignOut, 
  sendPasswordResetEmail as realSendPasswordResetEmail,
  onAuthStateChanged as realOnAuthStateChanged
} from 'firebase/auth';
import { 
  getFirestore, 
  doc as realDoc, 
  getDoc as realGetDoc, 
  setDoc as realSetDoc, 
  updateDoc as realUpdateDoc 
} from 'firebase/firestore';

import {
  mockAuth,
  mockDb,
  mockCreateUserWithEmailAndPassword,
  mockSignInWithEmailAndPassword,
  mockSignOut,
  mockSendPasswordResetEmail,
  mockDoc,
  mockGetDoc,
  mockSetDoc,
  mockUpdateDoc
} from './mockFirebase';

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;

let auth: any;
let db: any;
let isMock = true;

let createUserWithEmailAndPassword: any;
let signInWithEmailAndPassword: any;
let signOut: any;
let sendPasswordResetEmail: any;
let onAuthStateChanged: any;

let doc: any;
let getDoc: any;
let setDoc: any;
let updateDoc: any;

if (apiKey && apiKey !== 'YOUR_FIREBASE_API_KEY') {
  isMock = false;
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
  };

  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);

    createUserWithEmailAndPassword = (_a: any, e: string, p: string) => realCreateUserWithEmailAndPassword(auth, e, p);
    signInWithEmailAndPassword = (_a: any, e: string, p: string) => realSignInWithEmailAndPassword(auth, e, p);
    signOut = (_a: any) => realSignOut(auth);
    sendPasswordResetEmail = (_a: any, e: string) => realSendPasswordResetEmail(auth, e);
    onAuthStateChanged = (_a: any, callback: any) => realOnAuthStateChanged(auth, callback);

    doc = (_d: any, coll: string, id: string) => realDoc(db, coll, id);
    getDoc = realGetDoc;
    setDoc = realSetDoc;
    updateDoc = realUpdateDoc;
  } catch (error) {
    console.error('Failed to initialize Firebase SDK, falling back to mock mode:', error);
    isMock = true;
  }
}

if (isMock) {
  auth = mockAuth;
  db = mockDb;

  createUserWithEmailAndPassword = mockCreateUserWithEmailAndPassword;
  signInWithEmailAndPassword = mockSignInWithEmailAndPassword;
  signOut = mockSignOut;
  sendPasswordResetEmail = mockSendPasswordResetEmail;
  onAuthStateChanged = (_authObj: any, callback: any) => mockAuth.onAuthStateChanged(callback);

  doc = mockDoc;
  getDoc = mockGetDoc;
  setDoc = mockSetDoc;
  updateDoc = mockUpdateDoc;
}

export {
  auth,
  db,
  isMock,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc,
  updateDoc
};
