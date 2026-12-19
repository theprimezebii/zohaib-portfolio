import { useRef } from "react";

export const API_BASE = "/api";

export function useApiController() {
  const ctrlRef = useRef(null);
  const cancel = () => {
    if (ctrlRef.current) ctrlRef.current.abort();
  };
  const request = async (path, options = {}, timeoutMs = 15000) => {
    cancel();
    const controller = new AbortController();
    ctrlRef.current = controller;
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${API_BASE}${path}`, { ...options, signal: controller.signal });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Request failed (${res.status})`);
      return data;
    } finally {
      clearTimeout(timer);
    }
  };
  return { request, cancel };
}
