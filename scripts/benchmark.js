
import 'dotenv/config';
import { performance } from 'node:perf_hooks';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';

const BASE_URL = 'http://localhost:5000';
const LOCAL_URI = 'mongodb://127.0.0.1:27017/status200_test';

const REQUESTS = 100;
const CONCURRENCY = 10;

function requireLocalDatabase() {
  const uri =
    process.env.MONGO_URI || process.env.MONGODB_URI;

  if (uri !== LOCAL_URI) {
    throw new Error(
      'Benchmark requires the local status200_test database.'
    );
  }
}

async function benchmark(name, path, options = {}) {
  const durations = [];
  let successful = 0;
  let failed = 0;

  async function request() {
    const start = performance.now();

    try {
      const response = await fetch(
        `${BASE_URL}${path}`, options
      );

      await response.text();

      if (response.ok) {
        successful++;
        durations.push(performance.now() - start);
      } else {
        failed++;
      }
    } catch {
      failed++;
    }
  }

  // Warm-up requests
  for (let i = 0; i < 5; i++) {
    const response = await fetch(
      `${BASE_URL}${path}`, options
    );

    await response.text();

    if (!response.ok) {
      throw new Error(
        `Warm-up failed: ${name} (${response.status})`
      );
    }
  }

  const totalStart = performance.now();

  for (let i = 0; i < REQUESTS; i += CONCURRENCY) {
    const batchSize = Math.min(
      CONCURRENCY, REQUESTS - i
    );

    await Promise.all(
      Array.from({ length: batchSize }, request)
    );
  }

  const totalTime =
    (performance.now() - totalStart) / 1000;

  durations.sort((a, b) => a - b);

  const average = durations.length
    ? durations.reduce((a, b) => a + b, 0) /
      durations.length
    : 0;

  const percentile = (p) => durations.length
    ? durations[Math.ceil(p * durations.length) - 1]
    : 0;

  return {
    Endpoint: name,
    Requests: REQUESTS,
    Passed: successful,
    Failed: failed,
    'Average (ms)': average.toFixed(2),
    'Median (ms)': percentile(0.5).toFixed(2),
    'P95 (ms)': percentile(0.95).toFixed(2),
    'Min (ms)': (durations[0] ?? 0).toFixed(2),
    'Max (ms)': (durations.at(-1) ?? 0).toFixed(2),
    'Req/sec': (successful / totalTime).toFixed(2),
    'Error rate':
      `${(failed / REQUESTS * 100).toFixed(2)}%`
  };
}

async function login(email, password, expectedRole) {
  const response = await fetch(
    `${BASE_URL}/api/auth/login`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    }
  );

  if (!response.ok) {
    throw new Error(
      `Benchmark login failed: ${response.status}`
    );
  }

  const user = await response.json();

  if (user.role !== expectedRole || !user.token) {
    throw new Error(
      `Unexpected benchmark authentication role: ${user.role}`
    );
  }

  return {
    Authorization: `Bearer ${user.token}`
  };
}

async function main() {
  requireLocalDatabase();

  console.log('\n========================================');
  console.log(' STATUS 200 - BACKEND PERFORMANCE AUDIT');
  console.log('========================================');
  console.log(`Requests per endpoint: ${REQUESTS}`);
  console.log(`Concurrent requests: ${CONCURRENCY}`);
  console.log(`Target: ${BASE_URL}`);
  console.log('RBAC: Enabled');
  console.log(`Date: ${new Date().toISOString()}\n`);

  const createdIds = [];

  await mongoose.connect(LOCAL_URI);

  try {
    const adminEmail =
      `benchmark-admin-${randomUUID()}@example.com`;

    const userEmail =
      `benchmark-user-${randomUUID()}@example.com`;

    const adminPassword = randomUUID();
    const userPassword = randomUUID();

    // Temporary administrator fixture
    const admin = await User.create({
      name: 'Temporary Benchmark Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin'
    });

    createdIds.push(admin._id);

    // Temporary regular user fixture
    const user = await User.create({
      name: 'Temporary Benchmark User',
      email: userEmail,
      password: userPassword,
      role: 'user'
    });

    createdIds.push(user._id);

    const adminHeaders = await login(
      adminEmail,
      adminPassword,
      'admin'
    );

    const userHeaders = await login(
      userEmail,
      userPassword,
      'user'
    );

    const results = [];

    results.push(
      await benchmark(
        'API Health',
        '/api/health'
      )
    );

    results.push(
      await benchmark(
        'User Directory (Admin)',
        '/api/users',
        { headers: adminHeaders }
      )
    );

    results.push(
      await benchmark(
        'User Profile',
        '/api/users/profile',
        { headers: userHeaders }
      )
    );

    results.push(
      await benchmark(
        'Ticket List',
        '/api/tickets',
        { headers: userHeaders }
      )
    );

    console.table(results);

    const failures = results.reduce(
      (sum, result) => sum + result.Failed,
      0
    );

    console.log(
      `\nTotal requests: ${REQUESTS * results.length}`
    );

    console.log(`Total failures: ${failures}`);
    console.log('Benchmark completed.');

    if (failures > 0) {
      process.exitCode = 1;
    }

  } finally {
    try {
      // Remove only accounts created by this benchmark
      if (createdIds.length > 0) {
        await User.deleteMany({
          _id: { $in: createdIds }
        });

        console.log(
          'Temporary benchmark accounts removed.'
        );
      }
    } finally {
      await mongoose.disconnect();
    }
  }
}

main().catch(error => {
  console.error('Benchmark failed:', error.message);
  process.exitCode = 1;
});
