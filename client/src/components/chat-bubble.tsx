import { Brain, User, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Message, Citation } from "@shared/schema";

function CitationTag({ citation, index }: { citation: Citation; index: number }) {
  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-muted text-xs text-muted-foreground border border-border">
      <FileText className="w-3 h-3 flex-shrink-0" />
      <span className="truncate max-w-[200px]">{citation.documentName}</span>
      {citation.pageNumber && <span className="text-muted-foreground/70">p.{citation.pageNumber}</span>}
      {citation.timestamp && <span className="text-muted-foreground/70">{citation.timestamp}</span>}
    </div>
  );
}

interface ChatBubbleProps {
  message: Message;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn("flex gap-3 px-4 py-3", isUser ? "flex-row-reverse" : "flex-row")}
      data-testid={`chat-bubble-${message.role}-${message.id}`}
    >
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-accent text-accent-foreground"
        )}
      >
        {isUser ? <User className="w-4 h-4" /> : <Brain className="w-4 h-4" />}
      </div>
      <div className={cn("flex flex-col gap-1.5 max-w-[75%] min-w-0", isUser ? "items-end" : "items-start")}>
        <div
          className={cn(
            "rounded-md px-4 py-2.5 text-sm leading-relaxed",
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-card border border-card-border text-card-foreground"
          )}
        >
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        {!isUser && message.citations && message.citations.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-0.5">
            {message.citations.map((citation, i) => (
              <CitationTag key={i} citation={citation} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex gap-3 px-4 py-3" data-testid="typing-indicator">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center">
        <Brain className="w-4 h-4" />
      </div>
      <div className="bg-card border border-card-border rounded-md px-4 py-3 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0ms]" />
        <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
        <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
      </div>
    </div>
  );
}
