import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="text-center mt-20">
      <h1 className="text-6xl font-bold text-blue-900">404</h1>
      <p className="mt-3">Halaman tidak ditemukan.</p>
      <Link
        to="/"
        className="inline-block mt-5 bg-blue-900 text-white px-4 py-2 rounded"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
