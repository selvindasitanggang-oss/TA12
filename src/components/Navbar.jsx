import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <nav className="bg-blue-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
      <Link to="/" className="text-xl font-bold">
        SiPustaka
      </Link>

      <div className="flex flex-wrap items-center gap-4">
        <Link to="/">Daftar Buku</Link>

        {user ? (
          <>
            <Link to="/loans">Peminjaman</Link>
            <Link to="/books/create">Tambah Buku</Link>
            <span>{user.name}</span>
            <button
              onClick={handleLogout}
              className="bg-red-500 px-3 py-1 rounded"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link
              to="/register"
              className="bg-white text-blue-900 px-3 py-1 rounded"
            >
              Registrasi
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
