export function initChatUi({ warp, getBaseParams } = {}) {
  const input = document.getElementById("chatInput");
  const send = document.getElementById("chatSend");
  const messages = document.getElementById("chatMessages");

  if (!input || !send || !messages) return;

  function addMessage(text, type = "assistant") {
    const div = document.createElement("div");
    div.className = `chat-bubble ${type}`;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  addMessage("Try: make it taller, rotate it, or scale it up.", "assistant");

  function handleSend() {
    const text = input.value.trim();
    if (!text) return;

    addMessage(text, "user");

    const base = getBaseParams ? { ...getBaseParams() } : {};

    if (text.toLowerCase().includes("taller")) {
      base.height = (base.height || 0.5) + 0.2;
      warp?.sendParams?.(base);
      addMessage("Increasing height.", "assistant");
    } else if (text.toLowerCase().includes("rotate")) {
      base.rotation = (base.rotation || 0) + 0.2;
      warp?.sendParams?.(base);
      addMessage("Adjusting rotation.", "assistant");
    } else if (text.toLowerCase().includes("scale")) {
      base.scale = (base.scale || 1) + 0.1;
      warp?.sendParams?.(base);
      addMessage("Adjusting scale.", "assistant");
    } else {
      addMessage("For now I can help with height, rotation, and scale.", "assistant");
    }

    input.value = "";
  }

  send.addEventListener("click", handleSend);

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });
}