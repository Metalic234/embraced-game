#!/usr/bin/env node
// Build the Android APK on EAS, then put the file in a new GitHub release.
// Run: npm run build:apk
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cwd = process.cwd();
const appJson = JSON.parse(readFileSync(join(cwd, 'app.json'), 'utf8')).expo ?? {};
const version = String(appJson.version ?? '1.0.0');

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
if (!token) {
  console.error(
    'No GitHub token. Save GITHUB_TOKEN in your settings (Settings > Project settings > Secrets) or export it before you run this script.'
  );
  process.exit(1);
}

function repoFromGit() {
  try {
    const url = execFileSync('git', ['remote', 'get-url', 'origin'], {
      cwd,
      encoding: 'utf8',
    }).trim();
    const match = url.match(/github\.com[:/]([^/]+)\/([^./]+)/);
    if (match) return `${match[1]}/${match[2]}`;
  } catch {
    // Fall through to the environment variable.
  }
  return '';
}

const repo = process.env.GITHUB_REPO || repoFromGit();
if (!repo) {
  console.error('Set GITHUB_REPO, for example: GITHUB_REPO=owner/repo npm run build:apk');
  process.exit(1);
}

let apkUrl = process.env.APK_URL || '';
let shortId = String(process.env.APK_BUILD_ID || Date.now()).slice(0, 7);

if (apkUrl) {
  console.log(`\n> Use the finished APK. Skip the build.\n`);
} else {
  console.log(`\n> Build the APK for ${repo}. This takes a few minutes.\n`);
}

const build = apkUrl ? { status: 0, stdout: '', stderr: '' } : spawnSync(
  'npx',
  [
    '--yes',
    'eas-cli@latest',
    'build',
    '--platform',
    'android',
    '--profile',
    'preview',
    '--non-interactive',
    '--json',
  ],
  { cwd, encoding: 'utf8', env: process.env, maxBuffer: 64 * 1024 * 1024 }
);

if (build.status !== 0) {
  console.error(build.stdout ?? '');
  console.error(build.stderr ?? '');
  console.error('The build failed. No release was made.');
  process.exit(build.status ?? 1);
}

if (!apkUrl) {
  const raw = build.stdout ?? '';
  const start = raw.indexOf('[');
  let info = null;
  try {
    const parsed = JSON.parse(start >= 0 ? raw.slice(start) : raw);
    info = Array.isArray(parsed) ? parsed[0] : parsed;
  } catch {
    console.error(raw);
    console.error('Could not read the build result.');
    process.exit(1);
  }

  apkUrl = info?.artifacts?.buildUrl || info?.artifacts?.applicationArchiveUrl;
  shortId = String(info?.id ?? Date.now()).slice(0, 7);
  if (!apkUrl) {
    console.error('The build finished but there is no APK link. Is android.buildType "apk"?');
    process.exit(1);
  }
}
const tag = `v${version}-b${shortId}`;
console.log(`\n> Download the APK.\n`);
const fileRes = await fetch(apkUrl);
if (!fileRes.ok) {
  console.error(`Download failed: HTTP ${fileRes.status}`);
  process.exit(1);
}
const apk = Buffer.from(await fileRes.arrayBuffer());
const dir = mkdtempSync(join(tmpdir(), 'embraced-apk-'));
const filePath = join(dir, 'embraced.apk');
writeFileSync(filePath, apk);
console.log(`Saved ${(apk.length / 1024 / 1024).toFixed(1)} MB to ${filePath}`);

const headers = {
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
};

console.log(`\n> Create GitHub release ${tag}.\n`);
const releaseRes = await fetch(`https://api.github.com/repos/${repo}/releases`, {
  method: 'POST',
  headers: { ...headers, 'Content-Type': 'application/json' },
  body: JSON.stringify({
    tag_name: tag,
    target_commitish: 'main',
    name: `Embraced ${version} — build ${shortId}`,
    body: `Android APK build ${shortId}.\n\nDownload \`embraced.apk\` below and install it on your phone.`,
  }),
});

if (!releaseRes.ok) {
  console.error(`Release failed: HTTP ${releaseRes.status} ${await releaseRes.text()}`);
  process.exit(1);
}

const release = await releaseRes.json();
const uploadUrl = `${String(release.upload_url).replace(/\{.*\}$/, '')}?name=embraced.apk`;

console.log(`\n> Upload the APK to the release.\n`);
const uploadRes = await fetch(uploadUrl, {
  method: 'POST',
  headers: {
    ...headers,
    'Content-Type': 'application/vnd.android.package-archive',
  },
  body: apk,
});

if (!uploadRes.ok) {
  console.error(`Upload failed: HTTP ${uploadRes.status} ${await uploadRes.text()}`);
  process.exit(1);
}

const downloadUrl = `https://github.com/${repo}/releases/download/${tag}/embraced.apk`;
console.log('\n========================================');
console.log('APK release is ready.');
console.log(downloadUrl);
console.log(`Release page: ${release.html_url}`);
console.log('========================================\n');
