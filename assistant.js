const API_URL =
  "https://nexus-robot-eta.vercel.app/api/chat";

const messages = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const status = document.getElementById("voiceStatus");
const mic = document.getElementById("micBtn");
const toggle = document.getElementById("speakToggle");

let voiceReplies = true;
let busy = false;

function addBubble(text, who) {
  const bubble = document.createElement("div");
  bubble.className = who === "user" ? "user-message" : "bot-message";
  bubble.textContent = text;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
}

async function askNexus(message) {
  if (busy) return;

  busy = true;
  status.textContent = "NEXUS is thinking...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI connection failed.");
    }

    if (!data.reply) {
      throw new Error("NEXUS received an empty reply.");
    }

    addBubble(data.reply, "bot");

    if (voiceReplies) {
      speak(data.reply);
    }

    status.textContent = "NEXUS is ready.";

} catch (error) {
  console.error("NEXUS error:", error);
  addBubble(
    "Connection error: " + error.message,
    "bot"
  );
  status.textContent = "Connection error.";
}
    );
    status.textContent = "Connection error.";
  } finally {
    busy = false;
  }
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const message = input.value.trim();

  if (!message || busy) return;

  addBubble(message, "user");
  input.value = "";

  askNexus(message);
});

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-IN";
  speech.rate = 1;

  window.speechSynthesis.speak(speech);
}

if ("webkitSpeechRecognition" in window ||
    "SpeechRecognition" in window) {

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-IN";

  mic.addEventListener("click", function () {
    try {
      recognition.start();
      status.textContent = "Listening...";
    } catch (error) {
      status.textContent = "Microphone is busy.";
    }
  });

  recognition.onresult = function (event) {
    const transcript =
      event.results[0][0].transcript;

    input.value = transcript;
    form.requestSubmit();
  };

  recognition.onerror = function () {
    status.textContent = "Voice recognition error.";
  };

  recognition.onend = function () {
    if (!busy) status.textContent = "NEXUS is ready.";
  };

} else {
  mic.disabled = true;
  status.textContent = "Voice input is not supported.";
}

if (toggle) {
  toggle.addEventListener("change", function () {
    voiceReplies = toggle.checked;

    if (!voiceReplies) {
      window.speechSynthesis.cancel();
    }
  });
}

status.textContent = "NEXUS is ready.";
