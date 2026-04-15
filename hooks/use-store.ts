"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/frontend/auth-client";

interface Store {
  id: string;
  userId: string;
  storeName: string;
  storeEmail: string | null;
  location: string | null;
  contactInfo: string | null;
  description: string | null;
  businessCategory: string;
  isAgeRestricted: boolean;
}

export function useStore() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Wait for session to be ready
    if (sessionPending) return;

    if (!session?.user?.id) {
      setLoading(false);
      return;
    }

    const fetchStore = async () => {
      try {
        const res = await fetch(
          `/api/stores?userId=${session.user.id}&page=1&limit=1`,
        );
        if (!res.ok) throw new Error("Failed to fetch store");

        const data = await res.json();
        if (data.stores?.length > 0) {
          setStore(data.stores[0]);
        } else {
          setError("No store found. Please create a store first.");
        }
      } catch (err) {
        setError("Failed to load store information");
      } finally {
        setLoading(false);
      }
    };

    fetchStore();
  }, [session?.user?.id, sessionPending]);

  return {
    store,
    loading: loading || sessionPending,
    error,
    user: session?.user,
    isAuthenticated: !!session?.user,
  };
}
