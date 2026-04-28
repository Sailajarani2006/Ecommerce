import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft, Download, Trash2, Share2, Link2, Copy, Check,
  Lock, Globe, Calendar, Eye, TrendingDown, Edit3, X, Shield,
  File, Image, FileText, Video, Music, Archive
} from "lucide-react";
import api from "../utils/api";
import { formatBytes, formatDatetime, getFileTypeInfo, copyToClipboard, isImageFile, isPdfFile } from "../utils/fileHelpers";
import Navbar from "../components/Navbar";
import toast from "react-hot-toast";

const iconMap = { image: Image, "file-text": FileText, video: Video, music: Music, archive: Archive, file: File };

export default function FileDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareForm, setShareForm] = useState({ isPublic: true, password: "", expiresAt: "" });
  const [showShareForm, setShowShareForm] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/files/${id}`);
        setFile(data.file);
        if (data.file.shareToken) {
          setShareUrl(`${window.location.origin}/share/${data.file.shareToken}`);
        }
      } catch {
        toast.error("File not found");
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  const handleShare = async () => {
    setSharing(true);
    try {
      const payload = {
        isPublic: shareForm.isPublic,
        password: shareForm.password || undefined,
        expiresAt: shareForm.expiresAt || undefined,
      };
      const { data } = await api.post(`/files/${id}/share`, payload);
      setShareUrl(data.shareUrl);
      setFile(data.file);
      setShowShareForm(false);
      toast.success("Share link created!");
    } catch {
      toast.error("Failed to create share link");
    } finally {
      setSharing(false);
    }
  };

  const handleRevokeShare = async () => {
    if (!window.confirm("Revoke share link? Anyone with the link will lose access.")) return;
    try {
      await api.delete(`/files/${id}/share`);
      setFile((prev) => ({ ...prev, shareToken: null, isPublic: false }));
      setShareUrl("");
      toast.success("Share link revoked");
    } catch {
      toast.error("Failed to revoke share link");
    }
  };

  const handleCopy = async () => {
    await copyToClipboard(shareUrl);
    setCopied(true);
    toast.success("Link copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this file permanently?")) return;
    try {
      await api.delete(`/files/${id}`);
      toast.success("File deleted");
      navigate("/dashboard");
    } catch {
      toast.error("Failed to delete file");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-void flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const typeInfo = getFileTypeInfo(file.mimeType);
  const Icon = iconMap[typeInfo.icon] || File;

  return (
    <div className="min-h-screen bg-void gradient-mesh">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <div className="grid md:grid-cols-5 gap-6">
          {/* Left - Preview */}
          <div className="md:col-span-3 space-y-4">
            {/* Preview card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl overflow-hidden border border-border">
              {isImageFile(file.mimeType) ? (
                <img src={file.fileUrl} alt={file.displayName} className="w-full max-h-96 object-contain bg-void/50" />
              ) : isPdfFile(file.mimeType) ? (
                <iframe src={file.fileUrl} title={file.displayName} className="w-full h-96" />
              ) : (
                <div className="h-64 flex flex-col items-center justify-center gap-4">
                  <div className={`w-20 h-20 rounded-2xl bg-void flex items-center justify-center ${typeInfo.color}`}>
                    <Icon className="w-10 h-10" />
                  </div>
                  <p className="text-slate-500 text-sm">Preview not available</p>
                </div>
              )}
            </motion.div>

            {/* File info */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-6 border border-border">
              <h1 className="font-display text-2xl font-bold text-white mb-1">{file.displayName}</h1>
              <p className="text-slate-500 text-sm mb-4">{file.originalName}</p>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Size", value: formatBytes(file.size) },
                  { label: "Type", value: typeInfo.label },
                  { label: "Uploaded", value: formatDatetime(file.createdAt) },
                  { label: "Downloads", value: file.downloadCount || 0 },
                  { label: "Views", value: file.viewCount || 0 },
                  { label: "Status", value: file.isPublic ? "Public" : "Private" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-slate-500 text-xs mb-0.5">{label}</p>
                    <p className="text-white text-sm font-medium font-mono">{value}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 mt-6">
                <a
                  href={file.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-xl text-sm font-medium transition-all shadow-glow-sm"
                >
                  <Download className="w-4 h-4" /> Download
                </a>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 px-4 py-2.5 text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 rounded-xl text-sm transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </div>

          {/* Right - Sharing */}
          <div className="md:col-span-2 space-y-4">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="glass rounded-2xl p-6 border border-border">
              <div className="flex items-center gap-2 mb-4">
                <Share2 className="w-5 h-5 text-accent" />
                <h2 className="font-display font-semibold text-white">Sharing</h2>
              </div>

              {shareUrl ? (
                <div className="space-y-4">
                  {/* Status */}
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${file.isPublic ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-rose-500/10 border border-rose-500/20"}`}>
                    {file.isPublic ? <Globe className="w-4 h-4 text-emerald-400" /> : <Lock className="w-4 h-4 text-rose-400" />}
                    <span className={`text-sm ${file.isPublic ? "text-emerald-400" : "text-rose-400"}`}>
                      {file.isPublic ? "Public – anyone with link" : "Private"}
                    </span>
                  </div>

                  {/* URL */}
                  <div>
                    <p className="text-slate-500 text-xs mb-2">Share Link</p>
                    <div className="flex gap-2">
                      <input
                        readOnly
                        value={shareUrl}
                        className="flex-1 bg-void border border-border rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none truncate"
                      />
                      <button onClick={handleCopy} className={`p-2 rounded-xl transition-all ${copied ? "bg-emerald-500/20 text-emerald-400" : "bg-accent/20 hover:bg-accent/30 text-accent"}`}>
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {file.expiresAt && (
                    <div className="flex items-center gap-2 text-amber-400 text-xs">
                      <Calendar className="w-3.5 h-3.5" />
                      Expires {formatDatetime(file.expiresAt)}
                    </div>
                  )}

                  <button onClick={handleRevokeShare} className="w-full py-2.5 text-rose-400 hover:bg-rose-500/10 border border-rose-500/20 rounded-xl text-sm transition-all">
                    Revoke Link
                  </button>
                </div>
              ) : (
                <div>
                  {!showShareForm ? (
                    <div className="text-center py-6">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-3">
                        <Link2 className="w-6 h-6 text-accent" />
                      </div>
                      <p className="text-slate-400 text-sm mb-4">This file is not shared yet</p>
                      <button
                        onClick={() => setShowShareForm(true)}
                        className="w-full py-2.5 bg-accent hover:bg-accent-hover text-white rounded-xl text-sm font-medium transition-all shadow-glow-sm"
                      >
                        Create Share Link
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Visibility */}
                      <div>
                        <label className="text-slate-400 text-xs block mb-2">Visibility</label>
                        <div className="flex gap-2">
                          {[{ label: "Public", val: true, icon: Globe }, { label: "Private", val: false, icon: Lock }].map(({ label, val, icon: Ic }) => (
                            <button
                              key={label}
                              onClick={() => setShareForm({ ...shareForm, isPublic: val })}
                              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-sm transition-all ${shareForm.isPublic === val ? "bg-accent text-white" : "text-slate-400 border border-border hover:border-accent/30"}`}
                            >
                              <Ic className="w-3.5 h-3.5" /> {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Password */}
                      <div>
                        <label className="text-slate-400 text-xs block mb-2">Password (optional)</label>
                        <div className="relative">
                          <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                          <input
                            type="password"
                            value={shareForm.password}
                            onChange={(e) => setShareForm({ ...shareForm, password: e.target.value })}
                            placeholder="Set a password..."
                            className="w-full bg-void border border-border rounded-xl pl-9 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-accent/50"
                          />
                        </div>
                      </div>

                      {/* Expiry */}
                      <div>
                        <label className="text-slate-400 text-xs block mb-2">Expires at (optional)</label>
                        <input
                          type="datetime-local"
                          value={shareForm.expiresAt}
                          onChange={(e) => setShareForm({ ...shareForm, expiresAt: e.target.value })}
                          min={new Date().toISOString().slice(0, 16)}
                          className="w-full bg-void border border-border rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-accent/50"
                        />
                      </div>

                      <div className="flex gap-2">
                        <button onClick={() => setShowShareForm(false)} className="flex-1 py-2.5 text-slate-400 border border-border rounded-xl text-sm hover:text-white transition-colors">
                          Cancel
                        </button>
                        <button
                          onClick={handleShare}
                          disabled={sharing}
                          className="flex-1 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-xl text-sm font-medium transition-all disabled:opacity-50"
                        >
                          {sharing ? "Creating..." : "Create Link"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
