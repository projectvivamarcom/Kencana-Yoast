<?php

namespace App\Http\Controllers\Api;

use App\Enums\Goal;
use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\SalesUpdate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class EventSalesUpdateController extends Controller
{
    /**
     * Submit or update H+90 sales revenue report (Tahap 3: Pembaruan Omzet H+90).
     */
    public function storeOrUpdate(Request $request, $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        if ($event->goal !== Goal::SALES) {
            return response()->json([
                'status' => 'error',
                'message' => 'Laporan omzet H+90 hanya berlaku untuk event dengan tujuan Sales.',
            ], 422);
        }

        $validated = $request->validate([
            'revenue' => ['required', 'numeric', 'min:0'],
            'invoice_file' => ['nullable', 'file', 'mimes:pdf,jpg,png,webp,xlsx,zip', 'max:15360'],
            'notes' => ['nullable', 'string'],
        ]);

        $invoicePath = $event->salesUpdate?->invoice_path;
        if ($request->hasFile('invoice_file')) {
            if ($invoicePath && Storage::disk('public')->exists($invoicePath)) {
                Storage::disk('public')->delete($invoicePath);
            }
            $invoicePath = $request->file('invoice_file')->store('events/invoices', 'public');
        }

        $salesUpdate = SalesUpdate::updateOrCreate(
            ['event_id' => $event->id],
            [
                'revenue' => $validated['revenue'],
                'invoice_path' => $invoicePath,
                'notes' => $validated['notes'] ?? null,
            ]
        );

        $event->resetVerificationIfModifiedAfterVerification();

        return response()->json([
            'status' => 'success',
            'message' => "Realisasi omzet H+90 event [{$event->code}] berhasil dilaporkan.",
            'data' => $salesUpdate,
        ]);
    }
}
