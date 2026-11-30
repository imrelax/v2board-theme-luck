#!/usr/bin/env node

/**
 * 构建后复制服务器文件脚本
 * 将server目录下的文件复制到dist目录，用于生产环境部署
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ES模块中获取__dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 源目录和目标目录
const sourceDir = path.join(__dirname, '../server');
const targetDir = path.join(__dirname, '../dist/server');

/**
 * 递归复制目录
 * @param {string} src 源目录
 * @param {string} dest 目标目录
 */
function copyDirectory(src, dest) {
  // 确保目标目录存在
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  // 读取源目录内容
  const items = fs.readdirSync(src);

  items.forEach(item => {
    const srcPath = path.join(src, item);
    const destPath = path.join(dest, item);
    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      // 递归复制子目录
      copyDirectory(srcPath, destPath);
    } else {
      // 复制文件
      fs.copyFileSync(srcPath, destPath);
      console.log(`复制文件: ${item}`);
    }
  });
}

/**
 * 复制目录中的文件到目标目录（不保持文件夹结构）
 * @param {string} src 源目录
 * @param {string} dest 目标目录
 */
function copyFilesFlat(src, dest) {
  if (!fs.existsSync(src)) {
    console.log(`⚠️  目录不存在，跳过: ${src}`);
    return;
  }

  // 确保目标目录存在
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  // 读取源目录内容
  const items = fs.readdirSync(src);

  items.forEach(item => {
    const srcPath = path.join(src, item);
    const stat = fs.statSync(srcPath);

    // 只复制文件，跳过目录
    if (stat.isFile()) {
      const destPath = path.join(dest, item);
      fs.copyFileSync(srcPath, destPath);
      console.log(`复制文件: ${item}`);
    } else if (stat.isDirectory()) {
      console.log(`跳过目录: ${item}`);
    }
  });
}

/**
 * 主函数
 */
function main() {
  try {
    console.log('🚀 开始复制文件...');

    const distDir = path.join(__dirname, '../dist');
    const dependencyScriptsDir = path.join(__dirname, '../依赖加脚本');

    // 检查源目录是否存在
    if (!fs.existsSync(sourceDir)) {
      console.log('⚠️  server目录不存在，跳过复制');
    } else {
      // 复制server目录到dist
      copyDirectory(sourceDir, targetDir);
    }

    // 复制"依赖加脚本"目录中的文件到dist根目录
    console.log('📦 复制依赖加脚本目录文件...');
    copyFilesFlat(dependencyScriptsDir, distDir);

    console.log('✅ 文件复制完成');
    console.log(`📁 目标目录: ${distDir}`);

  } catch (error) {
    console.error('❌ 复制文件失败:', error.message);
    process.exit(1);
  }
}

// 执行主函数
main();
