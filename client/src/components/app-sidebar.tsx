import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Brain, Plus, MessageSquare, Upload, Home, Trash2, Loader2, FileText } from "lucide-react"; // Added Loader2 and FileText
import { Button } from "@/components/ui/button";
import { useRef } from "react"; // Added useRef
import { useToast } from "@/hooks/use-toast"; // Assuming you have Shadcn toast
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuAction,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import type { Thread } from "@shared/schema";
import { useState } from "react";


const DEFAULT_USER_ID = "default-user";

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [ytLink, setYtLink] = useState("");

  const { toast } = useToast();

  // 1. Mutation for Uploading to FastAPI
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("http://localhost:8000/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Upload failed");
      }
      return response.json();
    },
    onSuccess: async (data) => {
      const ingestRes = await fetch("http://localhost:8000/ingest/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pdf_url: data.url,
          filename: data.public_id + ".pdf",
          thread_id: localStorage.getItem("session_id")
        }),
      });

      if (!ingestRes.ok) {
        const err = await ingestRes.json();
        throw new Error(err.detail || "Ingestion failed");
      }

      const ingestData = await ingestRes.json();
      console.log("Ingested:", ingestData);
      toast({
        title: "Success",
        description: "Document uploaded to Cloudinary",
      });
      console.log("Uploaded URL:", data.url);
      // Optional: queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: error.message,
      });
    }
  });

  const ytMutation = useMutation({
    mutationFn: async (ytUrl: string) => {
      const res = await fetch("http://localhost:8000/ingest/youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          youtube_url: ytUrl,
          thread_id: localStorage.getItem("session_id"),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "YouTube ingestion failed");
      }

      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "YouTube video added to knowledge base",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Failed",
        description: error.message,
      });
    },
  });


  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast({ variant: "destructive", title: "Invalid file", description: "Please select a PDF." });
        return;
      }
      uploadMutation.mutate(file);
    }
  };

  // --- Existing Thread Logic ---
  const { data: threads, isLoading } = useQuery<Thread[]>({
    queryKey: ["/api/users", DEFAULT_USER_ID, "threads"],
  });

  const createThread = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/users/${DEFAULT_USER_ID}/threads`, {
        title: "New Thread",
      });
      return res.json();
    },
    onSuccess: (thread: Thread) => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", DEFAULT_USER_ID, "threads"] });
      setLocation(`/chat/${thread.id}`);
    },
  });

  const deleteThread = useMutation({
    mutationFn: async (threadId: string) => {
      await apiRequest("DELETE", `/api/threads/${threadId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", DEFAULT_USER_ID, "threads"] });
      if (location.startsWith("/chat/")) {
        setLocation("/dashboard");
      }
    },
  });

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer" data-testid="link-brand-sidebar">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center flex-shrink-0">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-base text-sidebar-foreground">SecondBrain</span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf"
          onChange={handleFileSelect}
        />

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location === "/dashboard"}>
                  <Link href="/dashboard" data-testid="link-dashboard">
                    <Home className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                {/* Clicking this button now triggers the file input */}
                <SidebarMenuButton
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadMutation.isPending}
                >
                  {uploadMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  <span>{uploadMutation.isPending ? "Uploading..." : "Upload PDF"}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <div className="flex flex-col gap-2 px-2">
                  <input
                    type="text"
                    placeholder="Paste YouTube link"
                    value={ytLink}
                    onChange={(e) => setYtLink(e.target.value)}
                    className="h-8 rounded-md border bg-background px-2 text-sm"
                  />

                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={!ytLink || ytMutation.isPending}
                    onClick={() => ytMutation.mutate(ytLink)}
                  >
                    {ytMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                    <span className="ml-2">Add YouTube</span>
                  </Button>
                </div>
              </SidebarMenuItem>

            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>


      </SidebarContent>
      <SidebarFooter className="p-3">
        <div className="text-xs text-muted-foreground text-center">
          RAG-Based Second Brain
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}