// Feature: promos
// Owner: 2410493
// Loaded over HTTP, so the service worker can cache it (promos-data route).

import { useEffect, useState } from "react";

export function usePromoTips() {
  const [tips, setTips] = useState([]);

  useEffect(() => {
    fetch("/data/promos.json")
      .then((res) => res.json())
      .then((data) => setTips(Array.isArray(data?.tips) ? data.tips : []))
      .catch(() => setTips([])); // offline and never loaded before
  }, []);

  return tips;
}
