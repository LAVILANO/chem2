
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// YOUR FIREBASE CONFIGURATION
const firebaseConfig = {
    apiKey: "AIzaSyD8YNZFcPr66mE77E9TLFprBvcLFgBrg_A",
    authDomain: "chemistry-hub-75991.firebaseapp.com",
    projectId: "chemistry-hub-75991",
    storageBucket: "chemistry-hub-75991.firebasestorage.app",
    messagingSenderId: "841021833203",
    appId: "1:841021833203:web:5b2ba0d00c4de5a47d1c86",
    measurementId: "G-HMR7J51ERY"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// GET CONTACT FORM
const contactForm = document.getElementById("contactForm");
const sendButton = document.getElementById("sendButton");
const formStatus = document.getElementById("formStatus");

// SEND STUDENT MESSAGE
contactForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const subject = document.getElementById("subject").value;
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !subject || !message) {
        showStatus("Please fill in all fields.", "error");
        return;
    }

    sendButton.disabled = true;
    sendButton.textContent = "Sending...";

    try {

        // SAVE MESSAGE TO FIRESTORE
        await addDoc(collection(db, "student_messages"), {

            name: name,
            email: email,
            subject: subject,
            message: message,
            createdAt: serverTimestamp(),
            status: "unread"

        });

        showStatus(
            "Your message was sent successfully!",
            "success"
        );

        contactForm.reset();

    } catch (error) {

        console.error("Firebase error:", error);

        showStatus(
            "Message failed to send. Please try again.",
            "error"
        );

    } finally {

        sendButton.disabled = false;
        sendButton.innerHTML =
            '<i class="fas fa-paper-plane"></i> Send Message';

    }

});

function showStatus(message, type) {
    formStatus.textContent = message;
    formStatus.className = type;
}
