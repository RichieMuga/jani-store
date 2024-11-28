"use client"
import { useState } from "react";

interface ProductDetailsProps {
  details: string;
}

export default function ProductDetails({ details }: ProductDetailsProps) {
  // Set the maximum length for truncation
  const maxLength = 200;
  
  // State to control whether the full text is shown
  const [isReadMore, setIsReadMore] = useState(false);

  // Truncate the text if it exceeds the maximum length
  const truncatedDetails = details.length > maxLength ? details.slice(0, maxLength) + "..." : details;

  return (
    <section className="flex flex-col justify-between mt-4 text-sm md:text-md">
      <h4 className="font-semibold">Product Details</h4>
      <p className="mt-2 md:text-md text-base">
        {isReadMore ? details : truncatedDetails}
        {details.length > maxLength && (
          <button
            onClick={() => setIsReadMore(!isReadMore)}
            className="ml-2 text-blue-500 hover:underline"
          >
            {isReadMore ? "Read Less" : "Read More"}
          </button>
        )}
      </p>
    </section>
  );
}

