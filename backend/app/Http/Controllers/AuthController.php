<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $loginInput = strtolower(trim($request->username));
        $user = User::where('username', $loginInput)->first();
        if (!$user && str_contains($loginInput, '@')) {
            $user = User::whereRaw('LOWER(email) = ?', [$loginInput])->first();
        }

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Invalid username or password.'
            ], 401);
        }

        if (!$user->active) {
            return response()->json([
                'message' => 'Your account has been deactivated. Contact the administrator.'
            ], 403);
        }

        $token = $user->createToken('daystar_auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'full_name' => $user->full_name,
                'username' => $user->username,
                'role' => $user->role,
                'email' => $user->email,
                'department' => $user->department,
                'photo' => $user->photo,
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'full_name' => $user->full_name,
                'username' => $user->username,
                'role' => $user->role,
                'email' => $user->email,
                'department' => $user->department,
                'photo' => $user->photo,
                'active' => $user->active,
            ]
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Signed out successfully.'
        ]);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $request->validate([
            'current_password' => 'required|string',
            'password' => 'required|string|min:6|confirmed',
        ]);

        $user = $request->user();
        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json(['message' => 'Current password does not match.'], 422);
        }

        $user->update(['password' => Hash::make($request->password)]);

        \App\Models\ActivityLog::create([
            'user_id' => $user->id,
            'username' => $user->username,
            'full_name' => $user->full_name,
            'role' => $user->role,
            'type' => 'update',
            'action' => "User @{$user->username} updated their own login password",
        ]);

        return response()->json(['message' => 'Password updated successfully.']);
    }
}
