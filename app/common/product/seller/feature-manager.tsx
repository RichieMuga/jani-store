"use client";

import { useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";

interface Feature {
  id: string;
  featureName: string;
  featureValue: string;
}

interface Props {
  features: Feature[];
  onAdd: (name: string, value: string) => boolean;
  onRemove: (id: string) => void;
  error?: string;
}

export function FeatureManager({ features, onAdd, onRemove, error }: Props) {
  const [name, setName] = useState("");
  const [value, setValue] = useState("");

  const handleAdd = () => {
    const success = onAdd(name, value);
    if (success) {
      setName("");
      setValue("");
    }
  };

  return (
    <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8 mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Product Features
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <input
          type="text"
          placeholder="Feature name (e.g., Material)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Feature value (e.g., 100% Cotton)"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <FiPlus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      {features.length > 0 && (
        <div className="space-y-2">
          {features.map((feature) => (
            <div
              key={feature.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div>
                <span className="font-medium text-gray-900">
                  {feature.featureName}
                </span>
                <span className="mx-2 text-gray-400">:</span>
                <span className="text-gray-600">{feature.featureValue}</span>
              </div>
              <button
                onClick={() => onRemove(feature.id)}
                className="text-red-500 hover:text-red-700"
              >
                <FiTrash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
