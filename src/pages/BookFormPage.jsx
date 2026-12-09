import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

const initialForm = {
  judul: "",
  penulis: "",
  penerbit: "",
  tahun_terbit: "",
  stok: "",
};

export default function BookFormPage() {
  const { id } = useParams();
  const editMode = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [cover, setCover] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editMode) {
      apiRequest(`/books/${id}`)
        .then((result) => {
          const book = result.data ?? result;

          setForm({
            judul: book.judul ?? "",
            penulis: book.penulis ?? "",
            penerbit: book.penerbit ?? "",
            tahun_terbit: book.tahun_terbit ?? "",
            stok: book.stok ?? "",
          });
        })
        .catch((err) => setError(err.message));
    }
  }, [editMode, id]);

  function updateField(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      const endpoint = editMode ? `/books/${id}` : "/books";

      if (cover) {
        const body = new FormData();
        Object.entries(form).forEach(([key, value]) => body.append(key, value));
        body.append("cover", cover);
        if (editMode) body.append("_method", "PATCH");

        await apiRequest(endpoint, { method: "POST", body });
      } else {
        await apiRequest(endpoint, {
          method: editMode ? "PATCH" : "POST",
          body: JSON.stringify(form),
        });
      }

      alert("Data buku berhasil disimpan.");
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white mt-8 rounded-xl shadow">
      <h1 className="text-2xl font-bold mb-5">
        {editMode ? "Edit Buku" : "Tambah Buku"}
      </h1>

      {error && <p className="text-red-600 mb-3">{error}</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        {[
          ["judul", "Judul Buku"],
          ["penulis", "Penulis"],
          ["penerbit", "Penerbit"],
          ["tahun_terbit", "Tahun Terbit"],
          ["stok", "Stok"],
        ].map(([name, label]) => (
          <input
            key={name}
            name={name}
            type={name === "tahun_terbit" || name === "stok" ? "number" : "text"}
            placeholder={label}
            value={form[name]}
            onChange={updateField}
            className="w-full border p-3 rounded"
            min={name === "stok" ? 0 : name === "tahun_terbit" ? 1900 : undefined}
            max={name === "tahun_terbit" ? new Date().getFullYear() : undefined}
            required
          />
        ))}

        <label className="block">
          <span className="block mb-2">Sampul (JPG/PNG, maksimal 2 MB)</span>
          <input
            type="file"
            accept="image/jpeg,image/png,.jpg,.jpeg,.png"
            onChange={(e) => setCover(e.target.files?.[0] ?? null)}
            className="w-full border p-3 rounded"
          />
        </label>

        <button
          type="submit"
          className="bg-blue-900 text-white px-5 py-3 rounded"
        >
          Simpan
        </button>
      </form>
    </div>
  );
}
