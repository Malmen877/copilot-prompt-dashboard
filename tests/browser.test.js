const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { createServer } = require('node:http');
const { existsSync, mkdtempSync, readFileSync, rmSync, statSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { extname, join, resolve, sep } = require('node:path');

const ROOT = resolve(__dirname, '..');
const browser = process.env.CHROMIUM_BIN || ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find(existsSync);
const mimeTypes = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.png': 'image/png',
};

test('browser integration: dialogs, privacy, import/export, accessibility, and responsive themes', {
  skip: !browser && 'Set CHROMIUM_BIN or install Chromium to run browser integration tests.',
  timeout: 60000,
}, async () => {
  const server = createServer((request, response) => {
    let target;
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      target = resolve(ROOT, '.' + pathname);
    } catch (error) {
      response.writeHead(400).end();
      return;
    }
    if (!target.startsWith(ROOT + sep)) {
      response.writeHead(404).end();
      return;
    }
    const file = statSync(target, { throwIfNoEntry: false });
    if (!file?.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'content-type': mimeTypes[extname(target)] || 'application/octet-stream' });
    response.end(readFileSync(target));
  });
  const profile = mkdtempSync(join(tmpdir(), 'butiksindex-browser-'));

  try {
    await new Promise((resolveListen, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolveListen);
    });
    const url = `http://127.0.0.1:${server.address().port}/tests/browser.html`;
    const args = [
      '--headless',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--disable-background-networking',
      '--no-first-run',
      `--user-data-dir=${profile}`,
      '--window-size=1280,1000',
      '--virtual-time-budget=10000',
      '--dump-dom',
      url,
    ];
    const { stdout, stderr } = await new Promise((resolveRun, rejectRun) => {
      const child = spawn(browser, args, { stdio: ['ignore', 'pipe', 'pipe'] });
      let output = '';
      let errors = '';
      const timer = setTimeout(() => child.kill('SIGKILL'), 50000);
      child.stdout.setEncoding('utf8').on('data', (data) => { output += data; });
      child.stderr.setEncoding('utf8').on('data', (data) => { errors += data; });
      child.once('error', (error) => {
        clearTimeout(timer);
        rejectRun(error);
      });
      child.once('close', (code) => {
        clearTimeout(timer);
        if (code !== 0) rejectRun(new Error(`Chromium exited with ${code}: ${errors.slice(-2000)}`));
        else resolveRun({ stdout: output, stderr: errors });
      });
    });
    assert.match(stdout, /id="results"[^>]*data-result="passed"/, `${stdout}\n${stderr.slice(-2000)}`);
    assert.doesNotMatch(stdout, /data-result="failed"/, stdout);
  } finally {
    await new Promise((resolveClose) => server.close(resolveClose));
    rmSync(profile, { recursive: true, force: true });
  }
});
