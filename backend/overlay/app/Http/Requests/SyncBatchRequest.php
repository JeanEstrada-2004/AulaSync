<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SyncBatchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'deviceId' => ['required', 'string'],
            'deviceTs' => ['required', 'date'],
            'ops' => ['required', 'array'],
            'ops.*.opId' => ['required', 'string'],
            'ops.*.entity' => ['required', 'string'],
            'ops.*.opType' => ['required', 'string'],
            'ops.*.payload' => ['required', 'array'],
            'ops.*.ts' => ['required'],
        ];
    }
}

