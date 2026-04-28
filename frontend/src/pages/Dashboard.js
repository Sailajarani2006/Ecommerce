import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutGrid, List, Search, Upload, SortAsc, SortDesc,
  HardDrive, Files, Share2, TrendingUp, Loader
} from "lucide-react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { formatBytes } from "../utils/fileHelpers";
import Navbar from "../components/Navbar";
import FileCard from "../components/FileCard";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("grid");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("-createdAt");
  const [renameFile, setRenameFile] = useState(null);
  const [newName, setNewName] = useState("");
  const { user, fetchMe } = useAuth();
  const navigate = useNavigate();

  const loadFiles = useCallback(async () => {
    try {
      const { data } = await api.get(`/files?search=${search}&sort=${sort}`);
      setFiles(data.files);
    } catch {
      toast.error("Failed to load files");
    } finally {
      setLoading(false);
    }
  }, [search, sort]);

  useEffect(() => {
    const timer = setTimeout(loadFiles, 300);
    return () => clearTimeout(timer);
  }, [loadFiles]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This action cannot be undone.`)) return;
    try {
      await api.delete(`/files/${id}`);
      setFiles((prev) => prev.filter((f) => f._id !== id));
      fetchMe();
      toast.success("File deleted");
    } catch {
      toast.error("Failed to delete file");
    }
  };

  const handleRenameSubmit = async () => {
    if (!newName.trim()) return;
    try {
      const { data } = await api.put(`/files/${renameFile._id}/rename`, { displayName: newName });
      setFiles((prev) => prev.map((f) => (f._id === renameFile._id ? data.file : f)));
      setRenameFile(null);
      toast.success("File renamed");
    } catch {
      toast.error("Failed to rename file");
    }
  };

  const totalShared = files.filter((f) => f.isPublic).length;
  const totalDownloads = files.reduce((a, f) => a + (f.downloadCount || 0), 0);
  const storagePercent = user ? Math.round((user.storageUsed / user.storageLimit) * 100) : 0;

  const stats = [
    { label: "Total Files", value: files.length, icon: Files, color: "text-accent" },
    { label: "Storage Used", value: formatBytes(user?.storageUsed || 0), icon: HardDrive, color: "text-cyan-400" },
    { label: "Shared Files", value: totalShared, icon: Share2, color: "text-emerald-400" },
    { label: "Downloads", value: totalDownloads, icon: TrendingUp, color: "text-amber-400" },
  ];

  return (
    <div className="min-h-screen bg-void gradient-mesh">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-3xl font-bold text-white">
            My Files
          </h1>
          <p className="text-slate-400 mt-1">
            Welcome back, <span className="text-accent">{user?.name}</span>
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-2xl p-5 border border-border"
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-slate-500 text-sm">{label}</p>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <p className={`font-display text-2xl font-bold ${color}`}>{value}</p>
            </motion.div>
          ))}
        </div>

        {/* Storage bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-5 border border-border mb-8"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-300 font-medium">Storage</span>
            </div>
            <span className="text-sm font-mono text-slate-400">
              {formatBytes(user?.storageUsed || 0)} / {formatBytes(user?.storageLimit || 0)}
            </span>
          </div>
          <div className="w-full h-2 bg-border rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(storagePercent, 100)}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className={`h-full rounded-full ${storagePercent > 80 ? "bg-rose-500" : "bg-gradient-to-r from-accent to-cyan-400"}`}
            />
          </div>
          <p className="text-xs text-slate-500 mt-2">{storagePercent}% used</p>
        </motion.div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files..."
              className="w-full bg-surface border border-border rounded-xl pl-11 pr-4 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:border-accent/50 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-surface border border-border rounded-xl px-4 py-2.5 text-slate-300 text-sm focus:outline-none focus:border-accent/50"
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="-size">Largest First</option>
              <option value="size">Smallest First</option>
              <option value="displayName">Name A-Z</option>
            </select>
            <div className="flex bg-surface border border-border rounded-xl overflow-hidden">
              <button onClick={() => setView("grid")} className={`p-2.5 transition-colors ${view === "grid" ? "bg-accent text-white" : "text-slate-400 hover:text-white"}`}>
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button onClick={() => setView("list")} className={`p-2.5 transition-colors ${view === "list" ? "bg-accent text-white" : "text-slate-400 hover:text-white"}`}>
                <List className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={() => navigate("/upload")}
              className="flex items-center gap-2 px-4 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-xl text-sm font-medium transition-all shadow-glow-sm"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Upload</span>
            </button>
          </div>
        </div>

        {/* Files */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <Loader className="w-8 h-8 text-accent animate-spin mx-auto mb-3" />
              <p className="text-slate-500 text-sm">Loading files...</p>
            </div>
          </div>
        ) : files.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4 border border-accent/20">
              <Files className="w-10 h-10 text-accent/60" />
            </div>
            <h3 className="font-display text-xl font-semibold text-white mb-2">
              {search ? "No files found" : "No files yet"}
            </h3>
            <p className="text-slate-500 mb-6">
              {search ? "Try a different search term" : "Upload your first file to get started"}
            </p>
            {!search && (
              <button
                onClick={() => navigate("/upload")}
                className="px-6 py-3 bg-accent hover:bg-accent-hover text-white rounded-xl font-medium transition-all shadow-glow"
              >
                Upload Files
              </button>
            )}
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className={view === "grid" ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" : "space-y-3"}>
              {files.map((file) => (
                <FileCard
                  key={file._id}
                  file={file}
                  view={view}
                  onDelete={handleDelete}
                  onRename={(f) => { setRenameFile(f); setNewName(f.displayName); }}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </main>

      {/* Rename modal */}
      <AnimatePresence>
        {renameFile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-void/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setRenameFile(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="glass-strong rounded-2xl p-6 w-full max-w-md border border-border"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-display text-xl font-bold text-white mb-4">Rename File</h3>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRenameSubmit()}
                autoFocus
                className="w-full bg-void border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-accent/50 text-sm mb-4"
              />
              <div className="flex gap-3">
                <button onClick={() => setRenameFile(null)} className="flex-1 py-2.5 text-slate-400 hover:text-white border border-border rounded-xl transition-colors text-sm">
                  Cancel
                </button>
                <button onClick={handleRenameSubmit} className="flex-1 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-xl transition-colors text-sm font-medium">
                  Rename
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
