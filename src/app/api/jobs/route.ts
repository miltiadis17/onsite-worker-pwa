import { NextRequest, NextResponse } from 'next/server';
import { mockJobs, getJobsByMasterId } from '../mock-data';

export async function GET(request: NextRequest) {
  try {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    const searchParams = request.nextUrl.searchParams;
    const masterId = searchParams.get('masterId');

    if (masterId) {
      const jobs = getJobsByMasterId(masterId);
      return NextResponse.json(jobs);
    }

    // Return all jobs if no masterId filter
    return NextResponse.json(mockJobs);
  } catch (error) {
    console.error('Error in GET /api/jobs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    );
  }
}
