"use client";

import { FiTrash2 } from "react-icons/fi";
import { FormField } from "@/app/common/forms/form-field";

interface Color {
  id: string;
  colorName: string;
  colorHex: string | null;
}

interface SelectedColor {
  colorId: string;
  unitsAvailable: number;
}

interface Props {
  colors: Color[];
  selectedColors: SelectedColor[];
  colorOptions: { value: string; label: string }[];
  loading: boolean;
  onAdd: (colorId: string) => void;
  onRemove: (colorId: string) => void;
  onUnitsChange: (colorId: string, units: number) => void;
}

export function ColorSelector({
  colors,
  selectedColors,
  colorOptions,
  loading,
  onAdd,
  onRemove,
  onUnitsChange,
}: Props) {
  return (
    <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8 mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Colors</h2>

      <div className="mb-4">
        <FormField
          label="Add Color"
          value=""
          onChange={(val) => val && onAdd(val)}
          type="select"
          options={[
            { value: "", label: "Select color to add..." },
            ...colorOptions,
          ]}
          placeholder={loading ? "Loading..." : "Select color"}
          isActive={!loading}
        />
      </div>

      {selectedColors.length > 0 && (
        <div className="space-y-3">
          {selectedColors.map((selected) => {
            const color = colors.find((c) => c.id === selected.colorId);
            if (!color) return null;
            return (
              <div
                key={selected.colorId}
                className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
              >
                <div
                  className="w-8 h-8 rounded-full border border-gray-300"
                  style={{ backgroundColor: color.colorHex || "#ccc" }}
                />
                <span className="flex-1 font-medium">{color.colorName}</span>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-600">Units:</label>
                  <input
                    type="number"
                    min="0"
                    value={selected.unitsAvailable}
                    onChange={(e) =>
                      onUnitsChange(
                        selected.colorId,
                        parseInt(e.target.value) || 0,
                      )
                    }
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
                <button
                  onClick={() => onRemove(selected.colorId)}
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
