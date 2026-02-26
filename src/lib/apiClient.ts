"use client";

import { useAuth } from "@/contexts/AuthContext";

/**
 * Enhanced fetch wrapper that automatically adds user ID to API requests
 * This ensures all chat data is properly scoped to the logged-in user
 */
export function createApiFetch() {
  return async (url: string, options: RequestInit = {}) => {
    // Get user from localStorage (server-side or client-side)
    let userId = null;
    if (typeof window !== "undefined") {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          userId = user.id;
        } catch (e) {
          console.error("Failed to parse user from localStorage:", e);
        }
      }
    }

    // Add user ID to headers
    const headers = {
      ...options.headers,
      ...(userId && { "x-user-id": userId }),
    };

    return fetch(url, {
      ...options,
      headers,
    });
  };
}

/**
 * Hook to get the API fetch function
 * Usage: const apiFetch = useApiFetch();
 *        apiFetch('/api/chat/sessions', { method: 'GET' });
 */
export function useApiFetch() {
  const { user } = useAuth();
  return async (url: string, options: RequestInit = {}) => {
    const headers = {
      ...options.headers,
      ...(user?.id && { "x-user-id": user.id }),
    };

    return fetch(url, {
      ...options,
      headers,
    });
  };
}
