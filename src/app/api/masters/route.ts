import { NextRequest, NextResponse } from 'next/server';
import { mockMasters } from '../mock-data';

export async function GET(request: NextRequest) {
  try {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    return NextResponse.json(mockMasters);
  } catch (error) {
    console.error('Error in GET /api/masters:', error);
    return NextResponse.json(
      { error: 'Failed to fetch masters' },
      { status: 500 }
    );
  }
}
