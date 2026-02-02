import { useState, useEffect } from "react";

interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    productName: string;
    price: string;
    images: Array<{
      imageUrl: string;
      isCover: boolean;
    }>;
  };
}

interface CartData {
  id: string;
  userId: string;
  cartItems: CartItem[];
  summary: {
    itemCount: number;
    subtotal: string;
  };
}

export function useCartData(cartId: string) {
  const [cartData, setCartData] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL || window.location.origin;

        const response = await fetch(`${baseUrl}/api/cart`);

        if (!response.ok) {
          throw new Error("Failed to fetch cart data");
        }

        const result = await response.json();
        setCartData(result.data);

        console.log("[useCartData] Cart data loaded:", result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        console.error("[useCartData] Error fetching cart:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [cartId]);

  return { cartData, loading, error };
}
