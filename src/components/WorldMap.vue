<template>
  <div class="world-map-container">
    <div class="map-header">
      <div class="map-title-group">
        <span class="map-title-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
        </span>
        <h3 class="map-title">{{ tString('app.servers.mapTitle') }}</h3>
      </div>
      <div class="map-legend">
        <span class="legend-item">
          <span class="legend-dot is-online"></span>
          <span>{{ tString('app.servers.online') }}</span>
        </span>
        <span class="legend-item">
          <span class="legend-dot is-offline"></span>
          <span>{{ tString('app.servers.offline') }}</span>
        </span>
      </div>
    </div>

    <div class="world-map" ref="mapContainer">
      <!-- 使用外部SVG世界地图 -->
      <div class="map-container">
        <!-- 直接内嵌SVG，支持缩放和拖拽 -->
        <svg
          ref="svgElement"
          viewBox="0 0 1600 800"
          class="map-svg"
          preserveAspectRatio="xMidYMid meet"
          @wheel="handleWheel"
          @mousedown="handleMouseDown"
          @mousemove="handleMouseMove"
          @mouseup="handleMouseUp"
          @mouseleave="handleMouseUp"
          @touchstart="handleTouchStart"
          @touchmove="handleTouchMove"
          @touchend="handleTouchEnd"
          @click="handleMapClick">

          <!-- 海洋背景（固定不缩放，支持浅/深色主题） -->
          <rect width="1600" height="800" class="map-ocean-bg" />

          <!-- 可缩放的组 -->
          <g ref="zoomGroup" :transform="transformString">
            <!-- 加载提示 -->
            <text x="800" y="400" text-anchor="middle" fill="#666" font-size="24">
              {{ tString('app.servers.mapLoading') }}
            </text>

            <!-- 这里将通过JavaScript动态加载SVG内容 -->
          </g>
        </svg>

        <!-- 交互覆盖层 -->
        <svg viewBox="0 0 1000 500" class="overlay-svg">
          <!-- 这里不再显示节点标记，而是通过国家悬停来显示信息 -->
        </svg>
      </div>

      <!-- 国家悬浮提示 -->
      <div v-if="tooltip.show"
           class="country-tooltip show"
           :style="{ left: tooltip.x + 'px', top: tooltip.y + 'px' }">
        <div class="tooltip-header">
          <div class="country-flag-svg" v-html="getCountryFlagSVG(tooltip.countryName)"></div>
          <span class="country-name">{{ tooltip.countryName }}</span>
        </div>
        <div class="tooltip-content" v-if="tooltip.nodeCount > 0">
          <div class="tooltip-row">
            <div class="tooltip-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                <path d="M2 12h20"/>
              </svg>
            </div>
            <span class="tooltip-label">{{ tString('app.servers.mapNodeCount') }}</span>
            <span class="tooltip-value">{{ tooltip.nodeCount }}</span>
          </div>
          <div class="tooltip-row">
            <div class="tooltip-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
              </svg>
            </div>
            <span class="tooltip-label">{{ tString('app.servers.mapOnlineStatus') }}</span>
            <span class="tooltip-value" :class="tooltip.onlineCount === tooltip.nodeCount ? 'status-online' : tooltip.onlineCount === 0 ? 'status-offline' : 'status-partial'">
              {{ tooltip.onlineCount }}/{{ tooltip.nodeCount }}
            </span>
          </div>
          <div class="tooltip-row" v-if="tooltip.onlineCount > 0">
            <div class="tooltip-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22,4 12,14.01 9,11.01"/>
              </svg>
            </div>
            <span class="tooltip-label">{{ tString('app.servers.mapAvailability') }}</span>
            <span class="tooltip-value status-online">{{ Math.round((tooltip.onlineCount / tooltip.nodeCount) * 100) }}%</span>
          </div>
        </div>
        <div class="tooltip-content" v-else>
          <div class="tooltip-row">
            <div class="tooltip-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <span class="tooltip-label">{{ tString('app.servers.mapStatus') }}</span>
            <span class="tooltip-value status-none">{{ tString('app.servers.mapNoNodes') }}</span>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useGlobalI18n } from '@/i18n'

const { tString } = useGlobalI18n()

interface NodeLocation {
  country: string
  x: number
  y: number
  count: number
  online: number
}

interface Props {
  servers: Array<{
    name: string
    is_online?: number
    last_check_at?: number
  }>
}

const props = defineProps<Props>()

// 判断服务器是否在线（与Servers.vue保持一致）
const isServerOnline = (server: any): boolean => {
  // 优先使用后端计算的 is_online 字段
  if (server.is_online !== undefined) {
    return server.is_online === 1
  }

  // 备用逻辑：如果没有 is_online 字段，使用 last_check_at 判断
  if (!server.last_check_at) return false
  const lastCheck = new Date(server.last_check_at * 1000) // 后端返回的是时间戳（秒）
  const now = new Date()
  const diffSeconds = (now.getTime() - lastCheck.getTime()) / 1000
  return diffSeconds <= 300 // 5分钟内检查过的认为在线，与后端逻辑一致
}

const mapContainer = ref<HTMLElement>()
const svgElement = ref<SVGElement>()
const zoomGroup = ref<SVGGElement>()

// 缩放和拖拽状态
const scale = ref(1.2)
const translateX = ref(150)
const translateY = ref(0)
const isDragging = ref(false)
const lastMouseX = ref(0)
const lastMouseY = ref(0)
let dragStartTime = 0
let dragDistance = 0

// 检测是否为移动端
const isMobile = ref(false)

// 检测移动端设备
const checkMobile = () => {
  isMobile.value = window.innerWidth <= 768
}

// 移动端专用的缩放设置
const setMobileZoom = () => {
  if (isMobile.value) {
    scale.value = 1.5  // 移动端初始放大
    translateX.value = 0  // 居中显示
    translateY.value = 50  // 稍微向下偏移
  } else {
    scale.value = 1.2  // 桌面端默认缩放
    translateX.value = 150
    translateY.value = 0
  }
}

// 悬浮提示状态
const tooltip = ref({
  show: false,
  x: 0,
  y: 0,
  countryName: '',
  nodeCount: 0,
  onlineCount: 0
})

// 国家坐标映射 - 基于SimpleMaps世界地图SVG (viewBox="0 0 1000 500")
const countryCoordinates: Record<string, { x: number; y: number }> = {
  '香港': { x: 780, y: 220 },
  '新加坡': { x: 750, y: 290 },
  '美国': { x: 200, y: 200 },
  '日本': { x: 850, y: 220 },
  '韩国': { x: 830, y: 210 },
  '台湾': { x: 780, y: 220 },
  '泰国': { x: 720, y: 270 },
  '德国': { x: 520, y: 180 },
  '英国': { x: 480, y: 160 },
  '法国': { x: 500, y: 190 },
  '加拿大': { x: 200, y: 150 },
  '澳大利亚': { x: 820, y: 380 },
  '土耳其': { x: 580, y: 210 },
  '波兰': { x: 540, y: 170 },
  '荷兰': { x: 510, y: 170 },
  '芬兰': { x: 560, y: 140 },
  '俄罗斯': { x: 700, y: 160 },
  '印度': { x: 680, y: 250 },
  '巴西': { x: 300, y: 320 },
  '阿根廷': { x: 280, y: 400 },
  '墨西哥': { x: 150, y: 240 },
  '意大利': { x: 530, y: 200 },
  '西班牙': { x: 470, y: 200 },
  '瑞士': { x: 520, y: 190 },
  '瑞典': { x: 540, y: 150 },
  '挪威': { x: 520, y: 140 },
  '丹麦': { x: 530, y: 160 },
  '新西兰': { x: 900, y: 420 },
  '冰岛': { x: 450, y: 130 },
  '朝鲜': { x: 820, y: 200 },
  '老挝': { x: 730, y: 260 },
  '越南': { x: 740, y: 260 },
  '印尼': { x: 760, y: 300 },
  '马来西亚': { x: 730, y: 290 },
  '菲律宾': { x: 780, y: 280 },
  '南非': { x: 540, y: 360 },
  '埃及': { x: 560, y: 230 },
  '伊朗': { x: 620, y: 220 },
  '沙特': { x: 600, y: 250 },
  '比利时': { x: 510, y: 180 },
  '奥地利': { x: 540, y: 190 },
  '捷克': { x: 540, y: 180 },
  '匈牙利': { x: 550, y: 190 },
  '罗马尼亚': { x: 560, y: 190 },
  '保加利亚': { x: 560, y: 200 },
  '希腊': { x: 550, y: 210 },
  '葡萄牙': { x: 450, y: 200 },
  '爱尔兰': { x: 460, y: 160 },
  // 新增缺失国家的坐标
  '乌兹别克斯坦': { x: 650, y: 200 },
  '土库曼斯坦': { x: 620, y: 210 },
  '塔吉克斯坦': { x: 670, y: 210 },
  '不丹': { x: 700, y: 240 }
}

// 移除节点位置计算，改为国家统计

// 常见机房城市与地区别名到中文国家名映射（确保如“圣何塞”在地图上正确归属美国）
const cityAliasToCountry: Array<{ country: string; keywords: string[]; codes?: string[] }> = [
  {
    country: '美国',
    keywords: [
      '圣何塞', '圣荷西', '洛杉矶', '硅谷', '西雅图', '纽约', '芝加哥', '达拉斯',
      '迈阿密', '亚特兰大', '凤凰城', '拉斯维加斯', '旧金山', '弗里蒙特', '阿什本',
      '俄勒冈', '波特兰', '美西', '美东', 'san jose', 'los angeles', 'silicon valley',
      'seattle', 'new york', 'chicago', 'dallas', 'miami', 'atlanta', 'phoenix',
      'las vegas', 'san francisco', 'fremont', 'ashburn', 'oregon', 'portland',
      'united states', '🇺🇸'
    ],
    codes: ['US', 'USA', 'SJC', 'LAX', 'SEA', 'NYC', 'SFO', 'DFW', 'ORD', 'MIA']
  },
  { country: '日本', keywords: ['东京', '大阪', '京都', '名古屋', '福冈', '札幌', 'tokyo', 'osaka', 'japan', '🇯🇵'], codes: ['JP', 'NRT', 'TYO', 'KIX'] },
  { country: '香港', keywords: ['hong kong', 'hongkong', '🇭🇰'], codes: ['HK', 'HKG'] },
  { country: '新加坡', keywords: ['狮城', 'singapore', '🇸🇬'], codes: ['SG', 'SIN'] },
  { country: '台湾', keywords: ['台北', '新北', '台中', '高雄', '彰化', 'taipei', 'taiwan', '🇹🇼'], codes: ['TW', 'TPE'] },
  { country: '韩国', keywords: ['首尔', '釜山', '春川', 'seoul', 'korea', '🇰🇷'], codes: ['KR', 'ICN'] },
  { country: '英国', keywords: ['伦敦', '曼彻斯特', '爱丁堡', 'london', 'united kingdom', '🇬🇧'], codes: ['UK', 'GB', 'LHR'] },
  { country: '德国', keywords: ['法兰克福', '柏林', '慕尼黑', '纽伦堡', 'frankfurt', 'berlin', 'germany', '🇩🇪'], codes: ['DE', 'FRA'] },
  { country: '法国', keywords: ['巴黎', '马赛', 'paris', 'france', '🇫🇷'], codes: ['FR', 'CDG'] },
  { country: '荷兰', keywords: ['阿姆斯特丹', '鹿特丹', 'amsterdam', 'netherlands', '🇳🇱'], codes: ['NL', 'AMS'] },
  { country: '加拿大', keywords: ['多伦多', '温哥华', '蒙特利尔', 'toronto', 'vancouver', 'canada', '🇨🇦'], codes: ['CA'] },
  { country: '澳大利亚', keywords: ['悉尼', '墨尔本', '布里斯班', '珀斯', 'sydney', 'melbourne', 'australia', '🇦🇺'], codes: ['AU', 'SYD'] },
  { country: '瑞士', keywords: ['苏黎世', '日内瓦', 'zurich', 'switzerland', '🇨🇭'], codes: ['CH'] },
  { country: '俄罗斯', keywords: ['莫斯科', '圣彼得堡', '伯力', '海参崴', 'moscow', 'russia', '🇷🇺'], codes: ['RU'] },
  { country: '印度', keywords: ['孟买', '班加罗尔', '新德里', 'mumbai', 'india', '🇮🇳'], codes: ['IN'] },
  { country: '阿联酋', keywords: ['迪拜', '阿布扎比', 'dubai', 'uae', '🇦🇪'], codes: ['AE'] },
  { country: '巴西', keywords: ['圣保罗', '里约', 'sao paulo', 'brazil', '🇧🇷'], codes: ['BR'] },
  { country: '泰国', keywords: ['曼谷', 'bangkok', 'thailand', '🇹🇭'], codes: ['TH'] },
  { country: '马来西亚', keywords: ['吉隆坡', 'kuala lumpur', 'malaysia', '🇲🇾'], codes: ['MY'] },
  { country: '越南', keywords: ['胡志明', '河内', 'vietnam', '🇻🇳'], codes: ['VN'] },
  { country: '菲律宾', keywords: ['马尼拉', 'manila', 'philippines', '🇵🇭'], codes: ['PH'] },
  { country: '印尼', keywords: ['雅加达', '印度尼西亚', 'jakarta', 'indonesia', '🇮🇩'], codes: ['ID'] },
  { country: '土耳其', keywords: ['伊斯坦布尔', '安卡拉', 'istanbul', 'turkey', '🇹🇷'], codes: ['TR'] },
  { country: '意大利', keywords: ['米兰', '罗马', 'milan', 'italy', '🇮🇹'], codes: ['IT'] },
  { country: '西班牙', keywords: ['马德里', '巴塞罗那', 'madrid', 'spain', '🇪🇸'], codes: ['ES'] },
  { country: '瑞典', keywords: ['斯德哥尔摩', 'stockholm', 'sweden', '🇸🇪'], codes: ['SE'] },
  { country: '芬兰', keywords: ['赫尔辛基', 'helsinki', 'finland', '🇫🇮'], codes: ['FI'] },
  { country: '波兰', keywords: ['华沙', 'warsaw', 'poland', '🇵🇱'], codes: ['PL'] },
  { country: '爱尔兰', keywords: ['都柏林', 'dublin', 'ireland', '🇮🇪'], codes: ['IE'] }
]

const resolveServerCountryName = (serverName: string, allCountryNames: string[]): string | null => {
  for (const countryName of allCountryNames) {
    if (serverName.includes(countryName)) {
      return countryName
    }
  }

  const lower = serverName.toLowerCase()
  for (const item of cityAliasToCountry) {
    if (item.keywords.some(keyword => lower.includes(keyword.toLowerCase()))) {
      return item.country
    }
  }

  const tokens = serverName.toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean)
  for (const item of cityAliasToCountry) {
    if (!item.codes) continue
    const matched = item.codes.some(code =>
      tokens.some(token =>
        token === code ||
        (token.startsWith(code) && /^\d+$/.test(token.slice(code.length))) ||
        (token.endsWith(code) && /^\d+$/.test(token.slice(0, -code.length)))
      )
    )
    if (matched) {
      return item.country
    }
  }

  return null
}

// 有节点的国家列表
const activeCountries = computed(() => {
  const countryMap = new Map<string, { online: number; total: number }>()
  const allCountryNames = Object.keys(countryCoordinates)

  props.servers.forEach(server => {
    const chineseCountryName = resolveServerCountryName(server.name, allCountryNames)
    if (chineseCountryName && countryCoordinates[chineseCountryName]) {
      const current = countryMap.get(chineseCountryName) || { online: 0, total: 0 }
      current.total++
      if (isServerOnline(server)) {
        current.online++
      }
      countryMap.set(chineseCountryName, current)
    }
  })

  return countryMap
})

// 删除英文映射，只使用中文名称

// 总节点数





// 变换字符串
const transformString = computed(() =>
  `translate(${translateX.value}, ${translateY.value}) scale(${scale.value})`
)

// 移除连接线计算

// 移除节点相关函数

// 移除提示相关函数

// 获取中文国家名称
const getChineseName = (englishName: string): string => {
  const englishToChinese: Record<string, string> = {
    'Taiwan': '台湾', 'TW': '台湾',
    'Finland': '芬兰', 'FI': '芬兰',
    'Netherlands': '荷兰', 'NL': '荷兰',
    'Turkey': '土耳其', 'TR': '土耳其',
    'Singapore': '新加坡', 'SG': '新加坡',
    'China': '中国', 'CN': '中国',
    'United States': '美国', 'US': '美国',
    'Japan': '日本', 'JP': '日本',
    'Republic of Korea': '韩国', 'South Korea': '韩国', 'KR': '韩国',
    'Russian Federation': '俄罗斯', 'Russia': '俄罗斯', 'RU': '俄罗斯',
    'Germany': '德国', 'DE': '德国',
    'United Kingdom': '英国', 'UK': '英国', 'GB': '英国',
    'France': '法国', 'FR': '法国',
    'Canada': '加拿大', 'CA': '加拿大',
    'Australia': '澳大利亚', 'AU': '澳大利亚',
    'India': '印度', 'IN': '印度',
    'Thailand': '泰国', 'TH': '泰国',
    'Brazil': '巴西', 'BR': '巴西',
    'Italy': '意大利', 'IT': '意大利',
    'Spain': '西班牙', 'ES': '西班牙',
    'Mexico': '墨西哥', 'MX': '墨西哥',
    'Argentina': '阿根廷', 'AR': '阿根廷',
    'South Africa': '南非', 'ZA': '南非',
    'Egypt': '埃及', 'EG': '埃及',
    'Saudi Arabia': '沙特阿拉伯', 'SA': '沙特阿拉伯',
    'Iran': '伊朗', 'IR': '伊朗',
    'Pakistan': '巴基斯坦', 'PK': '巴基斯坦',
    'Bangladesh': '孟加拉国', 'BD': '孟加拉国',
    'Indonesia': '印度尼西亚', 'ID': '印度尼西亚',
    'Malaysia': '马来西亚', 'MY': '马来西亚',
    'Philippines': '菲律宾', 'PH': '菲律宾',
    'Vietnam': '越南', 'VN': '越南',
    'Myanmar': '缅甸', 'MM': '缅甸',
    'Kazakhstan': '哈萨克斯坦', 'KZ': '哈萨克斯坦',
    'Ukraine': '乌克兰', 'UA': '乌克兰',
    'Poland': '波兰', 'PL': '波兰',
    'Romania': '罗马尼亚', 'RO': '罗马尼亚',
    'Greece': '希腊', 'GR': '希腊',
    'Portugal': '葡萄牙', 'PT': '葡萄牙',
    'Belgium': '比利时', 'BE': '比利时',
    'Switzerland': '瑞士', 'CH': '瑞士',
    'Austria': '奥地利', 'AT': '奥地利',
    'Sweden': '瑞典', 'SE': '瑞典',
    'Norway': '挪威', 'NO': '挪威',
    'Denmark': '丹麦', 'DK': '丹麦',
    'Ireland': '爱尔兰', 'IE': '爱尔兰',
    'New Zealand': '新西兰', 'NZ': '新西兰',
    'Chile': '智利', 'CL': '智利',
    'Peru': '秘鲁', 'PE': '秘鲁',
    'Colombia': '哥伦比亚', 'CO': '哥伦比亚',
    'Venezuela': '委内瑞拉', 'VE': '委内瑞拉',
    'Israel': '以色列', 'IL': '以色列',
    'United Arab Emirates': '阿联酋', 'AE': '阿联酋',
    'Qatar': '卡塔尔', 'QA': '卡塔尔',
    'Kuwait': '科威特', 'KW': '科威特',
    'Jordan': '约旦', 'JO': '约旦',
    'Lebanon': '黎巴嫩', 'LB': '黎巴嫩',
    'Syria': '叙利亚', 'SY': '叙利亚',
    'Iraq': '伊拉克', 'IQ': '伊拉克',
    'Afghanistan': '阿富汗', 'AF': '阿富汗',
    'Nepal': '尼泊尔', 'NP': '尼泊尔',
    'Sri Lanka': '斯里兰卡', 'LK': '斯里兰卡',
    'Mongolia': '蒙古', 'MN': '蒙古',
    'North Korea': '朝鲜', 'KP': '朝鲜',
    'Dem. Rep. Korea': '朝鲜',
    'Hong Kong': '香港', 'HK': '香港',
    'Macao': '澳门', 'MO': '澳门',
    'Macau': '澳门',

    // 补充亚洲国家（移除重复项）
    'Kyrgyzstan': '吉尔吉斯斯坦', 'KG': '吉尔吉斯斯坦',

    // 欧洲国家
    'Albania': '阿尔巴尼亚', 'AL': '阿尔巴尼亚',
    'Andorra': '安道尔', 'AD': '安道尔',
    'Armenia': '亚美尼亚', 'AM': '亚美尼亚',
    'Azerbaijan': '阿塞拜疆', 'AZ': '阿塞拜疆',
    'Belarus': '白俄罗斯', 'BY': '白俄罗斯',
    'Bosnia and Herzegovina': '波黑', 'BA': '波黑',
    'Bulgaria': '保加利亚', 'BG': '保加利亚',
    'Croatia': '克罗地亚', 'HR': '克罗地亚',
    'Cyprus': '塞浦路斯', 'CY': '塞浦路斯',
    'Czech Republic': '捷克', 'CZ': '捷克',
    'Estonia': '爱沙尼亚', 'EE': '爱沙尼亚',
    'Georgia': '格鲁吉亚', 'GE': '格鲁吉亚',
    'Hungary': '匈牙利', 'HU': '匈牙利',
    'Iceland': '冰岛', 'IS': '冰岛',
    'Latvia': '拉脱维亚', 'LV': '拉脱维亚',
    'Liechtenstein': '列支敦士登', 'LI': '列支敦士登',
    'Lithuania': '立陶宛', 'LT': '立陶宛',
    'Luxembourg': '卢森堡', 'LU': '卢森堡',
    'Malta': '马耳他', 'MT': '马耳他',
    'Moldova': '摩尔多瓦', 'MD': '摩尔多瓦',
    'Monaco': '摩纳哥', 'MC': '摩纳哥',
    'Montenegro': '黑山', 'ME': '黑山',
    'North Macedonia': '北马其顿', 'MK': '北马其顿',
    'Macedonia': '北马其顿',
    'San Marino': '圣马力诺', 'SM': '圣马力诺',
    'Serbia': '塞尔维亚', 'RS': '塞尔维亚',
    'Slovakia': '斯洛伐克', 'SK': '斯洛伐克',
    'Slovenia': '斯洛文尼亚', 'SI': '斯洛文尼亚',
    'Vatican City': '梵蒂冈', 'VA': '梵蒂冈',

    // 非洲国家
    'Algeria': '阿尔及利亚', 'DZ': '阿尔及利亚',
    'Angola': '安哥拉', 'AO': '安哥拉',
    'Benin': '贝宁', 'BJ': '贝宁',
    'Botswana': '博茨瓦纳', 'BW': '博茨瓦纳',
    'Burkina Faso': '布基纳法索', 'BF': '布基纳法索',
    'Burundi': '布隆迪', 'BI': '布隆迪',
    'Cameroon': '喀麦隆', 'CM': '喀麦隆',
    'Cape Verde': '佛得角', 'CV': '佛得角',
    'Central African Republic': '中非', 'CF': '中非',
    'Chad': '乍得', 'TD': '乍得',
    'Comoros': '科摩罗', 'KM': '科摩罗',
    'Congo': '刚果共和国', 'CG': '刚果共和国',
    'Democratic Republic of the Congo': '刚果民主共和国', 'CD': '刚果民主共和国',
    'Djibouti': '吉布提', 'DJ': '吉布提',
    'Equatorial Guinea': '赤道几内亚', 'GQ': '赤道几内亚',
    'Eritrea': '厄立特里亚', 'ER': '厄立特里亚',
    'Ethiopia': '埃塞俄比亚', 'ET': '埃塞俄比亚',
    'Gabon': '加蓬', 'GA': '加蓬',
    'Gambia': '冈比亚', 'GM': '冈比亚',
    'Ghana': '加纳', 'GH': '加纳',
    'Guinea': '几内亚', 'GN': '几内亚',
    'Guinea-Bissau': '几内亚比绍', 'GW': '几内亚比绍',
    'Ivory Coast': '科特迪瓦', 'CI': '科特迪瓦',
    'Kenya': '肯尼亚', 'KE': '肯尼亚',
    'Lesotho': '莱索托', 'LS': '莱索托',
    'Liberia': '利比里亚', 'LR': '利比里亚',
    'Libya': '利比亚', 'LY': '利比亚',
    'Madagascar': '马达加斯加', 'MG': '马达加斯加',
    'Malawi': '马拉维', 'MW': '马拉维',
    'Mali': '马里', 'ML': '马里',
    'Mauritania': '毛里塔尼亚', 'MR': '毛里塔尼亚',
    'Mauritius': '毛里求斯', 'MU': '毛里求斯',
    'Morocco': '摩洛哥', 'MA': '摩洛哥',
    'Mozambique': '莫桑比克', 'MZ': '莫桑比克',
    'Namibia': '纳米比亚', 'NA': '纳米比亚',
    'Niger': '尼日尔', 'NE': '尼日尔',
    'Nigeria': '尼日利亚', 'NG': '尼日利亚',
    'Rwanda': '卢旺达', 'RW': '卢旺达',
    'Sao Tome and Principe': '圣多美和普林西比', 'ST': '圣多美和普林西比',
    'Senegal': '塞内加尔', 'SN': '塞内加尔',
    'Seychelles': '塞舌尔', 'SC': '塞舌尔',
    'Sierra Leone': '塞拉利昂', 'SL': '塞拉利昂',
    'Somalia': '索马里', 'SO': '索马里',
    'South Sudan': '南苏丹', 'SS': '南苏丹',
    'Sudan': '苏丹', 'SD': '苏丹',
    'Swaziland': '斯威士兰', 'SZ': '斯威士兰',
    'Tanzania': '坦桑尼亚', 'TZ': '坦桑尼亚',
    'Togo': '多哥', 'TG': '多哥',
    'Tunisia': '突尼斯', 'TN': '突尼斯',
    'Uganda': '乌干达', 'UG': '乌干达',
    'Zambia': '赞比亚', 'ZM': '赞比亚',
    'Zimbabwe': '津巴布韦', 'ZW': '津巴布韦',

    // 用户发现的遗漏地区映射
    'South Georgia and South Sandwich Islands': '南乔治亚和南桑威奇群岛',
    'South Georgia and South Sandwich lslands': '南乔治亚和南桑威奇群岛',  // 拼写变体
    'French Southern and Antarctic Lands': '法属南部和南极领土',
    'French Southern and Antarctic Territories': '法属南部和南极领土',
    'Reunion': '留尼汪',
    'Réunion': '留尼汪',
    'Timor-Leste': '东帝汶',
    'East Timor': '东帝汶',
    'Lao People\'s Democratic Republic': '老挝',
    'Laos': '老挝',
    'Lao PDR': '老挝',

    // 补充非洲国家的别名和变体
    'Eswatini': '斯威士兰',  // 斯威士兰的新名称，移除重复的SZ键

    // 刚果共和国（首都布拉柴维尔）
    'Republic of the Congo': '刚果共和国',
    'Republic of Congo': '刚果共和国',  // SVG中的实际属性值
    'Congo-Brazzaville': '刚果共和国',

    // 刚果民主共和国（首都金沙萨，原扎伊尔）- 移除重复的CD键
    'Democratic Republic of Congo': '刚果民主共和国',
    'Dem. Rep. Congo': '刚果民主共和国',  // 地图中显示的缩写形式
    'DRC': '刚果民主共和国',
    'Congo-Kinshasa': '刚果民主共和国',
    'Côte d\'Ivoire': '科特迪瓦',  // 移除重复的CI键
    'The Gambia': '冈比亚',
    'Republic of South Africa': '南非',
    'United Republic of Tanzania': '坦桑尼亚',
    'Federal Republic of Nigeria': '尼日利亚',
    'Republic of Ghana': '加纳',
    'Kingdom of Morocco': '摩洛哥',
    'Arab Republic of Egypt': '埃及',
    'Republic of Kenya': '肯尼亚',
    'Federal Democratic Republic of Ethiopia': '埃塞俄比亚',
    'Republic of Uganda': '乌干达',
    'Republic of Zambia': '赞比亚',
    'Republic of Zimbabwe': '津巴布韦',
    'Republic of Botswana': '博茨瓦纳',
    'Republic of Namibia': '纳米比亚',
    'Kingdom of Lesotho': '莱索托',
    'Republic of Malawi': '马拉维',
    'Republic of Madagascar': '马达加斯加',
    'Republic of Mauritius': '毛里求斯',
    'Islamic Republic of Mauritania': '毛里塔尼亚',
    'Republic of Seychelles': '塞舌尔',
    'Republic of Sierra Leone': '塞拉利昂',
    'Republic of Liberia': '利比里亚',
    'Republic of Guinea': '几内亚',
    'Republic of Guinea-Bissau': '几内亚比绍',
    'Republic of Mali': '马里',
    'Republic of Niger': '尼日尔',
    'Republic of Senegal': '塞内加尔',
    'Republic of Benin': '贝宁',
    'Togolese Republic': '多哥',
    'Republic of Cameroon': '喀麦隆',
    'Gabonese Republic': '加蓬',
    'Republic of Equatorial Guinea': '赤道几内亚',
    'Central African Republic': '中非',
    'Republic of Chad': '乍得',
    'Republic of the Sudan': '苏丹',
    'Republic of South Sudan': '南苏丹',
    'State of Eritrea': '厄立特里亚',
    'Republic of Djibouti': '吉布提',
    'Federal Democratic Republic of Somalia': '索马里',
    'Union of the Comoros': '科摩罗',
    'Republic of Cape Verde': '佛得角',
    'People\'s Democratic Republic of Algeria': '阿尔及利亚',
    'Tunisian Republic': '突尼斯',
    'State of Libya': '利比亚',
    'Republic of Angola': '安哥拉',
    'Republic of Mozambique': '莫桑比克',
    'Republic of Rwanda': '卢旺达',
    'Republic of Burundi': '布隆迪',

    // 美洲国家
    'Antigua and Barbuda': '安提瓜和巴布达', 'AG': '安提瓜和巴布达',
    'Bahamas': '巴哈马', 'BS': '巴哈马',
    'Barbados': '巴巴多斯', 'BB': '巴巴多斯',
    'Belize': '伯利兹', 'BZ': '伯利兹',
    'Bolivia': '玻利维亚', 'BO': '玻利维亚',
    'Costa Rica': '哥斯达黎加', 'CR': '哥斯达黎加',
    'Cuba': '古巴', 'CU': '古巴',
    'Dominica': '多米尼克', 'DM': '多米尼克',
    'Dominican Republic': '多米尼加', 'DO': '多米尼加',
    'Ecuador': '厄瓜多尔', 'EC': '厄瓜多尔',
    'El Salvador': '萨尔瓦多', 'SV': '萨尔瓦多',
    'Grenada': '格林纳达', 'GD': '格林纳达',
    'Guatemala': '危地马拉', 'GT': '危地马拉',
    'Guyana': '圭亚那', 'GY': '圭亚那',
    'Haiti': '海地', 'HT': '海地',
    'Honduras': '洪都拉斯', 'HN': '洪都拉斯',
    'Jamaica': '牙买加', 'JM': '牙买加',
    'Nicaragua': '尼加拉瓜', 'NI': '尼加拉瓜',
    'Panama': '巴拿马', 'PA': '巴拿马',
    'Paraguay': '巴拉圭', 'PY': '巴拉圭',
    'Saint Kitts and Nevis': '圣基茨和尼维斯', 'KN': '圣基茨和尼维斯',
    'Saint Lucia': '圣卢西亚', 'LC': '圣卢西亚',
    'Saint Vincent and the Grenadines': '圣文森特和格林纳丁斯', 'VC': '圣文森特和格林纳丁斯',
    'Suriname': '苏里南', 'SR': '苏里南',
    'Trinidad and Tobago': '特立尼达和多巴哥', 'TT': '特立尼达和多巴哥',
    'Uruguay': '乌拉圭', 'UY': '乌拉圭',

    // 亚洲其他国家（移除重复项）
    'East Timor': '东帝汶', 'TL': '东帝汶',
    'Oman': '阿曼', 'OM': '阿曼',
    'Yemen': '也门', 'YE': '也门',
    // 新增中亚和南亚国家
    'Uzbekistan': '乌兹别克斯坦', 'UZ': '乌兹别克斯坦',
    'Turkmenistan': '土库曼斯坦', 'TM': '土库曼斯坦',
    'Tajikistan': '塔吉克斯坦', 'TJ': '塔吉克斯坦',
    'Bhutan': '不丹', 'BT': '不丹',

    // 大洋洲国家
    'Fiji': '斐济', 'FJ': '斐济',
    'Kiribati': '基里巴斯', 'KI': '基里巴斯',
    'Marshall Islands': '马绍尔群岛', 'MH': '马绍尔群岛',
    'Micronesia': '密克罗尼西亚', 'FM': '密克罗尼西亚',
    'Nauru': '瑙鲁', 'NR': '瑙鲁',
    'Palau': '帕劳', 'PW': '帕劳',
    'Papua New Guinea': '巴布亚新几内亚', 'PG': '巴布亚新几内亚',
    'Samoa': '萨摩亚', 'WS': '萨摩亚',
    'Solomon Islands': '所罗门群岛', 'SB': '所罗门群岛',
    'Tonga': '汤加', 'TO': '汤加',
    'Tuvalu': '图瓦卢', 'TV': '图瓦卢',
    'Vanuatu': '瓦努阿图', 'VU': '瓦努阿图',

    // 特殊地区和领土
    'Greenland': '格陵兰', 'GL': '格陵兰',
    'Faroe Islands': '法罗群岛', 'FO': '法罗群岛',
    'Gibraltar': '直布罗陀', 'GI': '直布罗陀',
    'Guernsey': '根西岛', 'GG': '根西岛',
    'Jersey': '泽西岛', 'JE': '泽西岛',
    'Isle of Man': '马恩岛', 'IM': '马恩岛',
    'Åland Islands': '奥兰群岛', 'AX': '奥兰群岛',
    'Svalbard and Jan Mayen': '斯瓦尔巴和扬马延', 'SJ': '斯瓦尔巴和扬马延',

    // 美洲领土
    'Puerto Rico': '波多黎各', 'PR': '波多黎各',
    'United States Virgin Islands': '美属维尔京群岛', 'VI': '美属维尔京群岛',
    'American Samoa': '美属萨摩亚', 'AS': '美属萨摩亚',
    'Guam': '关岛', 'GU': '关岛',
    'Northern Mariana Islands': '北马里亚纳群岛', 'MP': '北马里亚纳群岛',
    'United States Minor Outlying Islands': '美国本土外小岛屿', 'UM': '美国本土外小岛屿',
    'British Virgin Islands': '英属维尔京群岛', 'VG': '英属维尔京群岛',
    'Cayman Islands': '开曼群岛', 'KY': '开曼群岛',
    'Turks and Caicos Islands': '特克斯和凯科斯群岛', 'TC': '特克斯和凯科斯群岛',
    'Anguilla': '安圭拉', 'AI': '安圭拉',
    'Montserrat': '蒙特塞拉特', 'MS': '蒙特塞拉特',
    'Bermuda': '百慕大', 'BM': '百慕大',
    'Aruba': '阿鲁巴', 'AW': '阿鲁巴',
    'Curaçao': '库拉索', 'CW': '库拉索',
    'Sint Maarten': '荷属圣马丁', 'SX': '荷属圣马丁',
    'Caribbean Netherlands': '荷属加勒比区', 'BQ': '荷属加勒比区',
    'French Guiana': '法属圭亚那', 'GF': '法属圭亚那',
    'Guadeloupe': '瓜德罗普', 'GP': '瓜德罗普',
    'Martinique': '马提尼克', 'MQ': '马提尼克',
    'Saint Barthélemy': '圣巴泰勒米', 'BL': '圣巴泰勒米',
    'Saint Martin': '法属圣马丁', 'MF': '法属圣马丁',
    'Saint Pierre and Miquelon': '圣皮埃尔和密克隆', 'PM': '圣皮埃尔和密克隆',

    // 太平洋领土
    'French Polynesia': '法属波利尼西亚', 'PF': '法属波利尼西亚',
    'New Caledonia': '新喀里多尼亚', 'NC': '新喀里多尼亚',
    'Wallis and Futuna': '瓦利斯和富图纳', 'WF': '瓦利斯和富图纳',
    'Cook Islands': '库克群岛', 'CK': '库克群岛',
    'Niue': '纽埃', 'NU': '纽埃',
    'Tokelau': '托克劳', 'TK': '托克劳',
    'Pitcairn Islands': '皮特凯恩群岛', 'PN': '皮特凯恩群岛',
    'Norfolk Island': '诺福克岛', 'NF': '诺福克岛',
    'Christmas Island': '圣诞岛', 'CX': '圣诞岛',
    'Cocos Islands': '科科斯群岛', 'CC': '科科斯群岛',

    // 大西洋和其他领土
    'Falkland Islands': '福克兰群岛', 'FK': '福克兰群岛',
    'South Georgia and the South Sandwich Islands': '南乔治亚和南桑威奇群岛', 'GS': '南乔治亚和南桑威奇群岛',
    'Saint Helena': '圣赫勒拿', 'SH': '圣赫勒拿',
    'Ascension and Tristan da Cunha': '阿森松和特里斯坦达库尼亚', 'AC': '阿森松和特里斯坦达库尼亚',
    'British Indian Ocean Territory': '英属印度洋领地', 'IO': '英属印度洋领地',
    'French Southern Territories': '法属南部领土', 'TF': '法属南部领土',
    'Heard Island and McDonald Islands': '赫德岛和麦克唐纳群岛', 'HM': '赫德岛和麦克唐纳群岛',
    'Bouvet Island': '布韦岛', 'BV': '布韦岛',

    // 非洲领土
    'Réunion': '留尼汪', 'RE': '留尼汪',
    'Mayotte': '马约特', 'YT': '马约特',
    'Western Sahara': '西撒哈拉', 'EH': '西撒哈拉',

    // 特殊地区
    'Antarctica': '南极洲', 'AQ': '南极洲',
    'Kosovo': '科索沃', 'XK': '科索沃',
    'Palestine': '巴勒斯坦', 'PS': '巴勒斯坦',

    // 补充在SVG国旗系统中但映射缺失的国家（移除重复项，这些国家在前面已经定义过了）
  }

  return englishToChinese[englishName] || englishName
}

// 动态加载SVG内容
const loadWorldMap = async () => {
  try {
    const response = await fetch('/world-two.svg')
    const svgText = await response.text()

    // 解析SVG内容
    const parser = new DOMParser()
    const svgDoc = parser.parseFromString(svgText, 'image/svg+xml')
    const svgElement = svgDoc.querySelector('svg')

    if (svgElement && zoomGroup.value) {
      // 清除加载提示
      const loadingText = zoomGroup.value.querySelector('text')
      if (loadingText) {
        loadingText.remove()
      }

      // 复制所有path元素
      const paths = svgElement.querySelectorAll('path')
      paths.forEach(path => {
        const newPath = path.cloneNode(true) as SVGPathElement
        const countryName = newPath.getAttribute('title') || newPath.getAttribute('id') || ''

        // 设置中文名称
        const chineseName = getChineseName(countryName)
        newPath.setAttribute('data-chinese-name', chineseName)



        // 样式由 .country CSS 类统一控制，以支持浅/深色主题切换
        newPath.removeAttribute('fill')
        newPath.removeAttribute('stroke')
        newPath.removeAttribute('stroke-width')
        newPath.classList.add('country')

        // 添加悬停事件 - 显示节点详情，固定位置不跳动
        newPath.addEventListener('mouseenter', (e) => {
          e.stopPropagation()
          showCountryTooltipStatic(e, chineseName)
        })
        newPath.addEventListener('mouseleave', (e) => {
          e.stopPropagation()
          hideCountryTooltip()
        })

        // 移动端触摸事件 - 轻触显示/隐藏节点详情
        let touchStartTime = 0
        let touchStartPos = { x: 0, y: 0 }

        newPath.addEventListener('touchstart', (e) => {
          touchStartTime = Date.now()
          const touch = e.touches[0]
          touchStartPos = { x: touch.clientX, y: touch.clientY }
        }, { passive: true })

        newPath.addEventListener('touchend', (e) => {
          e.preventDefault()
          e.stopPropagation()

          const touchEndTime = Date.now()
          const touchDuration = touchEndTime - touchStartTime

          // 只有短时间轻触才算点击（不是拖拽）
          if (touchDuration < 300) {
            console.log('移动端轻触国家:', chineseName)
            handleCountryTap(chineseName)
          }
        })

        // 桌面端点击事件
        newPath.addEventListener('click', (e) => {
          e.stopPropagation()
          handleCountryClick(e, chineseName)
        })

        zoomGroup.value?.appendChild(newPath)
      })

      // 更新国家样式 - 延迟执行确保DOM更新完成
      setTimeout(() => {
        updateCountryStyles()
      }, 100)
    }
  } catch (error) {
    // 静默处理地图加载错误
  }
}

// 鼠标滚轮缩放
const handleWheel = (event: WheelEvent) => {
  event.preventDefault()

  const delta = event.deltaY > 0 ? 0.9 : 1.1
  const newScale = Math.max(0.5, Math.min(20, scale.value * delta))

  if (svgElement.value) {
    const rect = svgElement.value.getBoundingClientRect()
    const mouseX = event.clientX - rect.left
    const mouseY = event.clientY - rect.top

    // 计算SVG坐标
    const svgX = (mouseX / rect.width) * 1600
    const svgY = (mouseY / rect.height) * 800

    // 调整平移以保持鼠标位置不变
    const scaleChange = newScale / scale.value
    translateX.value = svgX - (svgX - translateX.value) * scaleChange
    translateY.value = svgY - (svgY - translateY.value) * scaleChange

    scale.value = newScale
  }
}

// 鼠标按下开始拖拽
const handleMouseDown = (event: MouseEvent) => {
  isDragging.value = true
  lastMouseX.value = event.clientX
  lastMouseY.value = event.clientY
  dragStartTime = Date.now()
  dragDistance = 0

  if (svgElement.value) {
    svgElement.value.style.cursor = 'grabbing'
  }
}

// 触摸开始拖拽
let initialTouchDistance = 0
let initialScale = 1
let mapTouchStartTime = 0

const handleTouchStart = (event: TouchEvent) => {
  mapTouchStartTime = Date.now()

  if (event.touches.length === 1) {
    // 单指拖拽
    isDragging.value = true
    const touch = event.touches[0]
    lastMouseX.value = touch.clientX
    lastMouseY.value = touch.clientY
    event.preventDefault()
  } else if (event.touches.length === 2) {
    // 双指缩放
    isDragging.value = false
    const touch1 = event.touches[0]
    const touch2 = event.touches[1]
    initialTouchDistance = Math.sqrt(
      Math.pow(touch2.clientX - touch1.clientX, 2) +
      Math.pow(touch2.clientY - touch1.clientY, 2)
    )
    initialScale = scale.value
    event.preventDefault()
  }
}

// 鼠标移动拖拽
const handleMouseMove = (event: MouseEvent) => {
  if (!isDragging.value || !svgElement.value) return

  const rect = svgElement.value.getBoundingClientRect()
  const sensitivity = Math.max(1, scale.value * 0.5) // 缩放越大，敏感度越高
  const deltaX = (event.clientX - lastMouseX.value) / rect.width * 1600 / scale.value * sensitivity
  const deltaY = (event.clientY - lastMouseY.value) / rect.height * 800 / scale.value * sensitivity

  // 计算拖拽距离
  dragDistance += Math.abs(deltaX) + Math.abs(deltaY)

  translateX.value += deltaX
  translateY.value += deltaY

  lastMouseX.value = event.clientX
  lastMouseY.value = event.clientY
}

// 鼠标松开结束拖拽
const handleMouseUp = () => {
  isDragging.value = false

  if (svgElement.value) {
    svgElement.value.style.cursor = 'grab'
  }
}

// 触摸移动拖拽和缩放
const handleTouchMove = (event: TouchEvent) => {
  if (!svgElement.value) return

  if (event.touches.length === 1 && isDragging.value) {
    // 单指拖拽
    const touch = event.touches[0]
    const rect = svgElement.value.getBoundingClientRect()
    const sensitivity = Math.max(1, scale.value * 0.5)
    const deltaX = (touch.clientX - lastMouseX.value) / rect.width * 1600 / scale.value * sensitivity
    const deltaY = (touch.clientY - lastMouseY.value) / rect.height * 800 / scale.value * sensitivity

    translateX.value += deltaX
    translateY.value += deltaY

    lastMouseX.value = touch.clientX
    lastMouseY.value = touch.clientY
  } else if (event.touches.length === 2) {
    // 双指缩放
    const touch1 = event.touches[0]
    const touch2 = event.touches[1]
    const currentDistance = Math.sqrt(
      Math.pow(touch2.clientX - touch1.clientX, 2) +
      Math.pow(touch2.clientY - touch1.clientY, 2)
    )

    if (initialTouchDistance > 0) {
      const scaleChange = currentDistance / initialTouchDistance
      const newScale = Math.max(0.5, Math.min(5, initialScale * scaleChange))
      scale.value = newScale
    }
  }

  event.preventDefault()
}

// 触摸结束拖拽
const handleTouchEnd = (event: TouchEvent) => {
  const touchEndTime = Date.now()
  const touchDuration = touchEndTime - mapTouchStartTime

  if (event.touches.length === 0) {
    // 所有手指都离开了屏幕
    isDragging.value = false
    initialTouchDistance = 0

    // 检查是否为短时间轻触（不是拖拽）
    if (touchDuration < 300 && dragDistance < 10) {
      // 检查点击的是否为空白区域
      const target = event.target as Element
      if (!target.classList.contains('country') && tooltip.value.show) {
        console.log('移动端点击空白区域，隐藏提示框')
        hideCountryTooltip()
        currentTooltipCountry = ''
      }
    }
  } else if (event.touches.length === 1) {
    // 从双指变为单指，重新开始拖拽
    isDragging.value = true
    const touch = event.touches[0]
    lastMouseX.value = touch.clientX
    lastMouseY.value = touch.clientY
    initialTouchDistance = 0
  }
}

// 重置缩放和位置
const resetZoom = () => {
  setMobileZoom()  // 根据设备类型设置合适的缩放
}


// 显示国家提示 - 静态版本，支持鼠标和触摸事件
const showCountryTooltipStatic = (event: MouseEvent | Touch, countryName: string) => {
  if (isDragging.value) return

  // 直接使用countryName作为显示名称
  const chineseCountryName = countryName
  const stats = activeCountries.value.get(chineseCountryName)
  const displayName = chineseCountryName

  // 调试信息
  console.log('显示国家详情:', {
    countryName: chineseCountryName,
    stats: stats,
    hasNodes: stats ? stats.total > 0 : false
  })

  if (mapContainer.value) {
    const rect = mapContainer.value.getBoundingClientRect()

    // 固定位置显示在地图中心偏左上角，确保完全显示
    const x = rect.width * 0.4  // 40%位置，更左边
    const y = rect.height * 0.15 // 15%位置

    tooltip.value = {
      show: true,
      x: Math.round(x),
      y: Math.round(y),
      countryName: displayName,
      nodeCount: stats?.total || 0,
      onlineCount: stats?.online || 0
    }

    console.log('提示框已设置:', tooltip.value)
  }
}

// 简化的提示框显示函数 - 移动端专用
const showCountryTooltipSimple = (countryName: string) => {
  // 直接使用countryName作为显示名称
  const chineseCountryName = countryName
  const stats = activeCountries.value.get(chineseCountryName)
  const displayName = chineseCountryName

  // 调试信息
  console.log('移动端显示国家详情:', {
    countryName: chineseCountryName,
    stats: stats,
    hasNodes: stats ? stats.total > 0 : false
  })

  if (mapContainer.value) {
    const rect = mapContainer.value.getBoundingClientRect()

    // 固定位置显示在地图中心偏左上角，确保完全显示
    const x = rect.width * 0.4  // 40%位置，更左边
    const y = rect.height * 0.15 // 15%位置

    tooltip.value = {
      show: true,
      x: Math.round(x),
      y: Math.round(y),
      countryName: displayName,
      nodeCount: stats?.total || 0,
      onlineCount: stats?.online || 0
    }

    console.log('移动端提示框已设置:', tooltip.value)
  }
}

// 隐藏国家提示
const hideCountryTooltip = () => {
  tooltip.value.show = false
}

// 当前显示的国家
let currentTooltipCountry = ''

// 移动端轻触处理 - 简化版本
const handleCountryTap = (countryName: string) => {
  console.log('处理移动端轻触:', countryName)

  // 如果点击的是当前显示的国家，隐藏提示框
  if (currentTooltipCountry === countryName && tooltip.value.show) {
    hideCountryTooltip()
    currentTooltipCountry = ''
    console.log('隐藏提示框')
  } else {
    // 显示新的提示框
    showCountryTooltipSimple(countryName)
    currentTooltipCountry = countryName
    console.log('显示提示框')
  }
}

// 桌面端点击处理 - 智能显示/隐藏
const handleCountryClick = (event: MouseEvent, countryName: string) => {
  // 检测是否为拖拽操作
  const clickTime = Date.now()
  const timeDiff = clickTime - dragStartTime

  // 如果拖拽距离超过阈值或时间过长，认为是拖拽操作，不处理点击
  if (dragDistance > 10 || timeDiff > 300) {
    return
  }

  // 如果点击的是当前显示的国家，隐藏提示框
  if (currentTooltipCountry === countryName && tooltip.value.show) {
    hideCountryTooltip()
    currentTooltipCountry = ''
  } else {
    // 显示新的提示框
    showCountryTooltipStatic(event, countryName)
    currentTooltipCountry = countryName
  }
}

// 地图点击处理 - 点击空白区域隐藏提示框
const handleMapClick = (event: MouseEvent) => {
  // 如果点击的不是国家元素，隐藏提示框
  const target = event.target as Element
  if (!target.classList.contains('country')) {
    hideCountryTooltip()
    currentTooltipCountry = ''
  }
}

// 地图加载完成处理
const onMapLoaded = () => {
  loadWorldMap()
}

// 获取国旗SVG
const getCountryFlagSVG = (countryName: string) => {
  // 扩展的SVG国旗映射，使用颜色块代替复杂图案
  const flagColors: Record<string, string> = {
    // 亚洲国家
    '中国': '<rect width="24" height="16" fill="#DE2910"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',
    '台湾': '<rect width="24" height="16" fill="#FE0000"/><rect width="12" height="8" fill="#000095"/>',
    '日本': '<rect width="24" height="16" fill="#FFFFFF"/><circle cx="12" cy="8" r="4.8" fill="#BC002D"/>',
    '韩国': '<rect width="24" height="16" fill="#FFFFFF"/><circle cx="12" cy="8" r="3" fill="#C60C30"/><path d="M12,5 A3,3 0 0,1 12,11 A1.5,1.5 0 0,0 12,8 A1.5,1.5 0 0,1 12,5" fill="#003478"/><rect x="4" y="2" width="3" height="1" fill="#000000"/><rect x="4" y="4" width="3" height="1" fill="#000000"/><rect x="17" y="2" width="3" height="1" fill="#000000"/><rect x="17" y="4" width="3" height="1" fill="#000000"/>',
    '朝鲜': '<rect width="24" height="16" fill="#FFFFFF"/><rect y="0" width="24" height="3.2" fill="#024FA2"/><rect y="3.2" width="24" height="1.6" fill="#FFFFFF"/><rect y="4.8" width="24" height="6.4" fill="#ED1C27"/><rect y="11.2" width="24" height="1.6" fill="#FFFFFF"/><rect y="12.8" width="24" height="3.2" fill="#024FA2"/><circle cx="7" cy="8" r="2.5" fill="#FFFFFF"/><polygon points="7,5.5 7.8,7.2 6.2,7.2" fill="#ED1C27"/>',
    '新加坡': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#ED2939"/><circle cx="6" cy="4" r="2" fill="#FFFFFF"/><polygon points="4,2 5,3 4,4 3,3" fill="#ED2939"/>',
    '泰国': '<rect width="24" height="16" fill="#ED1C24"/><rect y="2.67" width="24" height="2.67" fill="#FFFFFF"/><rect y="5.33" width="24" height="5.33" fill="#241D4F"/><rect y="10.67" width="24" height="2.67" fill="#FFFFFF"/>',
    '马来西亚': '<rect width="24" height="16" fill="#CC0001"/><rect y="1.14" width="24" height="1.14" fill="#FFFFFF"/><rect x="0" y="0" width="12" height="8" fill="#006BB6"/>',
    '印尼': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#FF0000"/>',
    '印度尼西亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#FF0000"/>',
    '菲律宾': '<rect width="24" height="16" fill="#0038A8"/><rect y="8" width="24" height="8" fill="#CE1126"/><polygon points="0,0 12,8 0,16" fill="#FFFFFF"/>',
    '越南': '<rect width="24" height="16" fill="#DA020E"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFFF00"/>',
    '印度': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#FF9933"/><rect y="10.67" width="24" height="5.33" fill="#138808"/><circle cx="12" cy="8" r="2" fill="none" stroke="#000080" stroke-width="0.5"/>',
    '巴基斯坦': '<rect width="24" height="16" fill="#01411C"/><rect width="6" height="16" fill="#FFFFFF"/><circle cx="18" cy="6" r="3" fill="none" stroke="#FFFFFF" stroke-width="0.8"/>',
    '孟加拉国': '<rect width="24" height="16" fill="#006A4E"/><circle cx="10" cy="8" r="4" fill="#F42A41"/>',
    '斯里兰卡': '<rect width="24" height="16" fill="#FFB81C"/><rect width="4" height="16" fill="#E4007C"/><rect x="4" width="4" height="16" fill="#00A651"/>',
    '缅甸': '<rect width="24" height="16" fill="#FECB00"/><rect y="5.33" width="24" height="5.33" fill="#34B233"/><rect y="10.67" width="24" height="5.33" fill="#EA2839"/>',
    '柬埔寨': '<rect width="24" height="16" fill="#032EA1"/><rect y="4" width="24" height="8" fill="#E00025"/>',
    '老挝': '<rect width="24" height="16" fill="#CE1126"/><rect y="4" width="24" height="8" fill="#002868"/><circle cx="12" cy="8" r="3" fill="#FFFFFF"/>',
    '不丹': '<rect width="24" height="16" fill="#FFD520"/><polygon points="0,0 24,16 0,16" fill="#FF4E12"/>',
    '马尔代夫': '<rect width="24" height="16" fill="#D21034"/><rect x="6" y="4" width="12" height="8" fill="#007E3A"/><circle cx="14" cy="8" r="2" fill="#FFFFFF"/>',
    '文莱': '<rect width="24" height="16" fill="#FEDD00"/><rect y="6" width="24" height="4" fill="#FFFFFF"/><rect y="10" width="24" height="6" fill="#000000"/>',

    // 欧洲国家
    '芬兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect x="6" y="0" width="4" height="16" fill="#003580"/><rect x="0" y="6" width="24" height="4" fill="#003580"/>',
    '荷兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#AE1C28"/><rect y="10.67" width="24" height="5.33" fill="#21468B"/>',
    '英国': '<rect width="24" height="16" fill="#012169"/><polygon points="0,0 8,5.33 0,5.33" fill="#FFFFFF"/><polygon points="24,0 16,5.33 24,5.33" fill="#FFFFFF"/>',
    '德国': '<rect width="24" height="16" fill="#FFCE00"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#DD0000"/>',
    '法国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '意大利': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#009246"/><rect x="16" width="8" height="16" fill="#CE2B37"/>',
    '西班牙': '<rect width="24" height="16" fill="#C60B1E"/><rect y="4" width="24" height="8" fill="#FFC400"/>',
    '瑞士': '<rect width="24" height="16" fill="#FF0000"/><rect x="10" y="4" width="4" height="8" fill="#FFFFFF"/><rect x="8" y="6" width="8" height="4" fill="#FFFFFF"/>',
    '瑞典': '<rect width="24" height="16" fill="#006AA7"/><rect x="6" y="0" width="4" height="16" fill="#FECC00"/><rect x="0" y="6" width="24" height="4" fill="#FECC00"/>',
    '挪威': '<rect width="24" height="16" fill="#EF2B2D"/><rect x="6" y="0" width="4" height="16" fill="#FFFFFF"/><rect x="0" y="6" width="24" height="4" fill="#FFFFFF"/><rect x="7" y="0" width="2" height="16" fill="#002868"/><rect x="0" y="7" width="24" height="2" fill="#002868"/>',
    '丹麦': '<rect width="24" height="16" fill="#C60C30"/><rect x="6" y="0" width="4" height="16" fill="#FFFFFF"/><rect x="0" y="6" width="24" height="4" fill="#FFFFFF"/>',
    '冰岛': '<rect width="24" height="16" fill="#02529C"/><rect x="6" y="0" width="4" height="16" fill="#FFFFFF"/><rect x="0" y="6" width="24" height="4" fill="#FFFFFF"/><rect x="7" y="0" width="2" height="16" fill="#DC1E35"/><rect x="0" y="7" width="24" height="2" fill="#DC1E35"/>',
    '土耳其': '<rect width="24" height="16" fill="#E30A17"/><circle cx="8" cy="8" r="4" fill="none" stroke="#FFFFFF" stroke-width="0.8"/><polygon points="12,6 13,8 12,10 10,9 10,7" fill="#FFFFFF"/>',
    '俄罗斯': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '波兰': '<rect width="24" height="16" fill="#DC143C"/><rect width="24" height="8" fill="#FFFFFF"/>',
    '捷克': '<rect width="24" height="16" fill="#D7141A"/><rect width="24" height="8" fill="#FFFFFF"/><polygon points="0,0 12,8 0,16" fill="#11457E"/>',
    '匈牙利': '<rect width="24" height="16" fill="#436F4D"/><rect width="24" height="5.33" fill="#CD2A3E"/><rect y="10.67" width="24" height="5.33" fill="#FFFFFF"/>',
    '奥地利': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#ED2939"/><rect y="10.67" width="24" height="5.33" fill="#ED2939"/>',
    '比利时': '<rect width="24" height="16" fill="#FDDA24"/><rect width="8" height="16" fill="#000000"/><rect x="16" width="8" height="16" fill="#EF3340"/>',
    '卢森堡': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#ED2939"/><rect y="10.67" width="24" height="5.33" fill="#00A1DE"/>',
    '葡萄牙': '<rect width="24" height="16" fill="#FF0000"/><rect width="10" height="16" fill="#006600"/>',
    '希腊': '<rect width="24" height="16" fill="#0D5EAF"/><rect y="1.78" width="24" height="1.78" fill="#FFFFFF"/><rect y="5.33" width="24" height="1.78" fill="#FFFFFF"/><rect y="8.89" width="24" height="1.78" fill="#FFFFFF"/><rect y="12.44" width="24" height="1.78" fill="#FFFFFF"/>',
    '爱尔兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#009A49"/><rect x="16" width="8" height="16" fill="#FF7900"/>',

    // 美洲国家
    '美国': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',
    '加拿大': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="6" height="16" fill="#FF0000"/><rect x="18" width="6" height="16" fill="#FF0000"/><polygon points="12,4 13,7 12,10 11,7" fill="#FF0000"/>',
    '墨西哥': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#006847"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '巴西': '<rect width="24" height="16" fill="#009739"/><polygon points="12,2 20,8 12,14 4,8" fill="#FEDD00"/><circle cx="12" cy="8" r="3" fill="#002776"/>',
    '阿根廷': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#74ACDF"/><rect y="10.67" width="24" height="5.33" fill="#74ACDF"/>',
    '智利': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#D52B1E"/><rect x="0" y="0" width="8" height="8" fill="#0039A6"/>',
    '秘鲁': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#D91023"/><rect x="16" width="8" height="16" fill="#D91023"/>',
    '哥伦比亚': '<rect width="24" height="16" fill="#CE1126"/><rect width="24" height="8" fill="#FCDD09"/><rect y="12" width="24" height="4" fill="#003893"/>',
    '委内瑞拉': '<rect width="24" height="16" fill="#CF142B"/><rect width="24" height="5.33" fill="#FCDD09"/><rect y="10.67" width="24" height="5.33" fill="#00247D"/>',
    '厄瓜多尔': '<rect width="24" height="16" fill="#CE1126"/><rect width="24" height="8" fill="#FCDD09"/><rect y="12" width="24" height="4" fill="#034EA2"/>',
    '玻利维亚': '<rect width="24" height="16" fill="#007934"/><rect width="24" height="5.33" fill="#F9E300"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '巴拉圭': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#D52B1E"/><rect y="10.67" width="24" height="5.33" fill="#0038A8"/>',
    '乌拉圭': '<rect width="24" height="16" fill="#FFFFFF"/><rect y="1.78" width="24" height="1.78" fill="#0038A8"/><rect y="5.33" width="24" height="1.78" fill="#0038A8"/><rect y="8.89" width="24" height="1.78" fill="#0038A8"/>',
    '古巴': '<rect width="24" height="16" fill="#FFFFFF"/><rect y="1.6" width="24" height="1.6" fill="#002A8F"/><rect y="4.8" width="24" height="1.6" fill="#002A8F"/><rect y="8" width="24" height="1.6" fill="#002A8F"/><rect y="11.2" width="24" height="1.6" fill="#002A8F"/><polygon points="0,0 12,8 0,16" fill="#CF142B"/>',

    // 加勒比海国家
    '牙买加': '<rect width="24" height="16" fill="#009639"/><polygon points="0,0 24,16 0,16" fill="#FFDE00"/><polygon points="24,0 0,16 24,16" fill="#FFDE00"/><polygon points="0,0 24,0 12,8" fill="#000000"/><polygon points="0,16 24,16 12,8" fill="#000000"/>',
    '巴巴多斯': '<rect width="24" height="16" fill="#00267F"/><rect width="8" height="16" fill="#FFC72C"/><rect x="16" width="8" height="16" fill="#00267F"/>',
    '特立尼达和多巴哥': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#CE1126"/><rect y="10.67" width="24" height="5.33" fill="#000000"/>',
    '巴哈马': '<rect width="24" height="16" fill="#00778B"/><rect width="24" height="5.33" fill="#FFDE00"/><rect y="10.67" width="24" height="5.33" fill="#00778B"/><polygon points="0,0 12,8 0,16" fill="#000000"/>',
    '多米尼克': '<rect width="24" height="16" fill="#006B3F"/><rect width="24" height="5.33" fill="#FFDE00"/><rect y="10.67" width="24" height="5.33" fill="#FFFFFF"/><circle cx="12" cy="8" r="4" fill="#CE1126"/>',
    '格林纳达': '<rect width="24" height="16" fill="#CE1126"/><polygon points="0,0 24,0 24,16 0,16" fill="#CE1126"/><rect x="4" y="4" width="16" height="8" fill="#007A3D"/>',
    '圣卢西亚': '<rect width="24" height="16" fill="#65CFFF"/><polygon points="12,4 16,12 8,12" fill="#FFFFFF"/><polygon points="12,6 14,10 10,10" fill="#000000"/>',
    '圣文森特和格林纳丁斯': '<rect width="24" height="16" fill="#0072CE"/><rect width="8" height="16" fill="#FFDE00"/><rect x="16" width="8" height="16" fill="#009639"/>',
    '安提瓜和巴布达': '<rect width="24" height="16" fill="#CE1126"/><polygon points="0,0 24,0 12,8" fill="#000000"/><polygon points="0,16 24,16 12,8" fill="#0072CE"/><circle cx="12" cy="6" r="2" fill="#FFDE00"/>',
    '圣基茨和尼维斯': '<rect width="24" height="16" fill="#009639"/><polygon points="0,0 24,16 0,16" fill="#FFDE00"/><polygon points="24,0 0,16 24,16" fill="#CE1126"/>',
    '多米尼加': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#002D62"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '海地': '<rect width="24" height="16" fill="#00209F"/><rect width="24" height="8" fill="#CE1126"/>',

    // 中美洲国家
    '危地马拉': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#4997D0"/><rect x="16" width="8" height="16" fill="#4997D0"/>',
    '洪都拉斯': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#0073CF"/><rect y="10.67" width="24" height="5.33" fill="#0073CF"/>',
    '尼加拉瓜': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#0067C6"/><rect y="10.67" width="24" height="5.33" fill="#0067C6"/>',
    '哥斯达黎加': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="3.2" fill="#002B7F"/><rect y="3.2" width="24" height="3.2" fill="#FFFFFF"/><rect y="6.4" width="24" height="3.2" fill="#CE1126"/><rect y="9.6" width="24" height="3.2" fill="#FFFFFF"/><rect y="12.8" width="24" height="3.2" fill="#002B7F"/>',
    '巴拿马': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="12" height="8" fill="#DA020E"/><rect x="12" y="8" width="12" height="8" fill="#0073CF"/>',
    '伯利兹': '<rect width="24" height="16" fill="#003F87"/><rect y="4" width="24" height="8" fill="#FFFFFF"/><circle cx="12" cy="8" r="3" fill="#CE1126"/>',
    '萨尔瓦多': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#0047AB"/><rect y="10.67" width="24" height="5.33" fill="#0047AB"/>',

    // 大洋洲国家
    '澳大利亚': '<rect width="24" height="16" fill="#012169"/><rect width="12" height="8" fill="#012169"/><polygon points="2,1 3,3 2,5 1,3" fill="#FFFFFF"/>',
    '新西兰': '<rect width="24" height="16" fill="#012169"/><rect width="12" height="8" fill="#012169"/><polygon points="2,1 3,3 2,5 1,3" fill="#FFFFFF"/>',
    '斐济': '<rect width="24" height="16" fill="#68BFE5"/><rect width="12" height="8" fill="#012169"/>',
    '巴布亚新几内亚': '<rect width="24" height="16" fill="#000000"/><polygon points="0,0 24,16 0,16" fill="#CE1126"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',
    '萨摩亚': '<rect width="24" height="16" fill="#CE1126"/><rect width="12" height="8" fill="#002868"/><polygon points="2,1 3,3 2,5 1,3" fill="#FFFFFF"/>',
    '汤加': '<rect width="24" height="16" fill="#C8102E"/><rect width="12" height="8" fill="#FFFFFF"/><rect x="2" y="2" width="8" height="4" fill="#C8102E"/>',
    '瓦努阿图': '<rect width="24" height="16" fill="#FFDE00"/><rect width="24" height="8" fill="#CE1126"/><polygon points="0,0 8,8 0,16" fill="#000000"/>',
    '帕劳': '<rect width="24" height="16" fill="#4AADD6"/><circle cx="10" cy="8" r="4" fill="#FFDE00"/>',
    '密克罗尼西亚': '<rect width="24" height="16" fill="#6797D6"/><polygon points="6,4 7,6 9,6 7.5,7.5 8,9.5 6,8.5 4,9.5 4.5,7.5 3,6 5,6" fill="#FFFFFF"/>',
    '马绍尔群岛': '<rect width="24" height="16" fill="#003893"/><polygon points="0,16 24,0 24,4 4,16" fill="#FFFFFF"/><polygon points="0,16 24,4 24,8 8,16" fill="#FF9500"/>',
    '基里巴斯': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#CE1126"/><rect y="12" width="24" height="4" fill="#003893"/>',
    '图瓦卢': '<rect width="24" height="16" fill="#6797D6"/><rect width="12" height="8" fill="#012169"/>',
    '瑙鲁': '<rect width="24" height="16" fill="#002B7F"/><rect y="7" width="24" height="2" fill="#FFDE00"/><polygon points="4,8 5,10 7,10 5.5,11.5 6,13.5 4,12.5 2,13.5 2.5,11.5 1,10 3,10" fill="#FFFFFF"/>',

    // 非洲国家
    '南非': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="2.67" fill="#000000"/><rect y="2.67" width="24" height="2.67" fill="#FFB612"/><rect y="5.33" width="24" height="2.67" fill="#FFFFFF"/><rect y="8" width="24" height="2.67" fill="#007A4D"/><rect y="10.67" width="24" height="2.67" fill="#DE3831"/><rect y="13.33" width="24" height="2.67" fill="#002395"/>',
    '埃及': '<rect width="24" height="16" fill="#000000"/><rect width="24" height="5.33" fill="#CE1126"/><rect y="10.67" width="24" height="5.33" fill="#FFFFFF"/>',
    '尼日利亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#008751"/><rect x="16" width="8" height="16" fill="#008751"/>',
    '肯尼亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#006B3F"/>',
    '摩洛哥': '<rect width="24" height="16" fill="#C1272D"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#006233"/>',
    '阿尔及利亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="12" height="16" fill="#006233"/><circle cx="15" cy="6" r="2" fill="#D21034"/><polygon points="17,4 18,6 20,6 18.5,7.5 19,9.5 17,8.5 15,9.5 15.5,7.5 14,6 16,6" fill="#D21034"/>',
    '突尼斯': '<rect width="24" height="16" fill="#E70013"/><circle cx="12" cy="8" r="4" fill="#FFFFFF"/><circle cx="12" cy="8" r="3" fill="#E70013"/>',
    '利比亚': '<rect width="24" height="16" fill="#000000"/><rect width="24" height="5.33" fill="#E70013"/><rect y="10.67" width="24" height="5.33" fill="#239E46"/>',
    '加纳': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#CE1126"/><rect y="10.67" width="24" height="5.33" fill="#006B3F"/><polygon points="12,6 13,8 15,8 13.5,9.5 14,11.5 12,10.5 10,11.5 10.5,9.5 9,8 11,8" fill="#000000"/>',
    '埃塞俄比亚': '<rect width="24" height="16" fill="#078930"/><rect width="24" height="5.33" fill="#FCDD09"/><rect y="10.67" width="24" height="5.33" fill="#DA020E"/>',
    '安哥拉': '<rect width="24" height="16" fill="#000000"/><rect width="24" height="8" fill="#CE1126"/>',
    '贝宁': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#008751"/><rect x="16" width="8" height="16" fill="#FCDD09"/>',
    '博茨瓦纳': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#6CACE4"/><rect y="10.67" width="24" height="5.33" fill="#6CACE4"/><rect y="6" width="24" height="4" fill="#000000"/>',
    '布基纳法索': '<rect width="24" height="16" fill="#009E49"/><rect width="24" height="8" fill="#CE1126"/>',
    '布隆迪': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#CE1126"/><rect y="10.67" width="24" height="5.33" fill="#1EB53A"/>',
    '喀麦隆': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#007A5E"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '佛得角': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#003893"/><rect y="10.67" width="24" height="5.33" fill="#003893"/>',
    '中非': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="4" fill="#003893"/><rect y="4" width="24" height="4" fill="#FFFFFF"/><rect y="8" width="24" height="4" fill="#289728"/><rect y="12" width="24" height="4" fill="#FCDD09"/>',
    '乍得': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#002664"/><rect x="16" width="8" height="16" fill="#C60C30"/>',
    '科摩罗': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="4" fill="#FFFFFF"/><rect y="4" width="24" height="4" fill="#CE1126"/><rect y="8" width="24" height="4" fill="#3A75C4"/><rect y="12" width="24" height="4" fill="#3A75C4"/>',
    '刚果共和国': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#009639"/><rect x="16" width="8" height="16" fill="#DC143C"/>',
    '刚果民主共和国': '<rect width="24" height="16" fill="#007FFF"/><rect width="24" height="2" fill="#FCDD09"/><rect y="14" width="24" height="2" fill="#FCDD09"/>',
    '吉布提': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#6AB2E7"/><rect y="12" width="24" height="4" fill="#12AD2B"/>',
    '赤道几内亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#3E9A00"/><rect y="10.67" width="24" height="5.33" fill="#E32017"/>',
    '厄立特里亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#12AD2B"/><rect y="10.67" width="24" height="5.33" fill="#0F47AF"/>',
    '加蓬': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="5.33" fill="#009639"/><rect y="10.67" width="24" height="5.33" fill="#3A75C4"/>',
    '冈比亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="4" fill="#CE1126"/><rect y="4" width="24" height="8" fill="#0C1C8C"/><rect y="12" width="24" height="4" fill="#3A7728"/>',
    '几内亚': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#CE1126"/><rect x="16" width="8" height="16" fill="#009639"/>',
    '几内亚比绍': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#CE1126"/><rect x="16" width="8" height="16" fill="#009639"/>',
    '科特迪瓦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#F77F00"/><rect x="16" width="8" height="16" fill="#009639"/>',
    '莱索托': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#009639"/><rect y="10.67" width="24" height="5.33" fill="#00209F"/>',
    '利比里亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="1.45" fill="#BF0A30"/><rect y="2.91" width="24" height="1.45" fill="#FFFFFF"/><rect y="4.36" width="24" height="1.45" fill="#BF0A30"/>',
    '马达加斯加': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#FFFFFF"/><rect x="8" width="16" height="8" fill="#FC3D32"/><rect x="8" y="8" width="16" height="8" fill="#007E3A"/>',
    '马拉维': '<rect width="24" height="16" fill="#21873D"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '马里': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#009639"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '毛里塔尼亚': '<rect width="24" height="16" fill="#00A651"/><circle cx="12" cy="6" r="3" fill="#FCDD09"/>',
    '毛里求斯': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="4" fill="#EA2839"/><rect y="4" width="24" height="4" fill="#21166B"/><rect y="8" width="24" height="4" fill="#009639"/><rect y="12" width="24" height="4" fill="#FCDD09"/>',
    '莫桑比克': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#009639"/><rect y="10.67" width="24" height="5.33" fill="#FCDD09"/>',
    '纳米比亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#003893"/><rect y="10.67" width="24" height="5.33" fill="#009639"/>',
    '尼日尔': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#E05206"/><rect y="10.67" width="24" height="5.33" fill="#0DB02B"/>',
    '卢旺达': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="5.33" fill="#00A1DE"/><rect y="10.67" width="24" height="5.33" fill="#009639"/>',
    '圣多美和普林西比': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="5.33" fill="#009639"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '塞内加尔': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#009639"/><rect x="16" width="8" height="16" fill="#FCDD09"/>',
    '塞舌尔': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="4" fill="#003F87"/><rect y="4" width="24" height="4" fill="#FCDD09"/><rect y="8" width="24" height="4" fill="#D62612"/><rect y="12" width="24" height="4" fill="#FFFFFF"/>',
    '塞拉利昂': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#1EB53A"/><rect y="10.67" width="24" height="5.33" fill="#0072C6"/>',
    '索马里': '<rect width="24" height="16" fill="#4189DD"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFFFFF"/>',
    '苏丹': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#CE1126"/><rect y="10.67" width="24" height="5.33" fill="#000000"/>',
    '斯威士兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#3E5EB9"/><rect y="10.67" width="24" height="5.33" fill="#FCDD09"/>',
    '坦桑尼亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#009639"/><rect y="12" width="24" height="4" fill="#FCD116"/>',
    '多哥': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="3.2" fill="#006A4E"/><rect y="3.2" width="24" height="3.2" fill="#FCDD09"/><rect y="6.4" width="24" height="3.2" fill="#006A4E"/><rect y="9.6" width="24" height="3.2" fill="#FCDD09"/><rect y="12.8" width="24" height="3.2" fill="#006A4E"/>',
    '乌干达': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="2.67" fill="#000000"/><rect y="2.67" width="24" height="2.67" fill="#FCDD09"/><rect y="5.33" width="24" height="2.67" fill="#CE1126"/><rect y="8" width="24" height="2.67" fill="#FCDD09"/><rect y="10.67" width="24" height="2.67" fill="#000000"/><rect y="13.33" width="24" height="2.67" fill="#FCDD09"/>',
    '赞比亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#009639"/><rect y="12" width="24" height="4" fill="#EF7D00"/>',
    '津巴布韦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="2.29" fill="#009639"/><rect y="2.29" width="24" height="2.29" fill="#FCDD09"/><rect y="4.57" width="24" height="2.29" fill="#CE1126"/><rect y="6.86" width="24" height="2.29" fill="#000000"/><rect y="9.14" width="24" height="2.29" fill="#CE1126"/><rect y="11.43" width="24" height="2.29" fill="#FCDD09"/><rect y="13.71" width="24" height="2.29" fill="#009639"/>',

    // 中东国家
    '沙特阿拉伯': '<rect width="24" height="16" fill="#006C35"/>',
    '阿联酋': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#FF0000"/><rect width="8" height="16" fill="#009639"/>',
    '以色列': '<rect width="24" height="16" fill="#FFFFFF"/><rect y="2" width="24" height="3" fill="#0038B8"/><rect y="11" width="24" height="3" fill="#0038B8"/>',
    '伊朗': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#239F40"/><rect y="10.67" width="24" height="5.33" fill="#DA0000"/>',
    '伊拉克': '<rect width="24" height="16" fill="#000000"/><rect width="24" height="5.33" fill="#CE1126"/><rect y="10.67" width="24" height="5.33" fill="#FFFFFF"/>',
    '约旦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#007A3D"/><polygon points="0,0 12,8 0,16" fill="#CE1126"/>',
    '黎巴嫩': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#ED1C24"/><rect y="10.67" width="24" height="5.33" fill="#ED1C24"/>',
    '科威特': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#007A3D"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/><polygon points="0,0 8,8 0,16" fill="#000000"/>',
    '卡塔尔': '<rect width="24" height="16" fill="#8B1538"/>',
    '巴林': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="12" height="16" fill="#CE1126"/>',
    '阿曼': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#ED1C24"/><rect y="10.67" width="24" height="5.33" fill="#009639"/><rect width="8" height="16" fill="#ED1C24"/>',
    '也门': '<rect width="24" height="16" fill="#000000"/><rect width="24" height="5.33" fill="#CE1126"/><rect y="10.67" width="24" height="5.33" fill="#FFFFFF"/>',

    // 争议地区
    '西撒哈拉': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#000000"/><rect y="12" width="24" height="4" fill="#007A3D"/><polygon points="0,0 12,8 0,16" fill="#C4111B"/>',

    // 特别行政区和地区
    '香港': '<rect width="24" height="16" fill="#DE2910"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/><polygon points="18,4 20,8 16,8" fill="#FFFFFF"/>',
    '澳门': '<rect width="24" height="16" fill="#067662"/><polygon points="12,4 14,8 10,8" fill="#FFDE00"/>',

    // 其他重要国家
    '哈萨克斯坦': '<rect width="24" height="16" fill="#00AFCA"/><rect y="6" width="24" height="4" fill="#FFDE00"/>',
    '乌兹别克斯坦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#0099B5"/><rect y="10.67" width="24" height="5.33" fill="#1EB53A"/>',
    '土库曼斯坦': '<rect width="24" height="16" fill="#00B04F"/><rect width="8" height="16" fill="#D22730"/>',
    '吉尔吉斯斯坦': '<rect width="24" height="16" fill="#E4002B"/><circle cx="12" cy="8" r="4" fill="#FFDE00"/>',
    '塔吉克斯坦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#DC143C"/><rect y="10.67" width="24" height="5.33" fill="#006600"/>',
    '阿富汗': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#000000"/><rect x="16" width="8" height="16" fill="#D32011"/>',
    '蒙古': '<rect width="24" height="16" fill="#0066CC"/><rect width="8" height="16" fill="#E4002B"/><rect x="16" width="8" height="16" fill="#0066CC"/>',
    '尼泊尔': '<rect width="24" height="16" fill="#DC143C"/><polygon points="0,0 12,8 0,16" fill="#003893"/>',
    '斯洛伐克': '<rect width="24" height="16" fill="#EE1C25"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#0B4EA2"/>',
    '斯洛文尼亚': '<rect width="24" height="16" fill="#FF0000"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#0000FF"/>',
    '克罗地亚': '<rect width="24" height="16" fill="#0000FF"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#FF0000"/>',
    '塞尔维亚': '<rect width="24" height="16" fill="#0000FF"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#C6363C"/>',
    '波黑': '<rect width="24" height="16" fill="#002395"/><polygon points="0,0 24,12 0,16" fill="#FECB00"/>',
    '北马其顿': '<rect width="24" height="16" fill="#D20000"/><circle cx="12" cy="8" r="4" fill="#FFE600"/>',
    'Macedonia': '<rect width="24" height="16" fill="#D20000"/><circle cx="12" cy="8" r="4" fill="#FFE600"/>',
    '阿尔巴尼亚': '<rect width="24" height="16" fill="#E41E20"/>',
    '保加利亚': '<rect width="24" height="16" fill="#00966E"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D62612"/>',
    '罗马尼亚': '<rect width="24" height="16" fill="#FFDE00"/><rect width="8" height="16" fill="#002B7F"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '摩尔多瓦': '<rect width="24" height="16" fill="#FFDE00"/><rect width="8" height="16" fill="#0033A0"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '格鲁吉亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect x="10" y="0" width="4" height="16" fill="#FF0000"/><rect x="0" y="6" width="24" height="4" fill="#FF0000"/>',
    '亚美尼亚': '<rect width="24" height="16" fill="#0033A0"/><rect width="24" height="5.33" fill="#FF0000"/><rect y="10.67" width="24" height="5.33" fill="#F2A800"/>',
    '阿塞拜疆': '<rect width="24" height="16" fill="#00B9E4"/><rect width="24" height="5.33" fill="#FF0000"/><rect y="10.67" width="24" height="5.33" fill="#3F9C35"/>',
    '白俄罗斯': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#CE1126"/><rect y="12" width="24" height="4" fill="#00B04F"/>',
    '乌克兰': '<rect width="24" height="16" fill="#FFDE00"/><rect width="24" height="8" fill="#005BBB"/>',
    '立陶宛': '<rect width="24" height="16" fill="#006A44"/><rect width="24" height="5.33" fill="#FFDE00"/><rect y="10.67" width="24" height="5.33" fill="#C1272D"/>',
    '拉脱维亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#9E3039"/><rect y="10.67" width="24" height="5.33" fill="#9E3039"/>',
    '爱沙尼亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#0072CE"/><rect y="10.67" width="24" height="5.33" fill="#000000"/>',

    // 欧洲小国
    '摩纳哥': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#CE1126"/>',
    '圣马力诺': '<rect width="24" height="16" fill="#5EB3F5"/><rect width="24" height="8" fill="#FFFFFF"/>',
    '安道尔': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#0018A8"/><rect x="16" width="8" height="16" fill="#D52B1E"/>',
    '列支敦士登': '<rect width="24" height="16" fill="#CE1126"/><rect width="24" height="8" fill="#002B7F"/>',
    '马耳他': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="12" height="16" fill="#CF142B"/>',
    '塞浦路斯': '<rect width="24" height="16" fill="#FFFFFF"/><polygon points="12,4 16,8 12,12 8,8" fill="#D57800"/>',
    '梵蒂冈': '<rect width="24" height="16" fill="#FFDE00"/><rect width="12" height="16" fill="#FFFFFF"/>',

    // 特殊地区和争议地区
    '巴勒斯坦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#007A3D"/><polygon points="0,0 12,8 0,16" fill="#CE1126"/>',
    '科索沃': '<rect width="24" height="16" fill="#244AA5"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFDE00"/>',

    // 南美洲补充
    '苏里南': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="3.2" fill="#377E3F"/><rect y="3.2" width="24" height="3.2" fill="#FFFFFF"/><rect y="6.4" width="24" height="3.2" fill="#B40A2E"/><rect y="9.6" width="24" height="3.2" fill="#FFFFFF"/><rect y="12.8" width="24" height="3.2" fill="#377E3F"/>',
    '圭亚那': '<rect width="24" height="16" fill="#FFFFFF"/><polygon points="0,0 24,0 12,8" fill="#009E49"/><polygon points="0,16 24,16 12,8" fill="#009E49"/><polygon points="0,0 12,8 0,16" fill="#FFDE00"/><polygon points="12,6 14,8 12,10 10,8" fill="#000000"/>',

    // 亚洲岛国补充
    '马尔代夫': '<rect width="24" height="16" fill="#D21034"/><rect x="6" y="4" width="12" height="8" fill="#007E3A"/><circle cx="14" cy="8" r="2" fill="#FFFFFF"/>',
    '东帝汶': '<rect width="24" height="16" fill="#FFDE00"/><polygon points="0,0 24,16 0,16" fill="#CE1126"/><polygon points="0,0 8,8 0,16" fill="#000000"/>',

    // 非洲岛国和遗漏国家
    '马达加斯加': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#FFFFFF"/><rect x="8" width="16" height="8" fill="#FC3D32"/><rect x="8" y="8" width="16" height="8" fill="#007E3A"/>',
    '毛里求斯': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="4" fill="#EA2839"/><rect y="4" width="24" height="4" fill="#21166B"/><rect y="8" width="24" height="4" fill="#009639"/><rect y="12" width="24" height="4" fill="#FCDD09"/>',
    '塞舌尔': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="4" fill="#003F87"/><rect y="4" width="24" height="4" fill="#FCDD09"/><rect y="8" width="24" height="4" fill="#D62612"/><rect y="12" width="24" height="4" fill="#FFFFFF"/>',
    '科摩罗': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="4" fill="#FFFFFF"/><rect y="4" width="24" height="4" fill="#CE1126"/><rect y="8" width="24" height="4" fill="#3A75C4"/><rect y="12" width="24" height="4" fill="#3A75C4"/>',
    '佛得角': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#003893"/><rect y="10.67" width="24" height="5.33" fill="#003893"/>',

    // 欧洲遗漏国家（移除重复的北马其顿）
    '黑山': '<rect width="24" height="16" fill="#C40308"/><rect y="6" width="24" height="4" fill="#FCDD09"/>',
    '阿尔巴尼亚': '<rect width="24" height="16" fill="#E41E20"/>',
    '摩尔多瓦': '<rect width="24" height="16" fill="#FFDE00"/><rect width="8" height="16" fill="#0033A0"/><rect x="16" width="8" height="16" fill="#CE1126"/>',

    // 中亚和高加索遗漏国家
    '哈萨克斯坦': '<rect width="24" height="16" fill="#00AFCA"/><rect y="6" width="24" height="4" fill="#FFDE00"/>',
    '乌兹别克斯坦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#0099B5"/><rect y="10.67" width="24" height="5.33" fill="#1EB53A"/>',
    '土库曼斯坦': '<rect width="24" height="16" fill="#00B04F"/><rect width="8" height="16" fill="#D22730"/>',
    '吉尔吉斯斯坦': '<rect width="24" height="16" fill="#E4002B"/><circle cx="12" cy="8" r="4" fill="#FFDE00"/>',
    '塔吉克斯坦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#DC143C"/><rect y="10.67" width="24" height="5.33" fill="#006600"/>',

    // 南亚遗漏国家
    '阿富汗': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#000000"/><rect x="16" width="8" height="16" fill="#D32011"/>',
    '尼泊尔': '<rect width="24" height="16" fill="#DC143C"/><polygon points="0,0 12,8 0,16" fill="#003893"/>',

    // 东南亚遗漏国家
    '柬埔寨': '<rect width="24" height="16" fill="#032EA1"/><rect y="4" width="24" height="8" fill="#E00025"/>',
    '老挝': '<rect width="24" height="16" fill="#CE1126"/><rect y="4" width="24" height="8" fill="#002868"/><circle cx="12" cy="8" r="3" fill="#FFFFFF"/>',

    // 中东遗漏国家
    '叙利亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',

    // 海外领土和属地
    '格陵兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#C8102E"/>',
    '法罗群岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect x="6" y="0" width="4" height="16" fill="#ED2939"/><rect x="0" y="6" width="24" height="4" fill="#ED2939"/><rect x="7" y="0" width="2" height="16" fill="#003897"/><rect x="0" y="7" width="24" height="2" fill="#003897"/>',
    '直布罗陀': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#DA020E"/>',
    '马恩岛': '<rect width="24" height="16" fill="#CE1126"/><polygon points="12,4 16,8 12,12 8,8" fill="#FFDE00"/>',
    '泽西岛': '<rect width="24" height="16" fill="#FFFFFF"/><polygon points="0,0 24,16 0,16" fill="#E8112D"/><polygon points="24,0 0,16 24,16" fill="#E8112D"/>',
    '根西岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect x="10" y="0" width="4" height="16" fill="#E8112D"/><rect x="0" y="6" width="24" height="4" fill="#E8112D"/>',

    // 太平洋其他岛国
    '所罗门群岛': '<rect width="24" height="16" fill="#0052CC"/><polygon points="0,0 24,16 0,16" fill="#215B33"/><polygon points="0,0 8,8 0,16" fill="#FCDD09"/>',
    '库克群岛': '<rect width="24" height="16" fill="#012169"/><circle cx="18" cy="6" r="2" fill="#FFFFFF"/>',
    '纽埃': '<rect width="24" height="16" fill="#FFDE00"/><rect width="12" height="8" fill="#012169"/>',
    '托克劳': '<rect width="24" height="16" fill="#012169"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFDE00"/>',

    // 更多非洲国家
    '吉布提': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#6AB2E7"/><rect y="12" width="24" height="4" fill="#12AD2B"/>',
    '厄立特里亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#12AD2B"/><rect y="10.67" width="24" height="5.33" fill="#0F47AF"/>',
    '中非共和国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="4" fill="#003893"/><rect y="4" width="24" height="4" fill="#FFFFFF"/><rect y="8" width="24" height="4" fill="#289728"/><rect y="12" width="24" height="4" fill="#FCDD09"/>',
    '乍得': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#002664"/><rect x="16" width="8" height="16" fill="#C60C30"/>',
    '赤道几内亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#3E9A00"/><rect y="10.67" width="24" height="5.33" fill="#E32017"/>',
    '圣多美和普林西比': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="5.33" fill="#009639"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '莱索托': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#009639"/><rect y="10.67" width="24" height="5.33" fill="#00209F"/>',
    '斯威士兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#3E5EB9"/><rect y="10.67" width="24" height="5.33" fill="#FCDD09"/>',
    '南苏丹': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#DA020E"/><polygon points="0,0 12,8 0,16" fill="#0F47AF"/>',

    // 更多亚洲国家
    '文莱': '<rect width="24" height="16" fill="#FEDD00"/><rect y="6" width="24" height="4" fill="#FFFFFF"/><rect y="10" width="24" height="6" fill="#000000"/>',
    '不丹': '<rect width="24" height="16" fill="#FFD520"/><polygon points="0,0 24,16 0,16" fill="#FF4E12"/>',

    // 更多欧洲国家
    '波斯尼亚和黑塞哥维那': '<rect width="24" height="16" fill="#002395"/><polygon points="0,0 24,12 0,16" fill="#FECB00"/>',
    '塞尔维亚': '<rect width="24" height="16" fill="#0000FF"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#C6363C"/>',
    '科索沃': '<rect width="24" height="16" fill="#244AA5"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFDE00"/>',

    // 更多美洲国家
    '伯利兹': '<rect width="24" height="16" fill="#003F87"/><rect y="4" width="24" height="8" fill="#FFFFFF"/><circle cx="12" cy="8" r="3" fill="#CE1126"/>',

    // 英国海外领土
    '百慕大': '<rect width="24" height="16" fill="#CE1126"/><rect width="12" height="8" fill="#012169"/>',
    '开曼群岛': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',
    '英属维尔京群岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="12" height="8" fill="#012169"/>',
    '蒙特塞拉特': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',
    '特克斯和凯科斯群岛': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',
    '安圭拉': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',
    '福克兰群岛': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',
    '圣赫勒拿': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',

    // 法国海外领土
    '法属圭亚那': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '马提尼克': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '瓜德罗普': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '留尼汪': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '马约特': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '新喀里多尼亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '法属波利尼西亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '瓦利斯和富图纳': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '圣皮埃尔和密克隆': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',

    // 美国海外领土
    '波多黎各': '<rect width="24" height="16" fill="#FFFFFF"/><rect y="1.6" width="24" height="1.6" fill="#ED2939"/><rect y="4.8" width="24" height="1.6" fill="#ED2939"/><rect y="8" width="24" height="1.6" fill="#ED2939"/><rect y="11.2" width="24" height="1.6" fill="#ED2939"/><polygon points="0,0 12,8 0,16" fill="#0052CC"/>',
    '美属维尔京群岛': '<rect width="24" height="16" fill="#FFFFFF"/><polygon points="12,4 16,8 12,12 8,8" fill="#FCDD09"/>',
    '关岛': '<rect width="24" height="16" fill="#0052CC"/><rect width="24" height="8" fill="#CE1126"/>',
    '美属萨摩亚': '<rect width="24" height="16" fill="#0052CC"/><polygon points="0,0 12,8 0,16" fill="#CE1126"/>',
    '北马里亚纳群岛': '<rect width="24" height="16" fill="#0052CC"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFFFFF"/>',

    // 荷兰海外领土
    '阿鲁巴': '<rect width="24" height="16" fill="#418FDE"/><polygon points="4,4 6,8 4,12 2,8" fill="#FCDD09"/>',
    '库拉索': '<rect width="24" height="16" fill="#002B7F"/><rect y="12" width="24" height="4" fill="#FCDD09"/>',
    '荷属圣马丁': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#AE1C28"/><rect y="10.67" width="24" height="5.33" fill="#21468B"/>',

    // 丹麦海外领土（已有格陵兰和法罗群岛）

    // 挪威海外领土
    '斯瓦尔巴': '<rect width="24" height="16" fill="#EF2B2D"/><rect x="6" y="0" width="4" height="16" fill="#FFFFFF"/><rect x="0" y="6" width="24" height="4" fill="#FFFFFF"/><rect x="7" y="0" width="2" height="16" fill="#002868"/><rect x="0" y="7" width="24" height="2" fill="#002868"/>',
    '扬马延': '<rect width="24" height="16" fill="#EF2B2D"/><rect x="6" y="0" width="4" height="16" fill="#FFFFFF"/><rect x="0" y="6" width="24" height="4" fill="#FFFFFF"/><rect x="7" y="0" width="2" height="16" fill="#002868"/><rect x="0" y="7" width="24" height="2" fill="#002868"/>',
    '斯瓦尔巴和扬马延': '<rect width="24" height="16" fill="#EF2B2D"/><rect x="6" y="0" width="4" height="16" fill="#FFFFFF"/><rect x="0" y="6" width="24" height="4" fill="#FFFFFF"/><rect x="7" y="0" width="2" height="16" fill="#002868"/><rect x="0" y="7" width="24" height="2" fill="#002868"/>',

    // 更多南美洲国家
    '法属圭亚那': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',

    // 更多中美洲和加勒比海国家
    '圣马丁': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '圣巴泰勒米': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',

    // 更多太平洋岛国
    '美属小离岛': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',
    '威克岛': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',
    '中途岛': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',
    '约翰斯顿环礁': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',

    // 澳大利亚海外领土
    '诺福克岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#009639"/><rect x="16" width="8" height="16" fill="#009639"/>',
    '圣诞岛': '<rect width="24" height="16" fill="#012169"/><rect width="12" height="8" fill="#012169"/>',
    '科科斯群岛': '<rect width="24" height="16" fill="#009639"/><circle cx="12" cy="8" r="4" fill="#FFDE00"/>',
    '阿什莫尔和卡捷岛': '<rect width="24" height="16" fill="#012169"/><rect width="12" height="8" fill="#012169"/>',
    '珊瑚海群岛': '<rect width="24" height="16" fill="#012169"/><rect width="12" height="8" fill="#012169"/>',
    '赫德岛和麦克唐纳群岛': '<rect width="24" height="16" fill="#012169"/><rect width="12" height="8" fill="#012169"/>',
    '南极领土': '<rect width="24" height="16" fill="#012169"/><rect width="12" height="8" fill="#012169"/>',

    // 新西兰海外领土
    '罗斯属地': '<rect width="24" height="16" fill="#012169"/><rect width="12" height="8" fill="#012169"/>',

    // 智利海外领土
    '复活节岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#0033A0"/><rect x="16" width="8" height="16" fill="#D52B1E"/>',
    '胡安费尔南德斯群岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#0033A0"/><rect x="16" width="8" height="16" fill="#D52B1E"/>',

    // 厄瓜多尔海外领土
    '加拉帕戈斯群岛': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="5.33" fill="#034EA2"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',

    // 哥伦比亚海外领土
    '马尔佩洛岛': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="5.33" fill="#003893"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',

    // 委内瑞拉海外领土
    '阿韦斯岛': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="5.33" fill="#CF142B"/><rect y="10.67" width="24" height="5.33" fill="#00247D"/>',

    // 阿根廷海外领土
    '南极阿根廷': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#74ACDF"/><rect y="10.67" width="24" height="5.33" fill="#74ACDF"/>',

    // 巴西海外领土
    '费尔南多迪诺罗尼亚': '<rect width="24" height="16" fill="#009739"/><polygon points="12,2 20,8 12,14 4,8" fill="#FEDD00"/><circle cx="12" cy="8" r="3" fill="#002776"/>',
    '特林达德和马丁瓦斯': '<rect width="24" height="16" fill="#009739"/><polygon points="12,2 20,8 12,14 4,8" fill="#FEDD00"/><circle cx="12" cy="8" r="3" fill="#002776"/>',
    '圣佩德罗和圣保罗群岛': '<rect width="24" height="16" fill="#009739"/><polygon points="12,2 20,8 12,14 4,8" fill="#FEDD00"/><circle cx="12" cy="8" r="3" fill="#002776"/>',

    // 南极洲
    '南极洲': '<rect width="24" height="16" fill="#FFFFFF"/>',

    // 国际组织和特殊实体
    '联合国': '<rect width="24" height="16" fill="#5B92E5"/><circle cx="12" cy="8" r="6" fill="#FFFFFF"/>',
    '欧盟': '<rect width="24" height="16" fill="#003399"/><polygon points="12,2 13,5 16,5 13.5,7 14.5,10 12,8 9.5,10 10.5,7 8,5 11,5" fill="#FFCC00"/>',
    '红十字国际委员会': '<rect width="24" height="16" fill="#FFFFFF"/><rect x="10" y="4" width="4" height="8" fill="#FF0000"/><rect x="8" y="6" width="8" height="4" fill="#FF0000"/>',
    '奥林匹克': '<rect width="24" height="16" fill="#FFFFFF"/><circle cx="6" cy="6" r="2" fill="none" stroke="#0085C3" stroke-width="1"/><circle cx="12" cy="6" r="2" fill="none" stroke="#000000" stroke-width="1"/><circle cx="18" cy="6" r="2" fill="none" stroke="#DF0024" stroke-width="1"/>',

    // 历史国家和地区
    '苏联': '<rect width="24" height="16" fill="#CC0000"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',
    '南斯拉夫': '<rect width="24" height="16" fill="#0000FF"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#FF0000"/>',
    '捷克斯洛伐克': '<rect width="24" height="16" fill="#D7141A"/><rect width="24" height="8" fill="#FFFFFF"/><polygon points="0,0 12,8 0,16" fill="#11457E"/>',
    '东德': '<rect width="24" height="16" fill="#FFCE00"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#DD0000"/>',
    '西德': '<rect width="24" height="16" fill="#FFCE00"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#DD0000"/>',
    '南越': '<rect width="24" height="16" fill="#FFDE00"/><rect y="1.6" width="24" height="1.6" fill="#DA020E"/><rect y="4.8" width="24" height="1.6" fill="#DA020E"/><rect y="8" width="24" height="1.6" fill="#DA020E"/>',
    '北越': '<rect width="24" height="16" fill="#DA020E"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFFF00"/>',
    '扎伊尔': '<rect width="24" height="16" fill="#007FFF"/><rect width="24" height="2" fill="#FCDD09"/><rect y="14" width="24" height="2" fill="#FCDD09"/>',
    '罗德西亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#009639"/><rect y="10.67" width="24" height="5.33" fill="#009639"/>',
    '缅甸联邦': '<rect width="24" height="16" fill="#FECB00"/><rect y="5.33" width="24" height="5.33" fill="#34B233"/><rect y="10.67" width="24" height="5.33" fill="#EA2839"/>',

    // 更多太平洋岛国和领土
    '皮特凯恩群岛': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',
    '美属太平洋岛屿': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',
    '豪兰岛': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',
    '贝克岛': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',
    '金曼礁': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',
    '帕尔米拉环礁': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',
    '纳瓦萨岛': '<rect width="24" height="16" fill="#B22234"/><rect y="0" width="24" height="1.23" fill="#FFFFFF"/><rect y="2.46" width="24" height="1.23" fill="#FFFFFF"/><rect x="0" y="0" width="9.6" height="8.61" fill="#3C3B6E"/>',

    // 更多英国海外领土
    '阿克罗蒂里和德凯利亚': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',
    '英属印度洋领土': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',
    '南乔治亚和南桑威奇群岛': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',
    '特里斯坦达库尼亚': '<rect width="24" height="16" fill="#0052CC"/><rect width="12" height="8" fill="#012169"/>',

    // 更多法国海外领土
    '克利珀顿岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '法属南部和南极领土': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '凯尔盖朗群岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '克罗泽群岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '阿姆斯特丹岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '圣保罗岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '阿德利地': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',

    // 更多荷兰海外领土
    '博奈尔': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#AE1C28"/><rect y="10.67" width="24" height="5.33" fill="#21468B"/>',
    '圣尤斯特歇斯': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#AE1C28"/><rect y="10.67" width="24" height="5.33" fill="#21468B"/>',
    '萨巴': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#AE1C28"/><rect y="10.67" width="24" height="5.33" fill="#21468B"/>',

    // 更多丹麦海外领土
    '法罗群岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect x="6" y="0" width="4" height="16" fill="#ED2939"/><rect x="0" y="6" width="24" height="4" fill="#ED2939"/><rect x="7" y="0" width="2" height="16" fill="#003897"/><rect x="0" y="7" width="24" height="2" fill="#003897"/>',

    // 更多芬兰海外领土
    '奥兰群岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect x="6" y="0" width="4" height="16" fill="#003580"/><rect x="0" y="6" width="24" height="4" fill="#003580"/>',

    // 更多意大利海外领土
    '潘泰莱里亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#009246"/><rect x="16" width="8" height="16" fill="#CE2B37"/>',
    '兰佩杜萨': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#009246"/><rect x="16" width="8" height="16" fill="#CE2B37"/>',

    // 更多西班牙海外领土
    '休达': '<rect width="24" height="16" fill="#C60B1E"/><rect y="4" width="24" height="8" fill="#FFC400"/>',
    '梅利利亚': '<rect width="24" height="16" fill="#C60B1E"/><rect y="4" width="24" height="8" fill="#FFC400"/>',
    '加那利群岛': '<rect width="24" height="16" fill="#C60B1E"/><rect y="4" width="24" height="8" fill="#FFC400"/>',
    '巴利阿里群岛': '<rect width="24" height="16" fill="#C60B1E"/><rect y="4" width="24" height="8" fill="#FFC400"/>',

    // 更多葡萄牙海外领土
    '亚速尔群岛': '<rect width="24" height="16" fill="#FF0000"/><rect width="10" height="16" fill="#006600"/>',
    '马德拉': '<rect width="24" height="16" fill="#FF0000"/><rect width="10" height="16" fill="#006600"/>',

    // 更多中国海外领土
    '香港特别行政区': '<rect width="24" height="16" fill="#DE2910"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/><polygon points="18,4 20,8 16,8" fill="#FFFFFF"/>',
    '澳门特别行政区': '<rect width="24" height="16" fill="#067662"/><polygon points="12,4 14,8 10,8" fill="#FFDE00"/>',

    // 更多印度海外领土
    '安达曼和尼科巴群岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#FF9933"/><rect y="10.67" width="24" height="5.33" fill="#138808"/><circle cx="12" cy="8" r="2" fill="none" stroke="#000080" stroke-width="0.5"/>',
    '拉克沙群岛': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#FF9933"/><rect y="10.67" width="24" height="5.33" fill="#138808"/><circle cx="12" cy="8" r="2" fill="none" stroke="#000080" stroke-width="0.5"/>',

    // 更多日本海外领土
    '冲绳': '<rect width="24" height="16" fill="#FFFFFF"/><circle cx="12" cy="8" r="4.8" fill="#BC002D"/>',
    '小笠原群岛': '<rect width="24" height="16" fill="#FFFFFF"/><circle cx="12" cy="8" r="4.8" fill="#BC002D"/>',

    // 更多俄罗斯海外领土
    '加里宁格勒': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '萨哈林': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '千岛群岛': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '新地岛': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '法兰士约瑟夫地': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '北地群岛': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '新西伯利亚群岛': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '弗兰格尔岛': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',

    // 更多加拿大海外领土
    '努纳武特': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="6" height="16" fill="#FF0000"/><rect x="18" width="6" height="16" fill="#FF0000"/><polygon points="12,4 13,7 12,10 11,7" fill="#FF0000"/>',
    '西北地区': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="6" height="16" fill="#FF0000"/><rect x="18" width="6" height="16" fill="#FF0000"/><polygon points="12,4 13,7 12,10 11,7" fill="#FF0000"/>',
    '育空': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="6" height="16" fill="#FF0000"/><rect x="18" width="6" height="16" fill="#FF0000"/><polygon points="12,4 13,7 12,10 11,7" fill="#FF0000"/>',

    // 更多区域组织和国际实体
    '非洲联盟': '<rect width="24" height="16" fill="#009639"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFDE00"/>',
    '东南亚国家联盟': '<rect width="24" height="16" fill="#003893"/><circle cx="12" cy="8" r="4" fill="#FFDE00"/>',
    '阿拉伯联盟': '<rect width="24" height="16" fill="#009639"/><circle cx="12" cy="8" r="4" fill="#FFFFFF"/>',
    '独联体': '<rect width="24" height="16" fill="#0039A6"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFDE00"/>',
    '上海合作组织': '<rect width="24" height="16" fill="#0052CC"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFDE00"/>',
    '北约': '<rect width="24" height="16" fill="#003366"/><polygon points="12,4 16,8 12,12 8,8" fill="#FFFFFF"/>',
    '华沙条约组织': '<rect width="24" height="16" fill="#CC0000"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFDE00"/>',
    '经济合作与发展组织': '<rect width="24" height="16" fill="#0066CC"/><circle cx="12" cy="8" r="4" fill="#FFFFFF"/>',
    '世界贸易组织': '<rect width="24" height="16" fill="#0052CC"/><polygon points="12,4 16,8 12,12 8,8" fill="#FFFFFF"/>',
    '国际货币基金组织': '<rect width="24" height="16" fill="#003366"/><circle cx="12" cy="8" r="4" fill="#FFDE00"/>',
    '世界银行': '<rect width="24" height="16" fill="#0066CC"/><rect x="8" y="6" width="8" height="4" fill="#FFFFFF"/>',

    // 更多历史政治实体
    '奥匈帝国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#CE1126"/><rect y="12" width="24" height="4" fill="#009639"/>',
    '奥斯曼帝国': '<rect width="24" height="16" fill="#E30A17"/><circle cx="8" cy="8" r="4" fill="none" stroke="#FFFFFF" stroke-width="0.8"/><polygon points="12,6 13,8 12,10 10,9 10,7" fill="#FFFFFF"/>',
    '拜占庭帝国': '<rect width="24" height="16" fill="#FFD700"/><polygon points="12,4 16,8 12,12 8,8" fill="#8B0000"/>',
    '神圣罗马帝国': '<rect width="24" height="16" fill="#FFCE00"/><polygon points="12,4 16,8 12,12 8,8" fill="#000000"/>',
    '大英帝国': '<rect width="24" height="16" fill="#012169"/><polygon points="0,0 8,5.33 0,5.33" fill="#FFFFFF"/><polygon points="24,0 16,5.33 24,5.33" fill="#FFFFFF"/>',
    '法兰西帝国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '西班牙帝国': '<rect width="24" height="16" fill="#C60B1E"/><rect y="4" width="24" height="8" fill="#FFC400"/>',
    '葡萄牙帝国': '<rect width="24" height="16" fill="#FF0000"/><rect width="10" height="16" fill="#006600"/>',
    '荷兰帝国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#AE1C28"/><rect y="10.67" width="24" height="5.33" fill="#21468B"/>',
    '德意志帝国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#DD0000"/>',
    '俄罗斯帝国': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '日本帝国': '<rect width="24" height="16" fill="#FFFFFF"/><circle cx="12" cy="8" r="4.8" fill="#BC002D"/>',
    '中华民国': '<rect width="24" height="16" fill="#FE0000"/><rect width="12" height="8" fill="#000095"/>',
    '满洲国': '<rect width="24" height="16" fill="#FFDE00"/><rect width="24" height="5.33" fill="#DE2910"/><rect y="10.67" width="24" height="5.33" fill="#000000"/>',
    '汪精卫政权': '<rect width="24" height="16" fill="#FFDE00"/><rect width="24" height="5.33" fill="#DE2910"/><rect y="10.67" width="24" height="5.33" fill="#000000"/>',
    '维希法国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '自由法国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '意大利社会共和国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#009246"/><rect x="16" width="8" height="16" fill="#CE2B37"/>',
    '克罗地亚独立国': '<rect width="24" height="16" fill="#0000FF"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#FF0000"/>',
    '斯洛伐克共和国': '<rect width="24" height="16" fill="#EE1C25"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#0B4EA2"/>',
    '芬兰王国': '<rect width="24" height="16" fill="#FFFFFF"/><rect x="6" y="0" width="4" height="16" fill="#003580"/><rect x="0" y="6" width="24" height="4" fill="#003580"/>',
    '波兰立陶宛联邦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#DC143C"/>',
    '加利西亚-沃里尼亚王国': '<rect width="24" height="16" fill="#0000FF"/><rect width="24" height="8" fill="#FFDE00"/>',
    '立陶宛大公国': '<rect width="24" height="16" fill="#006A44"/><rect width="24" height="5.33" fill="#FFDE00"/><rect y="10.67" width="24" height="5.33" fill="#C1272D"/>',
    '拉脱维亚苏维埃社会主义共和国': '<rect width="24" height="16" fill="#CC0000"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',
    '立陶宛苏维埃社会主义共和国': '<rect width="24" height="16" fill="#CC0000"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',
    '爱沙尼亚苏维埃社会主义共和国': '<rect width="24" height="16" fill="#CC0000"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',

    // 更多微型国家和城市国家
    '摩纳哥公国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#CE1126"/>',
    '圣马力诺共和国': '<rect width="24" height="16" fill="#5EB3F5"/><rect width="24" height="8" fill="#FFFFFF"/>',
    '安道尔公国': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#0018A8"/><rect x="16" width="8" height="16" fill="#D52B1E"/>',
    '列支敦士登公国': '<rect width="24" height="16" fill="#CE1126"/><rect width="24" height="8" fill="#002B7F"/>',
    '卢森堡大公国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#ED2939"/><rect y="10.67" width="24" height="5.33" fill="#00A1DE"/>',
    '马耳他共和国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="12" height="16" fill="#CF142B"/>',
    '塞浦路斯共和国': '<rect width="24" height="16" fill="#FFFFFF"/><polygon points="12,4 16,8 12,12 8,8" fill="#D57800"/>',
    '梵蒂冈城国': '<rect width="24" height="16" fill="#FFDE00"/><rect width="12" height="16" fill="#FFFFFF"/>',

    // 更多分离主义地区和未承认国家
    '阿布哈兹': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="2.29" fill="#009639"/><rect y="2.29" width="24" height="2.29" fill="#FFFFFF"/><rect y="4.57" width="24" height="2.29" fill="#009639"/><rect y="6.86" width="24" height="2.29" fill="#FFFFFF"/><rect y="9.14" width="24" height="2.29" fill="#009639"/><rect y="11.43" width="24" height="2.29" fill="#FFFFFF"/><rect y="13.71" width="24" height="2.29" fill="#009639"/>',
    '南奥塞梯': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#FFDE00"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '德涅斯特河沿岸': '<rect width="24" height="16" fill="#007A3D"/><rect width="24" height="5.33" fill="#CE1126"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '纳戈尔诺-卡拉巴赫': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#0033A0"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '顿涅茨克人民共和国': '<rect width="24" height="16" fill="#000000"/><rect width="24" height="5.33" fill="#0052CC"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '卢甘斯克人民共和国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#0052CC"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '克里米亚共和国': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '塞瓦斯托波尔': '<rect width="24" height="16" fill="#0039A6"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#D52B1E"/>',
    '索马里兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#009639"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '邦特兰': '<rect width="24" height="16" fill="#4189DD"/><polygon points="12,4 13,7 16,7 13.5,9 14.5,12 12,10 9.5,12 10.5,9 8,7 11,7" fill="#FFFFFF"/>',
    '北塞浦路斯': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#E30A17"/><circle cx="8" cy="8" r="3" fill="none" stroke="#FFFFFF" stroke-width="0.8"/>',
    '撒拉威阿拉伯民主共和国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#000000"/><rect y="12" width="24" height="4" fill="#007A3D"/><polygon points="0,0 12,8 0,16" fill="#C4111B"/>',

    // 更多自治区和特殊行政区
    '新疆维吾尔自治区': '<rect width="24" height="16" fill="#DE2910"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',
    '西藏自治区': '<rect width="24" height="16" fill="#DE2910"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',
    '内蒙古自治区': '<rect width="24" height="16" fill="#DE2910"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',
    '广西壮族自治区': '<rect width="24" height="16" fill="#DE2910"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',
    '宁夏回族自治区': '<rect width="24" height="16" fill="#DE2910"/><polygon points="4,2 6,6 2,6" fill="#FFDE00"/>',
    '加泰罗尼亚': '<rect width="24" height="16" fill="#FCDD09"/><rect y="1.6" width="24" height="1.6" fill="#DA020E"/><rect y="4.8" width="24" height="1.6" fill="#DA020E"/><rect y="8" width="24" height="1.6" fill="#DA020E"/><rect y="11.2" width="24" height="1.6" fill="#DA020E"/>',
    '巴斯克': '<rect width="24" height="16" fill="#FFFFFF"/><polygon points="0,0 24,16 0,16" fill="#009639"/><polygon points="24,0 0,16 24,16" fill="#CE1126"/>',
    '加利西亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#0052CC"/><rect y="10.67" width="24" height="5.33" fill="#0052CC"/>',
    '苏格兰': '<rect width="24" height="16" fill="#005EB8"/><polygon points="0,0 24,16 0,16" fill="#FFFFFF"/><polygon points="24,0 0,16 24,16" fill="#FFFFFF"/>',
    '威尔士': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#00B04F"/>',
    '北爱尔兰': '<rect width="24" height="16" fill="#FFFFFF"/><polygon points="0,0 24,16 0,16" fill="#CE1126"/><polygon points="24,0 0,16 24,16" fill="#CE1126"/>',
    '英格兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect x="10" y="0" width="4" height="16" fill="#CE1126"/><rect x="0" y="6" width="24" height="4" fill="#CE1126"/>',
    '科西嘉': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '布列塔尼': '<rect width="24" height="16" fill="#FFFFFF"/><rect y="1.6" width="24" height="1.6" fill="#000000"/><rect y="4.8" width="24" height="1.6" fill="#000000"/><rect y="8" width="24" height="1.6" fill="#000000"/><rect y="11.2" width="24" height="1.6" fill="#000000"/>',
    '阿尔萨斯': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="12" height="16" fill="#CE1126"/>',
    '洛林': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#CE1126"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '普罗旺斯': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '诺曼底': '<rect width="24" height="16" fill="#CE1126"/><rect width="24" height="8" fill="#FCDD09"/>',
    '弗兰德': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#000000"/>',
    '瓦隆': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#000000"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '弗里西亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#AE1C28"/><rect y="10.67" width="24" height="5.33" fill="#21468B"/>',
    '巴伐利亚': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#0099CC"/>',
    '萨克森': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#009639"/>',
    '普鲁士': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#000000"/>',
    '汉萨同盟': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#CE1126"/>',
    '西里西亚': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="8" fill="#FFFFFF"/>',
    '波美拉尼亚': '<rect width="24" height="16" fill="#0052CC"/><rect width="24" height="8" fill="#FFFFFF"/>',
    '东普鲁士': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#000000"/>',
    '西普鲁士': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#000000"/>',
    '勃兰登堡': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#CE1126"/>',
    '梅克伦堡': '<rect width="24" height="16" fill="#0052CC"/><rect width="24" height="8" fill="#FCDD09"/>',
    '石勒苏益格-荷尔斯泰因': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#0052CC"/><rect y="10.67" width="24" height="5.33" fill="#0052CC"/>',
    '汉诺威': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#CE1126"/>',
    '黑森': '<rect width="24" height="16" fill="#CE1126"/><rect width="24" height="8" fill="#FFFFFF"/>',
    '符腾堡': '<rect width="24" height="16" fill="#000000"/><rect width="24" height="8" fill="#CE1126"/>',
    '巴登': '<rect width="24" height="16" fill="#FCDD09"/><rect width="24" height="8" fill="#CE1126"/>',
    '莱茵兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#009639"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '威斯特法伦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#CE1126"/>',
    '萨尔': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '阿尔萨斯-洛林': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="12" height="16" fill="#CE1126"/>',

    // 更多历史地区和王国
    '波希米亚': '<rect width="24" height="16" fill="#FFFFFF"/><polygon points="0,0 12,8 0,16" fill="#11457E"/>',
    '摩拉维亚': '<rect width="24" height="16" fill="#0052CC"/><rect width="24" height="8" fill="#FCDD09"/>',
    '斯洛伐克': '<rect width="24" height="16" fill="#EE1C25"/><rect width="24" height="5.33" fill="#FFFFFF"/><rect y="10.67" width="24" height="5.33" fill="#0B4EA2"/>',
    '匈牙利王国': '<rect width="24" height="16" fill="#436F4D"/><rect width="24" height="5.33" fill="#CD2A3E"/><rect y="10.67" width="24" height="5.33" fill="#FFFFFF"/>',
    '特兰西瓦尼亚': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#0033A0"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '瓦拉几亚': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#0033A0"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '摩尔达维亚': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#0033A0"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '多布罗加': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#0033A0"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '布科维纳': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#0033A0"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '贝萨拉比亚': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#0033A0"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '加利西亚-洛多梅里亚': '<rect width="24" height="16" fill="#0000FF"/><rect width="24" height="8" fill="#FFDE00"/>',
    '克拉科夫自由市': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#DC143C"/>',
    '但泽自由市': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#DC143C"/>',
    '萨尔保护领': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '萨尔兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '莱茵兰共和国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="5.33" fill="#009639"/><rect y="10.67" width="24" height="5.33" fill="#CE1126"/>',
    '鲁尔区': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="24" height="8" fill="#CE1126"/>',
    '欧本-马尔梅迪': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#000000"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '北石勒苏益格': '<rect width="24" height="16" fill="#C8102E"/><rect x="6" y="0" width="4" height="16" fill="#FFFFFF"/><rect x="0" y="6" width="24" height="4" fill="#FFFFFF"/>',
    '南石勒苏益格': '<rect width="24" height="16" fill="#FFCE00"/><rect width="24" height="5.33" fill="#000000"/><rect y="10.67" width="24" height="5.33" fill="#DD0000"/>',
    '阿尔萨斯共和国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="12" height="16" fill="#CE1126"/>',
    '洛林公国': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#CE1126"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '勃艮第': '<rect width="24" height="16" fill="#FCDD09"/><rect width="8" height="16" fill="#0052CC"/><rect x="16" width="8" height="16" fill="#CE1126"/>',
    '香槟': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '朗格多克': '<rect width="24" height="16" fill="#CE1126"/><rect width="24" height="8" fill="#FCDD09"/>',
    '加斯科涅': '<rect width="24" height="16" fill="#CE1126"/><rect width="24" height="8" fill="#FCDD09"/>',
    '阿基坦': '<rect width="24" height="16" fill="#CE1126"/><rect width="24" height="8" fill="#FCDD09"/>',
    '普瓦图': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '安茹': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '缅因': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '图兰': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '奥尔良': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '贝里': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '布尔博内': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '奥弗涅': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '利穆赞': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '马尔什': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '利昂内': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '多菲内': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '萨瓦': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '尼斯': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>',
    '科西嘉共和国': '<rect width="24" height="16" fill="#FFFFFF"/><rect width="8" height="16" fill="#002395"/><rect x="16" width="8" height="16" fill="#ED2939"/>'
  }

  const svg = flagColors[countryName] || '<rect width="24" height="16" fill="#CCCCCC"/><text x="12" y="10" text-anchor="middle" font-size="8" fill="#666">?</text>'
  return `<svg width="24" height="16" viewBox="0 0 24 16" style="border-radius: 2px; border: 1px solid rgba(255,255,255,0.2);">${svg}</svg>`
}

// 获取国家状态类名
const getCountryClass = (countryName: string) => {
  const stats = activeCountries.value.get(countryName)
  if (!stats) return 'country'

  // 根据在线状态返回不同的类名
  if (stats.online === stats.total) {
    // 全部在线：深绿色背景 + 蓝色边框
    return 'country online has-nodes'
  } else if (stats.online === 0) {
    // 全部离线：深绿色背景 + 红色边框
    return 'country offline has-nodes'
  } else {
    // 部分在线：混合状态
    return 'country partial has-nodes'
  }
}

// 添加国家标记（用于地图中太小的国家）
const addCountryMarker = (countryName: string, x: number, y: number) => {
  const svg = mapContainer.value?.querySelector('svg')
  if (!svg) return

  // 清除之前的标记
  const existingMarker = svg.querySelector(`circle[data-chinese-name="${countryName}"]`)
  if (existingMarker) {
    existingMarker.remove()
  }

  // 创建圆点标记，使用SVG原始坐标系统（不受transform影响）
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
  circle.setAttribute('cx', x.toString())
  circle.setAttribute('cy', y.toString())
  circle.setAttribute('r', '3.5')
  circle.setAttribute('fill', '#298773')
  circle.setAttribute('stroke', '#ffffff')
  circle.setAttribute('stroke-width', '1')
  circle.setAttribute('class', 'country-marker')
  circle.setAttribute('data-chinese-name', countryName)

  // 添加悬停事件
  circle.addEventListener('mouseenter', (e) => {
    e.stopPropagation()
    showCountryTooltipStatic(e as MouseEvent, countryName)
  })
  circle.addEventListener('mouseleave', (e) => {
    e.stopPropagation()
    hideCountryTooltip()
  })

  // 移动端触摸事件
  let circleTouchStartTime = 0

  circle.addEventListener('touchstart', (e) => {
    circleTouchStartTime = Date.now()
  }, { passive: true })

  circle.addEventListener('touchend', (e) => {
    e.preventDefault()
    e.stopPropagation()

    const touchEndTime = Date.now()
    const touchDuration = touchEndTime - circleTouchStartTime

    if (touchDuration < 300) {
      console.log('移动端轻触小国家:', countryName)
      handleCountryTap(countryName)
    }
  })

  // 桌面端点击事件
  circle.addEventListener('click', (e) => {
    e.stopPropagation()
    handleCountryClick(e, countryName)
  })

  // 添加到地图组中，而不是直接添加到svg
  const mapGroup = svg.querySelector('g') || svg
  mapGroup.appendChild(circle)
}

// 更新国家样式
const updateCountryStyles = () => {
  nextTick(() => {
    // 获取直接内嵌的SVG中的国家元素
    const countries = mapContainer.value?.querySelectorAll('.country')

    // 简化逻辑：直接遍历所有有节点的国家
    activeCountries.value.forEach((stats, chineseCountryName) => {
      if (stats.total > 0) {
        // 在SVG中查找对应的元素
        let foundElement = null

        // 动态查找对应的SVG元素
        foundElement = Array.from(countries || []).find(el => {
          const title = el.getAttribute('title') || ''
          const id = el.getAttribute('id') || ''

          // 通过英文转中文映射来匹配
          const titleChinese = getChineseName(title)
          const idChinese = getChineseName(id)

          return titleChinese === chineseCountryName || idChinese === chineseCountryName
        })

        // 应用样式并设置中文名称
        if (foundElement) {
          try {
            const element = foundElement as HTMLElement
            const stats = activeCountries.value.get(chineseCountryName)

            // 按节点状态应用低饱和三叶草主题配色
            element.style.strokeWidth = '0.75px'

            if (stats) {
              if (stats.online === stats.total) {
                // 全部在线：三叶草翡翠绿
                element.style.fill = '#298773'
                element.style.stroke = '#1f6b5b'
              } else if (stats.online === 0) {
                // 全部离线：柔和珊瑚红
                element.style.fill = '#e26868'
                element.style.stroke = '#c54949'
              } else {
                // 部分在线：柔和琥珀色
                element.style.fill = '#d99a2b'
                element.style.stroke = '#b47c18'
              }
            } else {
              element.style.fill = '#298773'
              element.style.stroke = '#1f6b5b'
            }

            // 直接设置中文名称作为data属性，供悬停使用
            element.setAttribute('data-chinese-name', chineseCountryName)
          } catch (error) {
            // 静默处理样式应用错误
          }
        }
      }
    })

    // 完成

    // 为所有国家设置基础CSS类
    if (countries) {
      countries.forEach((country) => {
        const title = country.getAttribute('title')
        const id = country.getAttribute('id')
        const countryName = title || id

        if (countryName) {
          // 获取中文名称并设置对应的CSS类
          const chineseName = getChineseName(countryName)
          const newClass = getCountryClass(chineseName)
          // SVG 元素需要使用 setAttribute 来设置 class
          country.setAttribute('class', newClass)
        }
      })
    }
  })
}

onMounted(() => {
  // 检测移动端并设置初始缩放
  checkMobile()
  setMobileZoom()

  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    checkMobile()
    setMobileZoom()
  })

  // 加载世界地图
  loadWorldMap()
})

// 监听服务器数据变化，更新国家样式
watch(() => props.servers, () => {
  updateCountryStyles()
}, { deep: true })
</script>

<style scoped>
.world-map-container {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 16px;
  padding: 18px 20px 20px;
  margin-bottom: 0;
  color: #0f172a;
  position: relative;
  overflow: hidden;
  width: 100%;
  max-width: none;
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.04),
    0 6px 18px rgba(15, 23, 42, 0.04);
}

.map-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.map-title-group {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.map-title-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #f0f7f5;
  color: #298773;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.map-title-icon svg {
  width: 15px;
  height: 15px;
}

.map-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #0f172a;
  letter-spacing: -0.01em;
}

.map-legend {
  display: inline-flex;
  align-items: center;
  gap: 14px;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
}

.legend-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.legend-dot.is-online {
  background: #298773;
}

.legend-dot.is-offline {
  background: #e26868;
}

.world-map {
  position: relative;
  background: transparent;
  border-radius: 12px;
  padding: 0;
  border: 1px solid rgba(15, 23, 42, 0.06);
  overflow: hidden;
}

.map-container {
  position: relative;
  width: 100%;
  height: 340px;
  max-width: none;
}

.map-ocean-bg {
  fill: #f1f7f5;
}

.map-svg {
  width: 100%;
  height: 100%;
  border: none;
  cursor: grab;
  user-select: none;
  display: block;
}

.map-svg:active {
  cursor: grabbing;
}

/* 覆盖层SVG样式 */
.overlay-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.overlay-svg .node-marker {
  pointer-events: all;
}

/* SVG国家样式 */
:global(.country) {
  fill: #ffffff;
  stroke: #d2dfdb;
  stroke-width: 0.6;
  transition: fill 0.25s ease, stroke 0.25s ease;
  cursor: pointer;
}

:global(.country.has-nodes) {
  stroke-width: 0.75;
}

:global(.country.online) {
  fill: #298773;
  stroke: #1f6b5b;
  stroke-width: 0.75;
}

:global(.country.offline) {
  fill: #e26868;
  stroke: #c54949;
  stroke-width: 0.75;
}

:global(.country.partial) {
  fill: #d99a2b;
  stroke: #b47c18;
  stroke-width: 0.75;
}

/* 移动端适配样式 */
@media (max-width: 768px) {
  .world-map-container {
    padding: 14px;
    border-radius: 14px;
    /* 启用触摸操作 */
    touch-action: none;
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
  }

  .map-title {
    font-size: 14.5px;
    margin-bottom: 0;
  }

  .map-header {
    margin-bottom: 10px;
  }

  .world-map {
    padding: 0;
  }

  .map-container {
    height: 220px;
    max-height: 34vh;
  }

  .map-svg {
    /* 确保触摸事件正常工作 */
    touch-action: none;
    cursor: grab;
  }

  .map-svg:active {
    cursor: grabbing;
  }

  .map-svg {
    /* 移动端保持拖拽功能，便于查看地图细节 */
    cursor: grab;
  }

  .map-svg:active {
    cursor: grabbing;
  }

  /* 移动端完全禁用悬停效果 */

  /* 移动端国家提示框优化 - 紧凑设计 */
  .country-tooltip {
    padding: 8px 10px;
    font-size: 11px;
    min-width: 120px;
    max-width: 180px; /* 适中的最大宽度 */
    border-radius: 6px;
    /* 确保提示框不会超出屏幕 */
    word-wrap: break-word;
    line-height: 1.3;
    /* 移动端使用适中阴影 */
    box-shadow: 0 3px 12px rgba(0, 0, 0, 0.3);
    backdrop-filter: blur(10px);
    /* 移动端适度缩小 */
    transform: scale(0.9);
    transform-origin: top left;
  }

  /* 移动端提示框头部优化 */
  .tooltip-header {
    margin-bottom: 6px;
    gap: 6px;
  }

  .country-flag-svg {
    width: 18px !important;
    height: 12px !important;
  }

  .country-name {
    font-size: 12px !important;
    font-weight: 600;
  }

  /* 移动端提示框内容行优化 */
  .tooltip-row {
    margin-bottom: 4px !important;
    gap: 4px !important;
  }

  .tooltip-icon {
    width: 12px !important;
    height: 12px !important;
  }

  .tooltip-icon svg {
    width: 12px !important;
    height: 12px !important;
    stroke-width: 2.5 !important;
  }

  .tooltip-label {
    font-size: 10px !important;
    min-width: 50px !important;
  }

  .tooltip-value {
    font-size: 10px !important;
    font-weight: 600;
  }
}

/* 国家节点详情提示样式 - 固定位置显示 */
.country-tooltip {
  position: absolute;
  background: linear-gradient(135deg, rgba(0, 0, 0, 0.95), rgba(30, 30, 30, 0.95));
  color: white;
  padding: 16px 20px;
  border-radius: 12px;
  font-size: 14px;
  pointer-events: none; /* 移动端不允许交互，避免触摸冲突 */
  z-index: 1000;
  backdrop-filter: blur(15px);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.4),
    0 0 0 1px rgba(255, 255, 255, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  min-width: 180px;
  max-width: 250px;
  /* 固定位置显示，无动画 */
  transform: none;
  opacity: 1;
  transition: none;
}



.tooltip-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  font-weight: 600;
}

.country-flag-svg {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.country-flag-svg svg {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.country-name {
  font-size: 16px;
}

.tooltip-content {
  font-size: 13px;
  opacity: 0.95;
}

.tooltip-row {
  display: flex;
  align-items: center;
  margin: 8px 0;
  padding: 2px 0;
  gap: 8px;
}

.tooltip-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.tooltip-icon svg {
  opacity: 0.8;
}

.tooltip-label {
  font-weight: 500;
  opacity: 0.9;
  flex: 1;
}

.tooltip-value {
  font-weight: 600;
  margin-left: auto;
}

.status-online {
  color: #4ade80;
}

.status-offline {
  color: #f87171;
}

.status-partial {
  color: #fbbf24;
}

.status-none {
  color: #9ca3af;
}


</style>
