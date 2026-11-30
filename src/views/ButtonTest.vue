<template>
  <div class="p-8 space-y-6">
    <h1 class="text-3xl font-bold text-gray-900">shadcn-vue Button 组件测试</h1>
    
    <div class="space-y-4">
      <h2 class="text-xl font-semibold text-gray-700">按钮变体</h2>
      <div class="flex flex-wrap gap-2">
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
      </div>
    </div>
    
    <div class="space-y-4">
      <h2 class="text-xl font-semibold text-gray-700">按钮尺寸</h2>
      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm">Small</Button>
        <Button size="default">Default</Button>
        <Button size="lg">Large</Button>
        <Button size="icon">🚀</Button>
      </div>
    </div>
    
    <div class="space-y-4">
      <h2 class="text-xl font-semibold text-gray-700">禁用状态</h2>
      <div class="flex flex-wrap gap-2">
        <Button disabled>Disabled Default</Button>
        <Button variant="secondary" disabled>Disabled Secondary</Button>
        <Button variant="outline" disabled>Disabled Outline</Button>
      </div>
    </div>
    
    <div class="space-y-4">
      <h2 class="text-xl font-semibold text-gray-700">带图标的按钮</h2>
      <div class="flex flex-wrap gap-2">
        <Button class="gap-2">
          <span>📧</span>
          发送邮件
        </Button>
        <Button variant="outline" class="gap-2">
          <span>⚙️</span>
          设置
        </Button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Button } from '@/components/ui/button'
</script>

<style scoped>
/* 确保 Tailwind 样式正常工作 */
</style>
