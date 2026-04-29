// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Debe ser el mismo proyecto Firebase donde está el Web client ID usado en src/auth/googleAuth.js
// (Firebase Console > Configuración del proyecto > Tus apps > SDK web).

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAmISXB8cR_qZcWWbayx6kjrP-v_p1aJnA",
  authDomain: "auth-demo-1cc53.firebaseapp.com",
  projectId: "auth-demo-1cc53",
  storageBucket: "auth-demo-1cc53.firebasestorage.app",
  messagingSenderId: "371489041116",
  appId: "1:371489041116:web:ced0706174e40f43a9a219"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export default app;