"use client";

import { FiUpload, FiX } from "react-icons/fi";

interface ProductImage {
  file: File;
  caption: string;
  preview: string;
}

interface Props {
  images: ProductImage[];
  coverImageIndex: number;
  onImagesAdd: (files: FileList) => void;
  onImageRemove: (index: number) => void;
  onCaptionUpdate: (index: number, caption: string) => void;
  onCoverSet: (index: number) => void;
  error?: string;
}

export function ProductImageUpload({
  images,
  coverImageIndex,
  onImagesAdd,
  onImageRemove,
  onCaptionUpdate,
  onCoverSet,
  error,
}: Props) {
  return (
    <section className="bg-white rounded-lg border border-gray-200 p-6 pb-8 mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Product Images *
      </h2>

      <div className="mb-6">
        <div className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors">
          <FiUpload className="h-10 w-10 text-gray-400 mb-3" />
          <p className="text-gray-600 text-sm mb-2">
            Drag and drop images here, or click to browse
          </p>
          <p className="text-gray-400 text-xs">PNG, JPG up to 10MB</p>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => e.target.files && onImagesAdd(e.target.files)}
            className="hidden"
            id="image-upload"
          />
          <label
            htmlFor="image-upload"
            className="mt-4 inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium border border-emerald-600 text-emerald-600 hover:bg-emerald-50 cursor-pointer transition-colors"
          >
            <FiUpload className="h-4 w-4 mr-2" />
            Upload Images
          </label>
        </div>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {images.map((img, index) => (
            <div
              key={index}
              className={`relative border-2 rounded-lg overflow-hidden ${coverImageIndex === index
                  ? "border-emerald-500 ring-2 ring-emerald-200"
                  : "border-gray-200"
                }`}
            >
              <img
                src={img.preview}
                alt=""
                className="w-full h-32 object-cover"
              />
              <button
                onClick={() => onImageRemove(index)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
              >
                <FiX className="h-3 w-3" />
              </button>
              {coverImageIndex === index && (
                <span className="absolute bottom-0 left-0 right-0 bg-emerald-500 text-white text-xs text-center py-1">
                  Cover
                </span>
              )}
              <button
                onClick={() => onCoverSet(index)}
                className="absolute bottom-1 right-1 bg-white text-gray-700 text-xs px-2 py-1 rounded border hover:bg-gray-50"
              >
                Set as Cover
              </button>
              <input
                type="text"
                placeholder="Caption"
                value={img.caption}
                onChange={(e) => onCaptionUpdate(index, e.target.value)}
                className="w-full text-xs p-2 border-t border-gray-200"
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
