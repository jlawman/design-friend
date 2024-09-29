import { NextResponse } from 'next/server';

export const maxDuration = 60; // This function can run for a maximum of 5 seconds
export const dynamic = 'force-dynamic';
 
export async function GET() {
  try {
    // Simulating a long-running operation
    await new Promise(resolve => setTimeout(resolve, 50000)); // 50 seconds

    return NextResponse.json({ message: 'Long operation completed successfully' });
  } catch (error) {
    console.error('Error in long-running operation:', error);
    return NextResponse.json({ error: 'An error occurred during the operation' }, { status: 500 });
  }
}
