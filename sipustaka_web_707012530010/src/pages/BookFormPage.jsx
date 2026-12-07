import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, bookCoverUrl } from "../api/client";

const ACCEPTED_COVER = ["image/jpeg", "image/png"];
const MAX_COVER_SIZE = 2 * 1024 * 1024;

export default function BookFormPage() {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const [form, setForm] = useState({
        judul: "",
        penulis: "",
        penerbit: "",
        tahun_terbit: "",
        stok: "",
    });
    const [cover, setCover] = useState(null);
    const [preview, setPreview] = useState("");
    const [currentBook, setCurrentBook] = useState(null);
    const [removeCover, setRemoveCover] = useState(false);
    const [loading, setLoading] = useState(isEdit);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isEdit) return;
        async function loadBook() {
            try {
                const data = await apiRequest(`/books/${id}`);
                setCurrentBook(data);
                setForm({
                    judul: data.judul,
                    penulis: data.penulis,
                    penerbit: data.penerbit,
                    tahun_terbit: String(data.tahun_terbit),
                    stok: String(data.stok),
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }
        loadBook();
    }, [id, isEdit]);

    // URL pratinjau dilepas saat berganti gambar atau form ditutup
    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    function handleChange(event) {
        setForm((current) => ({
            ...current,
            [event.target.name]: event.target.value,
        }));
    }

    function handleCoverChange(event) {
        const selected = event.target.files[0] || null;

        if (selected && !ACCEPTED_COVER.includes(selected.type)) {
            setError("Sampul harus berformat jpg, jpeg, atau png.");
            event.target.value = "";
            setCover(null);
            setPreview("");
            return;
        }
        if (selected && selected.size > MAX_COVER_SIZE) {
            setError("Ukuran sampul maksimal 2 MB.");
            event.target.value = "";
            setCover(null);
            setPreview("");
            return;
        }

        setError("");
        setCover(selected);
        setPreview(selected ? URL.createObjectURL(selected) : "");
        if (selected) setRemoveCover(false);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        // Data dikirim sebagai multipart/form-data agar sampul ikut terkirim
        const formData = new FormData();
        formData.append("judul", form.judul);
        formData.append("penulis", form.penulis);
        formData.append("penerbit", form.penerbit);
        formData.append("tahun_terbit", form.tahun_terbit);
        formData.append("stok", form.stok);
        if (cover) formData.append("cover", cover);

        if (isEdit) {
            // Method spoofing: PHP hanya membaca file pada request POST
            formData.append("_method", "PATCH");
            if (!cover && removeCover) formData.append("remove_cover", "1");
        }

        try {
            const data = await apiRequest(isEdit ? `/books/${id}` : "/books", {
                method: "POST",
                body: formData,
            });
            navigate(`/books/${data.id ?? id}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return (
            <div className="py-16 text-center">
                <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-500">Memuat form...</p>
            </div>
        );
    }

    const shownCover = preview || (currentBook?.cover_name && !removeCover
        ? bookCoverUrl(currentBook)
        : "");

    return (
        <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs">
            <div className="mb-6">
                <Link
                    to={isEdit ? `/books/${id}` : "/"}
                    className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-primary-600"
                >
                    ← Batal & Kembali
                </Link>
                <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
                    {isEdit ? "Ubah Data Buku" : "Tambah Buku Baru"}
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                    {isEdit
                        ? "Perbarui data buku dan sampulnya."
                        : "Lengkapi data buku untuk menambahkannya ke koleksi."}
                </p>
            </div>

            {error && (
                <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 border border-red-200">
                    <span className="font-medium">Error:</span> {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label
                        htmlFor="judul"
                        className="block mb-2 text-sm font-medium text-gray-900"
                    >
                        Judul Buku
                    </label>
                    <input
                        id="judul"
                        name="judul"
                        value={form.judul}
                        onChange={handleChange}
                        maxLength={200}
                        placeholder="Misal: Pemrograman Web Lanjut"
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                        required
                    />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label
                            htmlFor="penulis"
                            className="block mb-2 text-sm font-medium text-gray-900"
                        >
                            Penulis
                        </label>
                        <input
                            id="penulis"
                            name="penulis"
                            value={form.penulis}
                            onChange={handleChange}
                            maxLength={150}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                            required
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="penerbit"
                            className="block mb-2 text-sm font-medium text-gray-900"
                        >
                            Penerbit
                        </label>
                        <input
                            id="penerbit"
                            name="penerbit"
                            value={form.penerbit}
                            onChange={handleChange}
                            maxLength={150}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                            required
                        />
                    </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label
                            htmlFor="tahun_terbit"
                            className="block mb-2 text-sm font-medium text-gray-900"
                        >
                            Tahun Terbit
                        </label>
                        <input
                            type="number"
                            id="tahun_terbit"
                            name="tahun_terbit"
                            value={form.tahun_terbit}
                            onChange={handleChange}
                            min={1900}
                            max={2100}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                            required
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="stok"
                            className="block mb-2 text-sm font-medium text-gray-900"
                        >
                            Stok
                        </label>
                        <input
                            type="number"
                            id="stok"
                            name="stok"
                            value={form.stok}
                            onChange={handleChange}
                            min={0}
                            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="cover"
                        className="block mb-2 text-sm font-medium text-gray-900"
                    >
                        Sampul (opsional, jpg/jpeg/png, maks. 2 MB)
                    </label>
                    <input
                        id="cover"
                        name="cover"
                        type="file"
                        accept=".jpg,.jpeg,.png"
                        onChange={handleCoverChange}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    />

                    {shownCover && (
                        <img
                            src={shownCover}
                            alt="Pratinjau sampul"
                            className="mt-3 h-40 w-28 object-cover rounded-lg border border-gray-200"
                        />
                    )}

                    {isEdit && currentBook?.cover_name && !cover && (
                        <label className="mt-3 flex items-center gap-2 text-sm text-gray-700">
                            <input
                                type="checkbox"
                                checked={removeCover}
                                onChange={(e) =>
                                    setRemoveCover(e.target.checked)
                                }
                            />
                            Hapus sampul saat ini ({currentBook.cover_name})
                        </label>
                    )}
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-3 disabled:opacity-50 cursor-pointer"
                    >
                        {submitting
                            ? "Menyimpan..."
                            : isEdit
                              ? "Simpan Perubahan"
                              : "Simpan Buku"}
                    </button>
                </div>
            </form>
        </section>
    );
}
