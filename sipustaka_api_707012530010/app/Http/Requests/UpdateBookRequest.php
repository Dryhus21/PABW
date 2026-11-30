<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBookRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'judul' => ['sometimes', 'required', 'string', 'max:200'],
            'penulis' => ['sometimes', 'required', 'string', 'max:150'],
            'penerbit' => ['sometimes', 'required', 'string', 'max:150'],
            'tahun_terbit' => [
                'sometimes', 'required', 'integer', 'min:1900', 'max:2100',
            ],
            'stok' => ['sometimes', 'required', 'integer', 'min:0'],
            // Kirim file baru untuk mengganti sampul lama
            'cover' => ['nullable', 'file', 'max:2048', 'mimes:jpg,jpeg,png'],
            // Kirim remove_cover=1 untuk menghapus sampul
            'remove_cover' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'judul.required' => 'Judul buku wajib diisi.',
            'penulis.required' => 'Nama penulis wajib diisi.',
            'penerbit.required' => 'Nama penerbit wajib diisi.',
            'tahun_terbit.integer' => 'Tahun terbit harus berupa angka.',
            'stok.integer' => 'Stok harus berupa angka.',
            'stok.min' => 'Stok tidak boleh kurang dari 0.',
            'cover.max' => 'Ukuran sampul maksimal 2 MB.',
            'cover.mimes' => 'Sampul harus berformat jpg, jpeg, atau png.',
            'cover.uploaded' => 'Sampul gagal diunggah, periksa ukuran file.',
        ];
    }
}
