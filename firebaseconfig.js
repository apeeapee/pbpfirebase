import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyD2yt1hCh9okPkiey_28aHCGbcSPJSpTMU",
  authDomain: "tugas-firebase-mmkv-f7a01.firebaseapp.com",
  projectId: "tugas-firebase-mmkv-f7a01",
  storageBucket: "tugas-firebase-mmkv-f7a01.appspot.com",   
  messagingSenderId: "726941850502",
  appId: "1:726941850502:web:d0a2b3d59eee2b7b7d6a07",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
