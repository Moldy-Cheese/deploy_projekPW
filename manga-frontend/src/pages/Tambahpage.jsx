import { useLocation } from "wouter";
import Header from "../components/Header";
import FormManga from "../components/FormManga";

function TambahPage({ onTambah }) {
  const [, navigate] = useLocation();

  return (
    <div className="halaman halaman-form">
      <Header judul="Tambah Manga" subjudul="Isi data manga baru" />
      <FormManga
        labelTombol="Simpan"
        onSimpan={(data) => {
          onTambah(data);
          navigate("/");
        }}
        onBatal={() => navigate("/")}
      />
    </div>
  );
}

export default TambahPage;