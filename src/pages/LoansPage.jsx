import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

function localDateString() {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [error, setError] = useState("");

  async function loadLoans() {
    try {
      const result = await apiRequest("/loans");
      setLoans(
        Array.isArray(result) ? result : result.data ?? result.loans ?? [],
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateLoan(id) {
    try {
      await apiRequest(`/loans/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "Dikembalikan",
          tanggal_kembali: localDateString(),
        }),
      });

      alert("Status peminjaman berhasil diperbarui.");
      loadLoans();
    } catch (err) {
      alert(err.message);
    }
  }

  async function deleteLoan(id) {
    if (!confirm("Hapus data peminjaman ini?")) return;

    try {
      await apiRequest(`/loans/${id}`, {
        method: "DELETE",
      });

      loadLoans();
    } catch (err) {
      alert(err.message);
    }
  }

  useEffect(() => {
    let cancelled = false;

    apiRequest("/loans")
      .then((result) => {
        if (!cancelled) {
          setLoans(
            Array.isArray(result) ? result : result.data ?? result.loans ?? [],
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
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-5">Daftar Peminjaman</h1>

      {error && <p className="text-red-600">{error}</p>}

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-left">
          <thead className="bg-blue-900 text-white">
            <tr>
              <th className="p-3">Buku</th>
              <th className="p-3">Status</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {loans.map((loan) => (
              <tr key={loan.id} className="border-b">
                <td className="p-3">
                  {loan.book?.judul ??
                    loan.book?.title ??
                    loan.book_id ??
                    "-"}
                </td>

                <td className="p-3">
                  {loan.status ?? "-"}
                  {loan.tanggal_pinjam && ` (${loan.tanggal_pinjam})`}
                </td>

                <td className="p-3 space-x-2">
                  {loan.status !== "Dikembalikan" && (
                    <button
                      onClick={() => updateLoan(loan.id)}
                      className="bg-green-700 text-white px-3 py-1 rounded"
                    >
                      Kembalikan
                    </button>
                  )}

                  <button
                    onClick={() => deleteLoan(loan.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {loans.length === 0 && !error && (
        <p className="mt-4">Belum ada peminjaman.</p>
      )}
    </div>
  );
}
