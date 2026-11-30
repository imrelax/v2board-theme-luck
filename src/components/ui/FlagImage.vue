<template>
  <img
    :src="currentSrc"
    :alt="alt"
    :class="imageClass"
    @error="handleError"
    @load="handleLoad"
    @contextmenu.prevent
    @dragstart.prevent
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

// {{ AURA-X: Add - 多源国旗图片组件，支持备用源. Confirmed via zhi___(ID:1736627200). }}

interface Props {
  countryCode: string
  alt?: string
  class?: string
  preferredSource?: 'flagcdn' | 'flagpedia' | 'countryflags'
}

const props = withDefaults(defineProps<Props>(), {
  alt: '国旗',
  class: '',
  preferredSource: 'flagcdn'
})

// 国旗API源配置
const FLAG_SOURCES = [
  {
    name: 'flagcdn',
    url: (code: string) => `https://flagcdn.com/w40/${code.toLowerCase()}.png`
  },
  {
    name: 'flagpedia',
    url: (code: string) => `https://flagpedia.net/data/flags/w580/${code.toLowerCase()}.png`
  },
  {
    name: 'countryflags',
    url: (code: string) => `https://www.countryflags.io/${code.toLowerCase()}/flat/64.png`
  }
]

// 当前尝试的源索引
const currentSourceIndex = ref(0)
const isLoading = ref(true)
const hasError = ref(false)

// 获取排序后的源列表（优先使用指定源）
const sortedSources = computed(() => {
  const sources = [...FLAG_SOURCES]
  const preferredIndex = sources.findIndex(s => s.name === props.preferredSource)
  
  if (preferredIndex > 0) {
    // 将首选源移到第一位
    const preferred = sources.splice(preferredIndex, 1)[0]
    sources.unshift(preferred)
  }
  
  return sources
})

// 当前使用的图片URL
const currentSrc = computed(() => {
  if (!props.countryCode) return ''
  
  const source = sortedSources.value[currentSourceIndex.value]
  return source ? source.url(props.countryCode) : ''
})

// 样式类
const imageClass = computed(() => {
  const baseClass = props.class
  const statusClass = isLoading.value ? 'opacity-50' : hasError.value ? 'opacity-30' : ''
  return `${baseClass} ${statusClass}`.trim()
})

// 错误处理 - 尝试下一个源
const handleError = () => {
  // console.warn(`[FlagImage] 国旗加载失败: ${currentSrc.value}`)

  if (currentSourceIndex.value < sortedSources.value.length - 1) {
    currentSourceIndex.value++
  } else {
    // console.error(`[FlagImage] 所有国旗源都失败，国家代码: ${props.countryCode}`)
    hasError.value = true
    isLoading.value = false
  }
}

// 加载成功处理
const handleLoad = () => {
  isLoading.value = false
  hasError.value = false
}

// 重置状态当国家代码改变时
watch(() => props.countryCode, () => {
  currentSourceIndex.value = 0
  isLoading.value = true
  hasError.value = false
})
</script>
