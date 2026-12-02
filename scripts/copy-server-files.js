#!/usr/bin/env node

/**
 * 构建后部署文件整理脚本
 * 1. 复制 server/ 生产必需文件到 dist/server/（排除敏感与系统隐藏文件）
 * 2. 复制根目录脱敏模板 config.json 到 dist/config.json（绝不带入 config.local.json）
 * 3. 生成仅含 Node.js API 运行依赖的精简 dist/package.json
 * 4. 复制传统启动脚本（start.sh / ecosystem.config.cjs）、Docker 部署套件（docker-dist/*）及部署文档到 dist/
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const serverSourceDir = path.join(rootDir, 'server');
const serverTargetDir = path.join(distDir, 'server');
const dockerDistDir = path.join(rootDir, 'docker-dist');

// 服务端运行时真正需要的生产依赖
const RUNTIME_DEPS = ['express', 'cors', 'axios', 'strip-json-comments'];

// server/ 目录中禁止复制到发布包的文件
const SERVER_IGNORED_FILES = new Set([
  '.DS_Store',
  'config.json',
  'config.local.json',
  'clients.local.json'
]);

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function copyFileIfExists(src, dest, executable = false) {
  if (!fs.existsSync(src)) {
    console.log(`⚠️  跳过不存在的文件: ${path.relative(rootDir, src)}`);
    return false;
  }
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
  if (executable) {
    try {
      fs.chmodSync(dest, 0o755);
    } catch {
      // Windows 环境忽略 chmod 错误
    }
  }
  console.log(`✅ 复制: ${path.relative(rootDir, src)} -> ${path.relative(rootDir, dest)}`);
  return true;
}

function copyServerFiles() {
  if (!fs.existsSync(serverSourceDir)) {
    console.log('⚠️  server 目录不存在，跳过复制');
    return;
  }
  ensureDir(serverTargetDir);

  for (const item of fs.readdirSync(serverSourceDir)) {
    if (SERVER_IGNORED_FILES.has(item) || item.startsWith('.')) {
      console.log(`⏭️  排除服务端敏感/隐藏文件: server/${item}`);
      continue;
    }
    const srcPath = path.join(serverSourceDir, item);
    const destPath = path.join(serverTargetDir, item);
    const stat = fs.statSync(srcPath);
    if (stat.isFile()) {
      copyFileIfExists(srcPath, destPath);
    }
  }
}

function generateRuntimePackageJson() {
  const rootPkgPath = path.join(rootDir, 'package.json');
  const rootPkg = JSON.parse(fs.readFileSync(rootPkgPath, 'utf8'));
  const allDeps = { ...(rootPkg.dependencies || {}), ...(rootPkg.devDependencies || {}) };

  const runtimeDependencies = {};
  for (const dep of RUNTIME_DEPS) {
    if (allDeps[dep]) {
      runtimeDependencies[dep] = allDeps[dep];
    }
  }

  const distPkg = {
    name: rootPkg.name || 'v2board-theme-clover',
    version: rootPkg.version || '1.0.0',
    description: 'V2Board Theme Clover 生产部署运行时依赖清单',
    type: 'module',
    private: true,
    scripts: {
      start: 'node server/api-server.js'
    },
    dependencies: runtimeDependencies
  };

  const destPkgPath = path.join(distDir, 'package.json');
  fs.writeFileSync(destPkgPath, `${JSON.stringify(distPkg, null, 2)}\n`, 'utf8');
  console.log(`✅ 生成精简运行时清单: dist/package.json（依赖: ${Object.keys(runtimeDependencies).join(', ')}）`);
}

function copyDockerSuite() {
  if (!fs.existsSync(dockerDistDir)) {
    console.log('⚠️  docker-dist 目录不存在，跳过 Docker 套件复制');
    return;
  }
  for (const item of fs.readdirSync(dockerDistDir)) {
    if (item === '.DS_Store') continue;
    const srcPath = path.join(dockerDistDir, item);
    const stat = fs.statSync(srcPath);
    if (!stat.isFile()) continue;
    const isScript = item.endsWith('.sh');
    copyFileIfExists(srcPath, path.join(distDir, item), isScript);
  }
}

function getGitShortCommit() {
  try {
    return execSync('git rev-parse --short HEAD', { cwd: rootDir, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'unknown';
  }
}

function generateVersionManifest() {
  const rootPkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  const version = rootPkg.version || '0.0.0';
  const manifest = {
    name: rootPkg.name || 'v2board-theme-clover',
    version,
    tag: version.startsWith('v') ? version : `v${version}`,
    commit: getGitShortCommit(),
    buildTime: new Date().toISOString()
  };
  const destPath = path.join(distDir, 'version.json');
  fs.writeFileSync(destPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`✅ 生成版本清单: dist/version.json（${manifest.tag} @ ${manifest.commit}）`);
}

function removeDsStoreRecursive(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      removeDsStoreRecursive(fullPath);
    } else if (entry.name === '.DS_Store') {
      fs.unlinkSync(fullPath);
    }
  }
}

function main() {
  try {
    console.log('🚀 开始整理生产部署文件...');
    ensureDir(distDir);

    // 1. 复制服务端运行代码与默认客户端配置
    copyServerFiles();

    // 2. 复制根目录生产配置模板（不包含 config.local.json / clients.local.json）
    copyFileIfExists(path.join(rootDir, 'config.json'), path.join(distDir, 'config.json'));

    // 3. 生成极简运行时 package.json（仅 4 个后端依赖）与版本清单 version.json
    generateRuntimePackageJson();
    generateVersionManifest();

    // 4. 复制传统 PM2 启动文件
    copyFileIfExists(path.join(rootDir, 'start.sh'), path.join(distDir, 'start.sh'), true);
    copyFileIfExists(path.join(rootDir, 'ecosystem.config.cjs'), path.join(distDir, 'ecosystem.config.cjs'));

    // 5. 复制 Docker 部署套件
    copyDockerSuite();

    // 6. 复制部署指南文档
    copyFileIfExists(path.join(rootDir, '部署指南.md'), path.join(distDir, '部署指南.md'));
    copyFileIfExists(path.join(rootDir, 'Docker部署指南.md'), path.join(distDir, 'Docker部署指南.md'));

    // 7. 清理 macOS 隐藏文件 .DS_Store，保持发布包纯净
    removeDsStoreRecursive(distDir);

    console.log('');
    console.log('✅ 生产部署文件整理完成');
    console.log(`📁 输出目录: ${distDir}`);
  } catch (error) {
    console.error('❌ 整理部署文件失败:', error.message);
    process.exit(1);
  }
}

main();
