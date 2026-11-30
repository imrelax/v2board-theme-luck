<template>
  <div class="dialog-demo">
    <div class="demo-container">
      <h1>iOS风格对话框演示</h1>
      <p>展示如何在其他页面使用统一的iOS风格对话框</p>

      <div class="demo-buttons">
        <button class="demo-btn success" @click="showSuccessDialog">
          成功对话框
        </button>
        
        <button class="demo-btn warning" @click="showWarningDialog">
          警告对话框
        </button>
        
        <button class="demo-btn info" @click="showInfoDialog">
          信息对话框
        </button>
        
        <button class="demo-btn purchase" @click="showPurchaseDialog">
          购买确认对话框
        </button>

        <button class="demo-btn async" @click="showAsyncDialog">
          异步操作对话框
        </button>
      </div>

      <div class="demo-code">
        <h3>使用方法</h3>
        <pre><code>// 1. 导入composable
import { useIOSDialog } from '@/composables/useIOSDialog'

// 2. 在setup中使用
const iosDialog = useIOSDialog()

// 3. 调用不同类型的对话框
iosDialog.success({
  title: '操作成功',
  content: '您的操作已成功完成！'
})

iosDialog.warning({
  title: '确认删除',
  content: '删除后无法恢复，确定要删除吗？',
  onPositive: () => {
    // 确认操作
  }
})

// 4. 异步操作
iosDialog.purchase({
  title: '确认购买',
  content: '确定要购买此商品吗？',
  onPositive: async () => {
    await api.purchase()
    // 购买完成
  }
})</code></pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useIOSDialog } from '@/composables/useIOSDialog'

const iosDialog = useIOSDialog()

// 成功对话框
const showSuccessDialog = () => {
  iosDialog.success({
    title: '操作成功',
    subtitle: '您的操作已成功完成',
    content: '数据已保存到服务器，您可以继续其他操作。'
  })
}

// 警告对话框
const showWarningDialog = () => {
  iosDialog.warning({
    title: '确认删除',
    subtitle: '此操作不可撤销',
    content: '删除后所有相关数据将永久丢失，确定要继续吗？',
    onPositive: () => {
      // 这里执行删除操作
      iosDialog.success({
        title: '删除成功',
        content: '数据已成功删除'
      })
    }
  })
}

// 信息对话框
const showInfoDialog = () => {
  iosDialog.info({
    title: '系统通知',
    subtitle: '重要更新信息',
    content: '系统将在今晚23:00-01:00进行维护升级，期间服务可能暂时中断，请提前做好准备。'
  })
}

// 购买确认对话框
const showPurchaseDialog = () => {
  iosDialog.purchase({
    title: '确认购买',
    subtitle: '请确认您的订单',
    content: '商品：高级会员套餐\n价格：¥99.00/月\n优惠：新用户8折',
    onPositive: () => {
      // 这里执行购买逻辑
      iosDialog.success({
        title: '购买成功',
        content: '恭喜！您已成功购买高级会员套餐。'
      })
    }
  })
}

// 异步操作对话框
const showAsyncDialog = () => {
  iosDialog.warning({
    title: '同步数据',
    subtitle: '这可能需要一些时间',
    content: '确定要开始同步数据吗？此过程可能需要几分钟时间。',
    onPositive: async () => {
      // 模拟异步操作
      await new Promise(resolve => setTimeout(resolve, 3000))

      iosDialog.success({
        title: '同步完成',
        content: '数据同步已成功完成！'
      })
    }
  })
}
</script>

<style scoped>
.dialog-demo {
  padding: 40px 20px;
  max-width: 800px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.demo-container {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

h1 {
  margin: 0 0 8px 0;
  font-size: 32px;
  font-weight: 700;
  color: #1d1d1f;
  text-align: center;
}

p {
  margin: 0 0 40px 0;
  font-size: 16px;
  color: #8e8e93;
  text-align: center;
}

.demo-buttons {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 40px;
}

.demo-btn {
  padding: 16px 24px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid;
}

.demo-btn.success {
  background: linear-gradient(135deg, #34C759 0%, #30D158 100%);
  border-color: #34C759;
  color: white;
  box-shadow: 0 4px 12px rgba(52, 199, 89, 0.3);
}

.demo-btn.warning {
  background: linear-gradient(135deg, #FF9500 0%, #FF8C00 100%);
  border-color: #FF9500;
  color: white;
  box-shadow: 0 4px 12px rgba(255, 149, 0, 0.3);
}

.demo-btn.info {
  background: linear-gradient(135deg, #007AFF 0%, #5856D6 100%);
  border-color: #007AFF;
  color: white;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.3);
}

.demo-btn.purchase {
  background: linear-gradient(135deg, #5856D6 0%, #AF52DE 100%);
  border-color: #5856D6;
  color: white;
  box-shadow: 0 4px 12px rgba(88, 86, 214, 0.3);
}

.demo-btn.async {
  background: linear-gradient(135deg, #8E8E93 0%, #636366 100%);
  border-color: #8E8E93;
  color: white;
  box-shadow: 0 4px 12px rgba(142, 142, 147, 0.3);
}

.demo-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.demo-code {
  background: rgba(142, 142, 147, 0.05);
  border-radius: 12px;
  padding: 24px;
  border: 1px solid rgba(142, 142, 147, 0.1);
}

.demo-code h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #1d1d1f;
}

.demo-code pre {
  margin: 0;
  padding: 16px;
  background: #1d1d1f;
  border-radius: 8px;
  overflow-x: auto;
}

.demo-code code {
  color: #f8f8f2;
  font-family: 'SF Mono', Monaco, monospace;
  font-size: 14px;
  line-height: 1.5;
}
</style>
