import { useEffect, useState } from "react";
import api from "../services/api";
export const notificationsChanged = () =>
  window.dispatchEvent(new Event("ironhouse:notifications-changed"));
export function useNotificationCount(userId) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(0);
    if (!userId) return;
    let live = true,
      loading = false;
    async function load() {
      if (!live || loading) return;
      loading = true;
      try {
        const r = await api.get("/enquiries/notifications/unread");
        if (live) setCount(Number(r.data.data?.count) || 0);
      } catch {
      } finally {
        loading = false;
      }
    }
    load();
    const timer = setInterval(load, 30000);
    window.addEventListener("focus", load);
    window.addEventListener("ironhouse:notifications-changed", load);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener("focus", load);
      window.removeEventListener("ironhouse:notifications-changed", load);
    };
  }, [userId]);
  return count;
}
