import { useEffect, useState } from "react";

// Mengembalikan `nilai` yang baru berubah setelah `tunda` ms tanpa perubahan baru.
export function useDebounce(nilai, tunda = 300) {
  const [hasil, setHasil] = useState(nilai);
  useEffect(() => {
    const t = setTimeout(() => setHasil(nilai), tunda);
    return () => clearTimeout(t);
  }, [nilai, tunda]);
  return hasil;
}
