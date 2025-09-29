
const express = require('express');
const fs = require('fs').promises;
const app = express();
const PORT = process.env.PORT || 3000;

const USERNAME = 'Samsun';

function simulateDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fetchDataCallback(callback) {
  setTimeout(() => {
    if (Math.random() < 0.1) {
      return callback(new Error('Callback: simulated network error'), null);
    }
    callback(null, { id: 1, name: USERNAME });
  }, 1000);
}

function fetchDataPromise() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.1) return reject(new Error('Promise: simulated network error'));
      resolve({ id: 1, name: USERNAME });
    }, 1000);
  });
}

async function fetchDataAsync() {
  await simulateDelay(1000);
  if (Math.random() < 0.1) throw new Error('Async: simulated network error');
  return { id: 1, name: USERNAME };
}

app.get('/callback', (req, res) => {
  fetchDataCallback((err, data) => {
    if (err) {
      console.error('Callback error:', err.message);
      return res.status(500).json({ source: 'callback', error: err.message });
    }
    res.json({ source: 'callback', data });
  });
});

app.get('/promise', (req, res) => {
  fetchDataPromise()
    .then((data) => res.json({ source: 'promise', data }))
    .catch((err) => {
      console.error('Promise error:', err.message);
      res.status(500).json({ source: 'promise', error: err.message });
    });
});

app.get('/async', async (req, res) => {
  try {
    const data = await fetchDataAsync();
    res.json({ source: 'async', data });
  } catch (err) {
    console.error('Async error:', err.message);
    res.status(500).json({ source: 'async', error: err.message });
  }
});

app.get('/file', async (req, res) => {
  try {
    const raw = await fs.readFile('sample.txt', 'utf8'); 
    let content = raw;
    try {
      content = JSON.parse(raw);
    } catch (_) {
    }
    res.json({ source: 'file', content });
  } catch (err) {
    console.error('File read error:', err.message);
    res.status(500).json({ source: 'file', error: err.message });
  }
});

app.get('/chain', async (req, res) => {
  const steps = [];
  try {
    steps.push('Starting login...');
    await simulateDelay(500);
    if (req.query.fail === 'login') throw new Error('Login failed (simulated)');
    steps.push('Login successful');

    steps.push('Fetching data...');
    const data = await fetchDataPromise(); // may throw
    steps.push(`Data fetched: ${JSON.stringify(data)}`);

    steps.push('Rendering view...');
    await simulateDelay(300);
    steps.push(`Rendered view for ${data.name}`);

    res.json({ source: 'chain', steps });
  } catch (err) {
    console.error('Chain error:', err.message);
    steps.push(`Error: ${err.message}`);
    res.status(500).json({ source: 'chain', steps, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});
