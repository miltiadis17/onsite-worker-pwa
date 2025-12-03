import { NextRequest, NextResponse } from 'next/server';
import { mockReports } from '../../mock-data';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 200));

    const report = mockReports.find((r) => r.id === id);

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error('Error in GET /api/reports/:id:', error);
    return NextResponse.json(
      { error: 'Failed to fetch report' },
      { status: 500 }
    );
  }
}
