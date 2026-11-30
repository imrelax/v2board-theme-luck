# DataTable 通用表格样式

这是一个可复用的数据表格样式文件，提供了完整的表格样式和响应式设计。

## 使用方法

### 1. 引入样式文件

```vue
<style scoped>
@import '@/styles/components/DataTable.css';
</style>
```

### 2. 基础HTML结构

```html
<div class="data-table-container">
  <table class="data-table">
    <thead class="data-table-header">
      <tr>
        <th class="data-table-header-cell">状态</th>
        <th class="data-table-header-cell">名称</th>
        <th class="data-table-header-cell center">操作</th>
      </tr>
    </thead>
    <tbody class="data-table-body">
      <tr class="data-table-row">
        <td class="data-table-cell data-table-status-cell" data-label="状态">
          <div class="data-table-status-indicator">
            <svg class="data-table-status-icon">...</svg>
            <span class="data-table-status-text data-table-status-completed">已完成</span>
          </div>
        </td>
        <td class="data-table-cell data-table-text-cell" data-label="名称">
          <div class="data-table-cell-content">
            <div class="data-table-text-primary">主要文本</div>
            <div class="data-table-text-secondary">次要文本</div>
          </div>
        </td>
        <td class="data-table-cell data-table-actions-cell center" data-label="操作">
          <div class="data-table-actions-buttons">
            <button class="data-table-action-btn primary">编辑</button>
            <button class="data-table-action-btn secondary">查看</button>
            <button class="data-table-action-btn danger">删除</button>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

## 样式类说明

### 容器类
- `.data-table-container` - 表格外层容器
- `.data-table` - 表格元素
- `.data-table-header` - 表头容器
- `.data-table-body` - 表体容器

### 单元格类
- `.data-table-header-cell` - 表头单元格
- `.data-table-cell` - 表格单元格
- `.data-table-row` - 表格行

### 内容类型
- `.data-table-status-cell` - 状态列
- `.data-table-text-cell` - 文本列
- `.data-table-badge-cell` - 标签列
- `.data-table-amount-cell` - 金额列
- `.data-table-datetime-cell` - 日期时间列
- `.data-table-actions-cell` - 操作列

### 状态样式
- `.data-table-status-pending` - 待处理（橙色）
- `.data-table-status-processing` - 处理中（蓝色）
- `.data-table-status-cancelled` - 已取消（红色）
- `.data-table-status-completed` - 已完成（绿色）
- `.data-table-status-refunded` - 已退款（灰色）

### 按钮样式
- `.data-table-action-btn.primary` - 主要按钮（蓝色）
- `.data-table-action-btn.secondary` - 次要按钮（浅蓝色）
- `.data-table-action-btn.danger` - 危险按钮（红色）

### 对齐方式
- `.center` - 居中对齐
- `.right` - 右对齐
- 默认为左对齐

### 工具类
- `.data-table-loading` - 加载状态
- `.data-table-empty` - 空数据状态
- `.data-table-error` - 错误状态

## 响应式设计

- **桌面端（>768px）**：标准表格布局
- **平板端（≤768px）**：卡片式布局，隐藏表头
- **手机端（≤480px）**：紧凑的卡片布局

## 自定义列宽

在表头单元格中添加内联样式：

```html
<th class="data-table-header-cell" style="width: 120px;">状态</th>
<th class="data-table-header-cell" style="width: 200px;">名称</th>
<th class="data-table-header-cell" style="width: 160px;">操作</th>
```

## 移动端data-label

为了在移动端显示列标签，需要为每个单元格添加`data-label`属性：

```html
<td class="data-table-cell" data-label="状态">内容</td>
```

## 示例：订单表格

参考 `Orders.vue` 文件中的实现，展示了如何使用这套样式创建一个完整的订单管理表格。

## 特性

- ✅ 响应式设计
- ✅ 现代化视觉效果
- ✅ 多种内容类型支持
- ✅ 完整的状态样式
- ✅ 灵活的对齐方式
- ✅ 移动端优化
- ✅ 可复用性强
