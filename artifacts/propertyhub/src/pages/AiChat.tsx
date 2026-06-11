import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bot, User, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const CHAT_STORAGE_KEY = "propertyhub_chat_history";

function loadHistory(): Message[] {
  try {
    return JSON.parse(localStorage.getItem(CHAT_STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveHistory(messages: Message[]) {
  localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-40)));
}

const SUGGESTIONS = [
  "Show me 3 BHK apartments in Mumbai under 2 Crore",
  "Which areas in Bangalore are best for IT professionals?",
  "What is the rental yield in Hyderabad right now?",
  "Compare Pune vs Ahmedabad for real estate investment",
];

export default function AiChat() {
  const [messages, setMessages] = useState<Message[]>(() => loadHistory());
  const [input, setInput] = useState("");
  const [isPending, setIsPending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPending]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;

    const userMsg: Message = { role: "user", content: trimmed };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setIsPending(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) throw new Error();
      const data = await res.json() as { message: string };
      const final = [...updated, { role: "assistant" as const, content: data.message }];
      setMessages(final);
      saveHistory(final);
    } catch {
      toast.error("Could not reach the AI consultant. Please try again.");
      setMessages(updated);
    } finally {
      setIsPending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center border border-amber-200">
            <Sparkles className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h1 className="font-serif font-bold text-lg text-slate-900 leading-none">PropertyHub AI Consultant</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Expert real estate advice powered by AI</p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-400 hover:text-slate-600"
            onClick={() => {
              setMessages([]);
              localStorage.removeItem(CHAT_STORAGE_KEY);
            }}
          >
            Clear chat
          </Button>
        )}
      </div>

      {/* Messages — plain div, no heavy Radix wrapper */}
      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-5 pb-2">

          {messages.length === 0 && !isPending && (
            <div className="flex flex-col items-center justify-center text-center pt-16 pb-8">
              <div className="bg-amber-100 p-4 rounded-full mb-5 ring-8 ring-amber-50">
                <Sparkles className="w-10 h-10 text-amber-600" />
              </div>
              <h2 className="text-2xl font-serif font-bold mb-2">How can I help you today?</h2>
              <p className="text-muted-foreground max-w-md mx-auto mb-8 text-sm">
                Ask me about property prices, neighborhood insights, investment advice, or home recommendations anywhere in India.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-left p-3 rounded-xl border bg-white hover:bg-amber-50 hover:border-amber-300 text-sm text-slate-700 transition-colors"
                  >
                    "{s}"
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-amber-700" />
                </div>
              )}
              <div className={`max-w-[85%] md:max-w-[72%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-slate-900 text-white rounded-tr-sm"
                  : "bg-white border shadow-sm text-slate-800 rounded-tl-sm"
              }`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4 text-slate-600" />
                </div>
              )}
            </div>
          ))}

          {isPending && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-4 h-4 text-amber-700" />
              </div>
              <div className="bg-white border shadow-sm rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1 items-center">
                <span className="w-2 h-2 bg-amber-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-amber-300 rounded-full animate-bounce" style={{ animationDelay: "160ms" }} />
                <span className="w-2 h-2 bg-amber-300 rounded-full animate-bounce" style={{ animationDelay: "320ms" }} />
              </div>
            </div>
          )}

          {/* Scroll anchor — always snaps here */}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input bar */}
      <div className="p-4 bg-white border-t shrink-0">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask anything about real estate in India..."
              className="pr-12 py-6 text-base rounded-full border-slate-200 shadow-sm focus-visible:ring-amber-500 bg-slate-50"
              disabled={isPending}
              autoComplete="off"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isPending}
              className="absolute right-2 rounded-full w-10 h-10 bg-amber-500 hover:bg-amber-600 text-slate-900 shadow"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <p className="text-center mt-2 text-[10px] text-slate-400">AI may make mistakes — verify important information before acting on it.</p>
        </div>
      </div>
    </div>
  );
}
