import { useState, useEffect } from "react";
import type { Tab } from "@/shared/types";

export function useTabs(isOpen?: boolean) {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTabs = async () => {
    try {
      const url = isOpen !== undefined 
        ? `/api/tabs?is_open=${isOpen}` 
        : "/api/tabs";
      const response = await fetch(url);
      const data = await response.json();
      setTabs(data);
    } catch (error) {
      console.error("Error fetching tabs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTabs();
  }, [isOpen]);

  return { tabs, loading, refetch: fetchTabs };
}
