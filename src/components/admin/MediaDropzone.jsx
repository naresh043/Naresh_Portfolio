import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Loader2, X, FileText } from "lucide-react";
import { toast } from "sonner";
import { uploadMediaFile } from "../../services/api";
import { getSafeHref } from "../../utils/safeUrl";

export default function MediaDropzone({
  folder = "general",
  acceptType = "image", // "image" | "pdf"
  value = "",
  onUploaded,
  onClear,
  label = "Upload Media",
}) {
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setUploading(true);
      try {
        const res = await uploadMediaFile(file, folder);
        onUploaded({ url: res.url, publicId: res.publicId });
        toast.success("Uploaded to Cloudinary");
      } catch (err) {
        toast.error(err.response?.data?.message || "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [folder, onUploaded]
  );

  const accept =
    acceptType === "pdf"
      ? { "application/pdf": [".pdf"] }
      : {
          "image/jpeg": [".jpg", ".jpeg"],
          "image/png": [".png"],
          "image/webp": [".webp"],
        };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple: false,
    disabled: uploading,
  });

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-mono-code text-[11px] text-[#EAE4D5]/70 uppercase">
          {label}
        </span>
        {value && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="font-mono-code inline-flex items-center gap-1 text-[10px] text-rose-400 uppercase hover:underline"
          >
            <X className="h-3 w-3" /> Remove
          </button>
        )}
      </div>

      <div
        {...getRootProps()}
        className={`cursor-pointer border border-dashed p-4 text-center transition ${
          isDragActive
            ? "border-[#E8470A] bg-[#E8470A]/10"
            : "border-white/20 bg-white/[0.02] hover:border-[#E8470A]/60"
        }`}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <div className="flex items-center justify-center gap-2 py-2 text-xs text-[#E8470A]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Uploading to Cloudinary...
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 py-1">
            <UploadCloud className="h-5 w-5 text-[#E8470A]" />
            <p className="text-xs text-[#EAE4D5]/75">
              {isDragActive
                ? "Drop file here..."
                : `Drag & drop ${acceptType === "pdf" ? "PDF" : "JPG / PNG / WebP"} or click to browse`}
            </p>
          </div>
        )}
      </div>

      {value && getSafeHref(value) && (
        <div className="border border-white/10 bg-black/40 p-2">
          {acceptType === "pdf" ? (
            <a
              href={getSafeHref(value)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code flex items-center gap-2 text-xs text-[#E8470A] hover:underline"
            >
              <FileText className="h-4 w-4" />
              <span className="truncate">{value}</span>
            </a>
          ) : (
            <img
              src={getSafeHref(value)}
              alt="Uploaded preview"
              className="h-28 w-full object-contain"
            />
          )}
        </div>
      )}
    </div>
  );
}
