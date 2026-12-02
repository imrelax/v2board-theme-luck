<div align="center">

<img src="public/favicon.svg" alt="V2Board Theme Clover Logo" width="76" height="76" />

# V2Board Theme Clover

**现代化的 V2Board / Xboard 开源前端主题（原 Luck）**

基于 Vue 3 + TypeScript + Tailwind CSS + Naive UI 构建，采用清新薄荷绿玻璃拟态设计语言，全面适配桌面端与移动端，开箱支持深浅色切换、多语言国际化与 V2Board / Xboard 双后端。

[![Open Source](https://img.shields.io/badge/Open_Source-已开源-10b981?style=for-the-badge)](https://github.com/q42602736/v2board-theme-clover)
[![Vue 3](https://img.shields.io/badge/Vue-3.4+-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3+-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.0+-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Naive UI](https://img.shields.io/badge/Naive_UI-2.38+-18A058?style=for-the-badge)](https://www.naiveui.com/)
[![Telegram](https://img.shields.io/badge/Telegram-交流频道-2CA5E0?style=for-the-badge&logo=telegram&logoColor=white)](https://t.me/fluentboard666)

[界面预览](#界面预览) · [快速部署](#快速开始与部署) · [流媒体脚本](#流媒体解锁检测脚本) · [问题反馈](https://github.com/q42602736/v2board-theme-clover/issues) · [TG 频道](https://t.me/fluentboard666)

</div>

> **开源声明**：本主题已正式开放完整前端源码（Vue 3 + TypeScript + Vite）及本地 API 配置代理服务代码，欢迎自由下载、部署、学习与二次开发。

---

## <img src="docs/icons/sparkles.svg" width="20" height="20" align="absmiddle" alt="" /> 核心特性

| 维度 | 特性说明 |
| :--- | :--- |
| <img src="docs/icons/palette.svg" width="16" height="16" align="absmiddle" alt="" /> **薄荷绿玻璃拟态** | 悬浮胶囊顶栏、细腻磨砂层次与柔和阴影体系，提供无缝 **浅色 / 深色** 双主题切换，长时间浏览依旧舒适清晰 |
| <img src="docs/icons/wand-sparkles.svg" width="16" height="16" align="absmiddle" alt="" /> **场景化多背景登录页** | 内置默认薄荷、自定义图片/视频及 7 款低占用 WebGL 特效背景（`hyperspeed` / `galaxy` / `aurora` / `darkveil` / `lightning` / `particles` / `lightrays`），登录卡片与下拉菜单自动匹配专属皮肤 |
| <img src="docs/icons/smartphone.svg" width="16" height="16" align="absmiddle" alt="" /> **原生级移动端体验** | 专属移动端布局，内置动态磨砂顶栏、一体化玻璃工具胶囊、**横向滑动底部胶囊 Dock**、精简账户概览弹窗与单列卡片流 |
| <img src="docs/icons/plug-zap.svg" width="16" height="16" align="absmiddle" alt="" /> **V2Board / Xboard 双适配** | 全面兼容 V2Board 与 Xboard 接口，原生支持 Xboard `BagDrawer` JSON 活动促销公告（倒计时、多主题配色、一键复制优惠码） |
| <img src="docs/icons/globe.svg" width="16" height="16" align="absmiddle" alt="" /> **全球节点与流媒体识别** | 可视化全球节点分布地图、实时在线状态与流量倍率标识，自动渲染 Netflix、Disney+、YouTube、OpenAI、Gemini、TikTok 等官方流媒体解锁字标 |
| <img src="docs/icons/layout-dashboard.svg" width="16" height="16" align="absmiddle" alt="" /> **全链路业务闭环** | 涵盖仪表板、自适应多列套餐页、多端一键订阅导入、30 天流量趋势图表、订单中心、全新 KPI 工单系统、邀请返利、每日签到与礼品卡兑换 |
| <img src="docs/icons/languages.svg" width="16" height="16" align="absmiddle" alt="" /> **多语言 & 多落地页** | 内置 5 国语言包（简体中文 / 繁體中文 / English / 日本語 / 한국어），支持 Malio、Zhujike、Cool、Wukong 等多套落地页风格 |
| <img src="docs/icons/shield-check.svg" width="16" height="16" align="absmiddle" alt="" /> **API 配置安全隐藏** | 通过本地 Node 代理服务动态下发 `server/config.json`，不向前端明文暴露后端 API 地址与敏感配置，支持热改重启生效 |

---

## <img src="docs/icons/image.svg" width="20" height="20" align="absmiddle" alt="" /> 界面预览

### <img src="docs/icons/contrast.svg" width="18" height="18" align="absmiddle" alt="" /> 桌面端 · 浅色 / 深色双主题对比

<table>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/dashboard.png" alt="桌面端浅色仪表板" />
      <br />
      <sub><b>用户仪表板（浅色模式）</b> — 账户余额、流量进度、客户端下载与一键订阅</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/dashboard-dark.png" alt="桌面端深色仪表板" />
      <br />
      <sub><b>用户仪表板（深色模式）</b> — 低对比护眼暗夜质感，全站组件深度适配</sub>
    </td>
  </tr>
</table>

### <img src="docs/icons/wand-sparkles.svg" width="18" height="18" align="absmiddle" alt="" /> 多背景登录页面 · 场景化专属皮肤

在 `config.json` 中切换 `LOGIN_PAGE.BACKGROUND_TYPE` 即可一键更换登录背景，登录卡片与菜单会自动联动对应的专属视觉皮肤（支持 `default`、`custom`、`video` 与 7 套低占用 60 FPS WebGL 动态特效背景）：

<table>
  <tr>
    <td width="33.3%" align="center">
      <img src="screenshots/login-hyperspeed.jpg" alt="hyperspeed 超光速流光公路登录页" />
      <br />
      <sub><b><code>hyperspeed</code> · 超光速流光公路</b><br />支持 6 套 <code>HYPERSPEED_PRESET</code> 霓虹配色联动</sub>
    </td>
    <td width="33.3%" align="center">
      <img src="screenshots/login-galaxy.jpg" alt="galaxy 互动星空登录页" />
      <br />
      <sub><b><code>galaxy</code> · 互动星空</b><br />鼠标跟随星海 + 星云黑曜石蓝紫玻璃卡</sub>
    </td>
    <td width="33.3%" align="center">
      <img src="screenshots/login-aurora.jpg" alt="aurora 动态极光登录页" />
      <br />
      <sub><b><code>aurora</code> · 动态极光</b><br />流动翡翠极光 + 北境松林暗夜玻璃卡</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center">
      <img src="screenshots/login-darkveil.jpg" alt="darkveil 暗黑面纱流体登录页" />
      <br />
      <sub><b><code>darkveil</code> · 暗黑面纱流体</b><br />丝绒幻紫波纹 + 紫黑丝绒暗玻卡</sub>
    </td>
    <td width="33.3%" align="center">
      <img src="screenshots/login-lightning.jpg" alt="lightning 动态闪电登录页" />
      <br />
      <sub><b><code>lightning</code> · 动态闪电</b><br />实时分形电弧 + 高能青电光晕卡</sub>
    </td>
    <td width="33.3%" align="center">
      <img src="screenshots/login-lightrays.jpg" alt="lightrays 光束射线登录页" />
      <br />
      <sub><b><code>lightrays</code> · 光束射线</b><br />顶部柔和薄荷青白光束 + 柔光透玻卡</sub>
    </td>
  </tr>
  <tr>
    <td width="33.3%" align="center">
      <img src="screenshots/login-particles.jpg" alt="particles 互动粒子登录页" />
      <br />
      <sub><b><code>particles</code> · 互动粒子</b><br />3D 悬停星尘粒子 + 极简银质单色暗卡</sub>
    </td>
    <td width="33.3%" align="center">
      <img src="screenshots/login-custom.jpg" alt="custom 自定义壁纸登录页" />
      <br />
      <sub><b><code>custom</code> / <code>video</code> · 自定义壁纸或视频</b><br />任意直链壁纸/视频 + 高通透液态毛玻璃卡</sub>
    </td>
    <td width="33.3%" align="center">
      <img src="screenshots/login-default.jpg" alt="default 默认薄荷光晕登录页" />
      <br />
      <sub><b><code>default</code> · 默认薄荷光晕</b><br />清新薄荷绿呼吸氛围，支持浅 / 深色切换</sub>
    </td>
  </tr>
</table>

```jsonc
// server/config.json 登录页背景配置示例
"LOGIN_PAGE": {
  "BACKGROUND_TYPE": "hyperspeed",   // default | custom | video | galaxy | aurora | darkveil | hyperspeed | lightning | particles | lightrays
  "BACKGROUND_IMAGE": "",            // custom / video 模式时填写图片或视频直链
  "HYPERSPEED_PRESET": "cyberpunk"   // hyperspeed 预设：cyberpunk | akira | golden | split | highway | deep
}
```

### <img src="docs/icons/monitor.svg" width="18" height="18" align="absmiddle" alt="" /> 桌面端 · 核心功能页面

<table>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/plans.png" alt="订阅套餐页面" />
      <br />
      <sub><b>订阅套餐</b> — 按数量自适应的多列对称网格 + 常规 / 不限时分组筛选</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/servers.png" alt="全球节点分布" />
      <br />
      <sub><b>全球节点分布</b> — 交互式世界地图、地区状态概览与流媒体解锁展示</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/traffic.png" alt="流量统计分析" />
      <br />
      <sub><b>流量统计</b> — 今日 / 本月 / 剩余流量指标卡与近 30 天使用趋势图</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/orders.png" alt="订单管理中心" />
      <br />
      <sub><b>订单管理</b> — 顶部汇总概览、多状态分段筛选与紧凑订单详情弹窗</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/tickets.png" alt="工单客服系统" />
      <br />
      <sub><b>工单系统</b> — KPI 状态统计卡片、关键词检索与清爽极简交互列表</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/invite.png" alt="邀请推广返利" />
      <br />
      <sub><b>邀请推广</b> — 返利比例、佣金划转 / 提现与邀请码一站式管理</sub>
    </td>
  </tr>
</table>

### <img src="docs/icons/megaphone.svg" width="18" height="18" align="absmiddle" alt="" /> Xboard 营销活动公告弹窗

<div align="center">
  <img src="screenshots/promo-notice.png" alt="Xboard 活动促销公告弹窗" width="88%" />
  <br />
  <sub>自动识别 Xboard <code>BagDrawer</code> 结构化 JSON 公告，支持多套主题配色、实时倒计时、优惠码一键复制与携带优惠码直达购买</sub>
</div>

### <img src="docs/icons/smartphone.svg" width="18" height="18" align="absmiddle" alt="" /> 移动端 · 胶囊交互体验

<table>
  <tr>
    <td width="33.3%" align="center">
      <img src="screenshots/mobile-dashboard.png" alt="移动端仪表板" />
      <br />
      <sub><b>移动端仪表板</b><br />动态胶囊顶栏 + 一键订阅 + 底部滑动 Dock</sub>
    </td>
    <td width="33.3%" align="center">
      <img src="screenshots/mobile-plans.png" alt="移动端订阅套餐" />
      <br />
      <sub><b>移动端订阅套餐</b><br />分段切换标签 + 饱满单列卡片</sub>
    </td>
    <td width="33.3%" align="center">
      <img src="screenshots/mobile-servers.png" alt="移动端全球节点" />
      <br />
      <sub><b>移动端节点列表</b><br />世界地图概览 + 协议与倍率卡片</sub>
    </td>
  </tr>
</table>

---

## <img src="docs/icons/briefcase.svg" width="20" height="20" align="absmiddle" alt="" /> 商务合作与定制服务

<table>
  <tr>
    <td width="50%" valign="top">
      <h4><img src="docs/icons/palette.svg" width="16" height="16" align="absmiddle" alt="" /> V2Board NexGen 全新商业主题</h4>
      <p>全新一代 V2Board 商业前端主题已正式发布，拥有更具表现力的设计语言、极致移动端响应体验与全量定制能力，欢迎各位站长咨询体验！</p>
      <ul>
        <li>项目仓库：<a href="https://github.com/q42602736/V2board-theme-NexGen-">V2board-theme-NexGen</a></li>
        <li>在线预览：<a href="https://nexgen.afeicloud.de">nexgen.afeicloud.de</a></li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4><img src="docs/icons/wrench.svg" width="16" height="16" align="absmiddle" alt="" /> 面板魔改与新协议对接服务</h4>
      <p>承接各类老旧面板与后端深度定制魔改，价格实惠，按需交付：</p>
      <ul>
        <li>支持协议：<b>VLESS + Reality</b>、<b>Hysteria2</b>、<b>AnyTLS</b> 等最新主流协议</li>
        <li>个人 Telegram：<a href="https://t.me/alexlilu">@alexlilu</a></li>
        <li>Telegram 交流群：<a href="https://t.me/fluentboard666">t.me/fluentboard666</a></li>
      </ul>
    </td>
  </tr>
</table>

---

## <img src="docs/icons/rocket.svg" width="20" height="20" align="absmiddle" alt="" /> 快速开始与部署

### 1. 本地开发与源码构建

```bash
git clone https://github.com/q42602736/v2board-theme-clover.git
cd v2board-theme-clover
npm install

# 本地开发（同时启动本地 API 代理与 Vite 开发服务器）
npm run dev

# 生产构建（输出到 dist 目录并自动打包 server 文件）
npm run build
```

### 2. 生产环境部署（宝塔面板 / Nginx）

1. 在宝塔面板新建纯静态站点并绑定域名；
2. 将构建产物 `dist/` 目录内的全部文件上传至站点根目录（例如 `/www/wwwroot/your-domain.com`）：
   ```text
   网站根目录/
   ├── index.html
   ├── assets/
   ├── flags/
   ├── icons/
   ├── server/
   └── ...
   ```
3. 编辑站点 Nginx 配置文件，添加 API 反向代理、安全目录隔离与 SPA 伪静态规则：
   ```nginx
   # API 代理配置
   location /api/ {
       proxy_pass http://localhost:3001;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
   }

   # 安全配置：禁止外部直接访问 server 目录（重要）
   location ^~ /server/ {
       return 403;
   }

   # Vue Router History 模式伪静态
   location / {
       try_files $uri $uri/ /index.html;
   }
   ```
4. 按需在宝塔面板申请 Let's Encrypt 证书并开启强制 HTTPS。

### 3. API 代理配置与启动（推荐）

编辑 `server/config.json` 配置后端地址、站点标题及各业务模块开关：

```json
{
  "API_CONFIG": {
    "ENABLED": true,
    "DEFAULT_API_URL": "https://your-api-domain.com",
    "APP_TITLE": "Your App Name",
    "FEATURES": {
      "INVITE_ENABLED": true,
      "TICKET_ENABLED": true,
      "GIFTCARD_ENABLED": true,
      "RECHARGE_ENABLED": true,
      "TRAFFIC_DETAILS_ENABLED": true
    }
  }
}
```

使用一键启动脚本与 PM2 守护运行代理服务：

```bash
cd /www/wwwroot/your-domain.com
chmod +x start.sh
./start.sh

# 常用 PM2 管理命令
pm2 status                # 查看运行状态
pm2 logs v2board-api      # 查看运行日志
pm2 restart v2board-api   # 修改 server/config.json 后重启生效
pm2 stop v2board-api      # 停止服务
pm2 delete v2board-api    # 删除进程
```

---

## <img src="docs/icons/tv.svg" width="20" height="20" align="absmiddle" alt="" /> 流媒体解锁检测脚本

仓库内置流媒体解锁自动检测脚本 `v2board.sh`，支持为不同平台指定解锁 DNS、定时检测并将结果自动同步到面板节点标签，配合本主题前端即可自动呈现精美的流媒体解锁字标。

- **支持平台**：Netflix、Disney+、YouTube Premium、Discovery+、Paramount+、Bahamut 动画疯、OpenAI 等（前端同时支持识别展示 Gemini、TikTok 等解锁标签）
- **一键运行**：
  ```bash
  bash <(wget -qO- https://raw.githubusercontent.com/q42602736/v2board-theme-clover/main/v2board.sh)
  ```

<details>
<summary><b>展开查看脚本详细用法、命令行参数与故障排查</b></summary>

#### 手动下载与运行

```bash
wget https://raw.githubusercontent.com/q42602736/v2board-theme-clover/main/v2board.sh
chmod +x v2board.sh

# 首次运行（交互引导配置 DNS、面板信息与定时任务）
./v2board.sh

# 跳过交互配置，直接使用已有配置执行检测
./v2board.sh -S
```

#### 常用命令行参数

```bash
./v2board.sh -I eth0                        # 指定网络接口
./v2board.sh -M 4                           # 指定 IPv4 / IPv6
./v2board.sh -E                             # 英文输出模式
./v2board.sh -P socks5://127.0.0.1:1080     # 指定代理
./v2board.sh -X 1.2.3.4                     # 指定 X-Forwarded-For IP
./v2board.sh -S                             # 跳过配置直接检测
./v2board.sh -C                             # 仅配置不检测
```

#### 配置文件与定时任务

- DNS 配置：`/root/.unlock_config`
- 面板配置：`/root/.v2board.config`
- 检测日志：`/root/media_unlock.log`
- 检测结果：`/root/media_test_tpl.json`

```bash
# 查看当前定时任务
crontab -l

# 删除解锁检测定时任务
crontab -l | grep -v v2board.sh | crontab -

# 手动添加每 6 小时检测一次
echo "0 */6 * * * /bin/bash /root/v2board.sh -S" >> /var/spool/cron/root
```

#### 常见排查

1. **`jq` 未安装**：Ubuntu/Debian 执行 `apt update && apt install -y jq`；CentOS/RHEL 执行 `yum install -y epel-release && yum install -y jq`。
2. **DNS 解析或接口异常**：查看 `/root/media_unlock.log`，核对面板地址、管理员账号权限与 DNS 连通性。

</details>

---

## <img src="docs/icons/message-square.svg" width="20" height="20" align="absmiddle" alt="" /> 社区与致谢

- **问题反馈**：欢迎在 [GitHub Issues](https://github.com/q42602736/v2board-theme-clover/issues) 提交 Bug 或功能建议
- **技术交流**：加入 [Telegram 频道](https://t.me/fluentboard666) 获取最新动态与讨论支持
- **致谢开源生态**：[Vue.js](https://vuejs.org/) · [Naive UI](https://www.naiveui.com/) · [Vite](https://vitejs.dev/) · [TypeScript](https://www.typescriptlang.org/)

---

<div align="center">

**如果这个项目对你有帮助，欢迎点一颗 <img src="docs/icons/star.svg" width="15" height="15" align="absmiddle" alt="Star" /> Star 支持！**

Made with <img src="docs/icons/heart.svg" width="15" height="15" align="absmiddle" alt="Love" /> by [q42602736](https://github.com/q42602736)

</div>
