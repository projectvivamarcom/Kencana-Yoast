<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MicanChatSession;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MicanChatController extends Controller
{
    /**
     * Public Guest: Sync unauthenticated visitor chat history to the database.
     */
    public function publicSync(Request $request): JsonResponse
    {
        return $this->persistSession($request, null);
    }

    /**
     * Member: Sync chat conversation history to the database.
     */
    public function sync(Request $request): JsonResponse
    {
        return $this->persistSession($request, $request->user()->id);
    }

    /**
     * Shared validation and persistence for both guest and member chat sync.
     */
    private function persistSession(Request $request, ?int $userId): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'session_id' => ['required', 'string', 'max:100'],
            'messages' => ['required', 'array', 'min:1', 'max:100'],
            'messages.*.role' => ['required', 'string', 'in:user,assistant,system'],
            'messages.*.content' => ['nullable', 'string', 'max:10000'],
            'last_message' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Data obrolan tidak valid.',
                'errors' => $validator->errors()
            ], 422);
        }

        $sessionId = trim((string) $request->input('session_id'));
        $messages = $request->input('messages');
        $hasUserMessage = collect($messages)->contains(fn ($m) => ($m['role'] ?? '') === 'user');
        if (!$hasUserMessage) {
            return response()->json([
                'status' => 'ignored',
                'message' => 'Belum ada pesan pengguna untuk disinkronkan.',
            ]);
        }

        $existing = MicanChatSession::where('session_id', $sessionId)->first();
        if ($existing && $existing->user_id !== null) {
            if ($userId === null || (int) $existing->user_id !== $userId) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Sesi percakapan ini terhubung ke akun member lain.',
                ], 403);
            }
        }

        $lastMessage = $request->input('last_message');
        if (!$lastMessage && !empty($messages)) {
            for ($i = count($messages) - 1; $i >= 0; $i--) {
                if (!empty($messages[$i]['content'])) {
                    $lastMessage = mb_substr(strip_tags($messages[$i]['content']), 0, 250);
                    break;
                }
            }
        }

        $attributes = [
            'messages' => $messages,
            'message_count' => count($messages),
            'last_message' => $lastMessage,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ];

        // Link to authenticated member if logged in; keep existing null for guest
        if ($userId !== null) {
            $attributes['user_id'] = $userId;
        } elseif (!$existing) {
            $attributes['user_id'] = null;
        }

        $chatSession = MicanChatSession::updateOrCreate(
            ['session_id' => $sessionId],
            $attributes
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Percakapan MiCan berhasil disinkronkan.',
            'data' => $userId !== null ? $chatSession : [
                'id' => $chatSession->id,
                'session_id' => $chatSession->session_id,
                'message_count' => $chatSession->message_count,
                'updated_at' => $chatSession->updated_at,
            ],
        ]);
    }

    /**
     * Member: List my saved chat sessions.
     */
    public function mySessions(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $sessions = MicanChatSession::where('user_id', $userId)
            ->orderBy('updated_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $sessions
        ]);
    }

    /**
     * Admin: List all member and guest chat sessions.
     */
    public function adminIndex(Request $request): JsonResponse
    {
        $search = $request->query('search');
        $perPage = (int) $request->query('per_page', 15);

        $query = MicanChatSession::with(['user:id,name,email,username,phone'])
            ->orderBy('updated_at', 'desc');

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('last_message', 'like', "%{$search}%")
                  ->orWhere('session_id', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('username', 'like', "%{$search}%");
                  });
            });
        }

        $paginated = $query->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ]
        ]);
    }

    /**
     * Admin: Show details and all messages of a chat session.
     */
    public function adminShow($id): JsonResponse
    {
        $session = MicanChatSession::with(['user:id,name,email,username,phone'])->find($id);

        if (!$session) {
            return response()->json([
                'status' => 'error',
                'message' => 'Percakapan tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $session
        ]);
    }

    /**
     * Admin: Delete a chat session.
     */
    public function adminDestroy($id): JsonResponse
    {
        $session = MicanChatSession::find($id);

        if (!$session) {
            return response()->json([
                'status' => 'error',
                'message' => 'Percakapan tidak ditemukan.'
            ], 404);
        }

        $session->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Riwayat percakapan berhasil dihapus.'
        ]);
    }
}
