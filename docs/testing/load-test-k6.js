import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '15s', target: 50 },
    { duration: '30s', target: 100 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';
const USERNAME = __ENV.ADMIN_USER || 'admin_01';
const PASSWORD = __ENV.ADMIN_PASS || 'BlueMoon@2026';

export function setup() {
  const loginRes = http.post(
    `${BASE_URL}/api/auth/login`,
    JSON.stringify({ username: USERNAME, password: PASSWORD }),
    { headers: { 'Content-Type': 'application/json' } }
  );
  check(loginRes, { 'login 200': (r) => r.status === 200 });
  return { token: loginRes.json('accessToken') };
}

export default function (data) {
  const headers = { Authorization: `Bearer ${data.token}` };

  const health = http.get(`${BASE_URL}/api/health`);
  check(health, { 'health 200': (r) => r.status === 200 });

  const dashboard = http.get(`${BASE_URL}/api/dashboard/summary`, { headers });
  check(dashboard, { 'dashboard 200': (r) => r.status === 200 });

  const parking = http.get(`${BASE_URL}/api/parking/summary`, { headers });
  check(parking, { 'parking 200': (r) => r.status === 200 });

  const reports = http.get(`${BASE_URL}/api/reports/invoices/excel`, { headers });
  check(reports, { 'reports 200': (r) => r.status === 200 });

  sleep(0.5);
}