import { useState, useRef, useEffect } from "react";
import { SEO } from "@/components/seo";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ChatBubble, TypingIndicator } from "@/components/chat-bubble";
import { Send, Brain } from "lucide-react";
import type { Message, Thread } from "@shared/schema";
// import { threadId } from "worker_threads";

export default function ChatPage() {
  const params = useParams<{ threadId: string }>();
  // const threadId = params.threadId;
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // const { data: thread } = useQuery<Thread>({
  //   queryKey: ["/api/threads", threadId],
  // });

  // const { data: messages, isLoading: messagesLoading } = useQuery<Message[]>({
  //   queryKey: ["/api/chat", threadId, "history"],
  // });
  useEffect(() => {
    async function fetchSessionId() {
      const res = await apiRequest("POST", "/session/new");
      const data = await res.json();
      localStorage.setItem("session_id", data.session_id);
    }

    if (!localStorage.getItem("session_id")) {
      fetchSessionId();
    }
  }, []);
  const sendMessage = useMutation({
    mutationFn: async (content: string) => {
      // Add user message immediately
      const userMessage: Message = {
        id: `user-${Date.now()}`,
        threadId: "session",
        role: "user",
        content: content,
        createdAt: new Date(),
        citations: null,
      };
      setMessages((prev) => [...prev, userMessage]);
      setIsTyping(true);

      const sessionId = localStorage.getItem("session_id");

      const res = await apiRequest("POST", "/chat", {
        session_id: sessionId,
        message: content,
      });

      return res.json(); // backend response
    },

    onSuccess: (data) => {
      console.log("AI response:", data);

      // Add AI response to messages
      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        threadId: "session",
        role: "assistant",
        content: data.response || data.message || JSON.stringify(data),
        createdAt: new Date(),
        citations: data.citations || [],
      };
      setMessages((prev) => [...prev, aiMessage]);

      setIsTyping(false);
    },

    onError: (err) => {
      console.error(err);
      setIsTyping(false);
    },
  });


  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sendMessage.isPending) return;
    setInput("");
    sendMessage.mutate(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <SEO title="Chat" description="Chat with your AI-powered academic knowledge assistant." />
      <div className="border-b border-border px-4 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Brain className="w-4 h-4 text-primary" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-foreground truncate" data-testid="text-thread-title">
            Chat Session
          </h1>
          <p className="text-xs text-muted-foreground">AI-powered knowledge assistant</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {messages.length > 0 ? (
          <div className="py-2">
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} />
            ))}
            {isTyping && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-4 px-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Brain className="w-8 h-8 text-primary" />
            </div>
            <div className="text-center max-w-md">
              <h2 className="font-semibold text-foreground mb-1">Start a Conversation</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Ask questions about your uploaded academic materials. The AI will search your knowledge base and provide answers with citations.
              </p>
            </div>
            {isTyping && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="border-t border-border p-3 sm:p-4">
        <form onSubmit={handleSubmit} className="flex items-end gap-2 max-w-3xl mx-auto">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your academic materials..."
            className="resize-none min-h-[44px] max-h-[120px] text-sm"
            rows={1}
            disabled={sendMessage.isPending}
            data-testid="input-chat-message"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || sendMessage.isPending}
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
