import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Loader2, X, FileText } from "lucide-react";
import { toast } from "sonner";
import { formatApiError, uploadMediaFile } from "../../services/api";
import { getSafeHref } from "../../utils/safeUrl";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // Matches server Multer 10 MB limit

export default function MediaDropzone({
  folder = "general",
  acceptType = "image", // "image" | "pdf"
  value = "",
  onUploaded,
  onClear,
  label = "Upload Media",
}) {
  const [uploading, setUploading] = useState(false);
  const [brokenUrl, setBrokenUrl] = useState("");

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
        toast.error(formatApiError(err, "Upload failed"));
      } finally {
        setUploading(false);
      }
    },
    [folder, onUploaded]
  );

  const onDropRejected = useCallback(
    (rejections) => {
      const firstErr = rejections?.[0]?.errors?.[0];
      if (firstErr?.code === "file-too-large") {
        toast.error("File exceeds the 10 MB upload limit.");
      } else if (firstErr?.code === "file-invalid-type") {
        toast.error(
          acceptType === "pdf"
            ? "Unsupported file type. Upload a PDF file."
            : "Unsupported file type. Upload JPG, PNG, or WebP."
        );
      } else {
        toast.error(firstErr?.message || "Selected file was rejected.");
      }
    },
    [acceptType]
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
    onDropRejected,
    accept,
    maxSize: MAX_FILE_BYTES,
    multiple: false,
    disabled: uploading,
  });

  const safeValue = value ? getSafeHref(value) : "";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-mono-code text-[11px] text-[#EAE4D5]/70 uppercase">
          {label}
        </span>
        {value && onClear && (
          <button
            type="button"
            disabled={uploading}
            onClick={onClear}
            className="font-mono-code inline-flex items-center gap-1 text-[10px] text-rose-400 uppercase hover:underline disabled:opacity-50"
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
        } ${uploading ? "cursor-not-allowed opacity-70" : ""}`}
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
                : `Drag & drop ${acceptType === "pdf" ? "PDF" : "JPG / PNG / WebP"} (max 10 MB) or click to browse`}
            </p>
          </div>
        )}
      </div>

      {safeValue && (
        <div className="border border-white/10 bg-black/40 p-2">
          {acceptType === "pdf" ? (
            <a
              href={safeValue}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-code flex items-center gap-2 text-xs text-[#E8470A] hover:underline"
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span className="truncate">{value}</span>
            </a>
          ) : brokenUrl === safeValue ? (
            <p className="py-4 text-center font-mono-code text-[11px] text-[#EAE4D5]/60">
              Preview unavailable — verify image URL.
            </p>
          ) : (
            <img
              src={safeValue}
              alt="Uploaded preview"
              onError={() => setBrokenUrl(safeValue)}
              className="h-28 w-full object-contain"
            />
          )}
        </div>
      )}
    </div>
  );
}
