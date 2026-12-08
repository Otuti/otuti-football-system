<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Player extends Model
{
    protected $fillable = [
        'full_name',
        'player_id',
        'jersey',
        'position',
        'role_title',
        'team',
        'dob',
        'birthplace',
        'nationality',
        'height',
        'preferred_foot',
        'phone',
        'joined',
        'previous_clubs',
        'appearances',
        'goals',
        'assists',
        'clean_sheets',
        'minutes_played',
        'quote',
        'bio',
        'status',
        'notes',
        'photo',
    ];

    protected $casts = [
        'jersey' => 'integer',
        'appearances' => 'integer',
        'goals' => 'integer',
        'assists' => 'integer',
        'clean_sheets' => 'integer',
        'minutes_played' => 'integer',
        'dob' => 'date',
        'joined' => 'date',
    ];
}
