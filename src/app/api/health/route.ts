import { NextResponse } from 'next/server';
import { GAME_VERSION } from '@/config/version';

export async function GET() {
    return NextResponse.json({
        status: 'ok',
        version: GAME_VERSION
    });
}
