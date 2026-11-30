<template>
  <div class="admin-login-container">
    <!-- 背景装饰元素 -->
    <div class="background-decoration">
      <div class="floating-shapes">
        <div class="shape shape-1"></div>
        <div class="shape shape-2"></div>
        <div class="shape shape-3"></div>
        <div class="shape shape-4"></div>
      </div>
      <div class="grid-pattern"></div>
    </div>

    <!-- 主登录卡片 -->
    <div class="admin-login-card">
      <!-- 安全徽章 -->
      <div class="security-badge">
        <div class="badge-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            <path d="M9 12l2 2 4-4"/>
          </svg>
        </div>
        <span>安全认证</span>
      </div>

      <!-- 管理员标识 -->
      <div class="admin-header">
        <div class="admin-icon-container">
          <div class="admin-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div class="admin-crown">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M2 20h20l-2-6-4 2-4-4-4 4-4-2z"/>
              <path d="M6 9l4-7 4 7"/>
            </svg>
          </div>
        </div>
        <h1 class="admin-title">
          <span class="title-main">管理员控制台</span>
          <span class="title-sub">Administrator Portal</span>
        </h1>
        <div class="admin-subtitle">
          <div class="subtitle-line"></div>
          <span>V2Board 管理后台</span>
          <div class="subtitle-line"></div>
        </div>
      </div>

      <!-- 登录表单 -->
      <div class="form-container">
        <n-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          size="large"
          class="admin-form"
          :show-require-mark="false"
        >
          <n-form-item path="email" class="form-item">
            <div class="input-wrapper">
              <div class="input-label">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <span>管理员邮箱</span>
              </div>
              <n-input
                v-model:value="formData.email"
                placeholder="请输入管理员邮箱地址"
                :input-props="{ autocomplete: 'username' }"
                class="admin-input"
                @focus="hasInteracted = true"
                @input="hasInteracted = true"
              >
                <template #prefix>
                  <div class="input-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                  </div>
                </template>
              </n-input>
            </div>
          </n-form-item>

          <n-form-item path="password" class="form-item">
            <div class="input-wrapper">
              <div class="input-label">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <circle cx="12" cy="16" r="1"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <span>管理员密码</span>
              </div>
              <n-input
                v-model:value="formData.password"
                type="password"
                placeholder="请输入管理员密码"
                :input-props="{ autocomplete: 'current-password' }"
                class="admin-input"
                @focus="hasInteracted = true"
                @input="hasInteracted = true"
                @keydown.enter="handleLogin"
              >
                <template #prefix>
                  <div class="input-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <circle cx="12" cy="16" r="1"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </div>
                </template>
              </n-input>
            </div>
          </n-form-item>

          <!-- 验证码 -->
          <n-form-item v-if="showCaptcha" path="captcha" class="form-item">
            <div class="input-wrapper">
              <div class="input-label">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 12l2 2 4-4"/>
                  <path d="M21 12c-1 0-3-1-3-3s2-3 3-3 3 1 3 3-2 3-3 3"/>
                  <path d="M3 12c1 0 3-1 3-3s-2-3-3-3-3 1-3 3 2 3 3 3"/>
                </svg>
                <span>安全验证</span>
              </div>
              <div class="captcha-container">
                <n-input
                  v-model:value="formData.captcha"
                  placeholder="请输入验证码"
                  class="captcha-input admin-input"
                  @focus="hasInteracted = true"
                  @input="hasInteracted = true"
                >
                  <template #prefix>
                    <div class="input-icon">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 12l2 2 4-4"/>
                        <path d="M21 12c-1 0-3-1-3-3s2-3 3-3 3 1 3 3-2 3-3 3"/>
                        <path d="M3 12c1 0 3-1 3-3s-2-3-3-3-3 1-3 3 2 3 3 3"/>
                      </svg>
                    </div>
                  </template>
                </n-input>
                <div class="captcha-image-container" @click="refreshCaptcha">
                  <img
                    v-if="captchaImage"
                    :src="captchaImage"
                    alt="验证码"
                    class="captcha-image"
                  />
                  <div class="captcha-refresh">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="23,4 23,10 17,10"/>
                      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </n-form-item>

          <!-- 登录按钮 -->
          <n-form-item class="form-item login-button-item">
            <n-button
              type="primary"
              size="large"
              :loading="loading"
              :disabled="loading"
              class="admin-login-btn"
              block
              @click="handleLogin"
            >
              <template #icon v-if="!loading">
                <div class="login-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                    <polyline points="10,17 15,12 10,7"/>
                    <line x1="15" y1="12" x2="3" y2="12"/>
                  </svg>
                </div>
              </template>
              <span class="login-text">
                {{ loading ? '验证中...' : '登录' }}
              </span>
            </n-button>
          </n-form-item>
        </n-form>
      </div>

      <!-- 安全提示 -->
      <div class="security-notice">
        <div class="notice-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <span>请确保您有管理员权限后再尝试登录</span>
      </div>

      <!-- 返回用户登录 -->
      <div class="back-to-user">
        <n-button text @click="goToUserLogin" class="back-button">
          <template #icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="15,18 9,12 15,6"/>
            </svg>
          </template>
          <span>返回用户登录</span>
        </n-button>
      </div>

      <!-- 版权信息 -->
      <div class="footer-info">
        <div class="version-info">
          <span>V2Board Admin Portal</span>
          <div class="version-badge">v2.0</div>
        </div>
        <div class="copyright">
          <span>© 2024 V2Board. All rights reserved.</span>
        </div>
      </div>
    </div>

    <!-- 状态指示器 -->
    <div class="status-indicators">
      <div class="status-item">
        <div class="status-dot status-online"></div>
        <span>系统在线</span>
      </div>
      <div class="status-item">
        <div class="status-dot status-secure"></div>
        <span>安全连接</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NForm,
  NFormItem,
  NInput,
  NButton,
  type FormInst,
  type FormRules
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { apiClient } from '@/api/client'

const router = useRouter()
const message = useMessage()

// 表单引用
const formRef = ref<FormInst | null>(null)

// 响应式数据
const loading = ref(false)
const showCaptcha = ref(false)
const captchaImage = ref('')
const hasInteracted = ref(false)

// 表单数据
const formData = reactive({
  email: '',
  password: '',
  captcha: ''
})

// 表单验证规则
const rules = computed<FormRules>(() => {
  if (!hasInteracted.value) {
    return {
      email: [],
      password: [],
      captcha: []
    }
  }

  return {
    email: [
      { required: true, message: '请输入管理员邮箱', trigger: ['blur', 'input'] }
    ],
    password: [
      { required: true, message: '请输入管理员密码', trigger: ['blur', 'input'] },
      { min: 6, message: '密码长度不能少于6位', trigger: ['blur', 'input'] }
    ],
    captcha: [
      { required: true, message: '请输入验证码', trigger: ['blur', 'input'] }
    ]
  }
})

// 刷新验证码
const refreshCaptcha = async () => {
  try {
    captchaImage.value = await apiClient.getCaptcha()
  } catch (error) {
    console.error('获取验证码失败:', error)
  }
}

// 处理登录
const handleLogin = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch (error) {
    return
  }

  loading.value = true
  try {
    // 调用管理员登录API
    const result = await apiClient.login({
      email: formData.email,
      password: formData.password,
      captcha: formData.captcha
    })

    console.log('管理员登录结果:', result)
    console.log('响应类型:', typeof result)
    console.log('响应结构:', JSON.stringify(result, null, 2))

    console.log('登录响应:', result)

    // 检查是否为管理员（API客户端已经提取了data字段）
    // is_admin可能是1或true
    if (result && (result.is_admin === 1 || result.is_admin === true)) {
      message.success('管理员登录成功')

      // 使用正确的token字段（auth_data）
      const authToken = result.auth_data
      console.log('管理员token:', authToken)

      // 存储管理员token（使用专门的存储字段，避免与用户token冲突）
      localStorage.setItem('admin_authorization', authToken)

      // 设置管理员API客户端的token
      apiClient.setAdminAuthToken(authToken)

      console.log('准备跳转到管理后台...')

      // 延迟跳转，让用户看到成功信息
      setTimeout(() => {
        console.log('开始跳转到管理员仪表盘')
        router.push('/admin/dashboard')
      }, 1000)
    } else if (result && result.auth_data && !result.is_admin) {
      message.error('此账号不是管理员账号')
    } else {
      console.log('登录响应格式异常:', result)
      message.error('登录失败：响应格式异常')
    }
  } catch (error: any) {
    console.error('登录失败:', error)
    message.error(error.response?.data?.message || '登录失败')
    
    // 如果需要验证码，显示验证码
    if (error.response?.status === 422) {
      showCaptcha.value = true
      refreshCaptcha()
    }
  } finally {
    loading.value = false
  }
}

// 返回用户登录
const goToUserLogin = () => {
  router.push('/login')
}

onMounted(() => {
  // 检查管理员是否已登录
  const adminToken = localStorage.getItem('admin_authorization')
  if (adminToken) {
    // 如果已有管理员token，直接跳转到管理后台
    router.push('/admin')
  }
})
</script>

<style scoped>
/* 主容器 - 深色专业主题 */
.admin-login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
  overflow: hidden;
}

/* 背景装饰 */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.grid-pattern {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
  animation: gridMove 20s linear infinite;
}

@keyframes gridMove {
  0% { transform: translate(0, 0); }
  100% { transform: translate(50px, 50px); }
}

/* 浮动装饰形状 */
.floating-shapes {
  position: absolute;
  width: 100%;
  height: 100%;
}

.shape {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
  animation: float 6s ease-in-out infinite;
}

.shape-1 {
  width: 80px;
  height: 80px;
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}

.shape-2 {
  width: 120px;
  height: 120px;
  top: 60%;
  right: 15%;
  animation-delay: 2s;
}

.shape-3 {
  width: 60px;
  height: 60px;
  bottom: 30%;
  left: 20%;
  animation-delay: 4s;
}

.shape-4 {
  width: 100px;
  height: 100px;
  top: 10%;
  right: 30%;
  animation-delay: 1s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

/* 主登录卡片 */
.admin-login-card {
  width: 100%;
  max-width: 480px;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  padding: 48px;
  position: relative;
  box-shadow:
    0 32px 64px rgba(0, 0, 0, 0.3),
    0 16px 32px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  animation: cardAppear 0.8s ease-out;
}

@keyframes cardAppear {
  0% {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 安全徽章 */
.security-badge {
  position: absolute;
  top: -12px;
  right: 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  animation: badgePulse 2s ease-in-out infinite;
}

@keyframes badgePulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.badge-icon {
  display: flex;
  align-items: center;
}

/* 管理员头部 */
.admin-header {
  text-align: center;
  margin-bottom: 40px;
}

.admin-icon-container {
  position: relative;
  display: inline-block;
  margin-bottom: 24px;
}

.admin-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  color: white;
  box-shadow:
    0 12px 32px rgba(102, 126, 234, 0.4),
    0 6px 16px rgba(118, 75, 162, 0.3);
  position: relative;
  animation: iconGlow 3s ease-in-out infinite;
}

@keyframes iconGlow {
  0%, 100% { box-shadow: 0 12px 32px rgba(102, 126, 234, 0.4), 0 6px 16px rgba(118, 75, 162, 0.3); }
  50% { box-shadow: 0 16px 40px rgba(102, 126, 234, 0.6), 0 8px 20px rgba(118, 75, 162, 0.5); }
}

.admin-crown {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 12px rgba(251, 191, 36, 0.4);
  animation: crownRotate 4s linear infinite;
}

@keyframes crownRotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.admin-title {
  margin: 0 0 16px 0;
}

.title-main {
  display: block;
  font-size: 32px;
  font-weight: 800;
  background: linear-gradient(135deg, #ffffff, #e5e7eb);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 4px;
  letter-spacing: -0.5px;
}

.title-sub {
  display: block;
  font-size: 14px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
  letter-spacing: 2px;
}

.admin-subtitle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
  font-size: 16px;
  font-weight: 500;
}

.subtitle-line {
  width: 40px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
}

/* 表单容器 */
.form-container {
  margin-bottom: 32px;
  width: 100%;
}

.admin-form {
  margin-bottom: 24px;
  width: 100%;
}

.form-item {
  margin-bottom: 24px;
  width: 100%;
}

/* 输入框包装器 */
.input-wrapper {
  position: relative;
  width: 100%;
}

.input-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-weight: 500;
}

.input-label svg {
  color: rgba(255, 255, 255, 0.6);
}

/* 管理员输入框 */
.admin-input {
  height: 56px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(10px);
}

/* 输入框宽度优化 */
.admin-input {
  width: 100% !important;
  max-width: 100% !important;
}

.form-item :deep(.n-form-item-blank) {
  width: 100% !important;
}

.admin-input:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.25);
  transform: translateY(-1px);
}

.admin-input:focus-within {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(102, 126, 234, 0.6);
  box-shadow:
    0 0 0 3px rgba(102, 126, 234, 0.2),
    0 8px 24px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.input-icon {
  display: flex;
  align-items: center;
  color: rgba(255, 255, 255, 0.6);
  transition: color 0.3s ease;
}

.admin-input:focus-within .input-icon {
  color: rgba(102, 126, 234, 0.8);
}

/* 输入框内部样式覆盖 */
.admin-input :deep(.n-input__input-el) {
  color: rgba(255, 255, 255, 0.9) !important;
  font-weight: 500;
}

.admin-input :deep(.n-input__input-el::placeholder) {
  color: rgba(255, 255, 255, 0.4) !important;
}

/* 验证码容器 */
.captcha-container {
  display: flex;
  gap: 12px;
  align-items: center;
}

.captcha-input {
  flex: 1;
}

.captcha-image-container {
  position: relative;
  cursor: pointer;
  border-radius: 12px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  transition: all 0.3s ease;
}

.captcha-image-container:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.25);
  transform: translateY(-1px);
}

.captcha-image {
  width: 120px;
  height: 56px;
  display: block;
  object-fit: cover;
}

.captcha-refresh {
  position: absolute;
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.captcha-image-container:hover .captcha-refresh {
  opacity: 1;
}

/* 登录按钮 */
.login-button-item {
  margin-top: 32px;
}

.admin-login-btn {
  height: 56px;
  border-radius: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-weight: 600;
  font-size: 16px;
  position: relative;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow:
    0 6px 24px rgba(102, 126, 234, 0.4),
    0 3px 12px rgba(118, 75, 162, 0.3);
}

.admin-login-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.6s ease;
}

.admin-login-btn:hover::before {
  left: 100%;
}

.admin-login-btn:hover {
  transform: translateY(-2px) scale(1.01);
  box-shadow:
    0 8px 32px rgba(102, 126, 234, 0.5),
    0 4px 16px rgba(118, 75, 162, 0.4);
}

.admin-login-btn:active {
  transform: translateY(-1px) scale(1.01);
}

.login-icon {
  display: flex;
  align-items: center;
  margin-right: 8px;
}

.login-text {
  font-weight: 700;
  letter-spacing: 0.5px;
}

/* 安全提示 */
.security-notice {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 24px 0;
  padding: 12px 16px;
  background: rgba(251, 191, 36, 0.1);
  border: 1px solid rgba(251, 191, 36, 0.2);
  border-radius: 12px;
  color: rgba(251, 191, 36, 0.9);
  font-size: 14px;
}

.notice-icon {
  display: flex;
  align-items: center;
  color: rgba(251, 191, 36, 0.8);
}

/* 返回用户登录 */
.back-to-user {
  text-align: center;
  margin: 24px 0;
}

.back-button {
  color: rgba(255, 255, 255, 0.8) !important;
  background: rgba(255, 255, 255, 0.08) !important;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  transition: all 0.3s ease;
  padding: 12px 20px;
  border-radius: 12px;
  font-weight: 500;
}

.back-button:hover {
  color: rgba(255, 255, 255, 1) !important;
  background: rgba(255, 255, 255, 0.15) !important;
  border-color: rgba(255, 255, 255, 0.3) !important;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

/* 底部信息 */
.footer-info {
  text-align: center;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.version-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 8px;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 600;
}

.version-badge {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
}

.copyright {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
}

/* 状态指示器 */
.status-indicators {
  position: absolute;
  bottom: 24px;
  left: 24px;
  display: flex;
  gap: 16px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: statusPulse 2s ease-in-out infinite;
}

.status-online {
  background: #10b981;
}

.status-secure {
  background: #3b82f6;
}

@keyframes statusPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-login-container {
    padding: 16px;
  }

  .admin-login-card {
    max-width: 100%;
    padding: 32px 24px;
    margin: 0 auto;
  }

  .admin-icon {
    width: 64px;
    height: 64px;
  }

  .admin-crown {
    width: 24px;
    height: 24px;
    top: -6px;
    right: -6px;
  }

  .title-main {
    font-size: 28px;
  }

  .admin-input {
    height: 52px;
  }

  .admin-login-btn {
    height: 52px;
  }

  .status-indicators {
    position: relative;
    bottom: auto;
    left: auto;
    justify-content: center;
    margin-top: 16px;
  }

  .floating-shapes {
    display: none;
  }
}

@media (max-width: 480px) {
  .admin-login-card {
    padding: 24px 20px;
  }

  .title-main {
    font-size: 24px;
  }

  .admin-subtitle {
    flex-direction: column;
    gap: 8px;
  }

  .subtitle-line {
    width: 60px;
  }

  .captcha-image {
    width: 100px;
    height: 52px;
  }
}

/* 深色主题优化 */
@media (prefers-color-scheme: dark) {
  .admin-login-container {
    background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%);
  }
}

/* 减少动画模式 */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }

  .floating-shapes {
    display: none;
  }
}
</style>
