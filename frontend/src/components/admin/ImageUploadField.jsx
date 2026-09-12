import { useRef, useState } from "react";
import { ImageOff, Link as LinkIcon, UploadCloud, X, Loader2 } from "lucide-react";
import { adminApi } from "../../services/api";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

/**
 * Two ways to set an image: upload a file (goes to Express -> Apps Script ->
 * Google Drive, returns a public URL) or paste an external URL directly.
 * Either way, `value` ends up holding a plain URL string — that's all the
 * rest of the app (and the Google Sheet) ever stores.
 */
export default function ImageUploadField({ label = "Image", value, onChange, category }) {
  const [mode, setMode] = useState("upload");
  const [broken, setBroken] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    setError("");
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only JPG, PNG, or WEBP images are allowed.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError("Image must be 5MB or smaller.");
      return;
    }
    setUploading(true);
    setProgress(0);
    setBroken(false);
    try {
      const res = await adminApi.uploadImage(file, category, setProgress);
      onChange(res.data.url);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="label mb-0">{label}</label>
        <div className="flex rounded-lg bg-navy-50 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setMode("upload")}
            className={`rounded-md px-2.5 py-1 transition-colors ${mode === "upload" ? "bg-white text-navy-800 shadow-sm" : "text-navy-500"}`}
          >
            Upload
          </button>
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`rounded-md px-2.5 py-1 transition-colors ${mode === "url" ? "bg-white text-navy-800 shadow-sm" : "text-navy-500"}`}
          >
            Paste URL
          </button>
        </div>
      </div>

      {mode === "upload" ? (
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-navy-200 bg-navy-50/50 px-4 py-3 text-sm font-medium text-navy-600 hover:border-royal-400 hover:text-royal-500 disabled:opacity-60"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Uploading... {progress}%
              </>
            ) : (
              <>
                <UploadCloud className="h-4 w-4" /> {value ? "Replace image" : "Choose an image to upload"}
              </>
            )}
          </button>
          <p className="mt-1.5 text-xs text-slate-500">JPG, PNG, or WEBP — up to 5MB. Uploaded to Google Drive automatically.</p>
        </div>
      ) : (
        <div className="relative">
          <LinkIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="url"
            value={value || ""}
            onChange={(e) => {
              setBroken(false);
              onChange(e.target.value);
            }}
            className="input pl-10"
            placeholder="https://... any public image URL"
          />
        </div>
      )}

      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}

      {value && (
        <div className="relative mt-3 flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5">
          {broken ? (
            <div className="flex flex-col items-center gap-1.5 text-slate-500">
              <ImageOff className="h-6 w-6" />
              <span className="text-xs">Couldn't load this image</span>
            </div>
          ) : (
            <img src={value} alt="Preview" className="h-full w-full object-cover" onError={() => setBroken(true)} />
          )}
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2 top-2 rounded-full bg-ink-950/70 p-1 text-slate-300 hover:bg-ink-950 hover:text-white"
            aria-label="Remove image"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
