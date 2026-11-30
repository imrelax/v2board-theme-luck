# MobileDataTable 移动端表格样式

专为移动设备优化的数据表格显示组件，提供卡片式布局和触摸友好的交互体验。

## 使用方法

### 1. 引入样式文件

```vue
<style scoped>
@import '@/styles/components/MobileDataTable.css';
</style>
```

### 2. 基础HTML结构

```html
<div class="mobile-data-table">
  <div class="mobile-data-row" @click="handleRowClick">
    <!-- 头部：标题 + 状态徽章 -->
    <div class="mobile-data-header">
      <div class="mobile-data-title">数据标题</div>
      <div class="mobile-data-badge status-completed">已完成</div>
    </div>
    
    <!-- 内容：键值对数据 -->
    <div class="mobile-data-content">
      <div class="mobile-data-item">
        <span class="mobile-data-label">标签</span>
        <span class="mobile-data-value">值</span>
      </div>
      <div class="mobile-data-item">
        <span class="mobile-data-label">金额</span>
        <span class="mobile-data-value primary">¥99.99</span>
      </div>
    </div>
    
    <!-- 操作按钮 -->
    <div class="mobile-data-actions">
      <button class="mobile-data-btn primary">主要操作</button>
      <button class="mobile-data-btn secondary">次要操作</button>
    </div>
  </div>
</div>
```

## 样式类说明

### 容器类
- `.mobile-data-table` - 移动端表格容器
- `.mobile-data-row` - 表格行（卡片）
- `.mobile-data-header` - 卡片头部
- `.mobile-data-content` - 卡片内容区域
- `.mobile-data-actions` - 操作按钮区域

### 内容类
- `.mobile-data-title` - 主标题
- `.mobile-data-badge` - 状态徽章
- `.mobile-data-item` - 数据项
- `.mobile-data-label` - 数据标签
- `.mobile-data-value` - 数据值

### 状态徽章
- `.mobile-data-badge.status-pending` - 待处理（橙色）
- `.mobile-data-badge.status-processing` - 处理中（蓝色）
- `.mobile-data-badge.status-completed` - 已完成（绿色）
- `.mobile-data-badge.status-cancelled` - 已取消（红色）
- `.mobile-data-badge.status-refunded` - 已退款（灰色）

### 数据值类型
- `.mobile-data-value.primary` - 主要值（蓝色）
- `.mobile-data-value.success` - 成功值（绿色）
- `.mobile-data-value.warning` - 警告值（橙色）
- `.mobile-data-value.danger` - 危险值（红色）
- `.mobile-data-value.secondary` - 次要值（灰色）
- `.mobile-data-value.monospace` - 等宽字体值

### 按钮样式
- `.mobile-data-btn.primary` - 主要按钮（蓝色）
- `.mobile-data-btn.secondary` - 次要按钮（浅蓝色）
- `.mobile-data-btn.success` - 成功按钮（绿色）
- `.mobile-data-btn.danger` - 危险按钮（红色）
- `.mobile-data-btn.warning` - 警告按钮（橙色）
- `.mobile-data-btn.small` - 小尺寸按钮

### 修饰类
- `.mobile-data-row.no-hover` - 禁用悬停效果
- `.mobile-data-content.no-actions` - 无操作按钮时使用
- `.mobile-data-btn.icon-only` - 仅图标按钮

## 高级用法

### 复合值显示

```html
<div class="mobile-data-item">
  <span class="mobile-data-label">时间</span>
  <div class="mobile-data-value-group">
    <span class="mobile-data-value-primary">2024/01/15</span>
    <span class="mobile-data-value-secondary">14:30:25</span>
  </div>
</div>
```

### 分组显示

```html
<div class="mobile-data-content">
  <div class="mobile-data-section">
    <div class="mobile-data-item">...</div>
    <div class="mobile-data-item">...</div>
  </div>
  <div class="mobile-data-divider"></div>
  <div class="mobile-data-section">
    <div class="mobile-data-item">...</div>
  </div>
</div>
```

### 高亮显示

```html
<div class="mobile-data-item mobile-data-highlight">
  <span class="mobile-data-label">重要信息</span>
  <span class="mobile-data-value primary">重要值</span>
</div>
```

## 状态显示

### 加载状态

```html
<div class="mobile-data-table">
  <div class="mobile-data-loading">加载中...</div>
</div>
```

### 空数据状态

```html
<div class="mobile-data-table">
  <div class="mobile-data-empty">暂无数据</div>
</div>
```

### 错误状态

```html
<div class="mobile-data-table">
  <div class="mobile-data-error">加载失败</div>
</div>
```

## 响应式特性

- **标准移动端（≤768px）**：16px内边距，16px圆角
- **小屏幕（≤480px）**：12px内边距，12px圆角，字体缩小

## 交互特性

- **触摸反馈**：卡片和按钮都有触摸缩放效果
- **视觉层次**：清晰的标题、内容、操作三层结构
- **信息密度**：适合移动端的信息密度和可读性

## 示例：订单列表

```html
<div class="mobile-data-table">
  <div class="mobile-data-row" v-for="order in orders" :key="order.id">
    <div class="mobile-data-header">
      <div class="mobile-data-title">{{ order.planName }}</div>
      <div class="mobile-data-badge" :class="`status-${order.status}`">
        {{ order.statusText }}
      </div>
    </div>
    
    <div class="mobile-data-content">
      <div class="mobile-data-item">
        <span class="mobile-data-label">订单号</span>
        <span class="mobile-data-value monospace">{{ order.tradeNo }}</span>
      </div>
      <div class="mobile-data-item">
        <span class="mobile-data-label">金额</span>
        <span class="mobile-data-value primary">¥{{ order.amount }}</span>
      </div>
      <div class="mobile-data-item">
        <span class="mobile-data-label">创建时间</span>
        <div class="mobile-data-value-group">
          <span class="mobile-data-value-primary">{{ order.date }}</span>
          <span class="mobile-data-value-secondary">{{ order.time }}</span>
        </div>
      </div>
    </div>
    
    <div class="mobile-data-actions">
      <button v-if="order.canPay" class="mobile-data-btn primary">支付</button>
      <button class="mobile-data-btn secondary">详情</button>
    </div>
  </div>
</div>
```

## 特性

- ✅ 移动端优化设计
- ✅ 触摸友好交互
- ✅ 多种状态支持
- ✅ 灵活的内容布局
- ✅ 丰富的按钮样式
- ✅ 响应式适配
- ✅ 高度可复用
