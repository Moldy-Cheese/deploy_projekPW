import { lazy, Suspense, useEffect, useState } from "react";
import { Route, Switch } from "wouter";
import HomePage from "./pages/Homepage";
import { getAllManga, createManga, updateMangaApi, deleteMangaApi } from "./api/mangaApi";

// Halaman selain beranda dimuat saat dibutuhkan (code splitting) -> bundle awal lebih kecil
const TambahPage = lazy(() => import("./pages/Tambahpage"));
const UpdatePage = lazy(() => import("./pages/UpdatePage"));
const DetailPage = lazy(() => import("./pages/DetailPage"));

function App() {
  const [daftarManga, setDaftarManga] = useState([]);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    getAllManga()
      .then(setDaftarManga)
      .catch((e) => alert(`Gagal memuat data: ${e.message}`))
      .finally(() => setMemuat(false));
  }, []);

  const tambahManga = async (mangaBaru) => {
    try {
      const dibuat = await createManga(mangaBaru);
      setDaftarManga((lama) => [...lama, dibuat]);
    } catch (e) {
      alert(e.message);
    }
  };

  const updateManga = async (id, dataBaru) => {
    try {
      const hasil = await updateMangaApi(id, dataBaru);
      setDaftarManga((lama) => lama.map((m) => (m.id === id ? hasil : m)));
    } catch (e) {
      alert(e.message);
    }
  };

  const hapusManga = async (id) => {
    try {
      await deleteMangaApi(id);
      setDaftarManga((lama) => lama.filter((m) => m.id !== id));
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <Suspense fallback={<p style={{ padding: 24 }}>Memuat...</p>}>
      <Switch>
        <Route path="/">
          <HomePage daftarManga={daftarManga} memuat={memuat} onHapus={hapusManga} />
        </Route>
        <Route path="/tambah">
          <TambahPage onTambah={tambahManga} />
        </Route>
        <Route path="/update/:id">
          <UpdatePage daftarManga={daftarManga} memuat={memuat} onUpdate={updateManga} />
        </Route>
        <Route path="/detail/:id">
          <DetailPage daftarManga={daftarManga} memuat={memuat} />
        </Route>
      </Switch>
    </Suspense>
  );
}

export default App;
