"use client";

import { cn } from "@/lib/utils";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FaTimes,
  FaPlus,
  FaTrashAlt,
  FaEdit,
  FaCircle,
  FaDotCircle,
  FaSpinner,
} from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/lib/frontend/store";
import { closeCategoryModal } from "@/lib/frontend/features/modals/categoryModalSlice";
import { toast } from "@/hooks/use-toast";
import { FlatCategory } from "@/app/types/category-admin-types";
// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ParentOption {
  id: string;
  label: string;
}

interface CategoryModalsProps {
  onMutated?: () => void;
  flatCategories?: FlatCategory[];
  parentOptions?: ParentOption[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function CategoryModals({
  onMutated,
  flatCategories = [],
  parentOptions = [],
}: CategoryModalsProps) {
  const dispatch = useDispatch();
  const { isOpen, modalType, selectedCategory } = useSelector(
    (state: RootState) => state.categoryModal,
  );

  // Add / Edit form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentCategoryId, setParentCategoryId] = useState<string>("");

  // Delete options
  const [deleteOption, setDeleteOption] = useState<
    "uncategorized" | "another" | "permanent"
  >("uncategorized");
  const [destinationCategoryId, setDestinationCategoryId] = useState("");

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  // Defaults from Redux (for edit pre-fill)
  const initialName = selectedCategory?.name ?? "";
  const initialDescription = selectedCategory?.description ?? "";
  const initialParentId = selectedCategory?.parentCategoryId ?? "";

  // ---------------------------------------------------------------------------
  // Close / reset
  // ---------------------------------------------------------------------------

  const handleClose = () => {
    if (isSubmitting) return;
    dispatch(closeCategoryModal());
    setName("");
    setDescription("");
    setParentCategoryId("");
    setDeleteOption("uncategorized");
    setDestinationCategoryId("");
    setFieldError(null);
  };

  // ---------------------------------------------------------------------------
  // Derived values
  // ---------------------------------------------------------------------------

  const resolvedName = (name.trim() || initialName).trim();
  const resolvedDescription = (description.trim() || initialDescription).trim();

  // Move-to targets: exclude the category being deleted and all its descendants
  const moveTargets = flatCategories.filter(
    (c) =>
      c.id !== selectedCategory?.id &&
      !c.ancestors.includes(selectedCategory?.id ?? ""),
  );

  // Edit: exclude self and all its descendants from parent dropdown
  const editParentOptions = parentOptions.filter((o) => {
    if (o.id === selectedCategory?.id) return false;
    const node = flatCategories.find((c) => c.id === o.id);
    return !node?.ancestors.includes(selectedCategory?.id ?? "");
  });

  // ---------------------------------------------------------------------------
  // API handlers
  // ---------------------------------------------------------------------------

  const handleAdd = async () => {
    if (!resolvedName) {
      setFieldError("Category name is required.");
      return;
    }
    setFieldError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryId: slugify(resolvedName),
          name: resolvedName,
          description: resolvedDescription || undefined,
          slug: slugify(resolvedName),
          parentCategoryId: parentCategoryId || undefined,
        }),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok)
        throw new Error(json?.message ?? "Failed to create category.");
      toast({
        title: "Category added",
        description: `"${resolvedName}" was created.`,
      });
      onMutated?.();
      handleClose();
    } catch (err: unknown) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!resolvedName) {
      setFieldError("Category name is required.");
      return;
    }
    setFieldError(null);
    setIsSubmitting(true);
    try {
      const body: Record<string, unknown> = {
        name: resolvedName,
        slug: slugify(resolvedName),
      };
      if (resolvedDescription) body.description = resolvedDescription;
      // Only send parentCategoryId if the user explicitly changed it via the dropdown
      if (parentCategoryId !== "") {
        body.parentCategoryId = parentCategoryId || null;
      }

      const res = await fetch(`/api/categories/${selectedCategory?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok)
        throw new Error(json?.message ?? "Failed to update category.");
      toast({
        title: "Category updated",
        description: `"${resolvedName}" was updated.`,
      });
      onMutated?.();
      handleClose();
    } catch (err: unknown) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (deleteOption === "another" && !destinationCategoryId) {
      setFieldError("Please select a destination category.");
      return;
    }
    setFieldError(null);
    setIsSubmitting(true);
    try {
      // Move products before deletion when required
      if (deleteOption === "another" || deleteOption === "uncategorized") {
        const moveRes = await fetch(
          `/api/categories/${selectedCategory?.id}/products/move`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              targetCategoryId:
                deleteOption === "another" ? destinationCategoryId : null,
            }),
          },
        );
        if (!moveRes.ok) {
          const json = (await moveRes.json().catch(() => ({}))) as {
            message?: string;
          };
          console.warn("Move products warning:", json?.message);
        }
      }

      const res = await fetch(`/api/categories/${selectedCategory?.id}`, {
        method: "DELETE",
      });
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok)
        throw new Error(json?.message ?? "Failed to delete category.");
      toast({
        title: "Category deleted",
        description: `"${selectedCategory?.name}" was removed.`,
      });
      onMutated?.();
      handleClose();
    } catch (err: unknown) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Shared style strings
  // ---------------------------------------------------------------------------

  const baseButtonClasses =
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 h-10 px-4 py-2";

  const selectClasses =
    "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm bg-white";

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[480px] p-0">
        {/* Header */}
        <DialogHeader className="p-6 pb-4 border-b relative">
          <DialogTitle className="text-lg font-semibold">
            {modalType === "add"
              ? "Add New Category"
              : modalType === "edit"
                ? "Edit Category"
                : "Delete Category"}
          </DialogTitle>
          <button
            className="absolute top-4 right-4 rounded-full h-10 w-10 hover:bg-gray-100"
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Close"
          >
            <FaTimes className="h-5 w-5" />
          </button>
        </DialogHeader>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* ADD ------------------------------------------------------------ */}
          {modalType === "add" && (
            <>
              <div>
                <Label htmlFor="name-add" className="text-sm font-medium">
                  Category Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name-add"
                  placeholder="e.g. Smartphones"
                  className={cn(
                    "mt-1",
                    fieldError && !resolvedName && "border-red-500",
                  )}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFieldError(null);
                  }}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="desc-add" className="text-sm font-medium">
                  Description (optional)
                </Label>
                <Textarea
                  id="desc-add"
                  placeholder="Short description"
                  className="mt-1 min-h-[80px]"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="parent-add" className="text-sm font-medium">
                  Parent Category (optional)
                </Label>
                <select
                  id="parent-add"
                  className={selectClasses}
                  value={parentCategoryId}
                  onChange={(e) => setParentCategoryId(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">— None (root category) —</option>
                  {parentOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                {parentCategoryId && (
                  <p className="text-xs text-gray-500 mt-1">
                    This category will be nested under the selected parent.
                  </p>
                )}
              </div>
            </>
          )}

          {/* EDIT ----------------------------------------------------------- */}
          {modalType === "edit" && (
            <>
              <div>
                <Label htmlFor="name-edit" className="text-sm font-medium">
                  Category Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name-edit"
                  placeholder="e.g. Smartphones"
                  className={cn("mt-1", fieldError && "border-red-500")}
                  defaultValue={initialName}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFieldError(null);
                  }}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="desc-edit" className="text-sm font-medium">
                  Description (optional)
                </Label>
                <Textarea
                  id="desc-edit"
                  placeholder="Short description"
                  className="mt-1 min-h-[80px]"
                  defaultValue={initialDescription}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="parent-edit" className="text-sm font-medium">
                  Parent Category
                </Label>
                <select
                  id="parent-edit"
                  className={selectClasses}
                  defaultValue={initialParentId}
                  onChange={(e) => setParentCategoryId(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">— None (root category) —</option>
                  {editParentOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Changing the parent moves this category and all its children.
                </p>
              </div>
            </>
          )}

          {/* DELETE --------------------------------------------------------- */}
          {modalType === "delete" && (
            <>
              <p className="text-sm text-gray-700">
                <span className="font-semibold">{selectedCategory?.name}</span>{" "}
                contains {selectedCategory?.itemCount ?? 0} items
                {(selectedCategory?.childCount ?? 0) > 0
                  ? ` and ${selectedCategory?.childCount} subcategories`
                  : ""}
                . What would you like to do with them?
              </p>

              <Input
                value={selectedCategory?.name ?? ""}
                readOnly
                className="mt-1 bg-gray-50 cursor-not-allowed"
              />

              <div className="space-y-2 pt-1">
                {(
                  [
                    {
                      value: "uncategorized",
                      label: 'Move items to "Uncategorized"',
                    },
                    {
                      value: "another",
                      label: "Move items to another category",
                    },
                    {
                      value: "permanent",
                      label: "Delete all items permanently",
                    },
                  ] as const
                ).map(({ value, label }) => (
                  <div key={value} className="flex items-center gap-2">
                    <input
                      type="radio"
                      id={`del-${value}`}
                      name="delete-option"
                      value={value}
                      checked={deleteOption === value}
                      onChange={() => {
                        setDeleteOption(value);
                        setFieldError(null);
                      }}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                    <Label
                      htmlFor={`del-${value}`}
                      className="flex items-center cursor-pointer text-sm font-medium text-gray-700"
                    >
                      {deleteOption === value ? (
                        <FaDotCircle className="h-4 w-4 text-teal-700 mr-2 shrink-0" />
                      ) : (
                        <FaCircle className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                      )}
                      {label}
                    </Label>
                  </div>
                ))}
              </div>

              {deleteOption === "another" && (
                <div>
                  <Label htmlFor="dest-cat" className="text-sm font-medium">
                    Destination Category
                  </Label>
                  <select
                    id="dest-cat"
                    className={cn(
                      selectClasses,
                      fieldError && !destinationCategoryId && "border-red-500",
                    )}
                    value={destinationCategoryId}
                    onChange={(e) => {
                      setDestinationCategoryId(e.target.value);
                      setFieldError(null);
                    }}
                    disabled={isSubmitting}
                  >
                    <option value="">— Select a category —</option>
                    {moveTargets.map((cat: FlatCategory) => (
                      <option key={cat.id} value={cat.id}>
                        {"— ".repeat(cat.depth)}
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          {/* Field error */}
          {fieldError && <p className="text-sm text-red-500">{fieldError}</p>}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 pt-4 border-t">
          <button
            className={cn(
              baseButtonClasses,
              "border border-input bg-background hover:bg-gray-100",
            )}
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </button>

          {modalType === "add" && (
            <button
              className={cn(
                baseButtonClasses,
                "bg-teal-700 text-white hover:bg-teal-800",
              )}
              onClick={handleAdd}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="w-4 h-4 mr-2 animate-spin" />
                  Adding…
                </>
              ) : (
                <>
                  <FaPlus className="w-4 h-4 mr-2" />
                  Add Category
                </>
              )}
            </button>
          )}

          {modalType === "edit" && (
            <button
              className={cn(
                baseButtonClasses,
                "bg-teal-700 text-white hover:bg-teal-800",
              )}
              onClick={handleEdit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="w-4 h-4 mr-2 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <FaEdit className="w-4 h-4 mr-2" />
                  Update Category
                </>
              )}
            </button>
          )}

          {modalType === "delete" && (
            <button
              className={cn(
                baseButtonClasses,
                "bg-red-500 text-white hover:bg-red-600",
              )}
              onClick={handleDelete}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <FaSpinner className="w-4 h-4 mr-2 animate-spin" />
                  Deleting…
                </>
              ) : (
                <>
                  <FaTrashAlt className="w-4 h-4 mr-2" />
                  Delete Category
                </>
              )}
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
