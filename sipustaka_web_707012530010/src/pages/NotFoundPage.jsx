import { Link } from "react-router-dom";

export default function NotFoundPage() {
    return (
        <section className="max-w-screen-md mx-auto my-12 p-8 text-center bg-white rounded-xl border border-gray-100 shadow-xs">
            <h1 className="mb-4 text-7xl tracking-tight font-extrabold lg:text-9xl text-primary-600">
                404
            </h1>
            <p className="mb-4 text-3xl tracking-tight font-bold text-gray-900 md:text-4xl">
                Halaman Tidak Ditemukan
            </p>
            <p className="mb-8 text-lg font-light text-gray-500">
                Maaf, rute frontend yang Anda tuju tidak tersedia atau telah
                dipindahkan.
            </p>
            <Link
                to="/"
                className="inline-flex text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5"
            >
                Kembali ke Beranda
            </Link>
        </section>
    );
}
