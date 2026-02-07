import { useState, useCallback } from "react";
import { SEO } from "@/components/seo";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Upload as UploadIcon, FileText, Image, Headphones, Video, CheckCircle, XCircle, Loader2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Upload as UploadType } from "@shared/schema";

const DEFAULT_USER_ID = "default-user";

const ACCEPTED_TYPES: Record<string, { label: string; icon: any; accept: string }> = {
  pdf: { label: "PDF", icon: FileText, accept: ".pdf" },
  image: { label: "Image", icon: Image, accept: ".jpg,.jpeg,.png,.gif,.webp" },
  audio: { label: "Audio", icon: Headphones, accept: ".mp3,.wav,.ogg,.m4a" },
  video: { label: "Video", icon: Video, accept: ".mp4,.webm,.avi,.mov" },
};

interface UploadingFile {
  id: string;
  file: File;
  progress: number;
  status: "uploading" | "completed" | "failed";
  result?: { chunks_added: number; thread_id: string };
  error?: string;
}

export default function UploadPage() {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const { toast } = useToast();

  const { data: uploads, isLoading: uploadsLoading } = useQuery<UploadType[]>({
    queryKey: ["/api/users", DEFAULT_USER_ID, "uploads"],
  });

  const uploadFile = useCallback(async (file: File) => {
    const id = Math.random().toString(36).slice(2);
    const uploadingFile: UploadingFile = {
      id,
      file,
      progress: 0,
      status: "uploading",
    };

    setUploadingFiles((prev) => [uploadingFile, ...prev]);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("user_id", DEFAULT_USER_ID);

      const xhr = new XMLHttpRequest();
      
      await new Promise<void>((resolve, reject) => {
        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) {
            const progress = Math.round((e.loaded / e.total) * 100);
            setUploadingFiles((prev) =>
              prev.map((f) => (f.id === id ? { ...f, progress } : f))
            );
          }
        });

        xhr.addEventListener("load", () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            const result = JSON.parse(xhr.responseText);
            setUploadingFiles((prev) =>
              prev.map((f) =>
                f.id === id
                  ? { ...f, status: "completed", progress: 100, result }
                  : f
              )
            );
            queryClient.invalidateQueries({ queryKey: ["/api/users", DEFAULT_USER_ID, "uploads"] });
            toast({
              title: "Upload Complete",
              description: `${file.name} processed successfully with ${result.chunks_added} chunks.`,
            });
            resolve();
          } else {
            reject(new Error(`Upload failed: ${xhr.statusText}`));
          }
        });

        xhr.addEventListener("error", () => reject(new Error("Network error")));
        xhr.open("POST", "/api/upload");
        xhr.send(formData);
      });
    } catch (error: any) {
      setUploadingFiles((prev) =>
        prev.map((f) =>
          f.id === id
            ? { ...f, status: "failed", error: error.message }
            : f
        )
      );
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  }, [toast]);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files) return;
      Array.from(files).forEach((file) => uploadFile(file));
    },
    [uploadFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const removeUploadingFile = (id: string) => {
    setUploadingFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    if (ext === "pdf") return FileText;
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return Image;
    if (["mp3", "wav", "ogg", "m4a"].includes(ext)) return Headphones;
    if (["mp4", "webm", "avi", "mov"].includes(ext)) return Video;
    return FileText;
  };

  const allAccept = Object.values(ACCEPTED_TYPES)
    .map((t) => t.accept)
    .join(",");

  return (
    <div className="flex-1 overflow-auto">
      <SEO title="Upload Content" description="Upload academic materials like PDFs, images, audio, and video to build your knowledge base." />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col gap-1 mb-8">
          <h1 className="text-2xl font-bold text-foreground" data-testid="text-upload-title">Upload Content</h1>
          <p className="text-muted-foreground text-sm">Upload academic materials to build your knowledge base</p>
        </div>

        <Card
          className={`mb-6 transition-colors duration-200 ${dragOver ? "border-primary bg-primary/5" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <CardContent className="py-10 flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <UploadIcon className="w-7 h-7 text-primary" />
            </div>
            <div className="text-center">
              <h3 className="font-medium text-foreground mb-1">Drop files here or click to upload</h3>
              <p className="text-sm text-muted-foreground">
                Supports PDFs, Images, Audio, and Video files
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {Object.entries(ACCEPTED_TYPES).map(([key, { label, icon: Icon, accept }]) => (
                <label key={key}>
                  <input
                    type="file"
                    accept={accept}
                    multiple
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                    data-testid={`input-upload-${key}`}
                  />
                  <Button variant="outline" size="sm" asChild>
                    <span className="cursor-pointer">
                      <Icon className="w-3.5 h-3.5 mr-1" />
                      {label}
                    </span>
                  </Button>
                </label>
              ))}
            </div>
            <label>
              <input
                type="file"
                accept={allAccept}
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
                data-testid="input-upload-all"
              />
              <Button asChild>
                <span className="cursor-pointer" data-testid="button-browse-files">
                  <UploadIcon className="w-4 h-4 mr-1" />
                  Browse Files
                </span>
              </Button>
            </label>
          </CardContent>
        </Card>

        {uploadingFiles.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-foreground mb-3">Current Uploads</h2>
            <div className="space-y-2">
              {uploadingFiles.map((uf) => {
                const FileIcon = getFileIcon(uf.file.name);
                return (
                  <Card key={uf.id}>
                    <CardContent className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-md bg-secondary flex items-center justify-center flex-shrink-0">
                          <FileIcon className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <p className="text-sm font-medium text-foreground truncate" data-testid={`text-uploading-file-${uf.id}`}>
                              {uf.file.name}
                            </p>
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              {uf.status === "uploading" && (
                                <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
                              )}
                              {uf.status === "completed" && (
                                <CheckCircle className="w-3.5 h-3.5 text-chart-2" />
                              )}
                              {uf.status === "failed" && (
                                <XCircle className="w-3.5 h-3.5 text-destructive" />
                              )}
                              {uf.status !== "uploading" && (
                                <button
                                  onClick={() => removeUploadingFile(uf.id)}
                                  className="text-muted-foreground"
                                  data-testid={`button-dismiss-upload-${uf.id}`}
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          <Progress value={uf.progress} className="h-1.5" />
                          <div className="flex items-center justify-between gap-2 mt-1">
                            <span className="text-xs text-muted-foreground">
                              {uf.status === "uploading" && `${uf.progress}%`}
                              {uf.status === "completed" && uf.result && `${uf.result.chunks_added} chunks added`}
                              {uf.status === "failed" && (uf.error || "Upload failed")}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {(uf.file.size / 1024 / 1024).toFixed(1)} MB
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Upload History</h2>
          {uploadsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-8 h-8 rounded-md" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/3" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : uploads && uploads.length > 0 ? (
            <div className="space-y-2">
              {uploads.map((upload) => {
                const FileIcon = getFileIcon(upload.fileName);
                return (
                  <Card key={upload.id}>
                    <CardContent className="p-3 flex items-center justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-md bg-secondary flex items-center justify-center flex-shrink-0">
                          <FileIcon className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground truncate" data-testid={`text-upload-history-${upload.id}`}>
                            {upload.fileName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {upload.chunksAdded} chunks &middot; {(upload.fileSize / 1024 / 1024).toFixed(1)} MB
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                          upload.status === "completed"
                            ? "bg-chart-2/10 text-chart-2"
                            : upload.status === "failed"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-chart-5/10 text-chart-5"
                        }`}
                        data-testid={`text-upload-status-${upload.id}`}
                      >
                        {upload.status}
                      </span>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                  <UploadIcon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <h3 className="font-medium text-foreground text-sm mb-1">No uploads yet</h3>
                  <p className="text-xs text-muted-foreground">Upload your first academic material to get started</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
