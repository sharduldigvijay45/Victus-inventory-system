const assert = require('node:assert/strict');
const { test } = require('node:test');

const BASE_URL = 'http://localhost:5000/api';

// Helper: API call with optional JWT token
async function apiCall(path, method = 'GET', body = null, token = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test('Victus Backend — Security, Stock Validation & Order Lifecycle Checks', async (t) => {
  // 1. Unauthenticated request reject check
  await t.test('1. Protected route rejects request without token (401)', async () => {
    const res = await apiCall('/products');
    assert.equal(res.status, 401, `Expected 401, got ${res.status}`);
  });

  // 2. Invalid credentials check
  await t.test('2. Login rejects invalid password (401)', async () => {
    const res = await apiCall('/auth/login', 'POST', {
      email: 'admin@victus.com',
      password: 'wrong_password_123',
    });
    assert.ok([400, 401].includes(res.status), `Expected 400/401, got ${res.status}`);
  });

  // 3. Invalid negative stock adjustment check (needs ADMIN token)
  // Apna real admin login token/email-password yahan use kar sakte ho
  const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL || 'admin@victus.com';
  const ADMIN_PASS = process.env.TEST_ADMIN_PASS || 'admin123';

  const loginRes = await apiCall('/auth/login', 'POST', {
    email: ADMIN_EMAIL,
    password: ADMIN_PASS,
  });

  if (loginRes.status !== 200 || !loginRes.data.token) {
    console.log(
      'ℹ️ Note: Admin login skipped (set TEST_ADMIN_EMAIL & TEST_ADMIN_PASS to run authenticated tests).'
    );
    return;
  }

  const adminToken = loginRes.data.token;

  await t.test('3. Negative/zero stock adjustment is rejected (400)', async () => {
    const productsRes = await apiCall('/products', 'GET', null, adminToken);
    assert.equal(productsRes.status, 200);
    const firstProduct = productsRes.data[0];
    if (!firstProduct) return;

    const res = await apiCall(`/products/${firstProduct.id}/stock`, 'POST', {
      movement_type: 'manual_reduction',
      quantity: 0,
      remarks: 'Invalid zero qty test',
    }, adminToken);

    assert.equal(res.status, 400, `Expected 400 for zero quantity, got ${res.status}`);
  });

  await t.test('4. Manual reduction without remarks is rejected (400)', async () => {
    const productsRes = await apiCall('/products', 'GET', null, adminToken);
    const firstProduct = productsRes.data[0];
    if (!firstProduct) return;

    const res = await apiCall(`/products/${firstProduct.id}/stock`, 'POST', {
      movement_type: 'manual_reduction',
      quantity: 1,
      remarks: '',
    }, adminToken);

    assert.equal(res.status, 400, `Expected 400 for missing remarks, got ${res.status}`);
  });

  await t.test('5. Reduction exceeding available stock is rejected (400)', async () => {
    const productsRes = await apiCall('/products', 'GET', null, adminToken);
    const firstProduct = productsRes.data[0];
    if (!firstProduct) return;

    const excessiveQty = Number(firstProduct.available_stock) + 9999;
    const res = await apiCall(`/products/${firstProduct.id}/stock`, 'POST', {
      movement_type: 'manual_reduction',
      quantity: excessiveQty,
      remarks: 'Exceeds stock test',
    }, adminToken);

    assert.equal(res.status, 400, `Expected 400 for negative stock, got ${res.status}`);
  });

  await t.test('6. Invalid order status transition is rejected (400)', async () => {
    const ordersRes = await apiCall('/orders', 'GET', null, adminToken);
    const terminalOrder = (ordersRes.data || []).find((o) =>
      ['completed', 'cancelled'].includes(o.status)
    );
    if (!terminalOrder) return;

    const res = await apiCall(
      `/orders/${terminalOrder.id}/status`,
      'PUT',
      { status: 'confirmed' },
      adminToken
    );
    assert.equal(res.status, 400, `Expected 400 for terminal state change, got ${res.status}`);
  });
});