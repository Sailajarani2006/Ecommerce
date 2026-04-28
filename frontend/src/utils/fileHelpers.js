export const formatBytes = (bytes) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
};

export const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const formatDatetime = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const getFileTypeInfo = (mimeType) => {
  if (!mimeType) return { icon: "file", color: "text-slate-400", label: "File" };

  if (mimeType.startsWith("image/"))
    return { icon: "image", color: "text-emerald-400", label: "Image" };
  if (mimeType === "application/pdf")
    return { icon: "file-text", color: "text-red-400", label: "PDF" };
  if (mimeType.includes("word") || mimeType.includes("document"))
    return { icon: "file-text", color: "text-blue-400", label: "Document" };
  if (mimeType.includes("sheet") || mimeType.includes("excel") || mimeType.includes("csv"))
    return { icon: "table", color: "text-green-400", label: "Spreadsheet" };
  if (mimeType.includes("presentation") || mimeType.includes("powerpoint"))
    return { icon: "presentation", color: "text-orange-400", label: "Presentation" };
  if (mimeType.startsWith("video/"))
    return { icon: "video", color: "text-purple-400", label: "Video" };
  if (mimeType.startsWith("audio/"))
    return { icon: "music", color: "text-amber-400", label: "Audio" };
  if (mimeType.includes("zip") || mimeType.includes("archive"))
    return { icon: "archive", color: "text-yellow-400", label: "Archive" };
  if (mimeType.startsWith("text/"))
    return { icon: "file-code", color: "text-cyan-400", label: "Text" };

  return { icon: "file", color: "text-slate-400", label: "File" };
};

export const isImageFile = (mimeType) => mimeType?.startsWith("image/");
export const isPdfFile = (mimeType) => mimeType === "application/pdf";
export const isPreviewable = (mimeType) =>
  isImageFile(mimeType) || isPdfFile(mimeType);

export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement("textarea");
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    document.body.removeChild(el);
    return true;
  }
};
