#!/usr/bin/env node

/**
 * V2Board 客户端版本独立更新脚本
 * 
 * 使用方法：
 * node update-clients-standalone.js                    # 更新所有客户端
 * node update-clients-standalone.js --platform=windows # 只更新Windows客户端
 * node update-clients-standalone.js --clients=v2rayN,clash # 只更新指定客户端
 * node update-clients-standalone.js --dry-run          # 干运行模式（只检查不更新）
 * 
 * 宝塔定时任务示例：
 * 每日凌晨2点全量更新：0 2 星 星 星 cd /www/wwwroot/v2board-frontend && node update-clients-standalone.js
 * 每6小时更新热门客户端：0 0 斜杠6 星 星 星 cd /www/wwwroot/v2board-frontend && node update-clients-standalone.js --clients=v2rayN,clash,sing-box,FlClash
 * 每周日更新iOS：0 1 星 星 0 cd /www/wwwroot/v2board-frontend && node update-clients-standalone.js --platform=ios
 */

import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { fileURLToPath } from 'url';
import stripJsonComments from 'strip-json-comments';

// 获取当前文件目录
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 配置文件路径
const CLIENTS_JSON_PATH = path.join(__dirname, 'server', 'clients.json');

// GitHub API配置
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || ''; // 可选，避免API限制
const GITHUB_API_BASE = 'https://api.github.com';

// 日志函数
const log = {
  info: (msg) => console.log(`[${new Date().toISOString()}] [INFO] ${msg}`),
  success: (msg) => console.log(`[${new Date().toISOString()}] [SUCCESS] ${msg}`),
  warn: (msg) => console.log(`[${new Date().toISOString()}] [WARN] ${msg}`),
  error: (msg) => console.log(`[${new Date().toISOString()}] [ERROR] ${msg}`)
};

// 解析命令行参数
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    platform: null,
    clients: null,
    dryRun: false,
    help: false
  };

  for (const arg of args) {
    if (arg.startsWith('--platform=')) {
      options.platform = arg.split('=')[1];
    } else if (arg.startsWith('--clients=')) {
      options.clients = arg.split('=')[1].split(',');
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    }
  }

  return options;
}

// 显示帮助信息
function showHelp() {
  console.log(`
V2Board 客户端版本独立更新脚本

使用方法：
  node update-clients-standalone.js [选项]

选项：
  --platform=PLATFORM    只更新指定平台 (windows/android/ios)
  --clients=CLIENT1,CLIENT2  只更新指定客户端 (用逗号分隔)
  --dry-run              干运行模式，只检查不更新
  --help, -h             显示此帮助信息

示例：
  node update-clients-standalone.js
  node update-clients-standalone.js --platform=windows
  node update-clients-standalone.js --clients=v2rayN,clash
  node update-clients-standalone.js --dry-run

宝塔定时任务设置：
  每日凌晨2点：0 2 星 星 星 cd /path/to/project && node update-clients-standalone.js
  每6小时热门：0 0 斜杠6 星 星 星 cd /path/to/project && node update-clients-standalone.js --clients=v2rayN,clash,sing-box
  每周iOS：0 1 星 星 0 cd /path/to/project && node update-clients-standalone.js --platform=ios
`);
}

// 读取客户端配置
function readClientsConfig() {
  try {
    if (!fs.existsSync(CLIENTS_JSON_PATH)) {
      throw new Error(`配置文件不存在: ${CLIENTS_JSON_PATH}`);
    }

    const content = fs.readFileSync(CLIENTS_JSON_PATH, 'utf8');
    // 使用strip-json-comments移除注释
    const cleanContent = stripJsonComments(content);

    return JSON.parse(cleanContent);
  } catch (error) {
    log.error(`读取配置文件失败: ${error.message}`);
    log.error(`请检查 ${CLIENTS_JSON_PATH} 文件格式是否正确`);
    process.exit(1);
  }
}

// 保存客户端配置
function saveClientsConfig(config) {
  try {
    // 创建备份
    const backupPath = CLIENTS_JSON_PATH + '.backup';
    if (fs.existsSync(CLIENTS_JSON_PATH)) {
      fs.copyFileSync(CLIENTS_JSON_PATH, backupPath);
    }

    const content = JSON.stringify(config, null, 2);
    fs.writeFileSync(CLIENTS_JSON_PATH, content, 'utf8');
    log.success(`配置文件已保存: ${CLIENTS_JSON_PATH}`);

    // 验证保存是否成功
    const savedContent = fs.readFileSync(CLIENTS_JSON_PATH, 'utf8');
    JSON.parse(savedContent); // 验证JSON格式正确
    log.info(`验证保存成功，文件大小: ${savedContent.length} 字符`);
  } catch (error) {
    log.error(`保存配置文件失败: ${error.message}`);
    throw error;
  }
}

// 获取GitHub最新版本（包括预发布版本）
async function getGitHubLatestRelease(repo) {
  try {
    const headers = {};
    if (GITHUB_TOKEN) {
      headers.Authorization = `token ${GITHUB_TOKEN}`;
    }

    // 获取所有版本，包括预发布版本
    const response = await axios.get(`${GITHUB_API_BASE}/repos/${repo}/releases`, {
      headers,
      timeout: 10000,
      params: {
        per_page: 10 // 只获取前10个版本，足够找到最新版本
      }
    });

    if (!response.data || response.data.length === 0) {
      throw new Error(`仓库 ${repo} 没有任何版本发布`);
    }

    // 第一个就是最新版本（无论是否为预发布）
    const latestRelease = response.data[0];

    return {
      version: latestRelease.tag_name.replace(/^v/, ''),
      assets: latestRelease.assets || []
    };
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error(`仓库不存在: ${repo}`);
    } else if (error.response?.status === 403) {
      throw new Error(`GitHub API限制，请设置GITHUB_TOKEN环境变量`);
    }
    throw new Error(`获取GitHub版本失败: ${error.message}`);
  }
}

// 获取App Store应用信息
async function getAppStoreInfo(appId) {
  try {
    const response = await axios.get(`https://itunes.apple.com/lookup?id=${appId}`, {
      timeout: 10000
    });

    if (response.data.results && response.data.results.length > 0) {
      const app = response.data.results[0];
      return {
        version: app.version,
        name: app.trackName
      };
    }
    throw new Error('应用未找到');
  } catch (error) {
    throw new Error(`获取App Store信息失败: ${error.message}`);
  }
}

// 智能选择下载链接
function selectBestAsset(assets, platform, clientKey) {
  if (!assets || assets.length === 0) return null;

  // 特殊客户端的文件选择逻辑
  if (clientKey === 'nekobox' && platform === 'android') {
    // NekoBox优先选择arm64-v8a版本，其次是universal
    const arm64Asset = assets.find(asset =>
      asset.name.includes('arm64-v8a') && asset.name.endsWith('.apk'));
    if (arm64Asset) return arm64Asset.browser_download_url;

    const universalAsset = assets.find(asset =>
      asset.name.includes('universal') && asset.name.endsWith('.apk'));
    if (universalAsset) return universalAsset.browser_download_url;
  }

  // 平台优先级映射
  const platformPriorities = {
    windows: ['windows', 'win', 'x64', 'amd64', '.exe', '.msi'],
    android: ['android', 'apk', 'arm64', 'universal'],
    ios: ['ios', 'ipa']
  };

  const priorities = platformPriorities[platform] || [];

  // 按优先级排序
  const sortedAssets = assets.sort((a, b) => {
    const aScore = priorities.reduce((score, keyword) =>
      a.name.toLowerCase().includes(keyword) ? score + 1 : score, 0);
    const bScore = priorities.reduce((score, keyword) =>
      b.name.toLowerCase().includes(keyword) ? score + 1 : score, 0);
    return bScore - aScore;
  });

  return sortedAssets[0]?.browser_download_url || null;
}

// 客户端GitHub仓库映射
const CLIENT_REPOS = {
  'v2rayN': '2dust/v2rayN',
  'clash': 'clash-verge-rev/clash-verge-rev',
  'sing-box': 'SagerNet/sing-box',
  'FlClash': 'chen08209/FlClash',
  'hiddify': 'hiddify/hiddify-app', // 修正为正确的仓库
  'mihomo-party': 'mihomo-party-org/mihomo-party',
  'nekobox': 'MatsuriDayo/NekoBoxForAndroid', // 修正：nekobox对应NekoBoxForAndroid
  'v2rayNG': '2dust/v2rayNG', // 修正：v2rayNG对应正确的仓库
  'ClashForAndroid': 'Kr328/ClashForAndroid',
  'Shadowrocket': null, // App Store应用，使用appstore ID
  'Quantumult X': null, // App Store应用
  'Surge': null, // App Store应用
  'Stash': null // App Store应用
};

// App Store应用ID映射
const APPSTORE_IDS = {
  'Shadowrocket': '932747118',
  'Quantumult X': '1443988620',
  'Surge': '1442620678',
  'hiddify': '6596777532', // hiddify在iOS上也有App Store版本
  'Stash': '1596063349'
};

// 更新单个客户端
async function updateClient(platform, clientKey, clientConfig) {
  log.info(`检查 ${platform}.${clientKey} 的版本更新...`);

  try {
    let latestVersion = null;
    let downloadUrl = null;

    // 获取GitHub仓库信息
    const githubRepo = CLIENT_REPOS[clientKey];
    const appstoreId = APPSTORE_IDS[clientKey];

    if (githubRepo) {
      // GitHub仓库
      const release = await getGitHubLatestRelease(githubRepo);
      latestVersion = release.version;
      downloadUrl = selectBestAsset(release.assets, platform, clientKey);
    } else if (appstoreId && platform === 'ios') {
      // App Store应用 - iOS不需要更新下载地址，地址是固定的
      const appInfo = await getAppStoreInfo(appstoreId);
      latestVersion = appInfo.version;
      downloadUrl = null; // iOS不更新下载地址
    } else {
      log.warn(`${platform}.${clientKey} 没有配置更新源，跳过`);
      return { updated: false, reason: '无更新源' };
    }

    if (!latestVersion) {
      log.warn(`${platform}.${clientKey} 无法获取最新版本`);
      return { updated: false, reason: '无法获取版本' };
    }

    // 使用vs字段作为当前版本
    const currentVersion = clientConfig.vs || clientConfig.version || '0.0.0';
    const normalizedCurrent = currentVersion.replace(/^v/, '');
    const normalizedLatest = latestVersion.replace(/^v/, '');

    if (normalizedCurrent === normalizedLatest) {
      log.info(`${platform}.${clientKey} 已是最新版本 ${latestVersion}`);
      return { updated: false, reason: '已是最新版本' };
    }

    log.success(`${platform}.${clientKey} 发现新版本: ${currentVersion} -> v${normalizedLatest}`);

    return {
      updated: true,
      oldVersion: currentVersion,
      newVersion: `v${normalizedLatest}`,
      downloadUrl: downloadUrl
    };

  } catch (error) {
    log.error(`${platform}.${clientKey} 更新失败: ${error.message}`);
    return { updated: false, reason: error.message };
  }
}

// 主函数
async function main() {
  const options = parseArgs();

  if (options.help) {
    showHelp();
    return;
  }

  log.info('='.repeat(60));
  log.info('V2Board 客户端版本更新脚本启动');
  log.info(`模式: ${options.dryRun ? '干运行（只检查）' : '正常更新'}`);
  if (options.platform) log.info(`平台过滤: ${options.platform}`);
  if (options.clients) log.info(`客户端过滤: ${options.clients.join(', ')}`);
  log.info('='.repeat(60));

  // 读取配置
  const config = readClientsConfig();
  const results = {
    total: 0,
    updated: 0,
    failed: 0,
    skipped: 0,
    details: []
  };

  // 遍历所有平台和客户端
  for (const [platform, clients] of Object.entries(config)) {
    // 平台过滤
    if (options.platform && platform !== options.platform) {
      continue;
    }

    for (const [clientKey, clientConfig] of Object.entries(clients)) {
      // 客户端过滤
      if (options.clients && !options.clients.includes(clientKey)) {
        continue;
      }

      results.total++;
      
      const result = await updateClient(platform, clientKey, clientConfig);
      result.platform = platform;
      result.client = clientKey;
      results.details.push(result);

      if (result.updated) {
        results.updated++;
        
        if (!options.dryRun) {
          // 更新配置（使用vs字段）
          config[platform][clientKey].vs = result.newVersion;

          // 只有非iOS平台才更新下载地址，iOS使用固定的App Store链接
          if (result.downloadUrl && platform !== 'ios') {
            config[platform][clientKey].down = result.downloadUrl;
          }
        }
      } else if (result.reason === '无更新源' || result.reason === '已是最新版本') {
        results.skipped++;
      } else {
        results.failed++;
      }

      // 避免API限制，添加延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  // 保存更新后的配置
  if (!options.dryRun && results.updated > 0) {
    saveClientsConfig(config);
  }

  // 输出结果统计
  log.info('='.repeat(60));
  log.info('更新完成统计:');
  log.info(`总计检查: ${results.total} 个客户端`);
  log.success(`成功更新: ${results.updated} 个`);
  log.warn(`跳过: ${results.skipped} 个`);
  log.error(`失败: ${results.failed} 个`);
  
  if (options.dryRun) {
    log.info('注意: 这是干运行模式，实际未进行更新');
  }
  
  log.info('='.repeat(60));

  // 详细结果
  if (results.updated > 0) {
    log.info('更新详情:');
    results.details.filter(r => r.updated).forEach(r => {
      log.success(`${r.platform}.${r.client}: ${r.oldVersion} -> ${r.newVersion}`);
    });
  }

  process.exit(results.failed > 0 ? 1 : 0);
}

// 错误处理
process.on('uncaughtException', (error) => {
  log.error(`未捕获的异常: ${error.message}`);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  log.error(`未处理的Promise拒绝: ${reason}`);
  process.exit(1);
});

// 运行主函数
main().catch(error => {
  log.error(`脚本执行失败: ${error.message}`);
  process.exit(1);
});
