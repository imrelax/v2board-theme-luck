<template>
  <div class="shop-page">
    <div class="page-header">
      <h1>商店</h1>
      <p>购买套餐和服务</p>
    </div>
    
    <div class="shop-content">
      <div class="coming-soon">
        <i class="fas fa-store fa-3x"></i>
        <h2>商店功能即将上线</h2>
        <p>我们正在为您准备更多精彩的商品和服务</p>
        <router-link to="/plans" class="btn btn-primary">
          <i class="fas fa-box"></i>
          查看套餐
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 商店页面组件
</script>

<style scoped>
.shop-page {
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 2.5rem;
  color: #333;
  margin-bottom: 10px;
}

.page-header p {
  color: #666;
  font-size: 1.1rem;
}

.shop-content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.coming-soon {
  text-align: center;
  max-width: 500px;
}

.coming-soon i {
  color: #667eea;
  margin-bottom: 20px;
}

.coming-soon h2 {
  font-size: 1.8rem;
  color: #333;
  margin-bottom: 15px;
}

.coming-soon p {
  color: #666;
  margin-bottom: 30px;
  font-size: 1.1rem;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-primary {
  background-color: #667eea;
  color: white;
}

.btn-primary:hover {
  background-color: #5a6fd8;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}
</style>
