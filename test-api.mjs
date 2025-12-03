#!/usr/bin/env node

/**
 * API Test Script
 *
 * This script tests all mock API endpoints.
 * Run: npm run dev (in separate terminal), then node test-api.mjs
 */

const BASE_URL = process.env.API_URL || 'http://localhost:3001/api';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testEndpoint(name, method, url, body = null) {
  try {
    log(`\n→ Testing: ${method} ${url}`, 'cyan');

    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${url}`, options);
    const data = await response.json();

    if (response.ok) {
      log(`✓ ${name} - Status: ${response.status}`, 'green');
      log(`  Response: ${JSON.stringify(data).substring(0, 100)}...`, 'reset');
      return { success: true, data };
    } else {
      log(`✗ ${name} - Status: ${response.status}`, 'red');
      log(`  Error: ${JSON.stringify(data)}`, 'red');
      return { success: false, error: data };
    }
  } catch (error) {
    log(`✗ ${name} - Error: ${error.message}`, 'red');
    return { success: false, error: error.message };
  }
}

async function runTests() {
  log('\n=================================', 'blue');
  log('  API Endpoints Test Suite', 'blue');
  log('=================================', 'blue');

  let passed = 0;
  let failed = 0;

  // Masters Tests
  log('\n📋 Testing Masters API', 'yellow');
  let result = await testEndpoint('Get all masters', 'GET', '/masters');
  result.success ? passed++ : failed++;

  result = await testEndpoint('Get master by ID', 'GET', '/masters/master-1');
  result.success ? passed++ : failed++;

  result = await testEndpoint('Get non-existent master', 'GET', '/masters/invalid-id');
  // This should fail with 404, which is expected
  !result.success && result.error?.error === 'Master not found' ? passed++ : failed++;

  // Materials Tests
  log('\n🔧 Testing Materials API', 'yellow');
  result = await testEndpoint('Get all materials', 'GET', '/materials');
  result.success ? passed++ : failed++;

  result = await testEndpoint('Get material by ID', 'GET', '/materials/mat-1');
  result.success ? passed++ : failed++;

  // Jobs Tests
  log('\n💼 Testing Jobs API', 'yellow');
  result = await testEndpoint('Get all jobs', 'GET', '/jobs');
  result.success ? passed++ : failed++;

  result = await testEndpoint('Get jobs by master', 'GET', '/jobs?masterId=master-1');
  result.success ? passed++ : failed++;

  result = await testEndpoint('Get job by ID', 'GET', '/jobs/job-1');
  result.success ? passed++ : failed++;

  const jobData = result.data;

  result = await testEndpoint('Update job status', 'PATCH', '/jobs/job-1', {
    status: 'in_progress',
  });
  result.success ? passed++ : failed++;

  // Reports Tests
  log('\n📝 Testing Reports API', 'yellow');
  result = await testEndpoint('Get all reports', 'GET', '/reports');
  result.success ? passed++ : failed++;

  result = await testEndpoint('Get reports by job', 'GET', '/reports?jobId=job-4');
  result.success ? passed++ : failed++;

  result = await testEndpoint('Get reports by master', 'GET', '/reports?masterId=master-1');
  result.success ? passed++ : failed++;

  result = await testEndpoint('Create new report', 'POST', '/reports', {
    jobId: 'job-2',
    masterId: 'master-1',
    description: 'Тестовый отчет: заменены автоматы в щитке',
    materialsUsed: [
      { materialId: 'mat-2', quantity: 3 },
      { materialId: 'mat-7', quantity: 6 },
    ],
    photos: [],
    createdAt: new Date().toISOString(),
  });
  result.success ? passed++ : failed++;

  if (result.success && result.data?.id) {
    result = await testEndpoint('Get created report', 'GET', `/reports/${result.data.id}`);
    result.success ? passed++ : failed++;
  } else {
    failed++;
  }

  // Verify job status was updated after report creation
  result = await testEndpoint('Verify job completed', 'GET', '/jobs/job-2');
  if (result.success && result.data?.status === 'completed') {
    log('  ✓ Job status correctly updated to completed', 'green');
    passed++;
  } else {
    log('  ✗ Job status not updated', 'red');
    failed++;
  }

  // Summary
  log('\n=================================', 'blue');
  log('  Test Results', 'blue');
  log('=================================', 'blue');
  log(`Total Tests: ${passed + failed}`, 'cyan');
  log(`Passed: ${passed}`, 'green');
  log(`Failed: ${failed}`, failed > 0 ? 'red' : 'green');
  log('=================================\n', 'blue');

  if (failed === 0) {
    log('🎉 All tests passed!', 'green');
  } else {
    log('⚠️  Some tests failed', 'red');
    process.exit(1);
  }
}

// Check if server is running
async function checkServer() {
  try {
    await fetch(BASE_URL);
    return true;
  } catch (error) {
    log('\n❌ Server is not running!', 'red');
    log('Please start the development server first:', 'yellow');
    log('  npm run dev\n', 'cyan');
    return false;
  }
}

// Run tests
(async () => {
  const serverRunning = await checkServer();
  if (serverRunning) {
    await runTests();
  }
})();
