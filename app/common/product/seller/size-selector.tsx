"use client";

import { FiTrash2 } from "react-icons/fi";
import { FormField } from "@/app/common/forms/form-field";

interface Size {
  id: string;
  sizeName: string;
  productType: string | null;
}

interface SelectedSize {
  sizeId: string;
  unitsAvailable: number;
}

interface Props {
  sizes: Size[];
  selectedSizes: SelectedSize[];
  sizeOptions: { value: string; label: string }[];
  loading: boolean;
  onAdd: (sizeId: string) => void;
  onRemove: (sizeId: string) => void;
  onUnitsChange: (sizeId: string, units: number) => void;
}

export function SizeSelector({
  sizes,
  selectedSizes,
  sizeOptions,
  loading,
  onAdd,
  onRemove,
  onUnitsChange,
}: Props) {
  return (
    <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8 mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Sizes</h2>

      <div className="mb-4">
        <FormField
          label="Add Size"
          value=""
          onChange={(val) => val && onAdd(val)}
          type="select"
          options={[
            { value: "", label: "Select size to add..." },
            ...sizeOptions,
          ]}
          placeholder={loading ? "Loading..." : "Select size"}
          isActive={!loading}
        />
      </div>

      {selectedSizes.length > 0 && (
        <div className="space-y-3">
          {selectedSizes.map((selected) => {
            const size = sizes.find((s) => s.id === selected.sizeId);
            if (!size) return null;
            return (
              <div
                key={selected.sizeId}
                className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
              >
                <span className="flex-1 font-medium">
                  {size.sizeName}
                  {size.productType && (
                    <span className="text-gray-500 text-sm">
                      {" "}
                      ({size.productType})
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">Units:</label>
                  <input
                    type="number"
                    min="0"
                    value={selected.unitsAvailable}
                    onChange={(e) =>
                      onUnitsChange(
                        selected.sizeId,
                        parseInt(e.target.value) || 0,
                      )
                    }
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
                <button
                  onClick={() => onRemove(selected.sizeId)}
                  className="text-red-500 hover:text-red-700"
                >
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
