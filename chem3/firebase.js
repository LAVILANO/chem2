
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyD8YNZFcPr66mE77E9TLFprBvcLFgBrg_A",
  authDomain: "chemistry-hub-75991.firebaseapp.com",
  projectId: "chemistry-hub-75991",
  storageBucket: "chemistry-hub-75991.firebasestorage.app",
  messagingSenderId: "841021833203",
  appId: "1:841021833203:web:5b2ba0d00c4de5a47d1c86",
  measurementId: "G-HMR7J51ERY"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
