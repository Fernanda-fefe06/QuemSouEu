import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBzRdclnvnijC26jUjbzfDrydw_IOug2qo",
  authDomain: "quemsoueu-948ef.firebaseapp.com",
  projectId: "quemsoueu-948ef",
 storageBucket: "quemsoueu-948ef.appspot.com",
  messagingSenderId: "738996438",
  appId: "1:738996438:web:41f58217b4671d3eb01977"
};

const app = initializeApp(firebaseConfig);

// Conecta ao Firestore
const db = getFirestore(app);

// Disponibiliza para o resto do projeto
window.db = db;

// Disponibiliza as funções que seu jogo usa
window.collection = collection;
window.addDoc = addDoc;
window.getDocs = getDocs;
window.query = query;
window.orderBy = orderBy;
window.limit = limit;

console.log("Firebase conectado!");