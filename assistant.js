const messages = document.getElementById('messages');
const form = document.getElementById('chatForm');
const input = document.getElementById('messageInput');
const status = document.getElementById('voiceStatus');
const mic = document.getElementById('micBtn');
const toggle = document.getElementById('speakToggle');

const WORKER_URL = 'https://delicate-surf-0de0.arjunul2apis-ef5.workers.dev/';

let voiceReplies = true;

function addBubble(text, who) {
const box = document.createElement('div');
box.className = 'bubble ' + who;

const label = document.createElement('b');
label.textContent = who === 'user' ? 'YOU' : 'NEXUS';

const p = document.createElement('p');
p.textContent = text;

box.append(label, p);
messages.appendChild(box);
messages.scrollTop = messages.scrollHeight;
}

function speak(text) {
if (!voiceReplies || !('speechSynthesis' in window)) return;

window.speechSynthesis.cancel();

const utterance = new SpeechSynthesisUtterance(text);
utterance.lang = 'en-IN';
window.speechSynthesis.speak(utterance);
}

async function askNexus(message) {
const response = await fetch(WORKER_URL, {
method: 'POST',
headers: {
'Content-Type': 'application/json'
},
body: JSON.stringify({ message })
});

if (!response.ok) {
throw new Error('Worker returned HTTP ' + response.status);
}

const data = await response.json();

if (!data.reply) {
throw new Error('No reply received from the AI service.');
}

return data.reply;
}

form.addEventListener('submit', async (event) => {
event.preventDefault();

const message = input.value.trim();
if (!message) return;

addBubble(message, 'user');
input.value = '';

const waiting = document.createElement('div');
waiting.className = 'bubble bot';
waiting.textContent = 'NEXUS is thinking...';
messages.appendChild(waiting);
messages.scrollTop = messages.scrollHeight;

try {
const reply = await askNexus(message);
waiting.remove();
addBubble(reply, 'bot');
speak(reply);
} catch (error) {
waiting.remove();
addBubble(
'I could not connect to my AI service. Please check the Worker deployment and internet connection, then try again.',
'bot'
);
console.error(error);
}
});

document.getElementById('clearBtn').onclick = () => {
messages.innerHTML = '';
addBubble('Chat cleared. What would you like to ask?', 'bot');
};

toggle.onclick = () => {
voiceReplies = !voiceReplies;
toggle.textContent = voiceReplies
? '🔊 Voice replies: ON'
: '🔇 Voice replies: OFF';

if (!voiceReplies && 'speechSynthesis' in window) {
window.speechSynthesis.cancel();
}
};

const SpeechRecognition =
window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
const recognition = new SpeechRecognition();
recognition.lang = 'en-IN';
recognition.interimResults = false;

recognition.onstart = () => {
status.textContent = 'Listening… speak now.';
};

recognition.onerror = () => {
status.textContent = 'Microphone unavailable. You can type instead.';
};

recognition.onresult = (event) => {
input.value = event.results[0][0].transcript;
status.textContent = 'Speech recognised. Tap Send to submit.';
};

mic.onclick = () => {
try {
recognition.start();
} catch (error) {
status.textContent = 'Voice input is already active.';
}
};
} else {
mic.disabled = true;
mic.textContent = '🎙 Voice input unavailable';
status.textContent =
'Speech recognition is not supported here. You can still type.';
}
