const { test, expect } = require('@playwright/test');
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8888;
const url = `http://localhost:${PORT}/index.html`;
const publicDir = process.cwd();

const contentTypes = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

let server;

test.setTimeout(5000);

test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    const requestUrl = new URL(req.url, `http://localhost:${PORT}`);
    let pathname = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
    const safePath = path.normalize(path.join(publicDir, pathname));

    if (!safePath.startsWith(publicDir)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.stat(safePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }

      const ext = path.extname(safePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': contentTypes[ext] || 'application/octet-stream'
      });
      fs.createReadStream(safePath).pipe(res);
    });
  });

  await new Promise(resolve => server.listen(PORT, resolve));
});

test.afterAll(() => {
  server.close();
});

test.describe('Server Setup', () => {
  test('should load successfully', async ({ request }) => {
    const response = await request.get(url);
    expect(response.status()).toBe(200);
  });
});

test.describe('HTML', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(url);
  });

  test('should have an H1 with the text "San Diego Top Spots"', async ({ page }) => {
    const heading = page.locator('h1');
    await expect(heading).toHaveText('San Diego Top Spots');
  });

  test('should load the correct page title', async ({ page }) => {
    await expect(page).toHaveTitle('San Diego Top Spots');
  });
});

test.describe('Integration', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(url);
  });

  test('should find a row with data', async ({ page }) => {
    const firstCellText = await page.locator('table tbody tr td').first().textContent();
    expect(firstCellText).toBe("Go For A Run In The San Diego Zoo Safari Park");
  });

  test('should find a link with the correct map url', async ({ page }) => {
    const mapLink = await page.locator('table tbody tr a').first().getAttribute('href');
    expect(mapLink).toBe('https://www.google.com/maps?q=33.09745,-116.99572');
  });
});