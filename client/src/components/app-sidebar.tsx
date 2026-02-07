import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Brain, Plus, MessageSquare, Upload, Home, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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

const DEFAULT_USER_ID = "default-user";

export function AppSidebar() {
  const [location, setLocation] = useLocation();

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
                <SidebarMenuButton asChild isActive={location === "/upload"}>
                  <Link href="/upload" data-testid="link-upload">
                    <Upload className="w-4 h-4" />
                    <span>Upload</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarSeparator />
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center justify-between gap-2 pr-1">
            <span>Threads</span>
            <Button
              size="icon"
              variant="ghost"
              className="h-5 w-5"
              onClick={() => createThread.mutate()}
              disabled={createThread.isPending}
              data-testid="button-new-thread"
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <SidebarMenuItem key={i}>
                    <div className="px-2 py-1.5">
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </SidebarMenuItem>
                ))
              ) : threads && threads.length > 0 ? (
                threads.map((thread) => (
                  <SidebarMenuItem key={thread.id}>
                    <SidebarMenuButton
                      asChild
                      isActive={location === `/chat/${thread.id}`}
                    >
                      <Link href={`/chat/${thread.id}`} data-testid={`link-thread-${thread.id}`}>
                        <MessageSquare className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{thread.title}</span>
                      </Link>
                    </SidebarMenuButton>
                    <SidebarMenuAction
                      showOnHover
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteThread.mutate(thread.id);
                      }}
                      data-testid={`button-delete-thread-${thread.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </SidebarMenuAction>
                  </SidebarMenuItem>
                ))
              ) : (
                <div className="px-3 py-4 text-center">
                  <p className="text-xs text-muted-foreground">No threads yet</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => createThread.mutate()}
                    disabled={createThread.isPending}
                    data-testid="button-create-first-thread"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Create Thread
                  </Button>
                </div>
              )}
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
