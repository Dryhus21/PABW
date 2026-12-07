import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, bookCoverUrl } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BooksPage() {
    const { token } = useAuth();
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadBooks() {
            try {
                setBooks(await apiRequest("/books"));
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        loadBooks();
    }, []);

    return (
        <section className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 lg:p-10">
            <div className="max-w-2xl">
                <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-gray-900">
                    Koleksi Buku SiPustaka
                </h1>
                <p className="mt-3 text-gray-500">
                    Daftar buku yang tersedia di perpustakaan, diambil langsung
                    dari REST API Laravel.
                </p>
                {token && (
                    <Link
                        to="/books/new"
                        className="inline-flex items-center gap-2 mt-5 text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5"
                    >
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M12 4v16m8-8H4"
                            />
                        </svg>
                        Tambah Buku Baru
                    </Link>
                )}
            </div>

            {error && (
                <div
                    role="alert"
                    className="mt-6 p-4 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200"
                >
                    <span className="font-medium">Error:</span> {error}
                </div>
            )}

            {loading ? (
                <div className="mt-8 grid gap-4 md:grid-cols-2">
                    {[1, 2, 3, 4].map((n) => (
                        <div
                            key={n}
                            className="flex gap-4 p-4 rounded-xl border border-gray-200 animate-pulse"
                        >
                            <div className="w-20 h-28 shrink-0 rounded-lg bg-gray-200"></div>
                            <div className="flex-1 space-y-3 py-1">
                                <div className="h-4 w-16 bg-gray-200 rounded-sm"></div>
                                <div className="h-6 w-3/4 bg-gray-200 rounded-sm"></div>
                                <div className="h-4 w-1/2 bg-gray-200 rounded-sm"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : error ? null : books.length === 0 ? (
                <div className="mt-8 text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    <h2 className="text-lg font-medium text-gray-900">
                        Belum ada buku
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Tambahkan buku pertama untuk mengisi koleksi.
                    </p>
                </div>
            ) : (
                <div className="mt-8 grid gap-4 md:grid-cols-2">
                    {books.map((book) => (
                        <article
                            key={book.id}
                            className="flex gap-4 p-4 bg-white rounded-xl border border-gray-200 shadow-xs hover:shadow-md transition-shadow"
                        >
                            <div className="w-20 h-28 shrink-0 rounded-lg overflow-hidden bg-primary-50 flex items-center justify-center">
                                {book.cover_name ? (
                                    <img
                                        src={bookCoverUrl(book)}
                                        alt={`Sampul ${book.judul}`}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <svg
                                        className="w-8 h-8 text-primary-300"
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
                                )}
                            </div>
                            <div className="min-w-0 flex flex-col">
                                <span className="self-start bg-primary-100 text-primary-800 text-xs font-medium px-2.5 py-0.5 rounded-sm">
                                    Stok {book.stok}
                                </span>
                                <h2 className="mt-2 text-lg font-bold tracking-tight text-gray-900 hover:text-primary-600">
                                    <Link to={`/books/${book.id}`}>
                                        {book.judul}
                                    </Link>
                                </h2>
                                <p className="text-sm text-gray-600">
                                    {book.penulis}
                                </p>
                                <p className="text-xs text-gray-500 mt-auto pt-2">
                                    {book.penerbit} · {book.tahun_terbit}
                                </p>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
