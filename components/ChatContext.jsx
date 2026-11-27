"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);

  // Model selection: "hydrogen" (Gemini 4 Hydrogen, default) | "flash-lite" (Gemini 3.5 Flash-Lite)
  const [selectedModel, setSelectedModel] = useState("hydrogen");
  const [apiStatus, setApiStatus] = useState("checking"); // checking | ready | error
  const [feedback, setFeedback] = useState({});

  useEffect(() => {
    let cancelled = false;
    const minDelay = new Promise((resolve) => window.setTimeout(resolve, 900));
    const healthCheck = fetch("/api/chat").then((res) =>
      res.ok ? res.json() : Promise.reject(new Error("API unavailable"))
    );

    Promise.all([healthCheck, minDelay])
      .then(([data]) => {
        if (!cancelled) {
          setApiStatus(data?.ok ? "ready" : "error");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApiStatus("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const selectModel = useCallback((model) => {
    setSelectedModel(model);
  }, []);

  const startNewChat = useCallback(() => {
    setChats([]);
    setActiveChatId(null);
    setFeedback({});
  }, []);

  const toggleFeedback = useCallback((msgId, vote) => {
    setFeedback((prev) => ({
      ...prev,
      [msgId]: prev[msgId] === vote ? null : vote,
    }));
  }, []);

  const selectChat = useCallback((id) => {
    setActiveChatId(id);
  }, []);

  const createChat = useCallback((title, initialMessages) => {
    const id = `chat-${Date.now()}`;
    setChats([{ id, title, messages: initialMessages }]);
    setActiveChatId(id);
    return id;
  }, []);

  const updateChatMessages = useCallback((chatId, updater) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages:
                typeof updater === "function" ? updater(c.messages) : updater,
            }
          : c
      )
    );
  }, []);

  const activeChat = chats.find((c) => c.id === activeChatId) || null;

  return (
    <ChatContext.Provider
      value={{
        chats,
        activeChatId,
        activeChat,
        startNewChat,
        selectChat,
        createChat,
        updateChatMessages,
        selectedModel,
        selectModel,
        apiStatus,
        feedback,
        toggleFeedback,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error("useChat must be used inside ChatProvider");
  }
  return ctx;
}
