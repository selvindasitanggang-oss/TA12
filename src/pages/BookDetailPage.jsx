import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function BookDetailPage() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest(`/books/${id}`)
      .then((result) => {
        setBook(result.data?.data ?? result.data ?? result.book ?? result);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!book) return <p className="p-6">Memuat detail buku...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white mt-8 rounded-xl shadow">
      <h1 className="text-3xl font-bold">{book.judul ?? book.title}</h1>

      <p className="mt-2">Penulis: {book.penulis ?? book.author}</p>

      <p>Penerbit: {book.penerbit ?? book.publisher ?? "-"}</p>

      <p>Tahun terbit: {book.tahun_terbit ?? book.publication_year ?? "-"}</p>

      <p>Stok: {book.stok ?? book.stock ?? "-"}</p>

      {book.cover_url && (
        <img
          src={book.cover_url}
          alt={`Sampul ${book.judul}`}
          className="mt-4 max-h-96 rounded object-contain"
        />
      )}

      <Link
        to="/"
        className="inline-block mt-5 bg-blue-900 text-white px-4 py-2 rounded"
      >
        Kembali
      </Link>
    </div>
  );
}
