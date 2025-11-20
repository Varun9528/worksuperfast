import { NextResponse } from 'next/server';

export async function GET() {
  // Redirect to NextAuth Google provider
  return NextResponse.redirect(new URL('/api/auth/signin/google', process.env.NEXTAUTH_URL || 'http://localhost:3000'));
}