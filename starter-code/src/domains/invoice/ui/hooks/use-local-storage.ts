"use client";

import { useEffect, useState } from "react";

/**
 * Hook to persist invoice data to localStorage
 * Syncs with tRPC data and persists changes locally
 */
export function useLocalStoragePersistence() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const saveToLocalStorage = (key: string, data: unknown) => {
    if (!isClient) return;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error("Failed to save to localStorage:", error);
    }
  };

  const loadFromLocalStorage = <T,>(key: string): T | null => {
    if (!isClient) return null;
    try {
      const item = localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : null;
    } catch (error) {
      console.error("Failed to load from localStorage:", error);
      return null;
    }
  };

  const removeFromLocalStorage = (key: string) => {
    if (!isClient) return;
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error("Failed to remove from localStorage:", error);
    }
  };

  return {
    saveToLocalStorage,
    loadFromLocalStorage,
    removeFromLocalStorage,
    isClient,
  };
}
