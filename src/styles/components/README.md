# 通用组件样式使用指南

## 按钮样式 (buttons.scss)

### 快速开始

在Vue组件中导入样式：

```vue
<style scoped>
@import '@/styles/components/buttons.scss';
</style>
```

或者在全局样式中导入：

```scss
// main.scss
@import '@/styles/components/index.scss';
```

### 基础用法

#### 基本按钮
```html
<!-- 默认主要按钮 -->
<button class="btn">确认</button>

<!-- 不同尺寸 -->
<button class="btn-sm">小按钮</button>
<button class="btn">中等按钮</button>
<button class="btn-lg">大按钮</button>
```

#### 颜色主题
```html
<button class="btn-base btn-medium btn-primary">主要按钮</button>
<button class="btn-base btn-medium btn-secondary">次要按钮</button>
<button class="btn-base btn-medium btn-success">成功按钮</button>
<button class="btn-base btn-medium btn-warning">警告按钮</button>
<button class="btn-base btn-medium btn-danger">危险按钮</button>
<button class="btn-base btn-medium btn-ghost">幽灵按钮</button>
```

#### 特殊样式
```html
<!-- 渐变绿色按钮 -->
<button class="btn-base btn-medium btn-gradient-green">返回</button>

<!-- 块级按钮 -->
<button class="btn-base btn-large btn-primary btn-block">全宽按钮</button>

<!-- 加载状态 -->
<button class="btn-base btn-medium btn-primary btn-loading">加载中</button>
```

#### 带图标的按钮
```html
<button class="btn-base btn-medium btn-primary">
  <svg class="btn-icon" viewBox="0 0 24 24">
    <path d="M19 12H5M12 19L5 12L12 5"/>
  </svg>
  <span>返回</span>
</button>

<!-- 仅图标按钮 -->
<button class="btn-base btn-medium btn-primary btn-icon-only">
  <svg class="btn-icon" viewBox="0 0 24 24">
    <path d="M6 18L18 6M6 6L18 18"/>
  </svg>
</button>
```

### 预定义组合类

#### 常用按钮组合
```html
<!-- 返回按钮 -->
<button class="back-button">
  <svg viewBox="0 0 24 24">
    <path d="M19 12H5M12 19L5 12L12 5"/>
  </svg>
  <span>返回</span>
</button>

<!-- 购买按钮 -->
<button class="purchase-button">确认购买</button>

<!-- 优惠券应用按钮 -->
<button class="coupon-apply-button">应用</button>
```

### 响应式设计

按钮样式自动适配移动端：
- 移动端最小触摸目标44px
- 自动调整内边距和字体大小
- 优化的圆角和间距

### 状态管理

#### 禁用状态
```html
<button class="btn" disabled>禁用按钮</button>
```

#### 加载状态
```html
<button class="btn btn-loading">加载中</button>
```

### 自定义扩展

#### 创建新的颜色主题
```scss
.btn-custom {
  background: linear-gradient(135deg, #your-color 0%, #your-color-light 100%);
  color: #fff;
  border: 1px solid transparent;
  
  &:not(:disabled):hover {
    background: linear-gradient(135deg, #your-color-dark 0%, #your-color 100%);
    box-shadow: 0 4px 12px rgba(your-color-rgb, 0.3);
  }
}
```

#### 创建新的尺寸
```scss
.btn-extra-large {
  padding: 16px 32px;
  font-size: 18px;
  border-radius: 20px;
  
  .btn-icon {
    width: 24px;
    height: 24px;
  }
}
```

### 最佳实践

1. **一致性**：在整个应用中使用统一的按钮样式
2. **语义化**：根据按钮功能选择合适的颜色主题
3. **可访问性**：确保按钮有足够的对比度和触摸目标大小
4. **响应式**：考虑不同设备上的显示效果
5. **状态反馈**：适当使用加载和禁用状态

### 示例页面

参考 `PurchasePlan.vue` 查看完整的使用示例。

### 维护说明

- 修改基础样式时，请确保向后兼容
- 新增样式时，请更新此文档
- 测试时请验证桌面端和移动端的显示效果
