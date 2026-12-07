import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, bookCoverUrl } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function todayValue() {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now - offset).toISOString().slice(0, 10);
}

export default function BookDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token } = useAuth();
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleting, setDeleting] = useState(false);
    const [loan, setLoan] = useState({
        tanggal_pinjam: todayValue(),
        tanggal_kembali: "",
    });
    const [loanError, setLoanError] = useState("");
    const [loanMessage, setLoanMessage] = useState("");
    const [loanSubmitting, setLoanSubmitting] = useState(false);

    useEffect(() => {
        async function loadBook() {
            try {
                setBook(await apiRequest(`/books/${id}`));
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        loadBook();
    }, [id]);

    async function handleDelete() {
        const confirmed = window.confirm(
            "Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan.",
        );
        if (!confirmed) return;
        setError("");
        setDeleting(true);
        try {
            await apiRequest(`/books/${id}`, { method: "DELETE" });
            navigate("/");
        } catch (err) {
            setError(err.message);
        } finally {
            setDeleting(false);
        }
    }

    async function handleLoan(event) {
        event.preventDefault();
        setLoanError("");
        setLoanMessage("");
        setLoanSubmitting(true);
        try {
            await apiRequest("/loans", {
                method: "POST",
                body: JSON.stringify({
                    book_id: Number(id),
                    tanggal_pinjam: loan.tanggal_pinjam,
                    tanggal_kembali: loan.tanggal_kembali || null,
                }),
            });
            setLoanMessage(
                "Peminjaman berhasil dibuat. Buka halaman Peminjaman Saya untuk melihatnya.",
            );
        } catch (err) {
            setLoanError(err.message);
        } finally {
            setLoanSubmitting(false);
        }
    }

    if (loading) {
        return (
            <div className="py-16 text-center">
                <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-500">Memuat buku...</p>
            </div>
        );
    }

    if (!book) {
        return (
            <div className="max-w-2xl mx-auto my-12 p-8 bg-white rounded-xl border border-gray-200 shadow-xs text-center">
                <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
                    {error || "Buku tidak ditemukan"}
                </div>
                <Link
                    to="/"
                    className="inline-flex items-center text-primary-600 hover:underline font-medium"
                >
                    ← Kembali ke koleksi buku
                </Link>
            </div>
        );
    }

    return (
        <section className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 lg:p-10">
            <Link
                to="/"
                className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-primary-600"
            >
                ← Kembali ke koleksi buku
            </Link>

            {error && (
                <div className="mt-5 p-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
                    <span className="font-medium">Error:</span> {error}
                </div>
            )}

            <div className="mt-6 flex flex-col md:flex-row gap-8">
                <div className="w-48 shrink-0">
                    {book.cover_name ? (
                        <img
                            src={bookCoverUrl(book)}
                            alt={`Sampul ${book.judul}`}
                            className="w-48 rounded-xl border border-gray-200 shadow-sm"
                        />
                    ) : (
                        <div className="w-48 h-64 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center">
                            <span className="text-sm text-primary-400">
                                Tanpa sampul
                            </span>
                        </div>
                    )}
                </div>

                <div className="flex-1">
                    <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                        {book.judul}
                    </h1>

                    <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <dt className="text-xs uppercase tracking-wide text-gray-500">
                                Penulis
                            </dt>
                            <dd className="mt-0.5 font-medium text-gray-900">
                                {book.penulis}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs uppercase tracking-wide text-gray-500">
                                Penerbit
                            </dt>
                            <dd className="mt-0.5 font-medium text-gray-900">
                                {book.penerbit}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs uppercase tracking-wide text-gray-500">
                                Tahun Terbit
                            </dt>
                            <dd className="mt-0.5 font-medium text-gray-900">
                                {book.tahun_terbit}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs uppercase tracking-wide text-gray-500">
                                Stok
                            </dt>
                            <dd className="mt-0.5 font-medium text-gray-900">
                                {book.stok} eksemplar
                            </dd>
                        </div>
                    </dl>

                    {token && (
                        <div className="flex items-center gap-3 mt-8 pt-6 border-t border-gray-100">
                            <Link
                                to={`/books/${id}/edit`}
                                className="inline-flex items-center text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 font-medium rounded-lg text-sm px-4 py-2"
                            >
                                Ubah Buku
                            </Link>
                            <button
                                onClick={handleDelete}
                                disabled={deleting}
                                className="inline-flex items-center text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-sm px-4 py-2 disabled:opacity-50 cursor-pointer"
                            >
                                {deleting ? "Menghapus..." : "Hapus Buku"}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-10 pt-8 border-t border-gray-100">
                {token ? (
                    <form onSubmit={handleLoan} className="max-w-xl">
                        <h2 className="text-lg font-bold text-gray-900">
                            Pinjam Buku Ini
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Isi tanggal pinjam dan tanggal kembali, lalu simpan
                            peminjaman.
                        </p>

                        {loanMessage && (
                            <div className="mt-4 p-4 text-sm text-emerald-800 rounded-lg bg-emerald-50 border border-emerald-200">
                                {loanMessage}{" "}
                                <Link
                                    to="/loans"
                                    className="font-medium underline"
                                >
                                    Lihat peminjaman
                                </Link>
                            </div>
                        )}
                        {loanError && (
                            <div className="mt-4 p-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
                                <span className="font-medium">Error:</span>{" "}
                                {loanError}
                            </div>
                        )}

                        <div className="mt-4 grid sm:grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="tanggal_pinjam"
                                    className="block mb-2 text-sm font-medium text-gray-900"
                                >
                                    Tanggal Pinjam
                                </label>
                                <input
                                    type="date"
                                    id="tanggal_pinjam"
                                    value={loan.tanggal_pinjam}
                                    onChange={(e) =>
                                        setLoan((current) => ({
                                            ...current,
                                            tanggal_pinjam: e.target.value,
                                        }))
                                    }
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                                    required
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="tanggal_kembali"
                                    className="block mb-2 text-sm font-medium text-gray-900"
                                >
                                    Tanggal Kembali (opsional)
                                </label>
                                <input
                                    type="date"
                                    id="tanggal_kembali"
                                    value={loan.tanggal_kembali}
                                    onChange={(e) =>
                                        setLoan((current) => ({
                                            ...current,
                                            tanggal_kembali: e.target.value,
                                        }))
                                    }
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loanSubmitting}
                            className="mt-5 text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-50 cursor-pointer"
                        >
                            {loanSubmitting ? "Menyimpan..." : "Pinjam Buku"}
                        </button>
                    </form>
                ) : (
                    <p className="text-sm text-gray-500">
                        <Link
                            to="/login"
                            className="font-medium text-primary-600 hover:underline"
                        >
                            Masuk
                        </Link>{" "}
                        untuk meminjam buku ini.
                    </p>
                )}
            </div>
        </section>
    );
}
