const http = require('http');

function check(url) {
    return new Promise((resolve, reject) => {
        const req = http.get(url, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                try {
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        const json = JSON.parse(data);
                        resolve({ ok: true, data: json });
                    } else {
                        resolve({ ok: false, status: res.statusCode, body: data });
                    }
                } catch (e) { resolve({ ok: false, error: e.message }); }
            });
        });
        req.on('error', (e) => resolve({ ok: false, error: e.message }));
        req.setTimeout(2000, () => { req.abort(); resolve({ ok: false, error: 'Timeout' }); });
    });
}

async function run() {
    console.log('Checking API...');
    const items = await check('http://127.0.0.1:3000/api/items');
    const analytics = await check('http://127.0.0.1:3000/api/analytics');

    console.log('Items Endpoint:', items.ok ? `OK (Count: ${Array.isArray(items.data) ? items.data.length : 'Not Array'})` : `FAIL (${items.error || items.status})`);
    console.log('Analytics Endpoint:', analytics.ok ? 'OK' : `FAIL (${analytics.error || analytics.status})`);
}

run();
