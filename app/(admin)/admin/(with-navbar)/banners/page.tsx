"use client";

import { useEffect, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit2,
  ExternalLink,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type BannerStatus = "ACTIVE" | "INACTIVE" | "SCHEDULED";

type Banner = {
  id: string;
  title: string;
  description?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  status: BannerStatus;
  orderIndex: number;
  startDate?: string | null;
  endDate?: string | null;
  createdAt: string;
  updatedAt: string;
};

type BannerFormFields = {
  title: string;
  description: string;
  linkUrl: string;
  status: BannerStatus;
  orderIndex: string;
  startDate: string;
  endDate: string;
  image: File | null;
};

type SaveStatus = "idle" | "saving" | "success" | "error";
type DeleteStatus = "idle" | "deleting" | "confirm";

const EMPTY_FORM: BannerFormFields = {
  title: "",
  description: "",
  linkUrl: "",
  status: "INACTIVE",
  orderIndex: "0",
  startDate: "",
  endDate: "",
  image: null,
};

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: BannerStatus }) {
  const map: Record<BannerStatus, { label: string; className: string }> = {
    ACTIVE: {
      label: "Active",
      className: "bg-green-100 text-green-700 border border-green-200",
    },
    INACTIVE: {
      label: "Inactive",
      className: "bg-gray-100 text-gray-500 border border-gray-200",
    },
    SCHEDULED: {
      label: "Scheduled",
      className: "bg-blue-100 text-blue-700 border border-blue-200",
    },
  };
  const { label, className } = map[status];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}

// ─── Feedback banner ──────────────────────────────────────────────────────────

function Feedback({
  status,
  error,
}: {
  status: SaveStatus;
  error: string;
}) {
  if (status === "error") {
    return (
      <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
        <AlertCircle className="w-4 h-4 shrink-0" />
        {error}
      </div>
    );
  }
  if (status === "success") {
    return (
      <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        Saved successfully.
      </div>
    );
  }
  return null;
}

// ─── Banner Form (shared for create + edit) ───────────────────────────────────

function BannerForm({
  initial,
  onSubmit,
  onCancel,
  saveStatus,
  saveError,
  isNew,
}: {
  initial: BannerFormFields;
  onSubmit: (fields: BannerFormFields) => void;
  onCancel: () => void;
  saveStatus: SaveStatus;
  saveError: string;
  isNew: boolean;
}) {
  const [form, setForm] = useState<BannerFormFields>(initial);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (field: keyof BannerFormFields, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleFile = (file: File | null) => {
    set("image", file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Image upload */}
      <div>
        <Label className="text-sm font-medium text-gray-900">
          {isNew ? (
            <>
              Image <span className="text-red-500">*</span>
            </>
          ) : (
            <>
              Image{" "}
              <span className="text-gray-400 font-normal">
                (leave empty to keep current)
              </span>
            </>
          )}
        </Label>
        <div
          className="mt-2 border-2 border-dashed border-gray-200 rounded-lg overflow-hidden cursor-pointer hover:border-primaryGreen/50 transition-colors"
          onClick={() => fileRef.current?.click()}
        >
          {preview || (!isNew && initial.image === null && /* show hint */ false) ? (
            <div className="relative group">
              <img
                src={preview!}
                alt="Preview"
                className="w-full h-40 object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white text-xs font-medium">
                  Click to change
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 text-gray-400 gap-2">
              <ImagePlus className="w-6 h-6" />
              <span className="text-xs">
                Click to upload (JPEG, PNG, GIF, WebP, MP4, WebM · max 10MB)
              </span>
            </div>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/apng,image/webp,video/mp4,video/webm"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />
        {form.image && (
          <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
            <span className="truncate max-w-xs">{form.image.name}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleFile(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
              className="text-gray-400 hover:text-red-500"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Title */}
      <div>
        <Label className="text-sm font-medium text-gray-900">
          Title <span className="text-red-500">*</span>
        </Label>
        <Input
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          className="mt-2 border-gray-300"
          placeholder="Summer Sale Banner"
        />
      </div>

      {/* Description */}
      <div>
        <Label className="text-sm font-medium text-gray-900">
          Description{" "}
          <span className="text-gray-400 font-normal">(optional)</span>
        </Label>
        <Textarea
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          className="mt-2 border-gray-300 min-h-20 resize-none"
          placeholder="Short description shown alongside the banner..."
        />
      </div>

      {/* Link URL */}
      <div>
        <Label className="text-sm font-medium text-gray-900">
          Link URL{" "}
          <span className="text-gray-400 font-normal">(optional)</span>
        </Label>
        <Input
          value={form.linkUrl}
          onChange={(e) => set("linkUrl", e.target.value)}
          className="mt-2 border-gray-300"
          placeholder="https://example.com/promo"
        />
      </div>

      {/* Status + Order */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-sm font-medium text-gray-900">Status</Label>
          <select
            value={form.status}
            onChange={(e) => set("status", e.target.value as BannerStatus)}
            className="mt-2 w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primaryGreen/30 focus:border-primaryGreen"
          >
            <option value="INACTIVE">Inactive</option>
            <option value="ACTIVE">Active</option>
            <option value="SCHEDULED">Scheduled</option>
          </select>
        </div>
        <div>
          <Label className="text-sm font-medium text-gray-900">
            Order index
          </Label>
          <Input
            type="number"
            min={0}
            value={form.orderIndex}
            onChange={(e) => set("orderIndex", e.target.value)}
            className="mt-2 border-gray-300"
            placeholder="0"
          />
        </div>
      </div>

      {/* Date range */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-sm font-medium text-gray-900">
            Start date{" "}
            <span className="text-gray-400 font-normal">(optional)</span>
          </Label>
          <Input
            type="datetime-local"
            value={form.startDate}
            onChange={(e) => set("startDate", e.target.value)}
            className="mt-2 border-gray-300"
          />
        </div>
        <div>
          <Label className="text-sm font-medium text-gray-900">
            End date{" "}
            <span className="text-gray-400 font-normal">(optional)</span>
          </Label>
          <Input
            type="datetime-local"
            value={form.endDate}
            onChange={(e) => set("endDate", e.target.value)}
            className="mt-2 border-gray-300"
          />
        </div>
      </div>

      <Feedback status={saveStatus} error={saveError} />

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={saveStatus === "saving"}
          className="border-gray-300 text-gray-700"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => onSubmit(form)}
          disabled={saveStatus === "saving"}
          className="bg-primaryGreen hover:bg-primaryGreen/90 text-white flex items-center gap-2"
        >
          {saveStatus === "saving" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saveStatus === "saving" ? "Saving…" : isNew ? "Create banner" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}

// ─── Single banner row / detail card ─────────────────────────────────────────

function BannerCard({
  banner,
  onUpdated,
  onDeleted,
}: {
  banner: Banner;
  onUpdated: (b: Banner) => void;
  onDeleted: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState<DeleteStatus>("idle");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState("");

  const handleSave = async (fields: BannerFormFields) => {
    if (!fields.title.trim()) {
      setSaveError("Title is required.");
      setSaveStatus("error");
      return;
    }

    setSaveStatus("saving");
    setSaveError("");

    try {
      // Use PUT (multipart) when there's a new image, PATCH (JSON) otherwise
      let res: Response;

      if (fields.image) {
        const fd = new FormData();
        fd.append("image", fields.image);
        fd.append("title", fields.title.trim());
        fd.append("description", fields.description.trim());
        fd.append("linkUrl", fields.linkUrl.trim());
        fd.append("status", fields.status);
        fd.append("orderIndex", fields.orderIndex);
        if (fields.startDate) fd.append("startDate", new Date(fields.startDate).toISOString());
        if (fields.endDate) fd.append("endDate", new Date(fields.endDate).toISOString());

        res = await fetch(`/api/banners/${banner.id}`, {
          method: "PUT",
          body: fd,
        });
      } else {
        res = await fetch(`/api/banners/${banner.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: fields.title.trim(),
            description: fields.description.trim() || null,
            linkUrl: fields.linkUrl.trim() || null,
            status: fields.status,
            orderIndex: parseInt(fields.orderIndex) || 0,
            startDate: fields.startDate
              ? new Date(fields.startDate).toISOString()
              : null,
            endDate: fields.endDate
              ? new Date(fields.endDate).toISOString()
              : null,
          }),
        });
      }

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update banner");
      }

      const data = await res.json();
      onUpdated(data.data);
      setSaveStatus("success");
      setTimeout(() => {
        setSaveStatus("idle");
        setEditing(false);
      }, 1200);
    } catch (err: any) {
      setSaveError(err.message ?? "Something went wrong.");
      setSaveStatus("error");
    }
  };

  const handleDelete = async () => {
    if (deleteStatus === "idle") {
      setDeleteStatus("confirm");
      return;
    }

    setDeleteStatus("deleting");
    try {
      const res = await fetch(`/api/banners/${banner.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete banner");
      }
      onDeleted(banner.id);
    } catch (err: any) {
      // Reset and surface error via a simple alert for brevity
      setDeleteStatus("idle");
      alert(err.message ?? "Could not delete banner.");
    }
  };

  const initialFields: BannerFormFields = {
    title: banner.title,
    description: banner.description ?? "",
    linkUrl: banner.linkUrl ?? "",
    status: banner.status,
    orderIndex: String(banner.orderIndex),
    startDate: banner.startDate
      ? new Date(banner.startDate).toISOString().slice(0, 16)
      : "",
    endDate: banner.endDate
      ? new Date(banner.endDate).toISOString().slice(0, 16)
      : "",
    image: null,
  };

  return (
    <Card className="border border-gray-200 rounded-lg shadow-sm overflow-hidden">
      {/* Header row */}
      <div className="flex items-center gap-4 px-5 py-4">
        {/* Thumbnail */}
        <div className="w-20 h-14 rounded-md overflow-hidden bg-gray-100 shrink-0">
          <img
            src={banner.imageUrl}
            alt={banner.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-gray-900 truncate">
              {banner.title}
            </span>
            <StatusBadge status={banner.status} />
          </div>
          <div className="mt-0.5 flex items-center gap-3 text-xs text-gray-400">
            <span>Order: {banner.orderIndex}</span>
            {banner.linkUrl && (
              <a
                href={banner.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 hover:text-primaryGreen truncate max-w-[180px]"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="w-3 h-3" />
                {banner.linkUrl}
              </a>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {deleteStatus === "confirm" ? (
            <>
              <span className="text-xs text-red-600 font-medium">
                Delete?
              </span>
              <Button
                size="sm"
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteStatus === "confirm"} 
                className="h-8 text-xs"
              >
                {deleteStatus === "confirm" || deleteStatus === "deleting" ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  "Yes, delete"
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDeleteStatus("idle")}
                className="h-8 text-xs border-gray-300"
              >
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditing(true);
                  setExpanded(true);
                }}
                className="h-8 border-gray-300 text-gray-700 hover:text-primaryGreen hover:border-primaryGreen gap-1.5"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleDelete}
                disabled={deleteStatus === "deleting"}
                className="h-8 border-gray-300 text-gray-700 hover:text-red-600 hover:border-red-300"
              >
                {deleteStatus === "deleting" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
              </Button>
            </>
          )}

          {/* Expand toggle */}
          <button
            onClick={() => {
              setExpanded((v) => !v);
              if (expanded) setEditing(false);
            }}
            className="p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded area: detail or edit form */}
      {expanded && (
        <div className="border-t border-gray-100 px-5 py-5 bg-gray-50/50">
          {editing ? (
            <BannerForm
              initial={initialFields}
              onSubmit={handleSave}
              onCancel={() => {
                setEditing(false);
                setSaveStatus("idle");
                setSaveError("");
              }}
              saveStatus={saveStatus}
              saveError={saveError}
              isNew={false}
            />
          ) : (
            <div className="space-y-3 text-sm text-gray-700">
              {/* Full image */}
              <img
                src={banner.imageUrl}
                alt={banner.title}
                className="w-full max-h-56 object-cover rounded-lg"
              />

              {banner.description && (
                <p className="text-gray-600">{banner.description}</p>
              )}

              <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-gray-500 mt-2">
                {banner.startDate && (
                  <>
                    <span className="font-medium text-gray-700">
                      Start date
                    </span>
                    <span>
                      {new Date(banner.startDate).toLocaleString()}
                    </span>
                  </>
                )}
                {banner.endDate && (
                  <>
                    <span className="font-medium text-gray-700">End date</span>
                    <span>{new Date(banner.endDate).toLocaleString()}</span>
                  </>
                )}
                <span className="font-medium text-gray-700">Created</span>
                <span>{new Date(banner.createdAt).toLocaleString()}</span>
                <span className="font-medium text-gray-700">Updated</span>
                <span>{new Date(banner.updatedAt).toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

// ─── Create drawer / inline form ─────────────────────────────────────────────

function CreateBannerCard({ onCreated }: { onCreated: (b: Banner) => void }) {
  const [open, setOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState("");

  const handleCreate = async (fields: BannerFormFields) => {
    if (!fields.title.trim()) {
      setSaveError("Title is required.");
      setSaveStatus("error");
      return;
    }
    if (!fields.image) {
      setSaveError("An image is required.");
      setSaveStatus("error");
      return;
    }

    setSaveStatus("saving");
    setSaveError("");

    try {
      const fd = new FormData();
      fd.append("image", fields.image);
      fd.append("title", fields.title.trim());
      fd.append("description", fields.description.trim());
      fd.append("linkUrl", fields.linkUrl.trim());
      fd.append("status", fields.status);
      fd.append("orderIndex", fields.orderIndex);
      if (fields.startDate)
        fd.append("startDate", new Date(fields.startDate).toISOString());
      if (fields.endDate)
        fd.append("endDate", new Date(fields.endDate).toISOString());

      const res = await fetch("/api/banners", {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create banner");
      }

      const data = await res.json();
      onCreated(data.data);
      setSaveStatus("success");
      setTimeout(() => {
        setSaveStatus("idle");
        setOpen(false);
      }, 1200);
    } catch (err: any) {
      setSaveError(err.message ?? "Something went wrong.");
      setSaveStatus("error");
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-lg py-5 text-sm text-gray-400 hover:border-primaryGreen/50 hover:text-primaryGreen transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add new banner
      </button>
    );
  }

  return (
    <Card className="border border-primaryGreen/30 rounded-lg shadow-sm">
      <CardHeader className="px-6 pt-5 pb-4">
        <CardTitle className="text-base font-semibold text-gray-900">
          New banner
        </CardTitle>
        <CardDescription className="text-sm text-gray-500">
          Fill in the details below to create a new banner.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <BannerForm
          initial={EMPTY_FORM}
          onSubmit={handleCreate}
          onCancel={() => {
            setOpen(false);
            setSaveStatus("idle");
            setSaveError("");
          }}
          saveStatus={saveStatus}
          saveError={saveError}
          isNew
        />
      </CardContent>
    </Card>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/banners");
        if (!res.ok) throw new Error("Failed to load banners");
        const data = await res.json();
        setBanners(data.data ?? []);
      } catch (err: any) {
        setFetchError(err.message ?? "Something went wrong.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleCreated = (banner: Banner) =>
    setBanners((prev) =>
      [...prev, banner].sort((a, b) => a.orderIndex - b.orderIndex),
    );

  const handleUpdated = (updated: Banner) =>
    setBanners((prev) =>
      prev
        .map((b) => (b.id === updated.id ? updated : b))
        .sort((a, b) => a.orderIndex - b.orderIndex),
    );

  const handleDeleted = (id: string) =>
    setBanners((prev) => prev.filter((b) => b.id !== id));

  // ── Loading ────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  // ── Fetch error ────────────────────────────────────────────────
  if (fetchError) {
    return (
      <div className="flex items-center gap-3 p-6 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">
        <AlertCircle className="w-4 h-4 shrink-0" />
        {fetchError}
      </div>
    );
  }

  // ── Main ───────────────────────────────────────────────────────
  return (
    <div className="space-y-6 p-6 max-w-3xl mx-auto w-full">
      {/* Page header */}
      <Card className="border border-gray-200 rounded-lg shadow-sm">
        <CardHeader className="px-6 pt-6 pb-4">
          <CardTitle className="text-lg font-semibold text-gray-900">
            Banners
          </CardTitle>
          <CardDescription className="text-sm text-gray-500">
            Manage the promotional banners shown in your store.{" "}
            {banners.length > 0 && (
              <span className="font-medium text-gray-700">
                {banners.length} banner{banners.length !== 1 ? "s" : ""}
              </span>
            )}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Banner list */}
      {banners.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">
          No banners yet. Create one below.
        </p>
      ) : (
        <div className="space-y-3">
          {banners.map((banner) => (
            <BannerCard
              key={banner.id}
              banner={banner}
              onUpdated={handleUpdated}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      )}

      {/* Create new */}
      <CreateBannerCard onCreated={handleCreated} />
    </div>
  );
}
