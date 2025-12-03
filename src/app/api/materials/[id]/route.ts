import { NextRequest, NextResponse } from 'next/server';
import { mockMaterials } from '../../mock-data';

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

    const material = mockMaterials.find((m) => m.id === id);

    if (!material) {
      return NextResponse.json(
        { error: 'Material not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(material);
  } catch (error) {
    console.error('Error in GET /api/materials/:id:', error);
    return NextResponse.json(
      { error: 'Failed to fetch material' },
      { status: 500 }
    );
  }
}
