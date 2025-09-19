"use client";
import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import Sidebar from "@/components/Sidebar";
type Message = {
  content: string;
};
let socket: Socket;

export default function Home() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  useEffect(() => {
    const s = io("http://localhost:3000");
    setSocket(s);

    s.on("receive_message", (text: Message) => {
      setMessages((prev) => [...prev, text]);
    });

    return () => {
      s.off("receive_message");
      s.disconnect();
    };
  }, []);

  const sendMessage = () => {
    if (!message || !socket) return;
    socket.emit("send_message", { content: message });
    setMessage("");
  };

  return (
  <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col items-center bg-violet-200 p-6">
        <h1 className="text-4xl font-bold mb-6 text-violet-700">
          Chat temps réel
        </h1>
        <div className="w-full max-w-md bg-white shadow-lg rounded-xl p-4 flex flex-col h-[500px]">
          <ul className="flex-1 overflow-y-auto mb-4 space-y-2">
            {messages.map((text, i) => (
              <li
                key={i}
                className="bg-blue-100 text-blue-900 px-4 py-2 rounded-lg break-words shadow-sm"
              >
                {text.content}
              </li>
            ))}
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
    </div>
  );
}
