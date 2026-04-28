import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Cloud, Download, Lock, Calendar, Eye, User,
  AlertCircle, Clock, File, Image, FileText, Video, Music, Archive, CheckCircle
} from "lucide-react";
import api from "../utils/api";
import { formatBytes, formatDatetime, getFileTypeInfo, isImageFile, isPdfFile } from "../utils/fileHelpers";
import toast from "react-hot-toast";

const iconMap = { image: Image, "file-text": FileText, video: Video, music: Music, archive: Archive, file: File };

export default function SharePage() {
  const { token } = useParams();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/share/${token}`);
        setFile(data.file);
        setNeedsPassword(data.file.hasPassword);
        if (!data.file.hasPassword) setDownloadUrl(data.file.fileUrl);
      } catch (err) {
        setError(err.response?.data?.message || "File not found or link is invalid");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const { data } = await api.post(`/share/${token}/verify`, { password });
      setDownloadUrl(data.fileUrl);
      setNeedsPassword(false);
      toast.success("Access granted!");
    } catch {
      toast.error("Incorrect password");
    } finally {
      setVerifying(false);
    }
  };

  const handleDownload = async () => {
    try {
      await api.post(`/share/${token}/download`);
    } catch {}
    window.open(downloadUrl || file?.fileUrl, "_blank");
  };

  const typeInfo = file ? getFileTypeInfo(file.mimeType) : {};
  const Icon = file ? (iconMap[typeInfo.icon] || File) : File;

  return (
    <div className="min-h-screen bg-void gradient-mesh flex flex-col">
      {/* Header */}
      <nav className="glass-strong border-b border-border px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shadow-glow-sm">
              <Cloud className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg text-white">CloudShare</span>
          </Link>
          <Link to="/register" className="text-sm text-accent hover:text-accent-hover transition-colors font-medium">
            Get Started Free →
          </Link>
        </div>
      </nav>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          {loading ? (
            <div className="text-center">
              <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-400">Loading file...</p>
            </div>
          ) : error ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
              <div className="w-20 h-20 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-10 h-10 text-rose-400" />
              </div>
              <h1 className="font-display text-2xl font-bold text-white mb-2">Link Unavailable</h1>
              <p className="text-slate-400">{error}</p>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              {/* File card */}
              <div className="glass-strong rounded-2xl overflow-hidden border border-border">
                {/* Preview */}
                {downloadUrl && isImageFile(file.mimeType) ? (
                  <img src={downloadUrl} alt={file.displayName} className="w-full max-h-72 object-contain bg-void/50" />
                ) : downloadUrl && isPdfFile(file.mimeType) ? (
                  <iframe src={downloadUrl} title={file.displayName} className="w-full h-64" />
                ) : (
                  <div className="h-40 flex items-center justify-center">
                    <div className={`${typeInfo.color}`}>
                      <Icon className="w-16 h-16 opacity-60" />
                    </div>
                  </div>
                )}

                <div className="p-6">
                  <h1 className="font-display text-2xl font-bold text-white mb-1">{file.displayName}</h1>
                  <div className="flex flex-wrap gap-4 text-sm text-slate-400 mb-6">
                    <span className="font-mono">{formatBytes(file.size)}</span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5" /> {file.owner?.name || "Anonymous"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {file.viewCount} views
                    </span>
                    <span className="flex items-center gap-1">
                      <Download className="w-3.5 h-3.5" /> {file.downloadCount} downloads
                    </span>
                  </div>

                  {file.expiresAt && (
                    <div className="flex items-center gap-2 text-amber-400 text-sm mb-4">
                      <Clock className="w-4 h-4" />
                      Expires {formatDatetime(file.expiresAt)}
                    </div>
                  )}

                  {/* Password form */}
                  {needsPassword ? (
                    <form onSubmit={handleVerify} className="space-y-3">
                      <div className="flex items-center gap-2 text-slate-300 text-sm mb-3">
                        <Lock className="w-4 h-4 text-accent" />
                        This file is password protected
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter password..."
                          className="w-full bg-void border border-border rounded-xl pl-11 pr-4 py-3 text-white focus:outline-none focus:border-accent/50 text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={verifying || !password}
                        className="w-full py-3 bg-accent hover:bg-accent-hover text-white rounded-xl font-semibold text-sm transition-all disabled:opacity-50 shadow-glow"
                      >
                        {verifying ? "Verifying..." : "Unlock File"}
                      </button>
                    </form>
                  ) : downloadUrl ? (
                    <button
                      onClick={handleDownload}
                      className="w-full flex items-center justify-center gap-3 py-3.5 bg-gradient-to-r from-accent to-cyan-500 hover:opacity-90 text-white rounded-xl font-semibold text-base transition-all shadow-glow hover:scale-[1.01]"
                    >
                      <Download className="w-5 h-5" /> Download File
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Branding */}
              <p className="text-center text-slate-600 text-xs">
                Shared via <Link to="/" className="text-accent hover:underline">CloudShare</Link> — secure file storage & sharing
              </p>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
