const style = document.createElement("style");
style.textContent = `
  #chat-box {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 10px;
  }
  .message {
    padding: 10px 15px;
    border-radius: 18px;
    max-width: 70%;
    word-wrap: break-word;
    font-family: sans-serif;
    font-size: 0.95em;
    line-height: 1.4;
  }
  .message.user {
    align-self: flex-end;
    background-color: #007bff; 
    color: white;
  }
  .message.bot {
    align-self: flex-start;
    background-color: #e9e9eb; 
    color: black;
  }
  .message.bot p {
    margin: 0 0 0.5em 0;
  }
  .message.bot p:last-child {
    margin-bottom: 0;
  }
  .message.bot ol {
    margin: 0.5em 0;
    padding-left: 25px; 
  }
  .message.bot ol li {
      margin-bottom: 0.3em;
  }
`;
document.head.appendChild(style);

const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage("user", userMessage);
  input.value = "";

  const formatResponseToHTML = (text) => {
    let html = text.trim().replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

    const lines = html.split("\n");
    let resultHtml = "";
    let inList = false;

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (/^\d+\.\s/.test(trimmedLine)) {
        if (!inList) {
          resultHtml += "<ol>";
          inList = true;
        }
        resultHtml += `<li>${trimmedLine.replace(/^\d+\.\s+/, "")}</li>`;
      } else {
        // If we were in a list, close it
        if (inList) {
          resultHtml += "</ol>";
          inList = false;
        }
        if (trimmedLine) {
          resultHtml += `<p>${trimmedLine}</p>`;
        }
      }
    }

    if (inList) {
      resultHtml += "</ol>";
    }

    return resultHtml;
  };

  const thinkingMessageElement = appendMessage("bot", "Sedang Berfikir...");

  fetch("/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      conversation: [{ role: "user", text: userMessage }],
    }),
  })
    .then((response) => response.json())
    .then((data) => {
      const newBotMessageElement = document.createElement("div");
      newBotMessageElement.classList.add("message", "bot");

      if (data.result) {
        newBotMessageElement.innerHTML = formatResponseToHTML(data.result);
      } else if (data.error) {
        newBotMessageElement.textContent = "Error: " + data.error;
      }

      chatBox.appendChild(newBotMessageElement);
      chatBox.scrollTop = chatBox.scrollHeight;
    })
    .catch((error) => {
      appendMessage("bot", "Error: " + error.message);
    })
    .finally(() => {
      if (thinkingMessageElement) {
        thinkingMessageElement.remove();
      }
    });
});

function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
