const http = require('http');

const json = (res, code, body) => {
  const payload = JSON.stringify(body);
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
  });
  res.end(payload);
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });

const negotiationState = new Map();
const transferState = new Map();

const providerServer = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return json(res, 204, {});

  if (req.method === 'GET' && req.url === '/api/v1/catalog/datasets') {
    return json(res, 200, {
      value: [
        {
          '@id': 'urn:asset:dataset-1',
          name: 'Weather Data',
          description: 'Historical weather information',
          'policy-id': 'urn:policy:1'
        },
        {
          '@id': 'urn:asset:dataset-2',
          name: 'Traffic Information',
          description: 'Real-time traffic data',
          'policy-id': 'urn:policy:2'
        }
      ]
    });
  }

  if (req.method === 'GET' && req.url === '/api/v1/ids/multipart') {
    return json(res, 200, { status: 'ok' });
  }

  return json(res, 404, { error: 'Not Found', path: req.url });
});

const consumerServer = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return json(res, 204, {});

  if (req.method === 'POST' && req.url === '/api/v1/contractnegotiations') {
    try {
      await readBody(req);
      const id = `neg-${Date.now()}`;
      negotiationState.set(id, {
        state: 'AGREED',
        contractAgreement: { id: `contract-${Date.now()}` }
      });
      return json(res, 200, { id });
    } catch (e) {
      return json(res, 400, { error: 'Invalid JSON body' });
    }
  }

  if (req.method === 'GET' && req.url.startsWith('/api/v1/contractnegotiations/')) {
    const id = req.url.split('/').pop();
    const status = negotiationState.get(id) || { state: 'AGREED', contractAgreement: { id: `contract-${id}` } };
    return json(res, 200, status);
  }

  if (req.method === 'POST' && req.url === '/api/v1/transferprocesses') {
    try {
      await readBody(req);
      const id = `tx-${Date.now()}`;
      transferState.set(id, { state: 'COMPLETED' });
      return json(res, 200, { id });
    } catch (e) {
      return json(res, 400, { error: 'Invalid JSON body' });
    }
  }

  if (req.method === 'GET' && req.url.startsWith('/api/v1/transferprocesses/')) {
    const id = req.url.split('/').pop();
    const status = transferState.get(id) || { state: 'COMPLETED' };
    return json(res, 200, status);
  }

  return json(res, 404, { error: 'Not Found', path: req.url });
});

providerServer.listen(8181, () => {
  console.log('Mock Provider running on http://localhost:8181');
});

consumerServer.listen(9191, () => {
  console.log('Mock Consumer running on http://localhost:9191');
});
