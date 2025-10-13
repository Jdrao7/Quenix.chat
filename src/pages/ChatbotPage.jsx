import React, { useState } from "react";
import ChatBubble from "../components/ChatBubble";
import ChatInput from "../components/ChatInput";

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! I'm MuseAI — your museum guide chatbot." },
  ]);

  const handleSend = (msg) => {
    setMessages([...messages, { sender: "user", text: msg }]);

    // Fake bot response for demo
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: `You said: ${msg}` },
      ]);
    }, 600);
  };

  return (
    <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col h-[70vh]">
      <div className="bg-indigo-50 text-indigo-700 font-medium py-3 px-4 border-b border-indigo-100">
        MuseAI Assistant 💬
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-br from-slate-50 to-white">
        {messages.map((m, i) => (
          <ChatBubble key={i} sender={m.sender} text={m.text} />
        ))}
      </div>

      <ChatInput onSend={handleSend} />
    </div>
  );
}
