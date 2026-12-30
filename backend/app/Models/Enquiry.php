<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Enquiry extends Model {
    protected $table = 'cms_leads';
    
    public $timestamps = false;
    public $incrementing = false;
    protected $keyType = 'string';
    protected $guarded = [];
    protected function casts(): array { return ['revision'=>'integer','created_at'=>'integer','updated_at'=>'integer']; }
}
