import { NextRequest, NextResponse } from 'next/server';
import {
  mockReports,
  addReport,
  getReportsByJobId,
  getReportsByMasterId,
  updateJob,
} from '../mock-data';
import { Report } from '@/types/report';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  try {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    const searchParams = request.nextUrl.searchParams;
    const jobId = searchParams.get('jobId');
    const masterId = searchParams.get('masterId');

    if (jobId) {
      const reports = getReportsByJobId(jobId);
      return NextResponse.json(reports);
    }

    if (masterId) {
      const reports = getReportsByMasterId(masterId);
      return NextResponse.json(reports);
    }

    // Return all reports if no filter
    return NextResponse.json(mockReports);
  } catch (error) {
    console.error('Error in GET /api/reports:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reports' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Simulate network delay (longer for create operations)
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Create new report with server-generated fields
    const newReport: Report = {
      ...body,
      id: body.id || uuidv4(),
      syncStatus: 'synced' as const,
      retryCount: 0,
      updatedAt: Date.now(),
      createdAt: body.createdAt || new Date().toISOString(),
    };

    // Add report to mock data
    addReport(newReport);

    // Update related job status to completed
    if (newReport.jobId) {
      updateJob(newReport.jobId, {
        status: 'completed',
      });
    }

    return NextResponse.json(newReport, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/reports:', error);
    return NextResponse.json(
      { error: 'Failed to create report' },
      { status: 500 }
    );
  }
}
