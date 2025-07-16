"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { FaRegEdit, FaEye, FaRegTrashAlt } from "react-icons/fa"; // Using react-icons
import { DeleteConfirmationModal } from "@/app/components/modals/adminConfirmDeleteModal";

interface ProductAdminCardProps {
  product: {
    id: string;
    name: string;
    category: string;
    size: string;
    color: string;
    capacity: string;
    price: number;
    unitsAvailable: number;
    digital: boolean;
    whatsInBox: string;
    sku: string;
    imageUrl: string;
  };
}

export function ProductAdminCard({ product }: ProductAdminCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDeleteConfirm = () => {
    console.log(`Deleting product: ${product.name}`);
    // Implement actual delete logic here
    setIsModalOpen(false);
  };

  return (
    <Card className="w-full my-4 bg-white text-black rounded-sm border border-primaryGreen overflow-hidden shadow-lg">
      <CardHeader className="relative p-0">
        <Image
          src={product.imageUrl || "/hp 1.jpg"}
          alt={product.name}
          width={300}
          height={200}
          className="w-full h-48 object-cover"
        />
        <button
          onClick={() => setIsModalOpen(true)}
          className="absolute top-2 right-2 p-2 bg-red-500 rounded-full text-white hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400"
          aria-label="Delete product"
        >
          <FaRegTrashAlt className="h-5 w-5" />
        </button>
      </CardHeader>
      <CardContent className="p-4 grid gap-2 text-sm">
        <div className="flex flex-col space-y-1">
          <div className="flex justify-between">
            <span className="font-semibold">Product name:</span>
            <span>{product.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Category:</span>
            <span>{product.category}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Size:</span>
            <span>{product.size}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Color:</span>
            <span>{product.color}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Capacity:</span>
            <span>{product.capacity}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Price:</span>
            <span>KES {product.price}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Units available:</span>
            <span>{product.unitsAvailable}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Digital:</span>
            <span>{product.digital ? "Yes" : "No"}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">Whats in box:</span>
            <span>{product.whatsInBox}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-semibold">SKU:</span>
            <span>{product.sku}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between p-4 text-sm pt-0">
        <button className="px-4 py-2 bg-primaryGreen text-white rounded-sm hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-primaryGreen">
          <FaEye className="inline-block mr-2" />
          View
        </button>
        <button className="px-4 py-2 border border-primaryGreen text-primaryGreen rounded-sm hover:bg-primaryGreen hover:text-white focus:outline-none focus:ring-2 focus:ring-primaryGreen">
          <FaRegEdit className="inline-block mr-2" />
          Edit
        </button>
      </CardFooter>

      <DeleteConfirmationModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onConfirm={handleDeleteConfirm}
        productName={`${product.name} ${product.capacity}`}
      />
    </Card>
  );
}
