import { useState, useEffect } from "react";
import { getAllHistoryDB, addToHistoryDB, clearAllHistoryDB, deleteHistoryItemDB } from "@/lib/db";

export interface HistoryItem {
  id: string;
  toolId: string;
  toolName: string;
  timestamp: Date;
  status: "success" | "failed";
  params: Record<string, any>;
  resultUrl?: string;
  shareId?: string;
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load history on mount
  useEffect(() => {
    async function initHistory() {
      try {
        const data = await getAllHistoryDB();
        // Convert ISO strings back to Date objects if needed
        const formatted = data.sort((a: any, b: any) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        setHistory(formatted);
      } catch (err) {
        console.error("Failed to load neural history:", err);
      } finally {
        setIsLoading(false);
      }
    }
    initHistory();
  }, []);

  const addHistory = async (item: Omit<HistoryItem, "id" | "timestamp">) => {
    const newItem: HistoryItem = {
      ...item,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date(),
    };

    try {
      await addToHistoryDB(newItem);
      setHistory((prev) => [newItem, ...prev].slice(0, 50));
    } catch (err) {
      console.error("Failed to sync neural history:", err);
    }
  };

  const deleteItem = async (id: string) => {
    try {
      await deleteHistoryItemDB(id);
      setHistory((prev) => prev.filter(i => i.id !== id));
    } catch (err) {
      console.error("Failed to delete neural item:", err);
    }
  };

  const clearHistory = async () => {
    try {
      await clearAllHistoryDB();
      setHistory([]);
    } catch (err) {
      console.error("Failed to wipe neural cache:", err);
    }
  };

  return { 
    history, 
    addHistory, 
    clearHistory, 
    deleteItem,
    isLoading 
  };
}
