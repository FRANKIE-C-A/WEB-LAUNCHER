// ============================================================
//  FIREBASE CONFIG – REPLACE WITH YOUR OWN
// ============================================================
const firebaseConfig = {
    apiKey: "AIzaSyC3JbrOoBXTtDNH-7tDbCzT6tECKJCtdjE",
    authDomain: "hacked-wifi-3d8ac.firebaseapp.com",
    projectId: "hacked-wifi-3d8ac",
    storageBucket: "hacked-wifi-3d8ac.firebasestorage.app",
    messagingSenderId: "893227799683",
    appId: "1:893227799683:web:7310ebae810adb0c4a77b6",
    measurementId: "G-DMCG26VFX9"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// SHA-256 hashing for passwords
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Expose globally
window.db = db;
window.hashPassword = hashPassword;

console.log('✅ Firebase initialized:', firebaseConfig.projectId);