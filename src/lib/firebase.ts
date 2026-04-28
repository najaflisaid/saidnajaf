import { initializeApp } from 'firebase/app';
import { getAuth, User } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAoDfmFu1tdBV4rejVe1aoJUlUD7kTbGN0",
  authDomain: "reqem-26086.firebaseapp.com",
  projectId: "reqem-26086",
  storageBucket: "reqem-26086.firebasestorage.app",
  messagingSenderId: "123282046461",
  appId: "1:123282046461:web:af45cca3eb752f7a6d6d94",
  measurementId: "G-CNFJZHHMTX"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;