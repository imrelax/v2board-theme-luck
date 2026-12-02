#!/usr/bin/env node

/**
 * 按版本号一键构建、打包并上传 GitHub Release 脚本
 *
 * 用法示例：
 *   npm run pack:dist                                  # 仅构建并打包到 release/ 目录，不上传
 *   npm run release                                    # 按 package.json 当前 version 构建并发布 GitHub Release
 *   npm run release -- --bump patch                    # 自动递增补丁版本号（如 2.0.1 -> 2.0.2）并发布
 *   npm run release -- --bump minor                    # 自动递增次版本号（如 2.0.1 -> 2.1.0）并发布
 *   npm run release -- --replace                       # 若目标版本 Release 已存在则更新正文并替换压缩包
 *   npm run release -- --title "自定义标题" --notes "说明"
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const pkgPath = path.join(rootDir, 'package.json');
const distDir = path.join(rootDir, 'dist');
const releaseDir = path.join(rootDir, 'release');

function parseArgs(argv) {
  const opts = {
    packOnly: false,
    replace: false,
    skipBuild: false,
    bump: '',
    title: '',
    notes: ''
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--pack-only' || arg === '--dry-run') opts.packOnly = true;
    else if (arg === '--replace') opts.replace = true;
    else if (arg === '--skip-build') opts.skipBuild = true;
    else if (arg === '--bump' && argv[i + 1]) opts.bump = argv[++i];
    else if (arg === '--title' && argv[i + 1]) opts.title = argv[++i];
    else if (arg === '--notes' && argv[i + 1]) opts.notes = argv[++i];
  }
  return opts;
}

function bumpSemver(version, type) {
  const parts = version.replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
  while (parts.length < 3) parts.push(0);
  if (type === 'major') return `${parts[0] + 1}.0.0`;
  if (type === 'minor') return `${parts[0]}.${parts[1] + 1}.0`;
  if (type === 'patch') return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
  throw new Error(`不支持的 --bump 类型: ${type}（仅支持 patch / minor / major）`);
}

function parseRepoSlug() {
  const remote = execSync('git remote get-url origin', { cwd: rootDir, encoding: 'utf8' }).trim();
  const match = remote.match(/github\.com[:/]([^/]+)\/([^/.]+?)(?:\.git)?$/);
  if (!match) {
    throw new Error(`无法从 origin 远程地址解析 GitHub 仓库: ${remote}`);
  }
  return { owner: match[1], repo: match[2] };
}

function getGitHubToken(owner, repo) {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN.trim();
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN.trim();
  const credOut = execFileSync('git', ['credential', 'fill'], {
    cwd: rootDir,
    input: `protocol=https\nhost=github.com\npath=${owner}/${repo}.git\n\n`,
    encoding: 'utf8'
  });
  const passLine = credOut.split('\n').find(l => l.startsWith('password='));
  return passLine ? passLine.slice('password='.length).trim() : '';
}

function buildReleaseNotes(tag, zipName) {
  let prevTag = '';
  try {
    prevTag = execSync('git describe --tags --abbrev=0', {
      cwd: rootDir,
      stdio: ['ignore', 'pipe', 'ignore'],
      encoding: 'utf8'
    }).trim();
    if (prevTag === tag) {
      prevTag = execSync(`git describe --tags --abbrev=0 ${tag}^`, {
        cwd: rootDir,
        stdio: ['ignore', 'pipe', 'ignore'],
        encoding: 'utf8'
      }).trim();
    }
  } catch {
    prevTag = '';
  }

  let commitLines = [];
  try {
    const range = prevTag ? `${prevTag}..HEAD` : '-n 15';
    const raw = execSync(`git log ${range} --pretty=format:"- %s (%h)"`, {
      cwd: rootDir,
      encoding: 'utf8'
    }).trim();
    commitLines = raw ? raw.split('\n').filter(Boolean) : [];
  } catch {
    commitLines = [];
  }

  const lines = [
    `## 🍀 V2Board Theme Clover ${tag}`,
    '',
    '### ✨ 更新内容',
    ...(commitLines.length > 0 ? commitLines : ['- 例行构建与功能优化发布']),
    '',
    '### 📦 部署说明',
    `1. 下载下方附件 **\`${zipName}\`** 并解压至站点根目录；`,
    '2. 编辑根目录配置模板 `config.json`（填入你的 V2Board/Xboard 后端地址与站点配置）；',
    '3. 可按包内 `部署指南.md` 或 `Docker部署指南.md` 启动服务，访问 `/api/version` 可随时确认当前运行版本。'
  ];
  return lines.join('\n');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const pkgName = pkg.name || 'v2board-theme-clover';
  let version = String(pkg.version || '1.0.0').replace(/^v/, '');

  if (opts.bump) {
    const nextVersion = bumpSemver(version, opts.bump);
    pkg.version = nextVersion;
    fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
    console.log(`🔖 版本号已自动递增: ${version} -> ${nextVersion}`);
    version = nextVersion;
  }

  const tag = `v${version}`;
  const zipName = `${pkgName}-${tag}.zip`;
  const zipPath = path.join(releaseDir, zipName);

  console.log(`📦 目标发布版本: ${tag}`);

  if (!opts.skipBuild) {
    console.log('🔨 正在执行生产构建 npm run build ...');
    execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });
  }

  if (!fs.existsSync(distDir)) {
    throw new Error('dist 目录不存在，请先执行构建');
  }

  fs.mkdirSync(releaseDir, { recursive: true });
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

  console.log(`🗜️  正在打包 ${zipName} ...`);
  execFileSync('zip', ['-rq', zipPath, '.', '-x', '*.DS_Store', '-x', '__MACOSX/*'], {
    cwd: distDir,
    stdio: 'inherit'
  });

  const stat = fs.statSync(zipPath);
  const sizeMB = (stat.size / 1024 / 1024).toFixed(2);
  console.log(`✅ 本地发布包已生成: release/${zipName} (${sizeMB} MB)`);

  if (opts.packOnly) {
    console.log('ℹ️  当前为 --pack-only 模式，已跳过 GitHub Release 上传。');
    return;
  }

  const { owner, repo } = parseRepoSlug();
  const token = getGitHubToken(owner, repo);
  if (!token) {
    throw new Error('未检测到 GitHub 凭证，请配置 GITHUB_TOKEN 环境变量或 git credential');
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': `${pkgName}-release-script`,
    'X-GitHub-Api-Version': '2022-11-28'
  };

  const title = opts.title || `${tag} — V2Board Theme Clover`;
  const body = opts.notes || buildReleaseNotes(tag, zipName);

  // 检查目标 tag 的 Release 是否已存在
  let releaseObj = null;
  const existingRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/releases/tags/${encodeURIComponent(tag)}`,
    { headers }
  );

  if (existingRes.ok) {
    if (!opts.replace) {
      throw new Error(
        `GitHub Release ${tag} 已存在！请先提升 package.json 版本号（或加 --bump patch），或追加 --replace 覆盖该版本附件。`
      );
    }
    const existing = await existingRes.json();
    console.log(`♻️  检测到已有 Release ${tag}（--replace），正在更新正文并清理同名旧附件...`);
    for (const asset of existing.assets || []) {
      if (asset.name === zipName) {
        await fetch(`https://api.github.com/repos/${owner}/${repo}/releases/assets/${asset.id}`, {
          method: 'DELETE',
          headers
        });
      }
    }
    const patchRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/releases/${existing.id}`,
      {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: title, body })
      }
    );
    if (!patchRes.ok) {
      throw new Error(`更新 Release 失败: ${patchRes.status} ${await patchRes.text()}`);
    }
    releaseObj = await patchRes.json();
  } else {
    console.log(`🚀 正在创建 GitHub Release ${tag} ...`);
    const createRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/releases`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tag_name: tag,
        target_commitish: 'main',
        name: title,
        body,
        draft: false,
        prerelease: false,
        make_latest: 'true'
      })
    });
    if (!createRes.ok) {
      throw new Error(`创建 Release 失败: ${createRes.status} ${await createRes.text()}`);
    }
    releaseObj = await createRes.json();
  }

  console.log(`⬆️  正在上传附件 ${zipName} (${sizeMB} MB) ...`);
  const zipBuf = fs.readFileSync(zipPath);
  const uploadUrl = `${releaseObj.upload_url.replace(/\{[^}]+\}$/, '')}?name=${encodeURIComponent(zipName)}`;
  const upRes = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/zip',
      'Content-Length': String(zipBuf.length)
    },
    body: zipBuf
  });
  if (!upRes.ok) {
    throw new Error(`上传附件失败: ${upRes.status} ${await upRes.text()}`);
  }
  const uploaded = await upRes.json();

  console.log('');
  console.log(`🎉 发布完成！`);
  console.log(`🔗 Release 页面: ${releaseObj.html_url}`);
  console.log(`📥 压缩包下载: ${uploaded.browser_download_url}`);
}

main().catch(error => {
  console.error('❌ 发布失败:', error.message);
  process.exit(1);
});
