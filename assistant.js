const API_URL = "https://nexus-robot-eta.vercel.app/api/chat";

const STORAGE_KEY = "nexus_conversations_v1";
const ACTIVE_KEY = "nexus_active_conversation_v1";

const messages = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const status = document.getElementById("voiceStatus");
const mic = document.getElementById("micBtn");
const toggle = document.getElementById("speakToggle");
const clearBtn = document.getElementById("clearBtn");

let voiceReplies = true;
let busy = false;

let activeId = localStorage.getItem(ACTIVE_KEY);

function getConversations() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveConversations(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function createConversation() {
  const conversation = {
    id: Date.now().toString(),
    title: "New Conversation",
    date: new Date().toISOString(),
    messages: []
  };

  const conversations = getConversations();
  conversations.unshift(conversation);

  saveConversations(conversations);

  activeId = conversation.id;
  localStorage.setItem(ACTIVE_KEY, activeId);

  return conversation;
}

function getActiveConversation() {
  return getConversations().find(c => c.id === activeId);
}

function saveMessage(text, who) {
  let conversation = getActiveConversation();

  if (!conversation) {
    conversation = createConversation();
  }

  conversation.messages.push({
    text,
    who,
    time: new Date().toISOString()
  });

  if (conversation.messages.filter(m => m.who === "user").length === 1) {
    conversation.title = text.slice(0, 40);
  }

  conversation.date = new Date().toISOString();

  const conversations = getConversations();
  const index = conversations.findIndex(c => c.id === conversation.id);

  if (index !== -1) {
    conversations[index] = conversation;
  }

  conversations.sort((a, b) =>
    new Date(b.date) - new Date(a.date)
  );

  saveConversations(conversations);
}

function addBubble(text, who, save = true) {
  const bubble = document.createElement("div");

  bubble.className = who === "user"
    ? "bubble user"
    : "bubble bot";

  bubble.textContent = text;

  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;

  if (save) {
    saveMessage(text, who);
  }
}

function loadConversation() {
  const conversation = getActiveConversation();

  if (!conversation) return;

  messages.innerHTML = "";

  conversation.messages.forEach(message => {
    addBubble(message.text, message.who, false);
  });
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
      throw new Error("Empty AI response.");
    }

    addBubble(data.reply, "bot");

    if (voiceReplies) {
      speak(data.reply);
    }

    status.textContent = "NEXUS is ready.";

  } catch (error) {
    console.error("NEXUS error:", error);

    addBubble("Connection error: " + error.message, "bot");

    status.textContent = "Connection error.";

  } finally {
    busy = false;
  }
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const message = input.value.trim();

  if (!message || busy) return;

  addBubble(message, "user");

  input.value = "";

  askNexus(message);
});

// SPEECH CLEANUP ONLY
// Does not modify chat messages or conversation history.

function cleanSpeechText(text) {
  return String(text)

    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")

    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1")

    .replace(/^\s{0,3}#{1,6}\s*/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+[.)]\s+/gm, "")

    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")

    .replace(/https?:\/\/\S+/gi, " ")

    .replace(/[\\*_#~|<>`{}\[\]]/g, " ")

    .replace(/\s+/g, " ")
    .trim();
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  const cleanText = cleanSpeechText(text);

  if (!cleanText) return;

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(cleanText);

  speech.lang = "en-IN";
  speech.rate = 1;

  window.speechSynthesis.speak(speech);
}

if (toggle) {
  toggle.addEventListener("click", function() {
    voiceReplies = !voiceReplies;

    toggle.textContent = voiceReplies
      ? "🔊 Voice replies: ON"
      : "🔇 Voice replies: OFF";

    if (!voiceReplies) {
      window.speechSynthesis.cancel();
    }
  });
}

if (clearBtn) {
  clearBtn.addEventListener("click", function() {
    messages.innerHTML = "";

    activeId = null;
    localStorage.removeItem(ACTIVE_KEY);

    status.textContent = "New conversation started.";
  });
}

if (
  "webkitSpeechRecognition" in window ||
  "SpeechRecognition" in window
) {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  const recognition = new SpeechRecognition();

  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-IN";

  if (mic) {
    mic.addEventListener("click", function() {
      try {
        recognition.start();
        status.textContent = "Listening...";
      } catch {
        status.textContent = "Microphone is busy.";
      }
    });
  }

  recognition.onresult = function(event) {
    input.value = event.results[0][0].transcript;
    form.requestSubmit();
  };

  recognition.onerror = function() {
    status.textContent = "Voice recognition error.";
  };

  recognition.onend = function() {
    if (!busy) {
      status.textContent = "NEXUS is ready.";
    }
  };

} else if (mic) {
  mic.disabled = true;
  status.textContent = "Voice input is not supported.";
}

loadConversation();

status.textContent = "NEXUS is ready.";
