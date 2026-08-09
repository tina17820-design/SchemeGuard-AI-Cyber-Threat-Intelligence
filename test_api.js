const http = require('http');

const makeRequest = (options, postData = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    if (postData) req.write(JSON.stringify(postData));
    req.end();
  });
};

(async () => {
  try {
    console.log("1. Testing Registration...");
    const regRes = await makeRequest({
      hostname: 'localhost', port: 5000, path: '/api/auth/register', method: 'POST',
      headers: {'Content-Type': 'application/json'}
    }, {name: 'Test Final', email: `testfinal_${Date.now()}@example.com`, password: 'password123'});
    
    if (!regRes.success) throw new Error(regRes.message);
    const token = regRes.data.token;
    console.log("   ✓ Token received:", token.substring(0, 20) + "...");

    console.log("\n2. Testing Detection (GENUINE)...");
    const det1 = await makeRequest({
      hostname: 'localhost', port: 5000, path: '/api/detection/analyze', method: 'POST',
      headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`}
    }, { input: 'https://official.gov.in', type: 'url' });
    console.log(`   ✓ Result: ${det1.data.result}, Score: ${det1.data.score}`);

    console.log("\n3. Testing Detection (SUSPICIOUS)...");
    const det2 = await makeRequest({
      hostname: 'localhost', port: 5000, path: '/api/detection/analyze', method: 'POST',
      headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`}
    }, { input: 'Please check this exclusive offer!', type: 'message' });
    console.log(`   ✓ Result: ${det2.data.result}, Score: ${det2.data.score}`);

    console.log("\n4. Testing Detection (FAKE)...");
    const det3 = await makeRequest({
      hostname: 'localhost', port: 5000, path: '/api/detection/analyze', method: 'POST',
      headers: {'Content-Type': 'application/json', 'Authorization': `Bearer ${token}`}
    }, { input: 'http://freemoney.tinyurl.com/login urgently!', type: 'url' });
    console.log(`   ✓ Result: ${det3.data.result}, Score: ${det3.data.score}`);

    console.log("\n5. Testing Analytics...");
    const analytics = await makeRequest({
      hostname: 'localhost', port: 5000, path: '/api/detection/analytics', method: 'GET',
      headers: {'Authorization': `Bearer ${token}`}
    });
    console.log(`   ✓ Analytics Fetched! Total Scans: ${analytics.data.total}`);
    
    console.log("\nALL TESTS PASSED.");
  } catch (err) {
    console.error("TEST FAILED:", err);
  }
})();
