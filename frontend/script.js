// ============================
// Configuration
// ============================
const test = "very secret test string";
const API_BASE = "https://test.totalchaos.online";
const POLL_INTERVAL_MS = 3000;

// ============================
// Element References
// ============================
const board = document.getElementById("board");
const emptyState = document.getElementById("emptyState");
const composer = document.getElementById("composer");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const statusDot = document.getElementById("statusDot");
const statusLabel = document.getElementById("statusLabel");

let lastRenderedCount = -1;
let pollTimer = null;

// ============================
// Rendering
// ============================
function renderMessages(messages) {
    if (messages.length === lastRenderedCount) return;
    lastRenderedCount = messages.length;

    board.querySelectorAll(".bubble").forEach(el => el.remove());

    if (messages.length === 0) {
        emptyState.style.display = "block";
        return;
    }

    emptyState.style.display = "none";

    messages.forEach((text, index) => {
        const bubble = document.createElement("div");
        bubble.className = "bubble";

        if (index === messages.length - 1) {
            bubble.classList.add("latest");
        }

        bubble.textContent = text;
        board.appendChild(bubble);
    });

    board.scrollTop = board.scrollHeight;
}

// ============================
// Status
// ============================
function setStatus(online) {
    statusDot.classList.toggle("online", online);
    statusDot.classList.toggle("offline", !online);
    statusLabel.textContent = online ? "Live" : "Offline";
}

// ============================
// API
// ============================
async function fetchAllMessages() {
    try {
        const response = await fetch(`${API_BASE}/read/all`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const messages = await response.json();

        setStatus(true);
        renderMessages(messages);

    } catch (err) {
        console.error("Fetch failed:", err);
        setStatus(false);
    }
}

async function sendMessage(text) {
    sendBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE}/send`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text })
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        lastRenderedCount = -1;
        await fetchAllMessages();

    } catch (err) {
        console.error("Send failed:", err);
        setStatus(false);
    } finally {
        sendBtn.disabled = false;
    }
}

// ============================
// Events
// ============================
composer.addEventListener("submit", (e) => {
    e.preventDefault();

    const text = messageInput.value.trim();

    if (!text) return;

    messageInput.value = "";

    sendMessage(text);
});

// ============================
// Polling
// ============================
function startPolling() {
    if (pollTimer) {
        clearInterval(pollTimer);
    }

    fetchAllMessages();
    pollTimer = setInterval(fetchAllMessages, POLL_INTERVAL_MS);
}

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        clearInterval(pollTimer);
        pollTimer = null;
    } else {
        startPolling();
    }
});

// ============================
// Start
// ============================
startPolling();