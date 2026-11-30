<template>
  <div class="html-template-editor">
    <!-- 模式切换标签页 -->
    <n-tabs v-model:value="currentMode" type="line" class="editor-tabs">
      <n-tab-pane name="template" tab="模板库">
        <div class="template-library">
          <div class="template-grid">
            <div
              v-for="template in templates"
              :key="template.id"
              class="template-card"
              @click="applyTemplate(template)"
            >
              <div class="template-preview" v-html="template.preview"></div>
              <div class="template-info">
                <h4>{{ template.name }}</h4>
                <p>{{ template.description }}</p>
                <n-tag :type="template.category === 'premium' ? 'warning' : 'info'" size="small">
                  {{ template.categoryName }}
                </n-tag>
              </div>
            </div>
          </div>
        </div>
      </n-tab-pane>

      <n-tab-pane name="visual" tab="可视化编辑">
        <div class="visual-editor">
          <div class="editor-toolbar">
            <n-button-group>
              <n-button size="small" @click="insertElement('title')">
                📝 标题
              </n-button>
              <n-button size="small" @click="insertElement('list')">
                📋 列表
              </n-button>
              <n-button size="small" @click="insertElement('badge')">
                🏷️ 标签
              </n-button>
              <n-button size="small" @click="insertElement('button')">
                🔘 按钮
              </n-button>
            </n-button-group>
          </div>
          <div class="visual-content">
            <textarea
              ref="visualTextarea"
              v-model="htmlContent"
              class="visual-textarea"
              placeholder="在这里编辑内容，或使用上方工具栏插入元素..."
            ></textarea>
          </div>
        </div>
      </n-tab-pane>

      <n-tab-pane name="code" tab="源码编辑">
        <div class="code-editor">
          <textarea
            v-model="htmlContent"
            class="code-textarea"
            placeholder="在这里输入HTML代码..."
            spellcheck="false"
          ></textarea>
        </div>
      </n-tab-pane>
    </n-tabs>




  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useMessage } from '@/composables/useToast'

// Props & Emits
interface Props {
  modelValue: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: ''
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

// 响应式数据
const message = useMessage()
const currentMode = ref('template')
const htmlContent = ref(props.modelValue)
const visualTextarea = ref<HTMLTextAreaElement>()

// 模板数据
const templates = ref([
  {
    id: 1,
    name: '基础套餐',
    description: '简洁清晰的基础套餐描述',
    category: 'basic',
    categoryName: '基础',
    preview: '<div style="padding: 12px; border: 1px solid #e0e0e0; border-radius: 8px;"><h3>基础套餐</h3><p>适合个人用户</p></div>',
    content: `<div style="padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; color: white; margin: 10px 0;">
  <h3 style="margin: 0 0 15px 0; font-size: 24px; font-weight: bold;">🚀 基础套餐</h3>
  <p style="margin: 0 0 15px 0; opacity: 0.9;">适合个人用户的经济实惠选择</p>
  <ul style="margin: 0; padding-left: 20px; list-style: none;">
    <li style="margin: 8px 0;">✅ 高速稳定连接</li>
    <li style="margin: 8px 0;">✅ 24/7 技术支持</li>
    <li style="margin: 8px 0;">✅ 多设备同时使用</li>
  </ul>
</div>`
  },
  {
    id: 2,
    name: '高级套餐',
    description: '功能丰富的高级套餐模板',
    category: 'premium',
    categoryName: '高级',
    preview: '<div style="padding: 12px; border: 2px solid #ffd700; border-radius: 8px; background: #fff9e6;"><h3>⭐ 高级套餐</h3><p>专业用户首选</p></div>',
    content: `<div style="padding: 25px; background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); border-radius: 15px; border: 2px solid #ff9a56; margin: 10px 0;">
  <div style="text-align: center; margin-bottom: 20px;">
    <h3 style="margin: 0; font-size: 28px; color: #d63384; font-weight: bold;">⭐ 高级套餐 ⭐</h3>
    <p style="margin: 10px 0 0 0; font-size: 16px; color: #6f42c1;">专业用户的完美选择</p>
  </div>
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0;">
    <div style="background: rgba(255,255,255,0.8); padding: 15px; border-radius: 10px;">
      <h4 style="margin: 0 0 10px 0; color: #495057;">🚀 性能特性</h4>
      <ul style="margin: 0; padding-left: 15px; color: #6c757d;">
        <li>超高速连接</li>
        <li>无限制流量</li>
        <li>全球节点</li>
      </ul>
    </div>
    <div style="background: rgba(255,255,255,0.8); padding: 15px; border-radius: 10px;">
      <h4 style="margin: 0 0 10px 0; color: #495057;">🛡️ 安全保障</h4>
      <ul style="margin: 0; padding-left: 15px; color: #6c757d;">
        <li>军用级加密</li>
        <li>零日志政策</li>
        <li>DNS防泄漏</li>
      </ul>
    </div>
  </div>
</div>`
  },
  {
    id: 3,
    name: '流媒体解锁套餐',
    description: '专为流媒体解锁优化的套餐模板',
    category: 'special',
    categoryName: '特色',
    preview: '<div style="padding: 12px; border: 1px solid #e0e0e0; border-radius: 8px;"><h3>🎬 流媒体解锁</h3><p>Netflix、Disney+等</p></div>',
    content: `<div style="padding: 25px; background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); border-radius: 15px; color: white; margin: 10px 0; box-shadow: 0 8px 32px rgba(255, 107, 107, 0.3);">
  <div style="text-align: center; margin-bottom: 25px;">
    <h3 style="margin: 0 0 10px 0; font-size: 28px; font-weight: bold;">🎬 流媒体解锁套餐</h3>
    <p style="margin: 0; font-size: 16px; opacity: 0.95;">畅享全球优质内容，解锁所有热门流媒体平台</p>
  </div>

  <div style="background: rgba(255, 255, 255, 0.1); border-radius: 12px; padding: 20px; margin: 20px 0;">
    <h4 style="margin: 0 0 15px 0; font-size: 20px; text-align: center;">🌟 支持平台</h4>
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
      <div style="background: rgba(255, 255, 255, 0.1); padding: 12px; border-radius: 8px; text-align: center;">
        <div style="font-size: 24px; margin-bottom: 5px;">🎥</div>
        <div style="font-weight: bold;">Netflix</div>
        <div style="font-size: 12px; opacity: 0.8;">全区域解锁</div>
      </div>
      <div style="background: rgba(255, 255, 255, 0.1); padding: 12px; border-radius: 8px; text-align: center;">
        <div style="font-size: 24px; margin-bottom: 5px;">🏰</div>
        <div style="font-weight: bold;">Disney+</div>
        <div style="font-size: 12px; opacity: 0.8;">独家内容</div>
      </div>
      <div style="background: rgba(255, 255, 255, 0.1); padding: 12px; border-radius: 8px; text-align: center;">
        <div style="font-size: 24px; margin-bottom: 5px;">📺</div>
        <div style="font-weight: bold;">HBO Max</div>
        <div style="font-size: 12px; opacity: 0.8;">热门剧集</div>
      </div>
      <div style="background: rgba(255, 255, 255, 0.1); padding: 12px; border-radius: 8px; text-align: center;">
        <div style="font-size: 24px; margin-bottom: 5px;">🎵</div>
        <div style="font-weight: bold;">Spotify</div>
        <div style="font-size: 12px; opacity: 0.8;">音乐无界</div>
      </div>
    </div>
  </div>

  <div style="margin: 20px 0;">
    <h4 style="margin: 0 0 15px 0; font-size: 18px;">✨ 套餐特色</h4>
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 16px;">🚀</span>
        <span>4K超清画质</span>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 16px;">⚡</span>
        <span>零缓冲播放</span>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 16px;">🌍</span>
        <span>全球节点覆盖</span>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 16px;">🔄</span>
        <span>智能线路切换</span>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 16px;">📱</span>
        <span>多设备同步</span>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 16px;">🛡️</span>
        <span>隐私保护</span>
      </div>
    </div>
  </div>

  <div style="background: rgba(255, 255, 255, 0.15); border-radius: 10px; padding: 15px; margin-top: 20px; text-align: center;">
    <div style="font-size: 14px; opacity: 0.9;">
      💡 <strong>温馨提示：</strong>本套餐专为流媒体观看优化，提供稳定的解锁服务和极速的播放体验
    </div>
  </div>
</div>`
  },
  {
    id: 4,
    name: '促销套餐',
    description: '醒目的促销活动模板',
    category: 'promotion',
    categoryName: '促销',
    preview: '<div style="padding: 12px; background: #ff4757; color: white; border-radius: 8px;"><h3>🔥 限时优惠</h3><p>立即购买享受折扣</p></div>',
    content: `<div style="padding: 20px; background: linear-gradient(45deg, #ff4757, #ff3742); border-radius: 12px; color: white; margin: 10px 0; position: relative; overflow: hidden;">
  <div style="position: absolute; top: -10px; right: -10px; background: #ffa502; color: white; padding: 5px 15px; border-radius: 20px; font-weight: bold; transform: rotate(15deg);">
    限时优惠
  </div>
  <h3 style="margin: 0 0 15px 0; font-size: 26px; font-weight: bold;">🔥 特价套餐</h3>
  <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 8px; margin: 15px 0;">
    <p style="margin: 0; font-size: 18px; text-align: center;">
      <span style="text-decoration: line-through; opacity: 0.7;">原价 ¥99</span>
      <span style="font-size: 24px; font-weight: bold; margin-left: 10px;">现价 ¥59</span>
    </p>
  </div>
  <p style="margin: 15px 0; text-align: center; font-size: 14px; opacity: 0.9;">
    ⏰ 活动截止时间：2024年12月31日
  </p>
</div>`
  },
  {
    id: 4,
    name: '企业套餐',
    description: '专业的企业级套餐模板',
    category: 'enterprise',
    categoryName: '企业',
    preview: '<div style="padding: 12px; border: 1px solid #2c3e50; border-radius: 8px;"><h3>🏢 企业套餐</h3><p>为企业量身定制</p></div>',
    content: `<div style="padding: 30px; background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%); border-radius: 15px; color: white; margin: 10px 0;">
  <div style="text-align: center; margin-bottom: 25px;">
    <h3 style="margin: 0; font-size: 30px; font-weight: bold;">🏢 企业解决方案</h3>
    <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">为您的企业提供专业级网络服务</p>
  </div>
  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 25px 0;">
    <div style="text-align: center; padding: 20px; background: rgba(255,255,255,0.1); border-radius: 10px;">
      <div style="font-size: 32px; margin-bottom: 10px;">📊</div>
      <h4 style="margin: 0 0 8px 0;">数据分析</h4>
      <p style="margin: 0; font-size: 14px; opacity: 0.8;">详细的使用统计</p>
    </div>
    <div style="text-align: center; padding: 20px; background: rgba(255,255,255,0.1); border-radius: 10px;">
      <div style="font-size: 32px; margin-bottom: 10px;">🔒</div>
      <h4 style="margin: 0 0 8px 0;">企业安全</h4>
      <p style="margin: 0; font-size: 14px; opacity: 0.8;">银行级安全保护</p>
    </div>
    <div style="text-align: center; padding: 20px; background: rgba(255,255,255,0.1); border-radius: 10px;">
      <div style="font-size: 32px; margin-bottom: 10px;">🎯</div>
      <h4 style="margin: 0 0 8px 0;">定制服务</h4>
      <p style="margin: 0; font-size: 14px; opacity: 0.8;">专属客户经理</p>
    </div>
  </div>
</div>`
  },
  {
    id: 6,
    name: '试用套餐',
    description: '吸引用户试用的模板',
    category: 'trial',
    categoryName: '试用',
    preview: '<div style="padding: 12px; border: 2px dashed #52c41a; border-radius: 8px;"><h3>🎁 免费试用</h3><p>零风险体验</p></div>',
    content: `<div style="padding: 25px; background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%); border-radius: 15px; color: white; margin: 10px 0; border: 3px dashed rgba(255,255,255,0.3);">
  <div style="text-align: center;">
    <h3 style="margin: 0 0 15px 0; font-size: 28px; font-weight: bold;">🎁 免费试用套餐</h3>
    <p style="margin: 0 0 20px 0; font-size: 18px; opacity: 0.9;">零风险体验我们的优质服务</p>
    <div style="background: rgba(255,255,255,0.2); padding: 20px; border-radius: 12px; margin: 20px 0;">
      <h4 style="margin: 0 0 15px 0; font-size: 20px;">试用包含：</h4>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; text-align: left;">
        <div>✅ 7天免费使用</div>
        <div>✅ 完整功能体验</div>
        <div>✅ 技术支持服务</div>
        <div>✅ 无需信用卡</div>
      </div>
    </div>
    <p style="margin: 15px 0 0 0; font-size: 14px; opacity: 0.8;">
      试用期结束后可随时升级到付费套餐
    </p>
  </div>
</div>`
  }
])

// 监听外部值变化
watch(() => props.modelValue, (newVal) => {
  htmlContent.value = newVal
}, { immediate: true })

// 监听内容变化
watch(htmlContent, (newVal) => {
  emit('update:modelValue', newVal)
})

// 方法
const applyTemplate = (template: any) => {
  htmlContent.value = template.content
  currentMode.value = 'visual'
  message.success(`已应用模板：${template.name}`)
}

const insertElement = (type: string) => {
  const elements = {
    title: '<h3 style="color: #333; margin: 15px 0;">标题文本</h3>',
    list: `<ul style="margin: 15px 0; padding-left: 20px;">
  <li>列表项 1</li>
  <li>列表项 2</li>
  <li>列表项 3</li>
</ul>`,
    badge: '<span style="background: #1890ff; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;">标签</span>',
    button: '<button style="background: #1890ff; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">按钮</button>'
  }

  const element = elements[type as keyof typeof elements]
  if (element) {
    htmlContent.value += '\n' + element
    message.success(`已插入${type === 'title' ? '标题' : type === 'list' ? '列表' : type === 'badge' ? '标签' : '按钮'}元素`)
  }
}



</script>

<style scoped>
.html-template-editor {
  display: flex;
  flex-direction: column;
  height: 600px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.editor-tabs {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.template-library {
  padding: 16px;
  height: 100%;
  min-height: 450px;
  overflow-y: auto;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.template-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.template-card:hover {
  border-color: #1890ff;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
}

.template-preview {
  height: 120px;
  overflow: hidden;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.template-info {
  padding: 12px;
}

.template-info h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
}

.template-info p {
  margin: 0 0 8px 0;
  font-size: 12px;
  color: #666;
}

.visual-editor,
.code-editor {
  height: 400px;
  display: flex;
  flex-direction: column;
}

.editor-toolbar {
  padding: 12px;
  border-bottom: 1px solid #e0e0e0;
}

.visual-content {
  flex: 1;
  padding: 12px;
}

.visual-textarea,
.code-textarea {
  width: 100%;
  height: 100%;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 12px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 14px;
  resize: none;
  outline: none;
}

.code-textarea {
  background: #f8f9fa;
  color: #333;
}

.preview-panel {
  border-top: 1px solid #e0e0e0;
  height: 200px;
  display: flex;
  flex-direction: column;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #e0e0e0;
}

.preview-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.preview-content {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  background: white;
}


</style>
