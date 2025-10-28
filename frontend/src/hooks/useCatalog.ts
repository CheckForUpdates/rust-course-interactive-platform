import { useEffect, useState } from "react";
import type { Catalog } from "../types/content";

async function fetchCatalog(): Promise<Catalog> {
  const response = await fetch("/content/catalog.json");

  if (!response.ok) {
    throw new Error(`Failed to load catalog: ${response.status}`);
  }

  return response.json();
}

export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchCatalog()
      .then((data) => {
        if (active) {
          setCatalog(data);
        }
      })
      .catch((err: Error) => {
        if (active) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return { catalog, loading, error };
}
