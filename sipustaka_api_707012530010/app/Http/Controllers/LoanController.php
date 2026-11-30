<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLoanRequest;
use App\Http\Requests\UpdateLoanRequest;
use App\Models\Loan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LoanController extends Controller
{
    // GET /api/loans - peminjaman milik pengguna yang login
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $request->user()->loans()->with('book')->latest()->get()
        );
    }

    // POST /api/loans - tambah peminjaman
    public function store(StoreLoanRequest $request): JsonResponse
    {
        $fields = ['book_id', 'tanggal_pinjam', 'tanggal_kembali', 'status'];
        $data = $request->safe()->only($fields);
        // Status awal selalu Dipinjam jika tidak dikirim
        $data['status'] ??= 'Dipinjam';

        // user_id otomatis diisi dengan ID pengguna yang login
        $loan = $request->user()->loans()->create($data);

        return response()->json($loan->load('book'), 201);
    }

    // GET /api/loans/{id} - satu peminjaman
    public function show(Request $request, int|string $id): JsonResponse
    {
        return response()->json($this->findOwnedLoan($request, $id)->load('book'));
    }

    // PATCH /api/loans/{id} - ubah peminjaman
    public function update(UpdateLoanRequest $request, int|string $id): JsonResponse
    {
        $loan = $this->findOwnedLoan($request, $id);
        $fields = ['book_id', 'tanggal_pinjam', 'tanggal_kembali', 'status'];
        $data = $request->safe()->only($fields);

        $loan->update($data);

        return response()->json($loan->load('book'));
    }

    // DELETE /api/loans/{id} - hapus peminjaman
    public function destroy(Request $request, int|string $id): JsonResponse
    {
        $this->findOwnedLoan($request, $id)->delete();

        return response()->json(['message' => 'Peminjaman berhasil dihapus']);
    }

    // Hanya pemilik peminjaman yang boleh lanjut
    private function findOwnedLoan(Request $request, int|string $id): Loan
    {
        $loan = Loan::find($id);

        if (! $loan) {
            abort(404, 'Peminjaman tidak ditemukan');
        }

        if ($loan->user_id != $request->user()->id) {
            abort(403, 'Anda tidak memiliki izin untuk mengubah peminjaman ini');
        }

        return $loan;
    }
}
