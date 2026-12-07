import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
    const { token, user, logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        await logout();
        navigate("/login");
    }

    return (
        <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-xs">
            <nav className="max-w-screen-xl mx-auto flex items-center justify-between px-4 lg:px-6 py-3">
                <Link to="/" className="flex items-center gap-2">
                    <svg
                        className="w-8 h-8 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.8"
                            d="M12 6.5C10.5 5 8.5 4.5 6 4.5v13c2.5 0 4.5.5 6 2 1.5-1.5 3.5-2 6-2v-13c-2.5 0-4.5.5-6 2zm0 0v13"
                        />
                    </svg>
                    <span className="text-2xl font-bold tracking-tight text-gray-900">
                        Si<span className="text-primary-600">Pustaka</span>
                    </span>
                </Link>

                <div className="flex items-center gap-1 sm:gap-2">
                    <Link
                        to="/"
                        className="text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-lg px-3 py-2"
                    >
                        Koleksi Buku
                    </Link>
                    {token && (
                        <Link
                            to="/loans"
                            className="text-sm font-medium text-gray-700 hover:text-primary-600 hover:bg-gray-50 rounded-lg px-3 py-2"
                        >
                            Peminjaman Saya
                        </Link>
                    )}
                    {token ? (
                        <>
                            {user?.name && (
                                <span className="hidden md:inline text-sm text-gray-500 mr-1">
                                    Halo,{" "}
                                    <span className="font-semibold text-gray-900">
                                        {user.name}
                                    </span>
                                </span>
                            )}
                            <Link
                                to="/books/new"
                                className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-3 sm:px-4 py-2"
                            >
                                Tambah Buku
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="text-gray-700 hover:text-red-600 hover:bg-red-50 font-medium rounded-lg text-sm px-3 py-2 cursor-pointer"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="text-gray-800 hover:bg-gray-100 font-medium rounded-lg text-sm px-3 sm:px-4 py-2"
                            >
                                Masuk
                            </Link>
                            <Link
                                to="/register"
                                className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-3 sm:px-4 py-2"
                            >
                                Daftar
                            </Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}
