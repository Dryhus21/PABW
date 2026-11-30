<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLoanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'book_id' => ['sometimes', 'required', 'integer', 'exists:books,id'],
            'tanggal_pinjam' => ['sometimes', 'required', 'date'],
            'tanggal_kembali' => [
                'sometimes', 'nullable', 'date', 'after_or_equal:tanggal_pinjam',
            ],
            'status' => ['sometimes', 'in:Dipinjam,Dikembalikan'],
        ];
    }

    public function messages(): array
    {
        return [
            'book_id.exists' => 'Buku tidak ditemukan.',
            'tanggal_pinjam.date' => 'Tanggal pinjam harus berupa tanggal yang valid.',
            'tanggal_kembali.after_or_equal' => 'Tanggal kembali sebelum tanggal pinjam.',
            'status.in' => 'Status hanya boleh Dipinjam atau Dikembalikan.',
        ];
    }
}
