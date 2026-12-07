<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ManagementMessage extends Model
{
    protected $fillable = [
        'user_id',
        'username',
        'full_name',
        'role',
        'channel',
        'message',
        'priority',
        'pinned',
        'reply_to_id',
    ];

    protected $casts = [
        'pinned' => 'boolean',
    ];
}
