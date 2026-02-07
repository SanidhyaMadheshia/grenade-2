import { Link, useLocation } from "wouter";
import { SEO } from "@/components/seo";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, MessageSquare, Upload, Brain, Clock, ArrowRight } from "lucide-react";
import type { Thread, Upload as UploadType } from "@shared/schema";

const DEFAULT_USER_ID = "default-user";

function ThreadCard({ thread }: { thread: Thread }) {
  const date = new Date(thread.createdAt);
  const timeAgo = getTimeAgo(date);

  return (
    <Link href={`/chat/${thread.id}`}>
      <Card className="hover-elevate cursor-pointer transition-all duration-200" data-testid={`card-thread-${thread.id}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
              <MessageSquare className="w-4 h-4 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium text-foreground truncate text-sm" data-testid={`text-thread-title-${thread.id}`}>
                {thread.title}
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <Clock className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{timeAgo}</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const { data: threads, isLoading: threadsLoading } = useQuery<Thread[]>({
    queryKey: ["/api/users", DEFAULT_USER_ID, "threads"],
  });

  const { data: uploads, isLoading: uploadsLoading } = useQuery<UploadType[]>({
    queryKey: ["/api/users", DEFAULT_USER_ID, "uploads"],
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

  return (
    <div className="flex-1 overflow-auto">
      <SEO title="Dashboard" description="Manage your academic threads, uploads, and knowledge base." />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col gap-1 mb-8">
          <h1 className="text-2xl font-bold text-foreground" data-testid="text-dashboard-title">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Manage your threads and academic knowledge</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-threads-count">
                    {threadsLoading ? "..." : threads?.length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Threads</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-chart-2/10 flex items-center justify-center">
                  <Upload className="w-5 h-5 text-chart-2" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-uploads-count">
                    {uploadsLoading ? "..." : uploads?.length || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Uploads</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-chart-3/10 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-chart-3" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-chunks-count">
                    {uploadsLoading
                      ? "..."
                      : uploads?.reduce((sum, u) => sum + (u.chunksAdded || 0), 0) || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">Knowledge Chunks</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
          <h2 className="text-lg font-semibold text-foreground">Your Threads</h2>
          <Button
            onClick={() => createThread.mutate()}
            disabled={createThread.isPending}
            data-testid="button-new-thread-dashboard"
          >
            <Plus className="w-4 h-4 mr-1" />
            New Thread
          </Button>
        </div> */}

        {/* {threadsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Skeleton className="w-9 h-9 rounded-md" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : threads && threads.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {threads.map((thread) => (
              <ThreadCard key={thread.id} thread={thread} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <MessageSquare className="w-7 h-7 text-muted-foreground" />
              </div>
              <div className="text-center">
                <h3 className="font-medium text-foreground mb-1">No threads yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm">Create your first thread to start chatting with your academic knowledge base.</p>
              </div>
              <Button
                onClick={() => createThread.mutate()}
                disabled={createThread.isPending}
                data-testid="button-create-first-thread-dashboard"
              >
                <Plus className="w-4 h-4 mr-1" />
                Create Thread
              </Button>
            </CardContent>
          </Card>
        )} */}

        {uploads && uploads.length > 0 && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold text-foreground mb-4">Recent Uploads</h2>
            <div className="space-y-2">
              {uploads.slice(0, 5).map((upload) => (
                <Card key={upload.id}>
                  <CardContent className="p-3 flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-md bg-secondary flex items-center justify-center flex-shrink-0">
                        <Upload className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate" data-testid={`text-upload-name-${upload.id}`}>
                          {upload.fileName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {upload.chunksAdded} chunks
                        </p>
                      </div>
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${upload.status === "completed" ? "bg-chart-2/10 text-chart-2" : upload.status === "failed" ? "bg-destructive/10 text-destructive" : "bg-chart-5/10 text-chart-5"}`}>
                      {upload.status}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
