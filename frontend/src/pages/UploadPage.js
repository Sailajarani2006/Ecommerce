import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import {
  CloudUpload, X, CheckCircle, AlertCircle, File, ArrowLeft,
  Image, FileText, Video, Music, Archive
} from "lucide-react";
import api from "../utils/api";
import { formatBytes, getFileTypeInfo } from "../utils/fileHelpers";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const iconMap = { image: Image, "file-text": FileText, video: Video, music: Music, archive: Archive, file: File };

const MAX_SIZE = 100 * 1024 * 1024;

export default function UploadPage() {
  const [queue, setQueue] = useState([]);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();
  const { fetchMe } = useAuth();

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length > 0) {
      toast.error(`${rejected.length} file(s) rejected. Check size limits.`);
    }

    const newFiles = accepted.map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      name: file.name,
      size: file.size,
      mimeType: file.type,
      status: "pending",
      progress: 0,
      error: null,
    }));

    setQueue((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: MAX_SIZE,
    multiple: true,
  });

  const removeFile = (id) => {
    setQueue((prev) => prev.filter((f) => f.id !== id));
  };

  const uploadAll = async () => {
    const pending = queue.filter((f) => f.status === "pending");
    if (pending.length === 0) return;

    setUploading(true);

    for (const item of pending) {
      setQueue((prev) => prev.map((f) => f.id === item.id ? { ...f, status: "uploading" } : f));

      const formData = new FormData();
      formData.append("file", item.file);

      try {
        await api.post("/files/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
          onUploadProgress: (e) => {
            const progress = Math.round((e.loaded / e.total) * 100);
            setQueue((prev) =>
              prev.map((f) => f.id === item.id ? { ...f, progress } : f)
            );
          },
        });

        setQueue((prev) =>
          prev.map((f) => f.id === item.id ? { ...f, status: "done", progress: 100 } : f)
        );
      } catch (err) {
        const msg = err.response?.data?.message || "Upload failed";
        setQueue((prev) =>
          prev.map((f) => f.id === item.id ? { ...f, status: "error", error: msg } : f)
        );
      }
    }

    setUploading(false);
    fetchMe();
    toast.success("Upload complete!");
  };

  const doneCount = queue.filter((f) => f.status === "done").length;
  const pendingCount = queue.filter((f) => f.status === "pending").length;

  return (
    <div className="min-h-screen bg-void gradient-mesh">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mb-4">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <h1 className="font-display text-3xl font-bold text-white">Upload Files</h1>
          <p className="text-slate-400 mt-1">Upload files to Firebase Cloud Storage</p>
        </motion.div>

        {/* Dropzone */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          {...getRootProps()}
          className={`relative rounded-3xl border-2 border-dashed p-16 text-center cursor-pointer transition-all ${
            isDragActive
              ? "border-accent bg-accent/10 scale-[1.01]"
              : "border-border hover:border-accent/50 hover:bg-accent/5"
          }`}
        >
          <input {...getInputProps()} />
          <motion.div
            animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-all ${
              isDragActive ? "bg-accent shadow-glow" : "bg-accent/10 border border-accent/20"
            }`}>
              <CloudUpload className={`w-10 h-10 transition-colors ${isDragActive ? "text-white" : "text-accent"}`} />
            </div>
            <div>
              <p className="text-xl font-semibold text-white mb-2">
                {isDragActive ? "Drop files here!" : "Drag & drop files"}
              </p>
              <p className="text-slate-400 text-sm">or <span className="text-accent">browse to choose</span></p>
              <p className="text-slate-600 text-xs mt-2">Max 100MB per file • Images, PDFs, Docs, Videos, Audio, Archives</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Queue */}
        <AnimatePresence>
          {queue.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 space-y-3"
            >
              {/* Summary */}
              <div className="flex items-center justify-between mb-2">
                <p className="text-slate-300 text-sm font-medium">
                  {queue.length} file{queue.length !== 1 ? "s" : ""} • {doneCount} uploaded
                </p>
                <div className="flex gap-2">
                  {doneCount === queue.length && doneCount > 0 && (
                    <button
                      onClick={() => navigate("/dashboard")}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition-colors"
                    >
                      View Files
                    </button>
                  )}
                  {pendingCount > 0 && (
                    <button
                      onClick={uploadAll}
                      disabled={uploading}
                      className="px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-xl text-sm font-medium transition-all disabled:opacity-50 shadow-glow-sm"
                    >
                      {uploading ? "Uploading..." : `Upload ${pendingCount} File${pendingCount !== 1 ? "s" : ""}`}
                    </button>
                  )}
                </div>
              </div>

              {queue.map((item) => {
                const typeInfo = getFileTypeInfo(item.mimeType);
                const Icon = iconMap[typeInfo.icon] || File;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="glass rounded-xl p-4 border border-border"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl bg-void flex items-center justify-center flex-shrink-0 ${typeInfo.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-white text-sm font-medium truncate pr-4">{item.name}</p>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-slate-500 text-xs font-mono">{formatBytes(item.size)}</span>
                            {item.status === "pending" && (
                              <button onClick={() => removeFile(item.id)} className="text-slate-500 hover:text-rose-400 transition-colors">
                                <X className="w-4 h-4" />
                              </button>
                            )}
                            {item.status === "done" && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                            {item.status === "error" && <AlertCircle className="w-4 h-4 text-rose-400" />}
                          </div>
                        </div>
                        {item.status === "uploading" && (
                          <div>
                            <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
                              <motion.div
                                animate={{ width: `${item.progress}%` }}
                                transition={{ duration: 0.2 }}
                                className="h-full bg-gradient-to-r from-accent to-cyan-400 rounded-full progress-bar-animated"
                              />
                            </div>
                            <p className="text-xs text-slate-500 mt-1">{item.progress}%</p>
                          </div>
                        )}
                        {item.status === "error" && (
                          <p className="text-xs text-rose-400 mt-0.5">{item.error}</p>
                        )}
                        {item.status === "done" && (
                          <p className="text-xs text-emerald-400 mt-0.5">Upload complete</p>
                        )}
                        {item.status === "pending" && (
                          <p className="text-xs text-slate-600 mt-0.5">Waiting to upload</p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
