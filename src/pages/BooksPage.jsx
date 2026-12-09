import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function localDateString() {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");
  const { user } = useAuth();

  async function loadBooks() {
    try {
      const result = await apiRequest("/books");
      setBooks(Array.isArray(result) ? result : result.data ?? result.books ?? []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteBook(id) {
    if (!confirm("Yakin ingin menghapus buku ini?")) return;

    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      loadBooks();
    } catch (err) {
      alert(err.message);
    }
  }

  async function borrowBook(id) {
    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: id,
          tanggal_pinjam: localDateString(),
        }),
      });
      alert("Peminjaman berhasil.");
    } catch (err) {
      alert(err.message);
    }
  }

  useEffect(() => {
    let cancelled = false;

    apiRequest("/books")
      .then((result) => {
        if (!cancelled) {
          setBooks(
            Array.isArray(result) ? result : result.data ?? result.books ?? [],
          );
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Daftar Buku</h1>
        {user && (
          <Link
            className="bg-blue-900 text-white px-4 py-2 rounded"
            to="/books/create"
          >
            Tambah Buku
          </Link>
        )}
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <div className="grid md:grid-cols-3 gap-5">
        {books.map((book) => (
          <div key={book.id} className="bg-white rounded-xl shadow p-4">
            <h2 className="font-bold text-lg">{book.judul ?? book.title}</h2>
            <p className="text-gray-600">{book.penulis ?? book.author}</p>
            <p className="text-sm mt-2">Stok: {book.stok ?? book.stock}</p>

            <div className="flex flex-wrap gap-2 mt-4">
              <Link
                className="bg-blue-700 text-white px-3 py-2 rounded"
                to={`/books/${book.id}`}
              >
                Detail
              </Link>

              {user && (
                <>
                  <Link
                    className="bg-yellow-500 px-3 py-2 rounded"
                    to={`/books/${book.id}/edit`}
                  >
                    Edit
                  </Link>
                  <button
                    className="bg-red-600 text-white px-3 py-2 rounded"
                    onClick={() => deleteBook(book.id)}
                  >
                    Hapus
                  </button>
                  <button
                    className="bg-green-700 text-white px-3 py-2 rounded"
                    onClick={() => borrowBook(book.id)}
                  >
                    Pinjam
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {books.length === 0 && !error && <p>Belum ada data buku.</p>}
    </div>
  );
}
