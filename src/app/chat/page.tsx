"use client";
import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

type Message = {
  content: string;
  userId: number;
  name: string;
};

export default function Home() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [user, setUser] = useState<{ id: number; name: string } | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    const s = io("http://localhost:3000");
    setSocket(s);

    s.on("receive_message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      s.off("receive_message");
      s.disconnect();
    };
  }, []);

  const sendMessage = () => {
    if (!message || !socket || !user) return;
    socket.emit("send_message", {
      content: message,
      userId: user.id,
      name: user.name,
    });
    setMessage("");
  };

  return (
    <div className="flex-1 flex flex-col items-center bg-violet-200 p-6">
      <h1 className="text-4xl font-bold mb-6 text-violet-700">
        Chat temps réel
      </h1>
      <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-4 flex flex-col h-[500px]">
        <ul className="flex-1 overflow-y-auto mb-4 space-y-4 flex flex-col">
          {messages.map((msg, i) => {
            const isCurrentUser = user?.id === msg.userId;

            return (
              <li
                key={i}
                className={`flex flex-col ${
                  isCurrentUser ? "items-end" : "items-start"
                }`}
              >
                <span
                  className={`text-sm font-semibold mb-1 ${
                    isCurrentUser ? "text-blue-600" : "text-green-600"
                  }`}
                >
                  {isCurrentUser ? "Moi" : msg.name}
                </span>
                <div
                  className={`px-4 py-2 rounded-lg shadow-md max-w-[70%] ${
                    isCurrentUser
                      ? "bg-blue-500 text-white rounded-br-none"
                      : "bg-gray-200 text-gray-900 rounded-bl-none"
                  }`}
                >
                  {msg.content}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Écris ton message..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 text-black"
          />
          <button
            onClick={sendMessage}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Envoyer
          </button>
        </div>
      </div>
    </div>
  );
}
