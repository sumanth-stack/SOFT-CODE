const botName = "Nova";

const rules = [
  {
    description: "Greetings",
    test: (text) =>
      containsAny(text, ["hi", "hello", "hey", "good morning", "good evening"]),
    respond: () => "Hello! How can I help you today?"
  },
  {
    description: "Ask bot's name",
    test: (text) =>
      text.includes("your name") || /\bwho are you\b/.test(text),
    respond: () => `I'm ${botName}, a simple rule-based chatbot running in your browser.`
  },
  {
    description: "Ask for current time",
    test: (text) => /\b(time|what time is it|clock)\b/.test(text),
    respond: () => {
      const now = new Date();
      return `The current time is ${now.toLocaleTimeString()}.`;
    }
  },
  {
    description: "Ask for current date",
    test: (text) => /\b(date|day is it today|what day is it)\b/.test(text),
    respond: () => {
      const now = new Date();
      return `Today is ${now.toLocaleDateString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      })}.`;
    }
  },
  {
    description: "User feeling good",
    test: (text) =>
      containsAny(text, ["i am fine", "i'm fine", "i am good", "i'm good", "feeling great"]) &&
      containsAny(text, ["i am", "i'm", "me"]),
    respond: () => "That's great to hear! What would you like to talk about?"
  },
  {
    description: "User feeling bad",
    test: (text) =>
      containsAny(text, ["sad", "bad", "tired", "upset", "depressed"]) &&
      containsAny(text, ["i am", "i'm", "feel", "feeling"]),
    respond: () =>
      "I'm sorry you're feeling that way. I'm not human, but I can listen. Want to tell me more?"
  },
  {
    description: "What can you do",
    test: (text) => text.includes("what can you do") || text.includes("help"),
    respond: () =>
      "I can handle simple questions, tell you the time or date, and answer rule-based FAQ-style queries."
  },
  {
    description: "Rule-based chatbot explanation",
    test: (text) =>
      (text.includes("rule-based") || text.includes("rule based")) &&
      text.includes("chatbot"),
    respond: () =>
      "A rule-based chatbot uses predefined rules (if-else or patterns) to decide its responses. It doesn't actually understand language but can handle predictable inputs well."
  },
  {
    description: "Goodbye",
    test: (text) => containsAny(text, ["bye", "goodbye", "see you", "exit", "quit"]),
    respond: () => "Goodbye! It was nice chatting with you."
  }
];

function normalize(text) {
  return text.trim().toLowerCase();
}

function containsAny(text, keywords) {
  return keywords.some((k) => text.includes(k));
}

function getBotReply(rawInput) {
  const text = normalize(rawInput);

  if (!text) {
    return "I didn't catch that. Could you type something?";
  }

  for (const rule of rules) {
    if (rule.test(text)) {
      return rule.respond(text);
    }
  }

  if (text.endsWith("?")) {
    return "That's an interesting question, but I don't have a rule for it yet.";
  }

  return "I'm not sure how to respond to that. Could you rephrase or ask something else?";
}

const chatWindow = document.getElementById("chat-window");
const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");

function appendMessage(sender, text) {
  const row = document.createElement("div");
  row.className = `message-row ${sender}`;

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = text;

  row.appendChild(bubble);
  chatWindow.appendChild(row);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function handleUserInput(message) {
  appendMessage("user", message);

  setTimeout(() => {
    const reply = getBotReply(message);
    appendMessage("bot", reply);
  }, 200);
}

appendMessage(
  "bot",
  `Hi, I'm ${botName}, a rule-based chatbot. Ask me something or say hi!`
);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = input.value.trim();
  if (!value) return;
  handleUserInput(value);
  input.value = "";
  input.focus();
});

