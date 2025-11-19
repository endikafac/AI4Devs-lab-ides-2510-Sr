// Simple test script to exercise login, whoami and create candidate endpoints
(async () => {
  try {
    const base = 'http://localhost:3010';
    const loginRes = await fetch(`${base}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@example.com', password: 'password123' }),
    });
    const loginBody = await loginRes.json();
    console.log('login status', loginRes.status, loginBody);
    const token = loginBody.token;
    if (!token) throw new Error('No token received');

    const whoamiRes = await fetch(`${base}/api/v1/debug/whoami`, { headers: { Authorization: `Bearer ${token}` } });
    console.log('whoami', await whoamiRes.json());

    // Create a test candidate
    const ts = Date.now();
    const payload = {
      candidate: { first_name: 'Test'+ts, last_name: 'User', email: `test+${ts}@example.com`, desired_salary: 50000 },
      educations: [],
      experiences: [],
      documents: [],
    };
    const createRes = await fetch(`${base}/api/v1/candidates/manual`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    console.log('create status', createRes.status, await createRes.json());
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
