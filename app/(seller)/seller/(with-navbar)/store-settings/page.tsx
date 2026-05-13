"use client";

import { useEffect, useState } from "react";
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
import { Save, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { useStore } from "@/hooks/use-store";

type StoreFormFields = {
  storeName: string;
  location: string;
  contactInfo: string;
  description: string;
};

type SaveStatus = "idle" | "saving" | "success" | "error";

export default function StoreSettingsPage() {
  const { store, loading, error: storeError } = useStore();

  const [form, setForm] = useState<StoreFormFields>({
    storeName: "",
    location: "",
    contactInfo: "",
    description: "",
  });

  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState("");

  // Pre-fill form once store data is loaded
  useEffect(() => {
    if (store) {
      setForm({
        storeName: store.storeName ?? "",
        location: store.location ?? "",
        contactInfo: store.contactInfo ?? "",
        description: store.description ?? "",
      });
    }
  }, [store]);

  const handleChange = (field: keyof StoreFormFields, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!store?.id) return;
    if (!form.storeName.trim()) {
      setSaveError("Store name is required.");
      setSaveStatus("error");
      return;
    }

    setSaveStatus("saving");
    setSaveError("");

    try {
      const res = await fetch(`/api/stores/${store.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: form.storeName.trim(),
          location: form.location.trim() || null,
          contactInfo: form.contactInfo.trim() || null,
          description: form.description.trim() || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update store");
      }

      setSaveStatus("success");
      // Reset success state after 3 seconds
      setTimeout(() => setSaveStatus("idle"), 3000);
    } catch (err: any) {
      setSaveError(err.message ?? "Something went wrong. Please try again.");
      setSaveStatus("error");
    }
  };

  // ── Loading state ──────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  // ── Error / no store ───────────────────────────────────────────
  if (storeError || !store) {
    return (
      <div className="flex items-center gap-3 p-6 text-sm text-red-600 bg-red-50 rounded-lg border border-red-200">
        <AlertCircle className="w-4 h-4 shrink-0" />
        {storeError || "Store not found."}
      </div>
    );
  }

  // ── Main form ──────────────────────────────────────────────────
  return (
    <div className="space-y-6 p-6 max-w-2xl mx-auto w-full">
      <Card className="border border-gray-200 rounded-lg shadow-sm">
        <CardHeader className="px-6 pt-6 pb-4">
          <CardTitle className="text-lg font-semibold text-gray-900">
            Store Information
          </CardTitle>
          <CardDescription className="text-sm text-gray-500">
            Update your store&apos;s public details
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 pb-6 space-y-5">
          {/* Store Name */}
          <div>
            <Label
              htmlFor="store-name"
              className="text-sm font-medium text-gray-900"
            >
              Store name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="store-name"
              value={form.storeName}
              onChange={(e) => handleChange("storeName", e.target.value)}
              className="mt-2 border-gray-300"
              placeholder="My Store"
            />
          </div>

          {/* Location */}
          <div>
            <Label
              htmlFor="location"
              className="text-sm font-medium text-gray-900"
            >
              Location{" "}
              <span className="text-gray-400 font-normal">(optional)</span>
            </Label>
            <Input
              id="location"
              value={form.location}
              onChange={(e) => handleChange("location", e.target.value)}
              className="mt-2 border-gray-300"
              placeholder="Nairobi, Kenya"
            />
          </div>

          {/* Contact Info */}
          <div>
            <Label
              htmlFor="contact"
              className="text-sm font-medium text-gray-900"
            >
              Contact info{" "}
              <span className="text-gray-400 font-normal">(optional)</span>
            </Label>
            <Input
              id="contact"
              value={form.contactInfo}
              onChange={(e) => handleChange("contactInfo", e.target.value)}
              className="mt-2 border-gray-300"
              placeholder="+254 700 000000"
            />
          </div>

          {/* Description */}
          <div>
            <Label
              htmlFor="description"
              className="text-sm font-medium text-gray-900"
            >
              Description{" "}
              <span className="text-gray-400 font-normal">(optional)</span>
            </Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Tell customers about your store..."
              className="mt-2 border-gray-300 min-h-24 resize-none"
            />
          </div>
        </CardContent>
      </Card>

      {/* Feedback messages */}
      {saveStatus === "error" && (
        <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {saveError}
        </div>
      )}

      {saveStatus === "success" && (
        <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Store updated successfully.
        </div>
      )}

      {/* Save button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={saveStatus === "saving"}
          className="bg-primaryGreen hover:bg-primaryGreen/90 text-white flex items-center gap-2"
        >
          {saveStatus === "saving" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saveStatus === "saving" ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}
