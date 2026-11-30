<template>
  <div class="weather-effect" :class="`weather-${currentSeason} effect-${currentEffect}`">
    <!-- 春季效果 -->
    <div v-if="currentSeason === 'spring'" class="spring-effects">
      <!-- 樱花雨效果 -->
      <template v-if="currentEffect === 'cherry-rain'">
        <div
          v-for="i in particleCount"
          :key="`cherry-${i}`"
          class="cherry-blossom"
          :style="getParticleStyle(i, 'cherry')"
        ></div>
        <div
          v-for="i in Math.floor(rainCount / 2)"
          :key="`light-rain-${i}`"
          class="light-rain"
          :style="getParticleStyle(i, 'light-rain')"
        ></div>
      </template>

      <!-- 春雨效果 -->
      <template v-if="currentEffect === 'spring-rain'">
        <div
          v-for="i in rainCount"
          :key="`spring-rain-${i}`"
          class="spring-rain-drop"
          :style="getParticleStyle(i, 'spring-rain')"
        ></div>
      </template>

      <!-- 花瓣飞舞 -->
      <template v-if="currentEffect === 'petals'">
        <div
          v-for="i in particleCount"
          :key="`petal-${i}`"
          class="flower-petal"
          :style="getParticleStyle(i, 'petal')"
        ></div>
      </template>

      <!-- 柳絮飘飞 -->
      <template v-if="currentEffect === 'willow-catkins'">
        <div
          v-for="i in Math.floor(particleCount * 0.8)"
          :key="`catkin-${i}`"
          class="willow-catkin"
          :style="getParticleStyle(i, 'catkin')"
        ></div>
      </template>
    </div>

    <!-- 夏季效果 -->
    <div v-if="currentSeason === 'summer'" class="summer-effects">
      <!-- 阳光萤火虫 -->
      <template v-if="currentEffect === 'sunshine'">
        <div
          v-for="i in particleCount"
          :key="`sun-${i}`"
          class="sun-particle"
          :style="getParticleStyle(i, 'sun')"
        ></div>
        <div
          v-for="i in Math.floor(particleCount / 3)"
          :key="`firefly-${i}`"
          class="firefly"
          :style="getParticleStyle(i, 'firefly')"
        ></div>
      </template>

      <!-- 暴雨效果 -->
      <template v-if="currentEffect === 'thunderstorm'">
        <!-- 暴雨背景暗化 -->
        <div class="storm-overlay"></div>
        <!-- 雨雾效果 -->
        <div class="rain-mist"></div>
        <!-- 大雨滴 -->
        <div
          v-for="i in rainCount * 2"
          :key="`heavy-rain-${i}`"
          class="heavy-rain-drop large"
          :style="getParticleStyle(i, 'heavy-rain')"
        ></div>
        <!-- 中等雨滴 -->
        <div
          v-for="i in rainCount * 3"
          :key="`medium-rain-${i}`"
          class="heavy-rain-drop medium"
          :style="getParticleStyle(i, 'medium-rain')"
        ></div>
        <!-- 小雨滴 -->
        <div
          v-for="i in rainCount * 2"
          :key="`small-rain-${i}`"
          class="heavy-rain-drop small"
          :style="getParticleStyle(i, 'small-rain')"
        ></div>
        <!-- 雨滴撞击效果 -->
        <div
          v-for="i in Math.floor(rainCount / 2)"
          :key="`rain-splash-${i}`"
          class="rain-splash"
          :style="getParticleStyle(i, 'rain-splash')"
        ></div>
        <!-- 闪电效果 -->
        <div class="lightning-container" :class="{ active: showLightning, shake: showThunder }">
          <svg class="lightning-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path
              v-for="(path, index) in lightningPaths"
              :key="`lightning-${index}`"
              :d="path.d"
              :class="`lightning-path lightning-${index}`"
              :style="{ '--intensity': path.intensity }"
            />
          </svg>
        </div>
      </template>

      <!-- 萤火虫之夜 -->
      <template v-if="currentEffect === 'fireflies'">
        <div
          v-for="i in particleCount"
          :key="`night-firefly-${i}`"
          class="night-firefly"
          :style="getParticleStyle(i, 'night-firefly')"
        ></div>
      </template>

      <!-- 雷电效果 -->
      <template v-if="currentEffect === 'lightning'">
        <div
          v-for="i in Math.floor(particleCount / 2)"
          :key="`electric-${i}`"
          class="electric-particle"
          :style="getParticleStyle(i, 'electric')"
        ></div>
        <div class="lightning-container" :class="{ active: showLightning, shake: showThunder }">
          <svg class="lightning-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path
              v-for="(path, index) in lightningPaths"
              :key="`lightning-${index}`"
              :d="path.d"
              :class="`lightning-path lightning-${index}`"
              :style="{ '--intensity': path.intensity }"
            />
          </svg>
        </div>
      </template>
    </div>

    <!-- 秋季效果 -->
    <div v-if="currentSeason === 'autumn'" class="autumn-effects">
      <!-- 落叶纷飞 -->
      <template v-if="currentEffect === 'falling-leaves'">
        <div
          v-for="i in particleCount"
          :key="`leaf-${i}`"
          class="falling-leaf"
          :style="getParticleStyle(i, 'leaf')"
        ></div>
      </template>

      <!-- 枫叶飘落 -->
      <template v-if="currentEffect === 'maple-leaves'">
        <div
          v-for="i in particleCount"
          :key="`maple-${i}`"
          class="maple-leaf"
          :style="getParticleStyle(i, 'maple')"
        ></div>
      </template>

      <!-- 秋雨绵绵 -->
      <template v-if="currentEffect === 'autumn-rain'">
        <div
          v-for="i in rainCount"
          :key="`autumn-rain-${i}`"
          class="autumn-rain-drop"
          :style="getParticleStyle(i, 'autumn-rain')"
        ></div>
      </template>

      <!-- 银杏叶飘落 -->
      <template v-if="currentEffect === 'ginkgo-leaves'">
        <div
          v-for="i in particleCount"
          :key="`ginkgo-${i}`"
          class="ginkgo-leaf"
          :style="getParticleStyle(i, 'ginkgo')"
        ></div>
      </template>
    </div>

    <!-- 冬季效果 -->
    <div v-if="currentSeason === 'winter'" class="winter-effects">
      <!-- 雪花飘落 -->
      <template v-if="currentEffect === 'snowfall'">
        <div
          v-for="i in particleCount"
          :key="`snow-${i}`"
          class="snowflake"
          :style="getParticleStyle(i, 'snow')"
        ></div>
      </template>

      <!-- 冰晶世界 -->
      <template v-if="currentEffect === 'ice-crystals'">
        <div
          v-for="i in Math.floor(particleCount * 0.7)"
          :key="`ice-${i}`"
          class="ice-crystal"
          :style="getParticleStyle(i, 'ice')"
        ></div>
      </template>

      <!-- 暴雪效果 -->
      <template v-if="currentEffect === 'blizzard'">
        <div
          v-for="i in particleCount * 2"
          :key="`blizzard-${i}`"
          class="blizzard-snow"
          :style="getParticleStyle(i, 'blizzard')"
        ></div>
      </template>

      <!-- 霜花效果 -->
      <template v-if="currentEffect === 'frost-patterns'">
        <div
          v-for="i in Math.floor(particleCount / 2)"
          :key="`frost-${i}`"
          class="frost-pattern"
          :style="getParticleStyle(i, 'frost')"
        ></div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

// 季节效果配置
const seasonEffects = {
  spring: ['cherry-rain', 'spring-rain', 'petals', 'willow-catkins'],
  summer: ['sunshine', 'thunderstorm', 'fireflies', 'lightning'],
  autumn: ['falling-leaves', 'maple-leaves', 'autumn-rain', 'ginkgo-leaves'],
  winter: ['snowfall', 'ice-crystals', 'blizzard', 'frost-patterns']
}

// 响应式数据
const currentSeason = ref<'spring' | 'summer' | 'autumn' | 'winter'>('spring')
const currentEffect = ref<string>('')
const particleCount = ref(20)
const rainCount = ref(30)
const showLightning = ref(false)
const showThunder = ref(false)
const lightningPaths = ref<Array<{ d: string; intensity: number }>>([])

// 生成逼真的闪电路径
const generateLightningPath = (): { d: string; intensity: number } => {
  const startX = Math.random() * 30 + 35 // 35-65% 的位置开始
  const endX = startX + (Math.random() - 0.5) * 40 // 结束位置有偏移
  const segments = 8 + Math.floor(Math.random() * 6) // 8-13个段

  let path = `M ${startX} 0`
  let currentX = startX
  let currentY = 0

  for (let i = 1; i <= segments; i++) {
    const targetY = (100 / segments) * i
    const targetX = currentX + (Math.random() - 0.5) * 15 // 随机偏移

    // 添加锯齿效果
    const midY = targetY - (100 / segments) * 0.5
    const midX = currentX + (Math.random() - 0.5) * 8

    path += ` L ${midX} ${midY} L ${targetX} ${targetY}`

    // 随机添加分支
    if (Math.random() < 0.3 && i < segments - 2) {
      const branchX = targetX + (Math.random() - 0.5) * 20
      const branchY = targetY + (Math.random() * 20)
      path += ` M ${targetX} ${targetY} L ${branchX} ${branchY}`
      path += ` M ${targetX} ${targetY}` // 回到主路径
    }

    currentX = targetX
    currentY = targetY
  }

  return {
    d: path,
    intensity: Math.random() * 0.5 + 0.5 // 0.5-1.0 的强度
  }
}

// 生成多条闪电路径
const generateLightningPaths = () => {
  const pathCount = Math.floor(Math.random() * 3) + 1 // 1-3条闪电
  lightningPaths.value = []
  for (let i = 0; i < pathCount; i++) {
    lightningPaths.value.push(generateLightningPath())
  }
}

// 获取当前季节
const getSeason = (): 'spring' | 'summer' | 'autumn' | 'winter' => {
  const month = new Date().getMonth() + 1
  if (month >= 3 && month <= 5) return 'spring'
  if (month >= 6 && month <= 8) return 'summer'
  if (month >= 9 && month <= 11) return 'autumn'
  return 'winter'
}

// 随机选择季节效果
const getRandomEffect = (season: 'spring' | 'summer' | 'autumn' | 'winter'): string => {
  const effects = seasonEffects[season]
  return effects[Math.floor(Math.random() * effects.length)]
}

// 雷电闪烁效果
const triggerLightning = () => {
  if (currentEffect.value === 'thunderstorm' || currentEffect.value === 'lightning') {
    // 生成新的闪电路径
    generateLightningPaths()

    // 闪电效果
    showLightning.value = true

    // 雷声震动效果（稍微延迟）
    setTimeout(() => {
      showThunder.value = true
      setTimeout(() => {
        showThunder.value = false
      }, 200)
    }, 100)

    // 闪电持续时间
    setTimeout(() => {
      showLightning.value = false
    }, Math.random() * 100 + 80) // 80-180ms 随机持续时间

    // 随机间隔触发下一次闪电
    const nextFlash = Math.random() * 12000 + 3000 // 3-15秒
    setTimeout(triggerLightning, nextFlash)
  }
}

// 生成粒子样式
const getParticleStyle = (index: number, type: string) => {
  const random = (min: number, max: number) => Math.random() * (max - min) + min
  
  const baseDelay = random(0, 10)
  const baseDuration = random(3, 8)
  const baseLeft = random(0, 100)
  const baseSize = random(0.5, 1.5)
  
  const styles: Record<string, any> = {
    '--delay': `${baseDelay}s`,
    '--duration': `${baseDuration}s`,
    '--left': `${baseLeft}%`,
    '--size': baseSize,
  }
  
  // 根据类型添加特定样式
  switch (type) {
    case 'cherry':
      styles['--rotation'] = `${random(0, 360)}deg`
      styles['--swing'] = `${random(-20, 20)}px`
      break
    case 'rain':
      styles['--angle'] = `${random(-5, 5)}deg`
      break
    case 'sun':
      styles['--glow'] = random(0.3, 1)
      break
    case 'firefly':
      styles['--path'] = `${random(-50, 50)}px`
      styles['--glow-intensity'] = random(0.5, 1)
      break
    case 'leaf':
      styles['--rotation-speed'] = `${random(2, 6)}s`
      styles['--drift'] = `${random(-30, 30)}px`
      break
    case 'maple':
      styles['--spin'] = `${random(3, 8)}s`
      break
    case 'snow':
      styles['--drift'] = `${random(-20, 20)}px`
      break
    case 'ice':
      styles['--sparkle'] = random(0.5, 1)
      break
    case 'heavy-rain':
      styles['--angle'] = `${random(-6, 6)}deg`
      styles['--speed'] = random(0.1, 0.3)
      styles['--wind'] = random(0.5, 1.5)
      styles['--opacity'] = random(0.9, 1)
      styles['--stretch'] = random(1.2, 1.8)
      break
    case 'medium-rain':
      styles['--angle'] = `${random(-8, 8)}deg`
      styles['--speed'] = random(0.15, 0.4)
      styles['--wind'] = random(0.3, 1.2)
      styles['--opacity'] = random(0.8, 0.95)
      styles['--stretch'] = random(1, 1.4)
      break
    case 'small-rain':
      styles['--angle'] = `${random(-10, 10)}deg`
      styles['--speed'] = random(0.2, 0.5)
      styles['--wind'] = random(0.2, 1)
      styles['--opacity'] = random(0.6, 0.85)
      styles['--stretch'] = random(0.8, 1.2)
      break
    case 'rain-splash':
      styles['--splash-size'] = random(0.7, 1.8)
      styles['--splash-delay'] = random(0, 2)
      styles['--ground-level'] = `${random(0, 25)}px`
      styles['--splash-angle'] = `${random(-180, 180)}deg`
      break

    case 'light-rain':
      styles['--angle'] = `${random(-3, 3)}deg`
      break
    case 'spring-rain':
      styles['--angle'] = `${random(-4, 4)}deg`
      break
    case 'petal':
      styles['--rotation'] = `${random(0, 360)}deg`
      styles['--drift'] = `${random(-15, 15)}px`
      break
    case 'catkin':
      styles['--swing'] = `${random(-25, 25)}px`
      break
    case 'night-firefly':
      styles['--path'] = `${random(-60, 60)}px`
      styles['--glow-intensity'] = random(0.6, 1)
      break
    case 'electric':
      styles['--glow'] = random(0.4, 1)
      break
    case 'autumn-rain':
      styles['--angle'] = `${random(-6, 6)}deg`
      break
    case 'ginkgo':
      styles['--rotation'] = `${random(0, 360)}deg`
      styles['--drift'] = `${random(-25, 25)}px`
      break
    case 'blizzard':
      styles['--drift'] = `${random(-30, 30)}px`
      styles['--speed'] = random(0.4, 0.8)
      break
    case 'frost':
      styles['--sparkle'] = random(0.6, 1)
      styles['--rotation'] = `${random(0, 360)}deg`
      break
  }

  return styles
}

// 根据屏幕尺寸调整粒子数量
const adjustParticleCount = () => {
  const width = window.innerWidth
  if (width < 768) {
    particleCount.value = 15
    rainCount.value = 20
  } else if (width < 1200) {
    particleCount.value = 20
    rainCount.value = 30
  } else {
    particleCount.value = 25
    rainCount.value = 40
  }
}

// 生命周期
onMounted(() => {
  const season = getSeason()
  currentSeason.value = season
  currentEffect.value = getRandomEffect(season)
  adjustParticleCount()
  window.addEventListener('resize', adjustParticleCount)

  // 如果是雷电相关效果，启动闪电
  if (currentEffect.value === 'thunderstorm' || currentEffect.value === 'lightning') {
    setTimeout(triggerLightning, Math.random() * 3000 + 1000)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', adjustParticleCount)
})
</script>

<style scoped>
.weather-effect {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  z-index: 1;
  overflow: hidden;
}

/* 春季效果 */
.cherry-blossom {
  position: absolute;
  width: calc(8px * var(--size));
  height: calc(8px * var(--size));
  background: radial-gradient(circle, #ffb3d9 0%, #ff80cc 50%, #ff4db3 100%);
  border-radius: 50% 0 50% 0;
  left: var(--left);
  top: -20px;
  animation: cherryFall var(--duration) var(--delay) infinite linear;
  transform: rotate(var(--rotation));
}

@keyframes cherryFall {
  0% {
    transform: translateY(-20px) translateX(0) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) translateX(var(--swing)) rotate(360deg);
    opacity: 0;
  }
}

.light-rain {
  position: absolute;
  width: 1px;
  height: calc(12px * var(--size));
  background: linear-gradient(to bottom, transparent, rgba(173, 216, 230, 0.4));
  left: var(--left);
  top: -20px;
  animation: lightRainFall var(--duration) var(--delay) infinite linear;
}

@keyframes lightRainFall {
  0% {
    transform: translateY(-20px);
    opacity: 0;
  }
  10% {
    opacity: 0.6;
  }
  100% {
    transform: translateY(100vh);
    opacity: 0;
  }
}

.spring-rain-drop {
  position: absolute;
  width: 2px;
  height: calc(18px * var(--size));
  background: linear-gradient(to bottom, transparent, rgba(144, 238, 144, 0.7));
  left: var(--left);
  top: -20px;
  animation: springRainFall var(--duration) var(--delay) infinite linear;
}

@keyframes springRainFall {
  0% {
    transform: translateY(-20px);
    opacity: 0;
  }
  10% {
    opacity: 0.8;
  }
  100% {
    transform: translateY(100vh);
    opacity: 0;
  }
}

.flower-petal {
  position: absolute;
  width: calc(6px * var(--size));
  height: calc(10px * var(--size));
  background: linear-gradient(45deg, #FFB6C1, #FFC0CB, #FF69B4);
  border-radius: 50% 0 50% 0;
  left: var(--left);
  top: -20px;
  animation: petalFloat var(--duration) var(--delay) infinite ease-in-out;
}

@keyframes petalFloat {
  0% {
    transform: translateY(-20px) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  50% {
    transform: translateY(50vh) rotate(180deg);
  }
  100% {
    transform: translateY(100vh) rotate(360deg);
    opacity: 0;
  }
}

.willow-catkin {
  position: absolute;
  width: calc(4px * var(--size));
  height: calc(8px * var(--size));
  background: radial-gradient(ellipse, #F5F5DC, #FFFAF0);
  border-radius: 50%;
  left: var(--left);
  top: -20px;
  animation: catkinDrift var(--duration) var(--delay) infinite ease-in-out;
}

@keyframes catkinDrift {
  0% {
    transform: translateY(-20px) translateX(0);
    opacity: 0;
  }
  10% {
    opacity: 0.8;
  }
  50% {
    transform: translateY(50vh) translateX(var(--swing));
  }
  100% {
    transform: translateY(100vh) translateX(calc(var(--swing) * 2));
    opacity: 0;
  }
}

/* 夏季效果 */
.sun-particle {
  position: absolute;
  width: calc(6px * var(--size));
  height: calc(6px * var(--size));
  background: radial-gradient(circle, #ffd700, #ffed4e);
  border-radius: 50%;
  left: var(--left);
  top: -20px;
  animation: sunFloat var(--duration) var(--delay) infinite ease-in-out;
  box-shadow: 0 0 calc(10px * var(--glow)) rgba(255, 215, 0, 0.5);
}

@keyframes sunFloat {
  0%, 100% {
    transform: translateY(-20px) scale(0.8);
    opacity: 0;
  }
  50% {
    transform: translateY(50vh) scale(1.2);
    opacity: 1;
  }
}

.firefly {
  position: absolute;
  width: calc(4px * var(--size));
  height: calc(4px * var(--size));
  background: #90EE90;
  border-radius: 50%;
  left: var(--left);
  top: 20%;
  animation: fireflyFloat var(--duration) var(--delay) infinite ease-in-out;
  box-shadow: 0 0 calc(8px * var(--glow-intensity)) #90EE90;
}

@keyframes fireflyFloat {
  0%, 100% {
    transform: translateY(0) translateX(0);
  }
  25% {
    transform: translateY(-30px) translateX(var(--path));
  }
  50% {
    transform: translateY(20px) translateX(calc(var(--path) * -0.5));
  }
  75% {
    transform: translateY(-10px) translateX(var(--path));
  }
}

/* 暴雨背景效果 */
.storm-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(30, 30, 50, 0.05);
  pointer-events: none;
}

.rain-mist {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background:
    radial-gradient(ellipse at 20% 30%, rgba(173, 216, 230, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 70%, rgba(135, 206, 235, 0.1) 0%, transparent 50%);
  pointer-events: none;
  animation: mistFloat 8s ease-in-out infinite;
}

@keyframes mistFloat {
  0%, 100% { opacity: 0.3; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.1); }
}

.heavy-rain-drop {
  position: absolute;
  width: calc(2.5px * var(--size));
  height: calc(8px * var(--size));
  background: none;
  left: var(--left);
  top: -40px;
  animation: heavyRainFall calc(var(--duration) * var(--speed)) var(--delay) infinite ease-in;
  transform: rotate(var(--angle));
  opacity: var(--opacity, 0.9);
  z-index: 2;

  /* 真实雨滴效果 - 使用伪元素创建水滴形状 */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(to bottom,
      rgba(255, 255, 255, 0.98) 0%,
      rgba(255, 255, 255, 0.95) 5%,
      rgba(220, 240, 255, 0.9) 15%,
      rgba(200, 230, 255, 0.85) 30%,
      rgba(180, 215, 255, 0.8) 50%,
      rgba(160, 200, 255, 0.85) 70%,
      rgba(140, 185, 255, 0.9) 85%,
      rgba(120, 170, 255, 0.95) 100%);
    border-radius: 50% 50% 45% 45% / 70% 70% 30% 30%;
    transform: scaleY(var(--stretch, 1));
    filter: drop-shadow(0 0 1px rgba(255, 255, 255, 0.5));
  }

  /* 雨滴光线反射效果 */
  &::after {
    content: '';
    position: absolute;
    top: 10%;
    left: 15%;
    width: 70%;
    height: 25%;
    background: linear-gradient(to bottom right,
      rgba(255, 255, 255, 0.9) 0%,
      rgba(255, 255, 255, 0.7) 30%,
      rgba(255, 255, 255, 0.5) 60%,
      rgba(255, 255, 255, 0) 100%);
    border-radius: 50%;
    transform: rotate(-20deg);
    opacity: 0.6;
    filter: blur(0.5px);
  }
}

/* 真实雨滴效果 - 短而圆的水滴形状 */
.storm-raindrop {
  position: absolute;
  width: calc(3px * var(--size) * var(--thickness, 1));
  height: calc(6px * var(--size) * var(--stretch, 1));
  background: none;
  left: var(--left);
  top: -20px;
  animation: stormRainFall var(--duration) var(--delay) infinite linear;
  transform: rotate(var(--angle, 0deg));
  opacity: var(--opacity, 0.8);

  /* 真实水滴形状 */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(ellipse at center,
      rgba(200, 220, 255, 0.95) 0%,
      rgba(150, 180, 255, 0.85) 40%,
      rgba(100, 140, 255, 0.75) 70%,
      rgba(80, 120, 255, 0.65) 100%);
    border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
    box-shadow:
      0 0 2px rgba(150, 180, 255, 0.6),
      inset 0 0 2px rgba(255, 255, 255, 0.3);
  }

  /* 高光效果 */
  &::after {
    content: '';
    position: absolute;
    top: 25%;
    left: 35%;
    width: 30%;
    height: 25%;
    background: rgba(255, 255, 255, 0.9);
    border-radius: 50%;
    filter: blur(0.3px);
  }
}

@keyframes stormRainFall {
  0% {
    transform: translateY(-20px) rotate(var(--angle, 0deg)) translateX(0);
    opacity: 0;
  }
  5% {
    opacity: var(--opacity, 0.8);
  }
  95% {
    opacity: var(--opacity, 0.8);
  }
  100% {
    transform: translateY(100vh) rotate(var(--angle, 0deg)) translateX(calc(var(--wind, 1) * 10px));
    opacity: 0;
  }
}

/* 不同大小的雨滴变体 */
.heavy-rain-drop.large {
  width: calc(3.5px * var(--size));
  height: calc(10px * var(--size));

  &::before {
    background: linear-gradient(to bottom,
      rgba(255, 255, 255, 1) 0%,
      rgba(255, 255, 255, 0.98) 3%,
      rgba(230, 245, 255, 0.95) 10%,
      rgba(200, 230, 255, 0.9) 25%,
      rgba(170, 210, 255, 0.85) 45%,
      rgba(140, 190, 255, 0.9) 70%,
      rgba(110, 170, 255, 0.95) 90%,
      rgba(90, 150, 255, 1) 100%);
  }
}

.heavy-rain-drop.medium {
  width: calc(2px * var(--size));
  height: calc(6px * var(--size));

  &::before {
    background: linear-gradient(to bottom,
      rgba(255, 255, 255, 0.98) 0%,
      rgba(255, 255, 255, 0.95) 5%,
      rgba(220, 240, 255, 0.9) 15%,
      rgba(190, 220, 255, 0.85) 35%,
      rgba(160, 200, 255, 0.8) 55%,
      rgba(130, 180, 255, 0.85) 75%,
      rgba(100, 160, 255, 0.9) 90%,
      rgba(80, 140, 255, 0.95) 100%);
  }
}

.heavy-rain-drop.small {
  width: calc(1.5px * var(--size));
  height: calc(4px * var(--size));

  &::before {
    background: linear-gradient(to bottom,
      rgba(255, 255, 255, 0.95) 0%,
      rgba(255, 255, 255, 0.9) 8%,
      rgba(210, 235, 255, 0.85) 20%,
      rgba(180, 215, 255, 0.8) 40%,
      rgba(150, 195, 255, 0.75) 60%,
      rgba(120, 175, 255, 0.8) 80%,
      rgba(100, 155, 255, 0.85) 100%);
  }

  &::after {
    opacity: 0.4;
  }
}

@keyframes heavyRainFall {
  0% {
    transform: translateY(-40px) translateX(0) rotate(var(--angle)) scaleY(0.8);
    opacity: 0;
    --stretch: 0.8;
  }
  2% {
    opacity: var(--opacity, 0.9);
    --stretch: 1;
  }
  10% {
    transform: translateY(10vh) translateX(calc(var(--wind, 1) * -2px)) rotate(var(--angle)) scaleY(1.1);
    --stretch: 1.1;
  }
  25% {
    transform: translateY(25vh) translateX(calc(var(--wind, 1) * -5px)) rotate(var(--angle)) scaleY(1.3);
    --stretch: 1.3;
  }
  50% {
    transform: translateY(50vh) translateX(calc(var(--wind, 1) * -10px)) rotate(var(--angle)) scaleY(1.5);
    --stretch: 1.5;
  }
  75% {
    transform: translateY(75vh) translateX(calc(var(--wind, 1) * -15px)) rotate(var(--angle)) scaleY(1.7);
    --stretch: 1.7;
  }
  95% {
    transform: translateY(95vh) translateX(calc(var(--wind, 1) * -18px)) rotate(var(--angle)) scaleY(1.8);
    opacity: var(--opacity, 0.9);
    --stretch: 1.8;
  }
  100% {
    transform: translateY(100vh) translateX(calc(var(--wind, 1) * -20px)) rotate(var(--angle)) scaleY(2);
    opacity: 0;
    --stretch: 2;
  }
}

/* 雨丝效果 - 极细的雨线 */
.rain-thread {
  position: absolute;
  width: calc(0.5px * var(--size) * var(--thickness, 1));
  height: calc(15px * var(--size) * var(--stretch, 1));
  background: linear-gradient(to bottom,
    transparent 0%,
    rgba(180, 200, 255, 0.3) 20%,
    rgba(160, 180, 240, 0.4) 50%,
    rgba(140, 160, 220, 0.3) 80%,
    transparent 100%);
  left: var(--left);
  top: -20px;
  animation: rainThreadFall var(--duration) var(--delay) infinite linear;
  transform: rotate(var(--angle, 0deg));
  opacity: var(--opacity, 0.6);
  border-radius: 50%;
}

@keyframes rainThreadFall {
  0% {
    transform: translateY(-20px) rotate(var(--angle, 0deg)) translateX(0);
    opacity: 0;
  }
  8% {
    opacity: var(--opacity, 0.6);
  }
  92% {
    opacity: var(--opacity, 0.6);
  }
  100% {
    transform: translateY(100vh) rotate(var(--angle, 0deg)) translateX(calc(var(--wind, 1) * 8px));
    opacity: 0;
  }
}

.rain-splash {
  position: absolute;
  width: calc(12px * var(--splash-size));
  height: calc(4px * var(--splash-size));
  background: none;
  left: var(--left);
  bottom: calc(var(--ground-level, 0px));
  animation: rainSplash 0.5s var(--splash-delay) ease-out infinite;
  z-index: 1;

  /* 主要水花效果 */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(ellipse at center,
      rgba(255, 255, 255, 0.95) 0%,
      rgba(255, 255, 255, 0.9) 10%,
      rgba(220, 240, 255, 0.8) 25%,
      rgba(180, 220, 255, 0.6) 50%,
      rgba(140, 200, 255, 0.4) 75%,
      transparent 100%);
    border-radius: 50%;
    filter: blur(0.5px);
  }

  /* 水花飞溅效果 */
  &::after {
    content: '';
    position: absolute;
    top: -50%;
    left: -25%;
    width: 150%;
    height: 200%;
    background: radial-gradient(ellipse at center,
      transparent 0%,
      rgba(255, 255, 255, 0.3) 20%,
      rgba(200, 230, 255, 0.2) 40%,
      transparent 60%);
    border-radius: 50%;
    opacity: 0;
    animation: splashSpray 0.3s var(--splash-delay) ease-out infinite;
  }
}

@keyframes rainSplash {
  0% {
    transform: scale(0) translateY(0);
    opacity: 0;
  }
  10% {
    transform: scale(0.3) translateY(0);
    opacity: 1;
  }
  30% {
    transform: scale(0.7) translateY(-1px);
    opacity: 0.9;
  }
  60% {
    transform: scale(1.2) translateY(-1px);
    opacity: 0.7;
  }
  80% {
    transform: scale(1.6) translateY(-0.5px);
    opacity: 0.4;
  }
  100% {
    transform: scale(2) translateY(0);
    opacity: 0;
  }
}

/* 水花飞溅动画 */
@keyframes splashSpray {
  0% {
    transform: scale(0.2) translateY(0);
    opacity: 0;
  }
  20% {
    transform: scale(0.4) translateY(-2px);
    opacity: 0.7;
  }
  50% {
    transform: scale(0.7) translateY(-4px);
    opacity: 0.5;
  }
  80% {
    transform: scale(0.9) translateY(-3px);
    opacity: 0.3;
  }
  100% {
    transform: scale(1) translateY(-2px);
    opacity: 0;
  }
}

.lightning-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.05s ease;
}

.lightning-container.active {
  opacity: 1;
}

.lightning-container.shake {
  animation: thunderShake 0.2s ease-in-out;
}

@keyframes thunderShake {
  0%, 100% { transform: translate(0, 0); }
  25% { transform: translate(-2px, -1px); }
  50% { transform: translate(2px, 1px); }
  75% { transform: translate(-1px, 2px); }
}

.lightning-svg {
  width: 100%;
  height: 100%;
}

.lightning-path {
  fill: none;
  stroke: #FFFFFF;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: drop-shadow(0 0 8px #FFFFFF) drop-shadow(0 0 16px #87CEEB);
  opacity: calc(var(--intensity) * 1);
}

.lightning-0 {
  stroke-width: 3;
  stroke: #FFFFFF;
  filter: drop-shadow(0 0 12px #FFFFFF) drop-shadow(0 0 24px #87CEEB) drop-shadow(0 0 36px #00FFFF);
}

.lightning-1 {
  stroke-width: 2;
  stroke: #E0FFFF;
  filter: drop-shadow(0 0 8px #E0FFFF) drop-shadow(0 0 16px #87CEEB);
}

.lightning-2 {
  stroke-width: 1.5;
  stroke: #B0E0E6;
  filter: drop-shadow(0 0 6px #B0E0E6) drop-shadow(0 0 12px #87CEEB);
}

.night-firefly {
  position: absolute;
  width: calc(5px * var(--size));
  height: calc(5px * var(--size));
  background: #ADFF2F;
  border-radius: 50%;
  left: var(--left);
  top: 30%;
  animation: nightFireflyDance var(--duration) var(--delay) infinite ease-in-out;
  box-shadow: 0 0 calc(12px * var(--glow-intensity)) #ADFF2F;
}

@keyframes nightFireflyDance {
  0%, 100% {
    transform: translateY(0) translateX(0) scale(0.8);
    opacity: 0.6;
  }
  25% {
    transform: translateY(-40px) translateX(var(--path)) scale(1.2);
    opacity: 1;
  }
  50% {
    transform: translateY(30px) translateX(calc(var(--path) * -0.7)) scale(0.9);
    opacity: 0.8;
  }
  75% {
    transform: translateY(-20px) translateX(var(--path)) scale(1.1);
    opacity: 1;
  }
}

.electric-particle {
  position: absolute;
  width: calc(3px * var(--size));
  height: calc(3px * var(--size));
  background: radial-gradient(circle, #00FFFF, #87CEEB);
  border-radius: 50%;
  left: var(--left);
  top: -20px;
  animation: electricFloat var(--duration) var(--delay) infinite ease-in-out;
  box-shadow: 0 0 calc(8px * var(--glow)) rgba(0, 255, 255, 0.8);
}

@keyframes electricFloat {
  0% {
    transform: translateY(-20px) scale(0.5);
    opacity: 0;
  }
  50% {
    transform: translateY(50vh) scale(1.5);
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) scale(0.5);
    opacity: 0;
  }
}



/* 秋季效果 */
.falling-leaf {
  position: absolute;
  width: calc(12px * var(--size));
  height: calc(8px * var(--size));
  background: linear-gradient(45deg, #8B4513, #D2691E, #CD853F);
  border-radius: 0 100% 0 100%;
  left: var(--left);
  top: -20px;
  animation: leafFall var(--duration) var(--delay) infinite ease-in-out;
}

@keyframes leafFall {
  0% {
    transform: translateY(-20px) translateX(0) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  50% {
    transform: translateY(50vh) translateX(var(--drift)) rotate(180deg);
  }
  100% {
    transform: translateY(100vh) translateX(calc(var(--drift) * 2)) rotate(360deg);
    opacity: 0;
  }
}

.maple-leaf {
  position: absolute;
  width: calc(10px * var(--size));
  height: calc(10px * var(--size));
  background: linear-gradient(45deg, #DC143C, #FF6347, #FF4500);
  left: var(--left);
  top: -20px;
  animation: mapleFloat var(--duration) var(--delay) infinite linear;
  clip-path: polygon(50% 0%, 80% 35%, 100% 35%, 75% 57%, 85% 91%, 50% 70%, 15% 91%, 25% 57%, 0% 35%, 20% 35%);
}

@keyframes mapleFloat {
  0% {
    transform: translateY(-20px) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) rotate(720deg);
    opacity: 0;
  }
}

.autumn-rain-drop {
  position: absolute;
  width: 2px;
  height: calc(20px * var(--size));
  background: linear-gradient(to bottom, transparent, rgba(139, 69, 19, 0.6));
  left: var(--left);
  top: -20px;
  animation: autumnRainFall var(--duration) var(--delay) infinite linear;
}

@keyframes autumnRainFall {
  0% {
    transform: translateY(-20px);
    opacity: 0;
  }
  10% {
    opacity: 0.7;
  }
  100% {
    transform: translateY(100vh);
    opacity: 0;
  }
}

.ginkgo-leaf {
  position: absolute;
  width: calc(8px * var(--size));
  height: calc(8px * var(--size));
  background: linear-gradient(45deg, #FFD700, #FFA500, #FF8C00);
  border-radius: 50% 50% 0 0;
  left: var(--left);
  top: -20px;
  animation: ginkgoFall var(--duration) var(--delay) infinite ease-in-out;
}

@keyframes ginkgoFall {
  0% {
    transform: translateY(-20px) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  50% {
    transform: translateY(50vh) rotate(180deg);
  }
  100% {
    transform: translateY(100vh) rotate(360deg);
    opacity: 0;
  }
}

/* 冬季效果 */
.snowflake {
  position: absolute;
  width: calc(8px * var(--size));
  height: calc(8px * var(--size));
  background: radial-gradient(circle, #ffffff, #f0f8ff);
  border-radius: 50%;
  left: var(--left);
  top: -20px;
  animation: snowFall var(--duration) var(--delay) infinite linear;
  box-shadow: 0 0 calc(6px * var(--size)) rgba(255, 255, 255, 0.3);
}

@keyframes snowFall {
  0% {
    transform: translateY(-20px) translateX(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) translateX(var(--drift));
    opacity: 0;
  }
}

.ice-crystal {
  position: absolute;
  width: calc(6px * var(--size));
  height: calc(6px * var(--size));
  background: linear-gradient(45deg, #E0FFFF, #B0E0E6, #87CEEB);
  left: var(--left);
  top: -20px;
  animation: iceFall var(--duration) var(--delay) infinite ease-in-out;
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  box-shadow: 0 0 calc(8px * var(--sparkle)) rgba(135, 206, 235, 0.6);
}

@keyframes iceFall {
  0% {
    transform: translateY(-20px) rotate(0deg) scale(0.5);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  50% {
    transform: translateY(50vh) rotate(180deg) scale(1);
  }
  100% {
    transform: translateY(100vh) rotate(360deg) scale(0.5);
    opacity: 0;
  }
}

.blizzard-snow {
  position: absolute;
  width: calc(6px * var(--size));
  height: calc(6px * var(--size));
  background: radial-gradient(circle, #ffffff, #f0f8ff);
  border-radius: 50%;
  left: var(--left);
  top: -20px;
  animation: blizzardFall var(--duration) var(--delay) infinite linear;
  box-shadow: 0 0 calc(4px * var(--size)) rgba(255, 255, 255, 0.5);
}

@keyframes blizzardFall {
  0% {
    transform: translateY(-20px) translateX(0) rotate(0deg);
    opacity: 0;
  }
  5% {
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) translateX(calc(var(--drift) * 3)) rotate(360deg);
    opacity: 0;
  }
}

.frost-pattern {
  position: absolute;
  width: calc(8px * var(--size));
  height: calc(8px * var(--size));
  background: radial-gradient(circle, #F0F8FF, #E6E6FA, #D3D3D3);
  left: var(--left);
  top: -20px;
  animation: frostFloat var(--duration) var(--delay) infinite ease-in-out;
  clip-path: polygon(50% 0%, 80% 20%, 100% 50%, 80% 80%, 50% 100%, 20% 80%, 0% 50%, 20% 20%);
  box-shadow: 0 0 calc(6px * var(--sparkle)) rgba(240, 248, 255, 0.8);
}

@keyframes frostFloat {
  0% {
    transform: translateY(-20px) rotate(0deg) scale(0.3);
    opacity: 0;
  }
  10% {
    opacity: 0.8;
  }
  50% {
    transform: translateY(50vh) rotate(180deg) scale(1.2);
    opacity: 1;
  }
  100% {
    transform: translateY(100vh) rotate(360deg) scale(0.3);
    opacity: 0;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .cherry-blossom,
  .rain-drop,
  .sun-particle,
  .firefly,
  .falling-leaf,
  .maple-leaf,
  .snowflake,
  .ice-crystal {
    animation-duration: calc(var(--duration) * 0.8);
  }
}

/* 性能优化 */
.weather-effect * {
  will-change: transform, opacity;
  backface-visibility: hidden;
  transform-style: preserve-3d;
}

/* 减少动画在低性能设备上的影响 */
@media (prefers-reduced-motion: reduce) {
  .weather-effect {
    display: none;
  }
}
</style>
