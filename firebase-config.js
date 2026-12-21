import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Configuración de Firebase
const firebaseConfig = {
    apiKey: "AIzaSyB17z94xIVGSRI1PyZe1aZOVu0uUME7YUI",
    authDomain: "dpasarela-smartquote.firebaseapp.com",
    projectId: "dpasarela-smartquote",
    storageBucket: "dpasarela-smartquote.firebasestorage.app",
    messagingSenderId: "1056514905380",
    appId: "1:1056514905380:web:168c1c1895407607a60fb1"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar autenticación
const auth = getAuth(app);

// Inicializar base de datos
const db = getFirestore(app);

// Exportar servicios
export { app, auth, db };

console.log("Firebase inicializado correctamente.");