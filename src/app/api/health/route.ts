import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    app: 'letsrite Official Letter Generator',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
}
