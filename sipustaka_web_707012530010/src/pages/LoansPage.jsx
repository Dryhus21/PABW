import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

function formatDate(dateString) {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export default function LoansPage() {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState(null);

    async function loadLoans() {
        try {
            setLoans(await apiRequest("/loans"));
            setError("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadLoans();
    }, []);

    async function markReturned(loan) {
        setBusyId(loan.id);
        setError("");
        try {
            await apiRequest(`/loans/${loan.id}`, {
                method: "PATCH",
                body: JSON.stringify({ status: "Dikembalikan" }),
            });
            await loadLoans();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusyId(null);
        }
    }

    async function removeLoan(loan) {
        const confirmed = window.confirm(
            "Hapus peminjaman ini? Tindakan ini tidak dapat dibatalkan.",
        );
        if (!confirmed) return;
        setBusyId(loan.id);
        setError("");
        try {
            await apiRequest(`/loans/${loan.id}`, { method: "DELETE" });
            await loadLoans();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusyId(null);
        }
    }

    return (
        <section className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 lg:p-10">
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                Peminjaman Saya
            </h1>
            <p className="mt-3 text-gray-500">
                Daftar buku yang sedang dan sudah Anda pinjam. Data diambil dari
                GET /api/loans.
            </p>

            {error && (
                <div
                    role="alert"
                    className="mt-6 p-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200"
                >
                    <span className="font-medium">Error:</span> {error}
                </div>
            )}

            {loading ? (
                <div className="mt-8 space-y-3">
                    {[1, 2, 3].map((n) => (
                        <div
                            key={n}
                            className="h-20 rounded-xl bg-gray-100 animate-pulse"
                        ></div>
                    ))}
                </div>
            ) : loans.length === 0 ? (
                <div className="mt-8 text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    <h2 className="text-lg font-medium text-gray-900">
                        Belum ada peminjaman
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Pilih buku di halaman koleksi untuk mulai meminjam.
                    </p>
                    <Link
                        to="/"
                        className="inline-flex mt-5 text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2"
                    >
                        Lihat Koleksi Buku
                    </Link>
                </div>
            ) : (
                <div className="mt-8 overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase text-gray-500 border-b border-gray-200">
                            <tr>
                                <th className="py-3 pr-4">Buku</th>
                                <th className="py-3 pr-4">Tanggal Pinjam</th>
                                <th className="py-3 pr-4">Tanggal Kembali</th>
                                <th className="py-3 pr-4">Status</th>
                                <th className="py-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loans.map((loan) => (
                                <tr
                                    key={loan.id}
                                    className="border-b border-gray-100 align-top"
                                >
                                    <td className="py-4 pr-4">
                                        <Link
                                            to={`/books/${loan.book_id}`}
                                            className="font-medium text-gray-900 hover:text-primary-600"
                                        >
                                            {loan.book?.judul ||
                                                `Buku #${loan.book_id}`}
                                        </Link>
                                        <p className="text-xs text-gray-500">
                                            {loan.book?.penulis}
                                        </p>
                                    </td>
                                    <td className="py-4 pr-4 text-gray-700">
                                        {formatDate(loan.tanggal_pinjam)}
                                    </td>
                                    <td className="py-4 pr-4 text-gray-700">
                                        {formatDate(loan.tanggal_kembali)}
                                    </td>
                                    <td className="py-4 pr-4">
                                        <span
                                            className={
                                                loan.status === "Dikembalikan"
                                                    ? "bg-emerald-100 text-emerald-800 text-xs font-medium px-2.5 py-0.5 rounded-sm"
                                                    : "bg-amber-100 text-amber-800 text-xs font-medium px-2.5 py-0.5 rounded-sm"
                                            }
                                        >
                                            {loan.status}
                                        </span>
                                    </td>
                                    <td className="py-4">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Link
                                                to={`/loans/${loan.id}`}
                                                className="text-primary-600 hover:underline font-medium"
                                            >
                                                Detail
                                            </Link>
                                            {loan.status === "Dipinjam" && (
                                                <button
                                                    onClick={() =>
                                                        markReturned(loan)
                                                    }
                                                    disabled={busyId === loan.id}
                                                    className="text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 rounded-lg px-3 py-1.5 disabled:opacity-50 cursor-pointer"
                                                >
                                                    Tandai Dikembalikan
                                                </button>
                                            )}
                                            <button
                                                onClick={() => removeLoan(loan)}
                                                disabled={busyId === loan.id}
                                                className="text-white bg-red-600 hover:bg-red-700 rounded-lg px-3 py-1.5 disabled:opacity-50 cursor-pointer"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
