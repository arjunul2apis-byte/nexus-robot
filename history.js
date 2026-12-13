const STORAGE_KEY = "nexus_conversations_v1";
const ACTIVE_KEY = "nexus_active_conversation_v1";

const historyList = document.getElementById("historyList");
const deleteAllBtn = document.getElementById("deleteAllBtn");

function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function renderHistory() {
  const conversations = getHistory();

  historyList.innerHTML = "";

  if (conversations.length === 0) {
    historyList.innerHTML = `
      <div class="empty-history">
        <h2>No conversations yet</h2>
        <p>Your conversations with NEXUS will appear here.</p>
      </div>
    `;
    return;
  }

  conversations.forEach(conversation => {
    const card = document.createElement("div");
    card.className = "history-item";

    const title = document.createElement("h3");
    title.textContent = conversation.title || "New Conversation";

    const preview = document.createElement("p");
    const lastMessage = conversation.messages?.at(-1);
    preview.textContent = lastMessage?.text || "Empty conversation";

    const date = document.createElement("small");
    date.textContent = new Date(conversation.date).toLocaleString();

    const actions = document.createElement("div");
    actions.className = "history-actions";

    const openBtn = document.createElement("button");
    openBtn.textContent = "Open";
    openBtn.onclick = () => {
      localStorage.setItem(ACTIVE_KEY, conversation.id);
      window.location.href = "assistant.html";
    };

    const renameBtn = document.createElement("button");
    renameBtn.textContent = "Rename";
    renameBtn.onclick = () => {
      const newName = prompt("Enter conversation name:", conversation.title);

      if (newName && newName.trim()) {
        conversation.title = newName.trim();

        saveHistory(conversations);
        renderHistory();
      }
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.onclick = () => {
      if (confirm("Delete this conversation?")) {
        saveHistory(
          conversations.filter(c => c.id !== conversation.id)
        );

        if (localStorage.getItem(ACTIVE_KEY) === conversation.id) {
          localStorage.removeItem(ACTIVE_KEY);
        }

        renderHistory();
      }
    };

    actions.append(openBtn, renameBtn, deleteBtn);

    card.append(title, preview, date, actions);

    historyList.appendChild(card);
  });
}

function saveHistory(conversations) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(conversations)
  );
}

deleteAllBtn.addEventListener("click", () => {
  if (confirm("Delete ALL NEXUS conversations?")) {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ACTIVE_KEY);
    renderHistory();
  }
});

renderHistory();
