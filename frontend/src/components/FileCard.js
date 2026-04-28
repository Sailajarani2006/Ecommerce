import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Image, FileText, Video, Music, Archive, File, Table,
  MoreVertical, Download, Trash2, Share2, Edit3, Link,
} from "lucide-react";
import { formatBytes, formatDate, getFileTypeInfo } from "../utils/fileHelpers";

const iconMap = { image: Image, "file-text": FileText, video: Video, music: Music, archive: Archive, table: Table, "file-code": FileText, file: File };

export default function FileCard({ file, onDelete, onRename, view = "grid" }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const typeInfo = getFileTypeInfo(file.mimeType);
  const Icon = iconMap[typeInfo.icon] || File;

  const handleDelete = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    onDelete(file._id, file.displayName);
  };

  const handleRename = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    onRename(file);
  };

  const handleDownload = (e) => {
    e.stopPropagation();
    setMenuOpen(false);
    window.open(file.fileUrl, "_blank");
  };

  if (view === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass rounded-xl p-4 flex items-center gap-4 card-hover cursor-pointer border border-border"
        onClick={() => navigate(`/files/${file._id}`)}
      >
        <div className={`w-10 h-10 rounded-xl bg-void flex items-center justify-center flex-shrink-0 ${typeInfo.color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-medium truncate">{file.displayName}</p>
          <p className="text-slate-500 text-xs mt-0.5">{file.originalName}</p>
        </div>
        <div className="hidden sm:flex items-center gap-6 text-slate-500 text-sm">
          <span className="font-mono text-xs">{formatBytes(file.size)}</span>
          <span>{formatDate(file.createdAt)}</span>
          {file.isPublic && (
            <span className="flex items-center gap-1 text-accent text-xs">
              <Link className="w-3 h-3" /> Shared
            </span>
          )}
        </div>
        <div className="relative">
          <button
            onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-400 hover:text-white"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          {menuOpen && <DropMenu onDelete={handleDelete} onRename={handleRename} onDownload={handleDownload} onClose={() => setMenuOpen(false)} onShare={() => { navigate(`/files/${file._id}`); }} />}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass rounded-2xl overflow-hidden card-hover cursor-pointer border border-border group"
      onClick={() => navigate(`/files/${file._id}`)}
    >
      {/* Preview */}
      <div className="h-36 bg-void/60 flex items-center justify-center relative overflow-hidden">
        {file.mimeType?.startsWith("image/") ? (
          <img src={file.fileUrl} alt={file.displayName} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
        ) : (
          <div className={`${typeInfo.color} opacity-60 group-hover:opacity-100 transition-opacity`}>
            <Icon className="w-14 h-14" />
          </div>
        )}
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-void/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
          <button onClick={handleDownload} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors" title="Download">
            <Download className="w-4 h-4 text-white" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); navigate(`/files/${file._id}`); }} className="p-2 bg-accent/20 hover:bg-accent/30 rounded-xl transition-colors" title="Share">
            <Share2 className="w-4 h-4 text-accent" />
          </button>
        </div>
        {file.isPublic && (
          <div className="absolute top-2 right-2 px-2 py-0.5 bg-accent/20 rounded-full flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-accent rounded-full" />
            <span className="text-accent text-xs">Shared</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-white font-medium truncate text-sm">{file.displayName}</p>
            <p className="text-slate-500 text-xs mt-1 flex items-center gap-2">
              <span className="font-mono">{formatBytes(file.size)}</span>
              <span>•</span>
              <span>{formatDate(file.createdAt)}</span>
            </p>
          </div>
          <div className="relative flex-shrink-0">
            <button
              onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
              className="p-1.5 hover:bg-white/5 rounded-lg transition-colors text-slate-500 hover:text-white"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {menuOpen && <DropMenu onDelete={handleDelete} onRename={handleRename} onDownload={handleDownload} onClose={() => setMenuOpen(false)} onShare={() => { navigate(`/files/${file._id}`); }} />}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function DropMenu({ onDelete, onRename, onDownload, onShare, onClose }) {
  return (
    <>
      <div className="fixed inset-0 z-10" onClick={(e) => { e.stopPropagation(); onClose(); }} />
      <div className="absolute right-0 top-full mt-1 w-44 glass-strong rounded-xl border border-border shadow-card z-20 py-1 overflow-hidden">
        {[
          { label: "Download", icon: Download, action: onDownload },
          { label: "Share / Details", icon: Share2, action: onShare },
          { label: "Rename", icon: Edit3, action: onRename },
          { label: "Delete", icon: Trash2, action: onDelete, danger: true },
        ].map(({ label, icon: Icon, action, danger }) => (
          <button
            key={label}
            onClick={action}
            className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
              danger ? "text-rose-400 hover:bg-rose-500/10" : "text-slate-300 hover:bg-white/5"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
