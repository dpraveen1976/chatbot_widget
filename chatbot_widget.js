(function () {
  // ==== 🧩 CONFIGURATION (from script tag) ====
  const currentScript = document.currentScript;
  const API_URL = currentScript.getAttribute("data-api") || "http://localhost:8000/chat";
  const API_KEY = currentScript.getAttribute("data-key") || "";
  const THEME_COLOR = currentScript.getAttribute("data-color") || "#007bff";
  const TITLE = currentScript.getAttribute("data-title") || "Chatbot";

  // ==== 🧠 CREATE UI ELEMENTS ====
  const chatButton = document.createElement("button");
  chatButton.innerText = "💬";
  chatButton.style = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    border: none;
    background-color: ${THEME_COLOR};
    color: white;
    font-size: 24px;
    cursor: pointer;
    z-index: 9999;
  `;
  document.body.appendChild(chatButton);

  // Chat window
  const chatWindow = document.createElement("div");
  chatWindow.style = `
    display: none;
    flex-direction: column;
    position: fixed;
    bottom: 90px;
    right: 20px;
    width: 320px;
    height: 450px;
    background: white;
    border: 1px solid #ccc;
    border-radius: 10px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.15);
    font-family: Arial, sans-serif;
    z-index: 9999;
  `;
  chatWindow.innerHTML = `
    <div style="background:${THEME_COLOR}; color:white; padding:12px; border-top-left-radius:10px; border-top-right-radius:10px;">
      ${TITLE}
      <span id="close-chat" style="float:right; cursor:pointer;">✖️</span>
    </div>
    <div id="chat-log" style="flex:1; padding:10px; overflow-y:auto; font-size:14px;"></div>
    <div style="display:flex; border-top:1px solid #ccc;">
      <input id="chat-input" type="text" placeholder="Type a message..." 
        style="flex:1; padding:8px; border:none; outline:none;">
      <button id="send-btn" 
        style="padding:8px 12px; background:${THEME_COLOR}; color:white; border:none; cursor:pointer;">Send</button>
    </div>
  `;
  document.body.appendChild(chatWindow);

  const chatLog = chatWindow.querySelector("#chat-log");
  const chatInput = chatWindow.querySelector("#chat-input");
  const sendBtn = chatWindow.querySelector("#send-btn");
  const closeChat = chatWindow.querySelector("#close-chat");

  // ==== 🎛️ TOGGLE WINDOW ====
  chatButton.onclick = () => {
    chatWindow.style.display = chatWindow.style.display === "none" ? "flex" : "none";
    chatInput.focus();
  };
  closeChat.onclick = () => (chatWindow.style.display = "none");

  // ==== 💬 HELPER FUNCTIONS ====
  function appendMessage(sender, message, isError = false) {
    const msgDiv = document.createElement("div");
    msgDiv.style = `margin:6px 0; ${isError ? "color:red;" : ""}`;
    msgDiv.innerHTML = `<b>${sender}:</b> ${message}`;
    chatLog.appendChild(msgDiv);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  async function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;

    appendMessage("You", message);
    chatInput.value = "";
    appendMessage("Bot", "Typing... ⌛");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": API_KEY,
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      chatLog.lastChild.remove();
      appendMessage("Bot", data.response || "(No response received)");

    } catch (error) {
      chatLog.lastChild.remove();
      appendMessage("Error", "Unable to connect to chatbot. Please try again later.", true);
      console.error("Chatbot error:", error);
    }
  }

  sendBtn.onclick = sendMessage;
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });
})();
