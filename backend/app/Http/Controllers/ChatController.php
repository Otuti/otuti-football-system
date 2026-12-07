<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\ManagementMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    private const ALLOWED_CHANNELS = ['general', 'technical', 'finance', 'secretariat', 'executive'];

    public function index(Request $request): JsonResponse
    {
        $channel = $request->query('channel');
        $query = ManagementMessage::orderBy('created_at', 'asc');

        if ($channel && in_array($channel, self::ALLOWED_CHANNELS, true)) {
            $query->where('channel', $channel);
        }

        return response()->json($query->limit(250)->get());
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user || $user->role === 'Viewer') {
            return response()->json(['message' => 'Read-only Viewer role cannot send chat messages.'], 403);
        }

        $validated = $request->validate([
            'channel' => 'nullable|string|in:general,technical,finance,secretariat,executive',
            'message' => 'required|string|max:2000',
            'priority' => 'nullable|string|in:normal,urgent',
            'reply_to_id' => 'nullable|integer',
        ]);

        $msg = ManagementMessage::create([
            'user_id' => $user->id,
            'username' => $user->username,
            'full_name' => $user->full_name ?: $user->username,
            'role' => $user->role,
            'channel' => $validated['channel'] ?? 'general',
            'message' => trim($validated['message']),
            'priority' => $validated['priority'] ?? 'normal',
            'pinned' => false,
            'reply_to_id' => $validated['reply_to_id'] ?? null,
        ]);

        if ($msg->priority === 'urgent') {
            ActivityLog::create([
                'user_id' => $user->id,
                'username' => $user->username,
                'full_name' => $msg->full_name,
                'role' => $user->role,
                'type' => 'create',
                'action' => 'Sent urgent management chat broadcast in #' . $msg->channel,
            ]);
        }

        return response()->json($msg, 201);
    }

    public function togglePin(Request $request, ManagementMessage $managementMessage): JsonResponse
    {
        $user = $request->user();
        if (!$user || !in_array($user->role, ['Admin', 'Super Administrator', 'Club CEO'], true)) {
            return response()->json(['message' => 'Only Admin can pin or unpin management messages.'], 403);
        }

        $managementMessage->pinned = !$managementMessage->pinned;
        $managementMessage->save();

        return response()->json($managementMessage);
    }

    public function destroy(Request $request, ManagementMessage $managementMessage): JsonResponse
    {
        $user = $request->user();
        $isAdmin = $user && in_array($user->role, ['Admin', 'Super Administrator', 'Club CEO'], true);
        if (!$user || (!$isAdmin && $managementMessage->username !== $user->username)) {
            return response()->json(['message' => 'Unauthorized to delete this message.'], 403);
        }

        $managementMessage->delete();
        return response()->json(['message' => 'Message deleted.']);
    }
}
