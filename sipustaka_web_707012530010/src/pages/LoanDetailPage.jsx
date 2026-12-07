import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";

function formatDate(dateString) {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export default function LoanDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loan, setLoan] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        async function loadLoan() {
            try {
                setLoan(await apiRequest(`/loans/${id}`));
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        loadLoan();
    }, [id]);

    async function markReturned() {
        setBusy(true);
        setError("");
        try {
            const data = await apiRequest(`/loans/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ status: "Dikembalikan" }),
            });
            setLoan(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function removeLoan() {
        const confirmed = window.confirm(
            "Hapus peminjaman ini? Tindakan ini tidak dapat dibatalkan.",
        );
        if (!confirmed) return;
        setBusy(true);
        setError("");
        try {
            await apiRequest(`/loans/${id}`, { method: "DELETE" });
            navigate("/loans");
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    if (loading) {
        return (
            <div className="py-16 text-center">
                <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-500">Memuat peminjaman...</p>
            </div>
        );
    }

    if (!loan) {
        return (
            <div className="max-w-2xl mx-auto my-12 p-8 bg-white rounded-xl border border-gray-200 shadow-xs text-center">
                <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
                    {error || "Peminjaman tidak ditemukan"}
                </div>
                <Link
                    to="/loans"
                    className="inline-flex items-center text-primary-600 hover:underline font-medium"
                >
                    ← Kembali ke peminjaman saya
                </Link>
            </div>
        );
    }

    return (
        <section className="max-w-2xl mx-auto bg-white rounded-2xl border border-gray-200 shadow-xs p-6 lg:p-8">
            <Link
                to="/loans"
                className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-primary-600"
            >
                ← Kembali ke peminjaman saya
            </Link>

            {error && (
                <div className="mt-5 p-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
                    <span className="font-medium">Error:</span> {error}
                </div>
            )}

            <h1 className="mt-5 text-2xl font-bold tracking-tight text-gray-900">
                Detail Peminjaman #{loan.id}
            </h1>

            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <dt className="text-xs uppercase tracking-wide text-gray-500">
                        Buku
                    </dt>
                    <dd className="mt-0.5 font-medium text-gray-900">
                        {loan.book?.judul || `Buku #${loan.book_id}`}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs uppercase tracking-wide text-gray-500">
                        Penulis
                    </dt>
                    <dd className="mt-0.5 font-medium text-gray-900">
                        {loan.book?.penulis || "-"}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs uppercase tracking-wide text-gray-500">
                        Tanggal Pinjam
                    </dt>
                    <dd className="mt-0.5 font-medium text-gray-900">
                        {formatDate(loan.tanggal_pinjam)}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs uppercase tracking-wide text-gray-500">
                        Tanggal Kembali
                    </dt>
                    <dd className="mt-0.5 font-medium text-gray-900">
                        {formatDate(loan.tanggal_kembali)}
                    </dd>
                </div>
                <div>
                    <dt className="text-xs uppercase tracking-wide text-gray-500">
                        Status
                    </dt>
                    <dd className="mt-0.5">
                        <span
                            className={
                                loan.status === "Dikembalikan"
                                    ? "bg-emerald-100 text-emerald-800 text-xs font-medium px-2.5 py-0.5 rounded-sm"
                                    : "bg-amber-100 text-amber-800 text-xs font-medium px-2.5 py-0.5 rounded-sm"
                            }
                        >
                            {loan.status}
                        </span>
                    </dd>
                </div>
            </dl>

            <div className="flex flex-wrap items-center gap-3 mt-8 pt-6 border-t border-gray-100">
                {loan.status === "Dipinjam" && (
                    <button
                        onClick={markReturned}
                        disabled={busy}
                        className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2 disabled:opacity-50 cursor-pointer"
                    >
                        {busy ? "Menyimpan..." : "Tandai Dikembalikan"}
                    </button>
                )}
                <button
                    onClick={removeLoan}
                    disabled={busy}
                    className="text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-sm px-4 py-2 disabled:opacity-50 cursor-pointer"
                >
                    Hapus Peminjaman
                </button>
            </div>
        </section>
    );
}
