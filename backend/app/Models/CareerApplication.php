<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class CareerApplication extends Model {
    protected $table = 'cms_applications';
    
    public $timestamps = false;
    public $incrementing = false;
    protected $keyType = 'string';
    protected $guarded = [];
    protected function casts(): array { return ['revision'=>'integer','created_at'=>'integer','updated_at'=>'integer']; }
}
