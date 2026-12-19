import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import Header from "../components/Header";
import SearchBar from "../components/SearchBar";
import TabelManga from "../components/TabelManga";
import { useDebounce } from "../hooks/useDebounce";
import { useBertahap } from "../hooks/useBertahap";
import { filterManga, ambilHalaman } from "../utils/manga";

const UKURAN_HALAMAN = 10;

function HomePage({ daftarManga, memuat, onHapus }) {
  const [, navigate] = useLocation();
  const [input, setInput] = useState("");
  const [halaman, setHalaman] = useState(1);
  const [idTerpilih, setIdTerpilih] = useState(null);

  // Debounce: filter baru diproses 300 ms setelah berhenti mengetik, bukan tiap ketikan
  const kataKunci = useDebounce(input, 300);

  // useMemo: hasil filter hanya dihitung ulang kalau data / kata kunci berubah
  const hasil = useMemo(() => filterManga(daftarManga, kataKunci), [daftarManga, kataKunci]);

  // Pagination "muat lebih banyak": hanya render sebagian baris sekaligus
  const halamanIni = useMemo(() => ambilHalaman(hasil, halaman, UKURAN_HALAMAN), [hasil, halaman]);

  // Baris dirender bertahap (5 per task) agar tidak ada long task saat data tiba
  const tampil = useBertahap(halamanIni, hasil);

  const handleUpdate = () => {
    if (idTerpilih === null) {
      alert("Pilih manga di tabel terlebih dahulu");
      return;
    }
    navigate(`/update/${idTerpilih}`);
  };

  const handleDetail = () => {
    if (idTerpilih === null) {
      alert("Pilih manga di tabel terlebih dahulu");
      return;
    }
    navigate(`/detail/${idTerpilih}`);
  };

  const handleDelete = () => {
    const manga = daftarManga.find((m) => m.id === idTerpilih);
    if (!manga) {
      alert("Pilih manga di tabel terlebih dahulu");
      return;
    }
    if (window.confirm(`Yakin ingin menghapus "${manga.judul}"?`)) {
      onHapus(manga.id);
      setIdTerpilih(null);
    }
  };

  return (
    <div className="halaman">
      <div className="atas">
        <Header judul="Manga Sheva" subjudul="Koleksi Daftar Manga" />
        <div className="kontrol">
          <SearchBar
            nilai={input}
            onUbah={(v) => {
              setInput(v);
              setHalaman(1);
            }}
          />
          <div className="aksi">
            <button onClick={handleDetail}>Detail</button>
            <button onClick={() => navigate("/tambah")}>Tambah</button>
            <button onClick={handleUpdate}>Update</button>
            <button onClick={handleDelete}>Delete</button>
          </div>
        </div>
      </div>

      <TabelManga
        daftar={tampil}
        idTerpilih={idTerpilih}
        onPilih={setIdTerpilih}
        totalData={daftarManga.length}
        memuat={memuat}
        adaLagi={halamanIni.length < hasil.length}
        onMuatLagi={() => setHalaman((h) => h + 1)}
      />
    </div>
  );
}

export default HomePage;