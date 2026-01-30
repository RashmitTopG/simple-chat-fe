import { useEffect, useRef, useState } from "react";
import "./App.css";

type ServerMessage = string;

function App() {
  const [messages, setMessages] = useState<ServerMessage[]>([
  ]);
  const [message, setMessage] = useState<string>("");

  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");

    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          type: "join",
          payload: {
            roomId: "red",
          },
        })
      );
    };

    ws.onmessage = (event: MessageEvent<string>) => {
      setMessages((prev) => [...prev, event.data]);
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    wsRef.current = ws;

    return () => {
      ws.close();
    };
  }, []);

  const sendMessage = () => {
    if (!message.trim()) return;
    if (!wsRef.current) return;
    if (wsRef.current.readyState !== WebSocket.OPEN) return;

    wsRef.current.send(
      JSON.stringify({
        type: "chat",
        payload: {
          message,
        },
      })
    );

    setMessage("");
  };

  return (
    <div className="h-screen bg-black flex flex-col">
      <div className="flex-1 overflow-y-auto">
        {messages.map((msg, index) => (
          <div key={index} className="m-8">
            <span className="bg-white text-black p-4 rounded inline-block">
              {msg}
            </span>
          </div>
        ))}
      </div>

      <div className="w-full bg-white flex">
        <input
          value={message}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setMessage(e.target.value)
          }
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") sendMessage();
          }}
          className="flex-1 p-4 outline-none"
          placeholder="Type a message..."
        />

        <button
          onClick={sendMessage}
          className="bg-purple-600 text-white px-6"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
