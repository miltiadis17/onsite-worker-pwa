import { NextRequest, NextResponse } from 'next/server';
import { mockMaterials } from '../mock-data';

export async function GET(request: NextRequest) {
  try {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    return NextResponse.json(mockMaterials);
  } catch (error) {
    console.error('Error in GET /api/materials:', error);
    return NextResponse.json(
      { error: 'Failed to fetch materials' },
      { status: 500 }
    );
  }
}
