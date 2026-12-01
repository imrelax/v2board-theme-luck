<template>
  <div
    class="theme-toggle-root"
    @mouseenter="showDropdown"
    @mouseleave="hideDropdown"
  >
    <button
      ref="buttonRef"
      type="button"
      class="theme-toggle-trigger"
      :class="{
        'is-dark': isDark,
        'is-glass': variant === 'glass',
        'is-open': isOpen
      }"
      :title="tString('theme.toggle')"
      :aria-label="tString('theme.toggle')"
      :aria-expanded="isOpen"
      @click="toggleDropdown"
    >
      <Sun v-if="mode === 'light'" :size="17" :stroke-width="2" />
      <Moon v-else-if="mode === 'dark'" :size="17" :stroke-width="2" />
      <Monitor v-else :size="17" :stroke-width="2" />
    </button>

    <Teleport to="body">
      <Transition name="theme-menu-fade">
        <div
          v-if="isOpen"
          ref="dropdownRef"
          class="theme-toggle-menu"
          :class="{ 'is-dark': isDark }"
          :style="{
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`
          }"
          @mouseenter="cancelHide"
          @mouseleave="hideDropdown"
        >
          <button
            v-for="option in themeOptions"
            :key="option.value"
            type="button"
            class="theme-toggle-item"
            :class="{ 'is-active': mode === option.value }"
            @click="selectMode(option.value)"
          >
            <component :is="option.icon" :size="15" :stroke-width="2" class="theme-item-icon" />
            <span class="theme-item-label">{{ tString(option.labelKey) }}</span>
            <Check v-if="mode === option.value" :size="15" :stroke-width="2.4" class="theme-item-check" />
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Sun, Moon, Monitor, Check } from 'lucide-vue-next'
import { onClickOutside } from '@vueuse/core'
import { useGlobalDarkMode, type ColorModeOption } from '@/composables/useDarkMode'
import { useGlobalI18n } from '@/i18n'

interface Props {
  variant?: 'default' | 'glass'
}

withDefaults(defineProps<Props>(), {
  variant: 'default'
})

const { mode, isDark, setMode } = useGlobalDarkMode()
const { tString } = useGlobalI18n()

const isOpen = ref(false)
const buttonRef = ref<HTMLElement | null>(null)
const dropdownRef = ref<HTMLElement | null>(null)
const dropdownPosition = ref({ top: 0, left: 0 })

const themeOptions: Array<{
  value: ColorModeOption
  labelKey: string
  icon: typeof Sun
}> = [
  { value: 'light', labelKey: 'theme.light', icon: Sun },
  { value: 'dark', labelKey: 'theme.dark', icon: Moon },
  { value: 'auto', labelKey: 'theme.auto', icon: Monitor }
]

let hideTimer: ReturnType<typeof setTimeout> | null = null

const updatePosition = () => {
  if (!buttonRef.value) return
  const rect = buttonRef.value.getBoundingClientRect()
  const menuWidth = 152
  const preferredLeft = rect.right - menuWidth
  const safeLeft = Math.max(12, Math.min(preferredLeft, window.innerWidth - menuWidth - 12))
  dropdownPosition.value = {
    top: rect.bottom + 8,
    left: safeLeft
  }
}

const cancelHide = () => {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = null
  }
}

const showDropdown = () => {
  cancelHide()
  updatePosition()
  isOpen.value = true
}

const hideDropdown = () => {
  cancelHide()
  hideTimer = setTimeout(() => {
    isOpen.value = false
  }, 160)
}

const toggleDropdown = () => {
  if (isOpen.value) {
    isOpen.value = false
  } else {
    showDropdown()
  }
}

const selectMode = (nextMode: ColorModeOption) => {
  setMode(nextMode)
  isOpen.value = false
}

onClickOutside(dropdownRef, () => {
  isOpen.value = false
}, {
  ignore: [buttonRef]
})
</script>

<style scoped>
.theme-toggle-root {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.theme-toggle-trigger {
  position: relative;
  overflow: hidden;
  width: 40px;
  height: 40px;
  padding: 0;
  box-sizing: border-box;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 1px solid rgba(102, 201, 179, 0.34);
  background: linear-gradient(
    135deg,
    rgba(102, 201, 179, 0.16) 0%,
    rgba(102, 201, 179, 0.08) 50%,
    rgba(240, 253, 250, 0.92) 100%
  );
  color: #3fb99e;
  box-shadow:
    0 2px 8px rgba(102, 201, 179, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.85);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.theme-toggle-trigger svg {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
  display: block;
}

.theme-toggle-trigger:hover,
.theme-toggle-trigger.is-open {
  border-color: rgba(102, 201, 179, 0.55);
  color: #2ea58c;
  background: linear-gradient(
    135deg,
    rgba(102, 201, 179, 0.26) 0%,
    rgba(102, 201, 179, 0.16) 50%,
    rgba(240, 253, 250, 0.96) 100%
  );
  transform: translateY(-2px);
  box-shadow:
    0 8px 20px rgba(102, 201, 179, 0.2),
    0 3px 10px rgba(102, 201, 179, 0.14),
    inset 0 1px 0 rgba(255, 255, 255, 0.92);
}

.theme-toggle-trigger.is-glass {
  background: linear-gradient(
    135deg,
    rgba(102, 201, 179, 0.18) 0%,
    rgba(102, 201, 179, 0.09) 50%,
    rgba(240, 253, 250, 0.88) 100%
  );
  border-color: rgba(102, 201, 179, 0.36);
}

.theme-toggle-trigger.is-dark {
  background: linear-gradient(
    135deg,
    rgba(67, 179, 156, 0.2) 0%,
    rgba(30, 58, 56, 0.45) 55%,
    rgba(19, 32, 42, 0.9) 100%
  );
  border-color: rgba(102, 201, 179, 0.3);
  color: #66c9b3;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
}

.theme-toggle-trigger.is-dark:hover,
.theme-toggle-trigger.is-dark.is-open {
  background: linear-gradient(
    135deg,
    rgba(67, 179, 156, 0.3) 0%,
    rgba(35, 72, 68, 0.58) 55%,
    rgba(24, 41, 52, 0.95) 100%
  );
  border-color: rgba(102, 201, 179, 0.58);
  color: #7ae0ca;
  box-shadow: 0 6px 18px rgba(67, 179, 156, 0.24);
}

.theme-toggle-menu {
  position: fixed;
  z-index: 99990;
  width: 152px;
  padding: 6px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.97);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(226, 232, 240, 0.95);
  box-shadow:
    0 16px 36px rgba(15, 23, 42, 0.12),
    0 4px 12px rgba(102, 201, 179, 0.08);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.theme-toggle-menu.is-dark {
  background: rgba(19, 28, 38, 0.96);
  border-color: rgba(148, 163, 184, 0.2);
  box-shadow:
    0 18px 40px rgba(0, 0, 0, 0.48),
    0 2px 10px rgba(0, 0, 0, 0.24);
}

.theme-toggle-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #334155;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.theme-toggle-item:hover {
  background: rgba(241, 245, 249, 0.95);
  color: #0f172a;
}

.theme-toggle-item.is-active {
  background: rgba(102, 201, 179, 0.14);
  color: #2f9c85;
  font-weight: 600;
}

.theme-toggle-menu.is-dark .theme-toggle-item {
  color: #cbd5e1;
}

.theme-toggle-menu.is-dark .theme-toggle-item:hover {
  background: rgba(51, 65, 85, 0.55);
  color: #f8fafc;
}

.theme-toggle-menu.is-dark .theme-toggle-item.is-active {
  background: rgba(102, 201, 179, 0.18);
  color: #66c9b3;
}

.theme-item-icon {
  flex-shrink: 0;
}

.theme-item-label {
  flex: 1;
  min-width: 0;
}

.theme-item-check {
  flex-shrink: 0;
  color: #43b39c;
}

.theme-toggle-menu.is-dark .theme-item-check {
  color: #66c9b3;
}

.theme-menu-fade-enter-active,
.theme-menu-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}

.theme-menu-fade-enter-from,
.theme-menu-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}
</style>
