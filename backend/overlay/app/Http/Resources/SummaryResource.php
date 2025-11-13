<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class SummaryResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'classroomId' => $this['classroomId'],
            'period' => $this['period'],
            'pct_completed' => $this['pct_completed'],
            'avg_score' => $this['avg_score'],
            'total_time' => $this['total_time'],
        ];
    }
}

