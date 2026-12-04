<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClubProfile extends Model
{
    protected $fillable = [
        'club_name',
        'short_name',
        'seo_title',
        'seo_description',
        'seo_keywords',
        'founded',
        'location',
        'home_ground',
        'po_box',
        'email',
        'phone',
        'motto',
        'colors',
        'vision',
        'mission',
    ];
}
