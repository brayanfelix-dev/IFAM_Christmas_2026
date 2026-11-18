
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    query,
    where,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

// =====================================
// CONFIGURAÇÃO FIREBASE
// =====================================

const firebaseConfig = {
    apiKey: "AIzaSyDUVUI0RY3LzCY_gnzdWgGgS8ub0GjDBlk",
    authDomain: "ifam-christmas-experience-2026.firebaseapp.com",
    projectId: "ifam-christmas-experience-2026",
    storageBucket: "ifam-christmas-experience-2026.firebasestorage.app",
    messagingSenderId: "510279372312",
    appId: "1:510279372312:web:a8122d32da823ee4c43d6d"
};

const ADMIN_UID = "UVUNTKy8afMMmeoCW5Vg0EGpNdT2";


const app = initializeApp(firebaseConfig, "admin");
const auth = getAuth(app);
const db = getFirestore(app);


// =====================================
// ELEMENTOS DA INTERFACE
// =====================================

const loginPanel = document.getElementById("loginPanel");
const dashboard = document.getElementById("dashboard");

const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");

const logoutButton = document.getElementById("logoutButton");
const pendingMessages = document.getElementById("pendingMessages");

const approvedMessages = document.getElementById("approvedMessages");

let unsubscribeMessages = null;

let unsubscribeApprovedMessages = null;

// =====================================
// LOGIN ADMINISTRATIVO
// =====================================

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
        loginError.textContent = "";

        await signInWithEmailAndPassword(auth, email, password);

    } catch (error) {
        console.error("Erro no login:", error);
        loginError.textContent = "E-mail ou senha incorretos.";
    }
});

// =====================================
// VERIFICAR ADMINISTRADOR
// =====================================

onAuthStateChanged(auth, async (user) => {

    if (unsubscribeMessages) {
        unsubscribeMessages();
        unsubscribeMessages = null;
    }

    if (unsubscribeApprovedMessages) {
    unsubscribeApprovedMessages();
    unsubscribeApprovedMessages = null;
}

    if (!user) {
        loginPanel.hidden = false;
        dashboard.hidden = true;
        return;
    }

    if (user.uid !== ADMIN_UID) {
        await signOut(auth);
        loginError.textContent = "Esta conta não tem acesso administrativo.";
        loginPanel.hidden = false;
        dashboard.hidden = true;
        return;
    }

    loginPanel.hidden = true;
    dashboard.hidden = false;

    loadPendingMessages();
    loadApprovedMessages();
});

// =====================================
// CARREGAR MENSAGENS PENDENTES
// =====================================

function loadPendingMessages() {

    const pendingQuery = query(
        collection(db, "messages"),
        where("status", "==", "pending")
    );

    unsubscribeMessages = onSnapshot(
        pendingQuery,
        (snapshot) => {

            pendingMessages.innerHTML = "";

            if (snapshot.empty) {
                pendingMessages.innerHTML =
                    "<p>Não existem mensagens aguardando aprovação.</p>";
                return;
            }

            snapshot.forEach((messageDocument) => {

                const data = messageDocument.data();

                const card = document.createElement("article");
                card.classList.add("message-card");

                const author = document.createElement("strong");
                author.textContent = data.nickname;

                const content = document.createElement("p");
                content.textContent = data.message;

                const approveButton = document.createElement("button");
                approveButton.textContent = "Aprovar";

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Rejeitar";

                approveButton.addEventListener("click", () => {
                    moderateMessage(messageDocument.id, "approved");
                });

                rejectButton.addEventListener("click", () => {
                    moderateMessage(messageDocument.id, "rejected");
                });

                card.appendChild(author);
                card.appendChild(content);
                card.appendChild(approveButton);
                card.appendChild(rejectButton);

                pendingMessages.appendChild(card);
            });
        },
        (error) => {
            console.error("Erro ao carregar mensagens:", error);
            pendingMessages.textContent =
                "Não foi possível carregar as mensagens.";
        }
    );
}



 // =====================================
 // CARREGAR MENSAGENS PUBLICADAS
 // =====================================

function loadApprovedMessages() {

    const approvedQuery = query(
        collection(db, "messages"),
        where("status", "==", "approved")
    );

    unsubscribeApprovedMessages = onSnapshot(
        approvedQuery,
        (snapshot) => {

            approvedMessages.innerHTML = "";

            if (snapshot.empty) {
                approvedMessages.innerHTML =
                    "<p>Não existem mensagens publicadas.</p>";
                return;
            }

            snapshot.forEach((messageDocument) => {

                const data = messageDocument.data();

                const card = document.createElement("article");
                card.classList.add("message-card");

                const author = document.createElement("strong");
                author.textContent = data.nickname;

                const content = document.createElement("p");
                content.textContent = data.message;

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Excluir";
                deleteButton.classList.add("delete-button");

                deleteButton.addEventListener("click", () => {
                    deleteMessage(messageDocument.id);
                });

                card.appendChild(author);
                card.appendChild(content);
                card.appendChild(deleteButton);

                approvedMessages.appendChild(card);
            });
        },
        (error) => {
            console.error("Erro ao carregar mensagens publicadas:", error);
            approvedMessages.textContent =
                "Não foi possível carregar as mensagens publicadas.";
        }
    );
}








// =====================================
// APROVAR OU REJEITAR
// =====================================

async function moderateMessage(messageId, newStatus) {

    try {
        await updateDoc(doc(db, "messages", messageId), {
            status: newStatus
        });

    } catch (error) {
        console.error("Erro ao moderar mensagem:", error);
        alert("Não foi possível atualizar a mensagem.");
    }
}



// =====================================
// EXCLUIR MENSAGEM
// =====================================

async function deleteMessage(messageId) {

    const confirmed = confirm(
        "Tem certeza de que deseja excluir esta mensagem permanentemente?"
    );

    if (!confirmed) return;

    try {
        await deleteDoc(doc(db, "messages", messageId));

        alert("Mensagem excluída com sucesso.");

    } catch (error) {
        console.error("Erro ao excluir mensagem:", error);
        alert("Não foi possível excluir a mensagem.");
    }
}












// =====================================
// LOGOUT
// =====================================

logoutButton.addEventListener("click", async () => {
    await signOut(auth);
});
