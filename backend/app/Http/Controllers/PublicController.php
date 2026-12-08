<?php

namespace App\Http\Controllers;

use App\Models\AcademyPlayer;
use App\Models\ActivityLog;
use App\Models\ClubProfile;
use App\Models\MatchFixture;
use App\Models\Member;
use App\Models\Player;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicController extends Controller
{
    public function profile(): JsonResponse
    {
        $profile = ClubProfile::first();
        if (!$profile) {
            return response()->json([
                'club_name' => 'DAYSTAR UNITED FC',
                'short_name' => 'Daystar United FC',
                'seo_title' => 'Daystar United FC',
                'seo_description' => 'Official website of Daystar United FC in Oluko Subcounty, Ayivu East, Arua City, Uganda.',
                'seo_keywords' => 'Daystar United FC, Daystar FC, Arua City football, West Nile Regional League',
                'motto' => 'NEVER GIVE UP',
                'founded' => '2015',
                'home_ground' => 'Alua Primary School Playground',
                'location' => 'Oluko Subcounty, Ayivu East, Arua City, Uganda',
                'email' => 'info@daystarunitedfc.org',
                'phone' => '+256 772 123 456',
            ]);
        }

        return response()->json($profile->only([
            'club_name',
            'short_name',
            'seo_title',
            'seo_description',
            'seo_keywords',
            'founded',
            'location',
            'home_ground',
            'email',
            'phone',
            'motto',
            'colors',
            'vision',
            'mission',
        ]));
    }

    public function academy(): JsonResponse
    {
        return response()->json(
            AcademyPlayer::orderBy('created_at', 'desc')->get()
        );
    }

    public function matches(): JsonResponse
    {
        return response()->json(
            MatchFixture::orderBy('date', 'desc')->get()
        );
    }

    public function players(): JsonResponse
    {
        return response()->json(
            Player::orderBy('jersey', 'asc')->get()
        );
    }

    public function registerSupporter(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'fullName' => 'required|string|max:255',
            'phone' => 'required|string|max:50',
            'email' => 'nullable|email|max:100',
            'area' => 'nullable|string|max:255',
            'category' => 'nullable|string|max:100',
            'favPlayer' => 'nullable|string|max:255',
            'memberNo' => 'nullable|string|max:100',
        ]);

        $member = Member::create([
            'full_name' => $validated['fullName'],
            'member_no' => $validated['memberNo'] ?? ('DFC-SUP-' . random_int(1000, 9999)),
            'category' => $validated['category'] ?? 'Supporter',
            'phone' => $validated['phone'],
            'email' => $validated['email'] ?? null,
            'area' => $validated['area'] ?? null,
            'joined' => now()->toDateString(),
            'status' => 'Active',
            'notes' => 'Registered via Public Supporters Club. Favorite Player: ' . ($validated['favPlayer'] ?? 'Daystar United FC'),
        ]);

        ActivityLog::create([
            'username' => 'public_web',
            'full_name' => $member->full_name,
            'role' => 'Public',
            'type' => 'create',
            'action' => 'New supporter registered online: ' . $member->full_name . ' (' . $member->member_no . ')',
        ]);

        return response()->json($member, 201);
    }

    public function submitAcademyApplication(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'childName' => 'required|string|max:255',
            'dob' => 'nullable|date',
            'category' => 'required|string|max:120',
            'school' => 'nullable|string|max:255',
            'position' => 'nullable|string|max:100',
            'parentName' => 'required|string|max:255',
            'parentPhone' => 'required|string|max:50',
            'village' => 'nullable|string|max:255',
            'medicalNotes' => 'nullable|string|max:1000',
        ]);

        $scholar = AcademyPlayer::create([
            'full_name' => $validated['childName'],
            'academy_id' => 'DFA-' . random_int(1000, 9999),
            'age_category' => $validated['category'],
            'dob' => $validated['dob'] ?? null,
            'position' => $validated['position'] ?? 'Forward',
            'school' => $validated['school'] ?? null,
            'guardian_name' => $validated['parentName'],
            'guardian_phone' => $validated['parentPhone'],
            'village' => $validated['village'] ?? null,
            'academic_grade' => 'Pending Review',
            'joined' => now()->toDateString(),
            'status' => 'On Trial',
            'notes' => trim('Online trial registration. ' . ($validated['medicalNotes'] ?? '')),
        ]);

        ActivityLog::create([
            'username' => 'public_web',
            'full_name' => $validated['parentName'],
            'role' => 'Public',
            'type' => 'create',
            'action' => 'Online academy trial application submitted for ' . $scholar->full_name,
        ]);

        return response()->json($scholar, 201);
    }

    public function submitInquiry(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'contact' => 'required|string|max:255',
            'subject' => 'nullable|string|max:255',
            'message' => 'required|string|max:2000',
        ]);

        ActivityLog::create([
            'username' => 'public_web',
            'full_name' => $validated['name'],
            'role' => 'Public',
            'type' => 'create',
            'action' => 'Public inquiry [' . ($validated['subject'] ?? 'General') . '] from ' . $validated['name'] . ' (' . $validated['contact'] . '): ' . mb_substr($validated['message'], 0, 200),
        ]);

        return response()->json(['message' => 'Inquiry received by Daystar United FC Secretariat.'], 201);
    }
}
