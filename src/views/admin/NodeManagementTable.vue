<template>
  <div class="node-management">
    <!-- 操作栏 -->
    <div class="action-bar">
      <div class="action-left">
        <n-button 
          v-if="!sortMode"
          type="default" 
          @click="enterSortMode"
          style="margin-right: 8px"
        >
          编辑排序
        </n-button>
        <n-button 
          v-if="sortMode"
          type="primary" 
          @click="saveSortOrder"
          :loading="sortSaving"
          style="margin-right: 8px"
        >
          保存排序
        </n-button>
        <n-button 
          v-if="sortMode"
          @click="cancelSortMode"
          style="margin-right: 8px"
        >
          取消
        </n-button>
        <n-button 
          v-if="!sortMode"
          type="primary" 
          @click="showCreateModal"
        >
          <template #icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </template>
          添加节点
        </n-button>
        <n-button @click="refreshNodes" :loading="loading">
          <template #icon>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="23 4 23 10 17 10"></polyline>
              <polyline points="1 20 1 14 7 14"></polyline>
              <path d="m3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
            </svg>
          </template>
          刷新
        </n-button>
      </div>
      <div class="action-right">
        <n-input
          v-model:value="searchKeyword"
          placeholder="搜索节点名称..."
          clearable
          style="width: 250px"
        >
          <template #prefix>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
          </template>
        </n-input>
      </div>
    </div>

    <!-- 节点表格 -->
    <div class="table-container">
      <n-spin :show="loading">
        <!-- 排序模式表格 -->
        <div v-if="sortMode" class="sort-table-container">
          <table class="sort-table">
            <thead>
              <tr>
                <th width="100">排序</th>
                <th width="150">节点ID</th>
                <th>节点</th>
              </tr>
            </thead>
            <draggable
              v-model="nodes"
              item-key="id"
              @end="onDragEnd"
              tag="tbody"
              handle=".drag-handle"
            >
              <template #item="{ element: node }">
                <tr :class="{ 'child-node': node.parent_id, 'node-disabled': !node.show }">
                  <td class="sort-drag-column">
                    <div class="drag-handle">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="3" y1="6" x2="21" y2="6"></line>
                        <line x1="3" y1="12" x2="21" y2="12"></line>
                        <line x1="3" y1="18" x2="21" y2="18"></line>
                      </svg>
                    </div>
                  </td>
                  <td class="sort-id-column">
                    <component :is="getNodeTypeTag(node.type, node.parent_id ? `${node.id} => ${node.parent_id}` : node.id.toString())" />
                  </td>
                  <td class="sort-name-column">
                    <span>{{ node.name }}</span>
                  </td>
                </tr>
              </template>
            </draggable>
          </table>
        </div>

        <!-- 正常模式数据表格 -->
        <n-data-table
          v-if="!sortMode"
          :columns="tableColumns"
          :data="filteredNodes"
          :pagination="false"
          :scroll-x="1300"
          :row-class-name="(row) => row.parent_id ? 'child-node' : ''"
        />

        <!-- 空状态 -->
        <div v-if="!loading && filteredNodes.length === 0" class="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <h3>暂无节点</h3>
          <p>{{ searchKeyword ? '没有找到匹配的节点' : '还没有添加任何节点' }}</p>
          <n-button v-if="!searchKeyword" type="primary" @click="showCreateModal">
            添加第一个节点
          </n-button>
        </div>
      </n-spin>
    </div>

    <!-- 节点类型选择模态框 -->
    <n-modal
      v-model:show="showTypeModal"
      title="选择节点类型"
      preset="card"
      style="width: 500px"
      :mask-closable="false"
    >
      <div class="node-type-grid">
        <div
          v-for="option in nodeTypeOptions"
          :key="option.value"
          class="node-type-card"
          @click="selectNodeType(option.value)"
        >
          <div class="type-icon">
            <component :is="getNodeTypeTag(option.value, option.label)" />
          </div>
          <div class="type-info">
            <h4>{{ option.label }}</h4>
            <p>{{ getNodeTypeDescription(option.value) }}</p>
          </div>
        </div>
      </div>
    </n-modal>

    <!-- 创建/编辑节点模态框 -->
    <n-modal
      v-model:show="showModal"
      :title="editingNode ? '编辑节点' : '创建节点'"
      preset="card"
      style="width: 600px"
      :mask-closable="false"
    >
      <n-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-placement="left"
        label-width="120px"
      >
        <!-- 节点类型显示/选择 -->
        <n-form-item label="节点类型" path="type">
          <!-- 创建模式：显示已选择的类型 -->
          <div v-if="!editingNode" class="selected-type-display">
            <component :is="getNodeTypeTag(formData.type, getNodeTypeLabel(formData.type))" />
            <span class="type-change-hint">（创建后不可修改）</span>
          </div>
          <!-- 编辑模式：允许修改类型 -->
          <n-select
            v-else
            v-model:value="formData.type"
            :options="nodeTypeOptions"
            @update:value="onNodeTypeChange"
          />
        </n-form-item>

        <n-form-item label="节点名称" path="name">
          <n-input
            v-model:value="formData.name"
            placeholder="请输入节点名称"
            style="width: 100%"
          />
        </n-form-item>

        <n-form-item label="服务器地址" path="host">
          <n-input
            v-model:value="formData.host"
            placeholder="请输入服务器地址"
            style="width: 100%"
          />
        </n-form-item>

        <div style="display: flex; gap: 12px;">
          <n-form-item label="连接端口" path="port" style="flex: 1;">
            <n-input
              v-model:value="formData.port"
              placeholder="用户连接端口"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="服务端口" path="server_port" style="flex: 1;">
            <n-input
              v-model:value="formData.server_port"
              placeholder="非NAT同连接端口"
              style="width: 100%"
            />
          </n-form-item>
        </div>
        
        <n-form-item label="是否显示" path="show">
          <n-switch v-model:value="formData.show" />
        </n-form-item>

        <n-form-item label="节点标签" path="tags">
          <n-select
            v-model:value="formData.tags"
            multiple
            tag
            filterable
            :options="[]"
            placeholder="输入后回车添加标签"
            style="width: 100%"
          />
        </n-form-item>

        <n-form-item label="权限组" path="group_id" :rule="{ required: true, message: '请选择权限组', trigger: 'change' }">
          <n-select
            v-model:value="formData.group_id"
            multiple
            :options="groupOptions"
            placeholder="请选择权限组"
            style="width: 100%"
          />
        </n-form-item>

        <n-form-item label="路由组" path="route_id">
          <n-select
            v-model:value="formData.route_id"
            multiple
            :options="routeOptions"
            placeholder="选择路由组"
            style="width: 100%"
          />
        </n-form-item>

        <n-form-item label="父节点" path="parent_id">
          <n-select
            v-model:value="formData.parent_id"
            :options="parentNodeOptions as any"
            placeholder="选择父节点（可选）"
            clearable
            style="width: 100%"
          />
          <template #suffix>
            <n-tooltip trigger="hover">
              <template #trigger>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M9,9h0a3,3,0,0,1,6,0c0,2-3,3-3,3"></path>
                  <path d="M12,17h0"></path>
                </svg>
              </template>
              <div style="max-width: 300px;">
                <p>父节点用于建立节点层级关系，子节点会继承父节点的部分配置。</p>
                <p>详细说明请参考：<a href="https://docs.v2board.com/use/node.html#父节点与子节点关系" target="_blank">V2Board文档</a></p>
              </div>
            </n-tooltip>
          </template>
        </n-form-item>

        <!-- 协议特定字段 -->
        <template v-if="formData.type === 'shadowsocks'">
          <n-form-item label="加密方式" path="cipher">
            <n-select
              v-model:value="formData.cipher"
              :options="[
                { label: 'chacha20-ietf-poly1305', value: 'chacha20-ietf-poly1305' },
                { label: 'aes-256-gcm', value: 'aes-256-gcm' },
                { label: 'aes-128-gcm', value: 'aes-128-gcm' }
              ]"
              placeholder="选择加密方式"
              style="width: 100%"
            />
          </n-form-item>
        </template>

        <template v-if="formData.type === 'vmess'">
          <n-form-item label="TLS" path="tls">
            <n-select
              v-model:value="formData.tls"
              :options="[
                { label: '不支持', value: 0 },
                { label: '支持', value: 1 }
              ]"
              placeholder="是否支持TLS"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item path="network">
            <template #label>
              传输协议
              <n-button
                text
                type="primary"
                size="small"
                @click="showNetworkSettings = true"
                :disabled="!formData.network"
                style="margin-left: 8px; text-decoration: underline;"
              >
                <template #icon>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                  </svg>
                </template>
                编辑配置
              </n-button>
            </template>
            <n-select
              v-model:value="formData.network"
              :options="[
                { label: 'TCP', value: 'tcp' },
                { label: 'WebSocket', value: 'ws' },
                { label: 'gRPC', value: 'grpc' },
                { label: 'mKCP', value: 'kcp' },
                { label: 'HTTPUpgrade', value: 'httpupgrade' },
                { label: 'XHTTP', value: 'xhttp' }
              ]"
              placeholder="选择传输协议"
              style="width: 100%;"
              @update:value="onNetworkChange"
            />
          </n-form-item>

          <!-- 传输协议配置模态框 -->
          <n-modal
            v-model:show="showNetworkSettings"
            preset="dialog"
            title="编辑协议配置"
            style="width: 600px;"
          >
            <div style="margin: 16px 0;">
              <n-alert type="info" style="margin-bottom: 16px;">
                协议详细配置
                <n-button text tag="a" href="https://www.v2ray.com/chapter_02/05_transport.html" target="_blank">
                  参考文档
                </n-button>
              </n-alert>
              <n-input
                v-model:value="formData.networkSettings"
                type="textarea"
                :rows="12"
                :placeholder="getNetworkTemplate(formData.network)"
                style="font-family: 'Courier New', monospace;"
              />
            </div>
            <template #action>
              <n-button @click="showNetworkSettings = false">取消</n-button>
              <n-button type="primary" @click="showNetworkSettings = false">确定</n-button>
            </template>
          </n-modal>
        </template>

        <!-- Trojan协议特定字段 -->
        <template v-if="formData.type === 'trojan'">
          <n-form-item label="服务器名称指示(SNI)" path="server_name">
            <n-input
              v-model:value="formData.server_name"
              placeholder="当节点地址与证书不一致时用于证书验证"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="允许不安全" path="allow_insecure">
            <n-select
              v-model:value="formData.allow_insecure"
              :options="[
                { label: '否', value: 0 },
                { label: '是', value: 1 }
              ]"
              placeholder="使用自签名证书需要允许不安全，用户才可以连接"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item path="network">
            <template #label>
              传输协议
              <n-button
                text
                type="primary"
                size="small"
                @click="showTrojanNetworkSettings = true"
                :disabled="!formData.network"
                style="margin-left: 8px; text-decoration: underline;"
              >
                <template #icon>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                  </svg>
                </template>
                编辑配置
              </n-button>
            </template>
            <n-select
              v-model:value="formData.network"
              :options="[
                { label: 'TCP', value: 'tcp' },
                { label: 'WebSocket', value: 'ws' },
                { label: 'gRPC', value: 'grpc' }
              ]"
              placeholder="选择传输协议"
              style="width: 100%;"
              @update:value="onTrojanNetworkChange"
            />
          </n-form-item>

          <!-- Trojan传输协议配置模态框 -->
          <n-modal
            v-model:show="showTrojanNetworkSettings"
            preset="dialog"
            title="编辑协议配置"
            style="width: 600px;"
          >
            <div style="margin: 16px 0;">
              <n-alert type="info" style="margin-bottom: 16px;">
                协议详细配置
                <n-button text tag="a" href="https://www.v2ray.com/chapter_02/05_transport.html" target="_blank">
                  参考文档
                </n-button>
              </n-alert>
              <n-input
                v-model:value="formData.network_settings"
                type="textarea"
                :rows="12"
                :placeholder="getTrojanNetworkTemplate(formData.network)"
                style="font-family: 'Courier New', monospace;"
              />
            </div>
            <template #action>
              <n-button @click="showTrojanNetworkSettings = false">取消</n-button>
              <n-button type="primary" @click="showTrojanNetworkSettings = false">确定</n-button>
            </template>
          </n-modal>
        </template>

        <!-- VLESS协议特定字段 -->
        <template v-if="formData.type === 'vless'">
          <n-form-item path="tls">
            <template #label>
              安全性
              <n-button
                v-if="parseInt(formData.tls) !== 0"
                text
                type="primary"
                size="small"
                @click="openVlessTlsSettings"
                style="margin-left: 8px; text-decoration: underline;"
              >
                <template #icon>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                  </svg>
                </template>
                编辑配置
              </n-button>
            </template>
            <n-select
              v-model:value="formData.tls"
              :options="[
                { label: '无', value: 0 },
                { label: 'TLS', value: 1 },
                { label: 'Reality', value: 2 }
              ]"
              placeholder="选择安全性"
              style="width: 100%;"
              @update:value="onVlessTlsChange"
            />
          </n-form-item>

          <n-form-item path="network">
            <template #label>
              传输协议
              <n-button
                text
                type="primary"
                size="small"
                @click="showVlessNetworkSettings = true"
                :disabled="!formData.network"
                style="margin-left: 8px; text-decoration: underline;"
              >
                <template #icon>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                  </svg>
                </template>
                编辑配置
              </n-button>
            </template>
            <n-select
              v-model:value="formData.network"
              :options="[
                { label: 'TCP', value: 'tcp' },
                { label: 'WebSocket', value: 'ws' },
                { label: 'gRPC', value: 'grpc' },
                { label: 'mKCP', value: 'kcp' },
                { label: 'HTTPUpgrade', value: 'httpupgrade' },
                { label: 'XHTTP', value: 'xhttp' }
              ]"
              placeholder="选择传输协议"
              style="width: 100%;"
              @update:value="onVlessNetworkChange"
            />
          </n-form-item>

          <n-form-item label="XTLS流控算法" path="flow">
            <n-select
              v-model:value="formData.flow"
              :options="[
                { label: '无', value: '' },
                ...(formData.network === 'tcp' ? [{ label: 'xtls-rprx-vision', value: 'xtls-rprx-vision' }] : [])
              ]"
              placeholder="选择XTLS流控算法"
              style="width: 100%"
            />
          </n-form-item>

          <!-- VLESS TLS配置模态框 -->
          <n-modal
            v-model:show="showVlessTlsSettings"
            preset="dialog"
            title="编辑安全性配置"
            style="width: 600px;"
          >
            <n-form>
              <!-- Server Name (SNI) -->
              <n-form-item label="Server Name(SNI)">
                <n-input
                  v-model:value="vlessTlsConfig.server_name"
                  :placeholder="parseInt(formData.tls) === 2 ? 'REALITY必填，与后端保持一致' : ''"
                />
              </n-form-item>

              <!-- Reality 特有字段 -->
              <template v-if="parseInt(formData.tls) === 2">
                <n-form-item label="Server Address">
                  <n-input
                    v-model:value="vlessTlsConfig.dest"
                    placeholder="REALITY目标地址,默认使用SNI"
                  />
                </n-form-item>

                <n-form-item label="Server Port">
                  <n-input
                    v-model:value="vlessTlsConfig.server_port"
                    placeholder="REALITY目标端口,默认443"
                  />
                </n-form-item>

                <n-form-item label="Proxy Protocol">
                  <n-select
                    v-model:value="vlessTlsConfig.xver"
                    :options="[
                      { label: '0', value: 0 },
                      { label: '1', value: 1 },
                      { label: '2', value: 2 }
                    ]"
                    placeholder="选择代理协议版本"
                  />
                </n-form-item>

                <n-form-item label="Private Key">
                  <n-input
                    v-model:value="vlessTlsConfig.private_key"
                    placeholder="留空自动生成"
                  />
                </n-form-item>

                <n-form-item label="Public Key">
                  <n-input
                    v-model:value="vlessTlsConfig.public_key"
                    placeholder="留空自动生成"
                  />
                </n-form-item>

                <n-form-item label="ShortId">
                  <n-input
                    v-model:value="vlessTlsConfig.short_id"
                    placeholder="留空自动生成"
                  />
                </n-form-item>
              </template>

              <!-- 指纹选择 -->
              <n-form-item label="FingerPrint">
                <n-select
                  v-model:value="vlessTlsConfig.fingerprint"
                  :options="[
                    { label: 'Chrome', value: 'chrome' },
                    { label: 'Firefox', value: 'firefox' },
                    { label: 'Safari', value: 'safari' },
                    { label: 'IOS', value: 'ios' },
                    { label: 'Android', value: 'android' },
                    { label: 'Edge', value: 'edge' },
                    { label: '360', value: '360' },
                    { label: 'QQ', value: 'qq' }
                  ]"
                  placeholder="TLS指纹默认Chrome"
                />
              </n-form-item>

              <!-- Allow Insecure -->
              <n-form-item label="Allow Insecure">
                <n-switch
                  v-model:value="vlessTlsConfig.allow_insecure"
                  :checked-value="1"
                  :unchecked-value="0"
                />
              </n-form-item>
            </n-form>
            <template #action>
              <n-space>
                <n-button @click="showVlessTlsSettings = false">取消</n-button>
                <n-button type="primary" @click="saveVlessTlsSettings">确定</n-button>
              </n-space>
            </template>
          </n-modal>

          <!-- VLESS传输协议配置模态框 -->
          <n-modal
            v-model:show="showVlessNetworkSettings"
            preset="dialog"
            title="编辑协议配置"
            style="width: 600px;"
          >
            <div style="margin: 16px 0;">
              <n-alert type="info" style="margin-bottom: 16px;">
                协议详细配置
                <n-button text tag="a" href="https://www.v2ray.com/chapter_02/05_transport.html" target="_blank">
                  参考文档
                </n-button>
              </n-alert>
              <n-input
                v-model:value="formData.network_settings"
                type="textarea"
                :rows="12"
                :placeholder="getVlessNetworkTemplate(formData.network)"
                style="font-family: 'Courier New', monospace;"
              />
            </div>
            <template #action>
              <n-button @click="showVlessNetworkSettings = false">取消</n-button>
              <n-button type="primary" @click="showVlessNetworkSettings = false">确定</n-button>
            </template>
          </n-modal>
        </template>

        <!-- Hysteria协议特定字段 -->
        <template v-if="formData.type === 'hysteria'">
          <n-form-item label="Hysteria版本" path="version">
            <n-select
              v-model:value="formData.version"
              :options="[
                { label: 'v1', value: 1 },
                { label: 'v2', value: 2 }
              ]"
              placeholder="选择Hysteria版本"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="允许不安全" path="insecure">
            <n-select
              v-model:value="formData.insecure"
              :options="[
                { label: '否', value: 0 },
                { label: '是', value: 1 }
              ]"
              placeholder="使用自签名证书需要允许不安全"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="服务器名称指示(SNI)" path="server_name">
            <n-input
              v-model:value="formData.server_name"
              placeholder="当节点地址与证书不一致时用于证书验证"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="混淆方式" path="obfs">
            <n-select
              v-model:value="formData.obfs"
              :options="[
                { label: '无', value: '' },
                ...(formData.version === 1 ? [{ label: 'xplus', value: 'xplus' }] : []),
                ...(formData.version === 2 ? [{ label: 'salamander', value: 'salamander' }] : [])
              ]"
              placeholder="选择混淆方式"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item
            v-if="formData.obfs && ((formData.version === 1 && formData.obfs === 'xplus') || (formData.version === 2 && formData.obfs === 'salamander'))"
            label="混淆密码"
            path="obfs_password"
          >
            <n-input
              v-model:value="formData.obfs_password"
              placeholder="留空自动生成"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="上行带宽" path="up_mbps">
            <n-input
              v-model:value="formData.up_mbps"
              placeholder="服务端发送带宽，留空或填0使用BBR"
              style="width: 100%"
            >
              <template #suffix>Mbps</template>
            </n-input>
          </n-form-item>

          <n-form-item label="下行带宽" path="down_mbps">
            <n-input
              v-model:value="formData.down_mbps"
              placeholder="服务端接收带宽，留空或填0使用BBR"
              style="width: 100%"
            >
              <template #suffix>Mbps</template>
            </n-input>
          </n-form-item>
        </template>

        <!-- TUIC协议特定字段 -->
        <template v-if="formData.type === 'tuic'">
          <n-form-item label="允许不安全" path="insecure">
            <n-select
              v-model:value="formData.insecure"
              :options="[
                { label: '否', value: 0 },
                { label: '是', value: 1 }
              ]"
              placeholder="使用自签名证书需要允许不安全"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="禁用SNI" path="disable_sni">
            <n-select
              v-model:value="formData.disable_sni"
              :options="[
                { label: '否', value: 0 },
                { label: '是', value: 1 }
              ]"
              placeholder="是否禁用服务器名称指示"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item
            v-if="formData.disable_sni === 0"
            label="服务器名称指示(SNI)"
            path="server_name"
          >
            <n-input
              v-model:value="formData.server_name"
              placeholder="当节点地址与证书不一致时用于证书验证"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="数据包中继模式" path="udp_relay_mode">
            <n-select
              v-model:value="formData.udp_relay_mode"
              :options="[
                { label: 'native', value: 'native' },
                { label: 'quic', value: 'quic' }
              ]"
              placeholder="选择数据包中继模式"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="拥塞控制算法" path="congestion_control">
            <n-select
              v-model:value="formData.congestion_control"
              :options="[
                { label: 'cubic', value: 'cubic' },
                { label: 'new_reno', value: 'new_reno' },
                { label: 'bbr', value: 'bbr' }
              ]"
              placeholder="选择拥塞控制算法"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="客户端启用0-RTT" path="zero_rtt_handshake">
            <n-select
              v-model:value="formData.zero_rtt_handshake"
              :options="[
                { label: '否', value: 0 },
                { label: '是', value: 1 }
              ]"
              placeholder="是否启用0-RTT握手"
              style="width: 100%"
            />
          </n-form-item>
        </template>

        <!-- AnyTLS协议特定字段 -->
        <template v-if="formData.type === 'anytls'">
          <n-form-item label="允许不安全" path="insecure">
            <n-select
              v-model:value="formData.insecure"
              :options="[
                { label: '否', value: 0 },
                { label: '是', value: 1 }
              ]"
              placeholder="使用自签名证书需要允许不安全"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item label="服务器名称指示(SNI)" path="server_name">
            <n-input
              v-model:value="formData.server_name"
              placeholder="当节点地址与证书不一致时用于证书验证"
              style="width: 100%"
            />
          </n-form-item>

          <n-form-item>
            <template #label>
              <n-button
                text
                type="primary"
                @click="openAnyTlsPaddingSettings"
                style="text-decoration: underline; padding: 0;"
              >
                编辑填充方案
              </n-button>
            </template>
          </n-form-item>

          <!-- AnyTLS填充方案配置模态框 -->
          <n-modal
            v-model:show="showAnyTlsPaddingSettings"
            preset="dialog"
            title="编辑填充方案"
            style="width: 700px;"
          >
            <div style="margin: 16px 0;">
              <n-input
                v-model:value="formData.padding_scheme"
                type="textarea"
                :rows="15"
                :placeholder="formData.padding_scheme || getAnyTlsPaddingTemplate()"
                style="font-family: 'Courier New', monospace; font-size: 14px; line-height: 1.5;"
              />
              <div style="margin-top: 8px; font-size: 12px; color: #666;">
                填充方案用于流量混淆，格式为JSON数组。如果为空，将使用默认模板。
              </div>
            </div>
            <template #action>
              <n-button @click="showAnyTlsPaddingSettings = false">取消</n-button>
              <n-button type="primary" @click="showAnyTlsPaddingSettings = false">确定</n-button>
            </template>
          </n-modal>
        </template>

        <n-form-item label="倍率" path="rate">
          <n-input-number
            v-model:value="formData.rate"
            :min="0.1"
            :step="0.1"
            placeholder="流量倍率"
            style="width: 100%"
          />
        </n-form-item>
      </n-form>
      
      <template #footer>
        <div class="modal-footer">
          <n-button @click="showModal = false">取消</n-button>
          <n-button type="primary" @click="saveNode" :loading="saving">
            {{ editingNode ? '更新' : '创建' }}
          </n-button>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import draggable from 'vuedraggable'
import {
  NButton,
  NInput,
  NInputNumber,
  NSelect,
  NSwitch,
  NTag,
  NSpin,
  NModal,
  NForm,
  NFormItem,
  NDataTable,
  NBadge,
  NDropdown,
  useDialog,
  type FormInst,
  type FormRules,
  type DataTableColumns
} from 'naive-ui'
import { useMessage } from '@/composables/useToast'
import { adminApiClient } from '@/api/admin'
import type { ServerNode } from '@/api/admin'

const message = useMessage()
const dialog = useDialog()

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const showModal = ref(false)
const showTypeModal = ref(false) // 节点类型选择模态框
const showNetworkSettings = ref(false) // VMess网络设置模态框
const showTrojanNetworkSettings = ref(false) // Trojan网络设置模态框
const showVlessTlsSettings = ref(false) // VLESS TLS设置模态框
const showVlessNetworkSettings = ref(false) // VLESS网络设置模态框
const showAnyTlsPaddingSettings = ref(false) // AnyTLS填充方案设置模态框

// VLESS TLS配置对象
const vlessTlsConfig = ref({
  server_name: '',
  allow_insecure: 0,
  dest: '',
  server_port: '',
  xver: 0,
  private_key: '',
  public_key: '',
  short_id: '',
  fingerprint: 'chrome'
})
const searchKeyword = ref('')
const nodes = ref<ServerNode[]>([])
const editingNode = ref<ServerNode | null>(null)
const sortMode = ref(false) // 排序模式
const sortSaving = ref(false) // 保存排序状态

// 表单相关
const formRef = ref<FormInst>()
const formData = ref({
  type: 'shadowsocks',
  name: '',
  host: '',
  port: '',
  server_port: '',
  show: true,
  tags: [] as string[],
  group_id: [] as number[], // 改为空数组，需要用户主动选择
  route_id: [] as number[],
  parent_id: null as number | null,
  rate: 1,
  // 协议特定字段
  cipher: 'chacha20-ietf-poly1305', // shadowsocks
  tls: 0, // vmess
  network: 'tcp', // vmess
  networkSettings: '', // vmess
  server_name: '', // trojan
  allow_insecure: 0, // trojan
  network_settings: '', // trojan
  flow: null, // vless
  tls_settings: '', // vless
  // hysteria协议字段
  version: 2, // hysteria版本
  insecure: 0, // 允许不安全
  obfs: null, // 混淆方式
  obfs_password: '', // 混淆密码
  up_mbps: '', // 上行带宽
  down_mbps: '', // 下行带宽
  // tuic协议字段
  disable_sni: 0, // 禁用SNI
  udp_relay_mode: 'native', // 数据包中继模式
  congestion_control: 'cubic', // 拥塞控制算法
  zero_rtt_handshake: 0, // 客户端启用0-RTT
  // anytls协议字段
  padding_scheme: '', // 填充方案
} as any)

// 计算属性
const filteredNodes = computed(() => {
  if (!searchKeyword.value) return nodes.value
  return nodes.value.filter(node =>
    node.name.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
    node.host.toLowerCase().includes(searchKeyword.value.toLowerCase())
  )
})

// 父节点选项（只能选择相同协议类型的节点，排除当前编辑的节点）
const parentNodeOptions = computed(() => {
  const options: Array<{ label: string; value: number | null }> = [{ label: '无', value: null }]

  // 获取当前节点的协议类型
  const currentType = formData.value.type

  nodes.value.forEach(node => {
    // 只能选择相同协议类型的节点作为父节点，且不能选择自己
    if (node.type === currentType && editingNode.value?.id !== node.id) {
      options.push({
        label: `${node.name} (${node.host}:${node.port})`,
        value: node.id
      })
    }
  })

  return options
})

// 节点类型选项
const nodeTypeOptions = [
  { label: 'Shadowsocks', value: 'shadowsocks' },
  { label: 'VMess', value: 'vmess' },
  { label: 'Trojan', value: 'trojan' },
  { label: 'VLESS', value: 'vless' },
  { label: 'Hysteria', value: 'hysteria' },
  { label: 'TUIC', value: 'tuic' },
  { label: 'AnyTLS', value: 'anytls' }
]

// 权限组和路由组选项
const groupOptions = ref<Array<{ label: string; value: number }>>([])
const routeOptions = ref<Array<{ label: string; value: number }>>([])

// 获取权限组数据
const fetchGroups = async () => {
  try {
    const groups = await adminApiClient.getServerGroups()
    console.log('获取到的权限组数据:', groups)
    groupOptions.value = groups.map(group => ({
      label: group.name,
      value: group.id
    }))
    console.log('处理后的权限组选项:', groupOptions.value)
  } catch (error) {
    console.error('获取权限组失败:', error)
    // 使用默认选项作为后备
    groupOptions.value = [
      { label: '默认组', value: 0 },
      { label: 'VIP组', value: 1 },
      { label: '高级组', value: 2 }
    ]
    console.log('使用默认权限组选项:', groupOptions.value)
  }
}

// 初始化路由组选项（实际应该从API获取）
routeOptions.value = [
  { label: '默认路由', value: 0 },
  { label: '游戏路由', value: 1 },
  { label: '流媒体路由', value: 2 }
]

// 正常模式表格列定义
const normalColumns: DataTableColumns<ServerNode> = [
  {
    title: '节点ID',
    key: 'id',
    width: 150,
    render: (row) => {
      return h('div', { class: 'id-cell' }, [
        getNodeTypeTag(row.type, row.parent_id ? `${row.id} => ${row.parent_id}` : row.id.toString())
      ])
    }
  },
  {
    title: '显隐',
    key: 'show',
    width: 80,
    render: (row) => {
      return h(NSwitch, {
        value: row.show,
        size: 'small',
        loading: row.updating,
        onUpdateValue: (value: boolean) => toggleNodeStatus(row, value)
      })
    }
  },
  {
    title: '节点',
    key: 'name',
    render: (row) => {
      return h('div', { class: 'name-cell' }, [
        h(NBadge, { status: getNodeStatus(row) }),
        h('span', { style: 'margin-left: 8px' }, row.name)
      ])
    }
  },
  {
    title: '地址',
    key: 'host',
    render: (row) => {
      return h('span', {
        style: 'cursor: pointer',
        onClick: () => {
          navigator.clipboard.writeText(row.host)
          message.success('地址已复制')
        }
      }, `${row.host}:${row.port}`)
    }
  },
  {
    title: '人数',
    key: 'online',
    width: 100,
    sorter: (a, b) => ((a as any).online || 0) - ((b as any).online || 0),
    render: (row) => {
      return h('span', {}, [
        h('svg', {
          width: '14',
          height: '14',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2',
          style: 'margin-right: 4px'
        }, [
          h('path', { d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' }),
          h('circle', { cx: '12', cy: '7', r: '4' })
        ]),
        ((row as any).online || 0).toString()
      ])
    }
  },
  {
    title: '倍率',
    key: 'rate',
    width: 80,
    align: 'center',
    render: (row) => {
      return h(NTag, { size: 'small' }, `${row.rate || 1} x`)
    }
  },
  {
    title: '权限组',
    key: 'group_id',
    render: (row) => {
      if (!row.group_id || row.group_id.length === 0) return '-'
      console.log('渲染权限组 - 节点group_id:', row.group_id, '可用选项:', groupOptions.value)
      return h('div', { class: 'group-tags' },
        row.group_id.map(id => {
          // 按照原版逻辑，使用parseInt确保类型匹配
          const numericId = parseInt(id.toString())
          const group = groupOptions.value.find(g => g.value === numericId)
          console.log(`查找权限组 ID ${id} (转换为${numericId}):`, group)
          return h(NTag, {
            key: id,
            size: 'small',
            style: 'margin-right: 4px'
          }, group?.label || `组${id}`)
        })
      )
    }
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    align: 'right',
    fixed: 'right',
    render: (row) => {
      return h(NDropdown, {
        trigger: 'click',
        options: [
          {
            label: '编辑',
            key: 'edit',
            icon: () => h('svg', {
              width: '14',
              height: '14',
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '2'
            }, [
              h('path', { d: 'm18 2 4 4-14 14H4v-4L18 2z' }),
              h('path', { d: 'm14.5 5.5 4 4' })
            ])
          },
          {
            label: '复制',
            key: 'copy',
            icon: () => h('svg', {
              width: '14',
              height: '14',
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '2'
            }, [
              h('rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2' }),
              h('path', { d: 'm4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' })
            ])
          },
          {
            label: '删除',
            key: 'delete',
            icon: () => h('svg', {
              width: '14',
              height: '14',
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '2'
            }, [
              h('polyline', { points: '3,6 5,6 21,6' }),
              h('path', { d: 'm19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' })
            ])
          }
        ],
        onSelect: (key) => {
          switch (key) {
            case 'edit':
              editNode(row)
              break
            case 'copy':
              copyNode(row)
              break
            case 'delete':
              deleteNode(row)
              break
          }
        }
      }, {
        default: () => h(NButton, {
          size: 'small',
          quaternary: true
        }, {
          default: () => '操作',
          icon: () => h('svg', {
            width: '14',
            height: '14',
            viewBox: '0 0 24 24',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2'
          }, [
            h('polyline', { points: '6,9 12,15 18,9' })
          ])
        })
      })
    }
  }
]

// 表格列定义（仅用于正常模式）
const tableColumns = normalColumns

// 表单验证规则
const formRules: FormRules = {
  type: [
    { required: true, message: '请选择节点类型', trigger: 'change' }
  ],
  name: [
    { required: true, message: '请输入节点名称', trigger: 'blur' }
  ],
  host: [
    { required: true, message: '请输入服务器地址', trigger: 'blur' }
  ],
  port: [
    { required: true, message: '请输入端口号', trigger: 'blur' },
    {
      validator: (_rule: any, value: string) => {
        if (!value) return true // 空值由required规则处理
        const port = parseInt(value)
        if (isNaN(port) || port < 1 || port > 65535) {
          return new Error('端口号必须是1-65535之间的数字')
        }
        return true
      },
      trigger: 'blur'
    }
  ]
}

// 工具函数
// 获取节点类型标签和颜色（按照原版V2Board的颜色方案）
const getNodeTypeTag = (type: string, text: string) => {
  const typeConfig: Record<string, { label: string; color: string }> = {
    shadowsocks: { label: 'Shadowsocks', color: '#489851' },
    vmess: { label: 'VMess', color: '#CB3180' },
    trojan: { label: 'Trojan', color: '#EAB854' },
    vless: { label: 'VLESS', color: '#4080FF' },
    hysteria: { label: 'Hysteria', color: '#1A1A1A' },
    tuic: { label: 'TUIC', color: '#9400D3' },
    anytls: { label: 'AnyTLS', color: '#FF8C00' }
  }

  const config = typeConfig[type] || { label: type.toUpperCase(), color: '#666666' }

  return h(NTag, {
    color: { color: config.color, textColor: '#ffffff' },
    size: 'small'
  }, () => text)
}

// 获取节点类型颜色配置（已删除）
/*
const getNodeTypeColor = (type: string) => {
  const typeColors: Record<string, { color: string; textColor: string }> = {
    shadowsocks: { color: '#489851', textColor: '#ffffff' },
    vmess: { color: '#CB3180', textColor: '#ffffff' },
    trojan: { color: '#EAB854', textColor: '#ffffff' },
    vless: { color: '#4080FF', textColor: '#ffffff' },
    hysteria: { color: '#1A1A1A', textColor: '#ffffff' },
    tuic: { color: '#9400D3', textColor: '#ffffff' },
    anytls: { color: '#FF8C00', textColor: '#ffffff' }
  }
  return typeColors[type] || { color: '#666666', textColor: '#ffffff' }
}
*/

// 保留原有的getNodeTypeLabel函数用于兼容
const getNodeTypeLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    shadowsocks: 'Shadowsocks',
    vmess: 'VMess',
    trojan: 'Trojan',
    vless: 'VLESS',
    hysteria: 'Hysteria',
    tuic: 'TUIC',
    anytls: 'AnyTLS'
  }
  return typeMap[type] || type.toUpperCase()
}

const getNodeTypeDescription = (type: string) => {
  const descriptions: Record<string, string> = {
    shadowsocks: '经典的代理协议，稳定可靠',
    vmess: 'V2Ray 原生协议，功能丰富',
    trojan: '伪装成 HTTPS 流量的协议',
    vless: 'V2Ray 轻量级协议，性能优秀',
    hysteria: '基于 QUIC 的高速协议',
    tuic: '基于 QUIC 的轻量级协议',
    anytls: '支持任意 TLS 的通用协议'
  }
  return descriptions[type] || '高性能代理协议'
}

const getNodeStatus = (node: ServerNode): 'error' | 'warning' | 'processing' => {
  if (!(node as any).available_status) return 'error'
  const statusMap: Record<number, 'error' | 'warning' | 'processing'> = {
    0: 'error',
    1: 'warning',
    2: 'processing'
  }
  return statusMap[(node as any).available_status] || 'error'
}

// 排序相关方法
const enterSortMode = () => {
  sortMode.value = true
}

const cancelSortMode = () => {
  sortMode.value = false
  refreshNodes() // 恢复原始排序
}

const onDragEnd = () => {
  // 拖拽结束后的处理
  console.log('拖拽结束')
}

const saveSortOrder = async () => {
  sortSaving.value = true
  try {
    // 构建按节点类型分组的排序数据
    const sortData: Record<string, Record<number, number>> = {}
    nodes.value.forEach((node, index) => {
      if (!sortData[node.type]) {
        sortData[node.type] = {}
      }
      sortData[node.type][node.id] = index
    })

    const response = await adminApiClient.saveNodeSort(sortData)
    if (response.data) {
      message.success('节点排序保存成功')
      sortMode.value = false
      await refreshNodes()
    }
  } catch (error: any) {
    message.error(error.message || '保存排序失败')
  } finally {
    sortSaving.value = false
  }
}

// 节点操作方法
const refreshNodes = async () => {
  loading.value = true
  try {
    const response = await adminApiClient.getAllNodes()
    if (response.data) {
      // 确保数据类型正确
      nodes.value = response.data.map(node => ({
        ...node,
        show: Boolean(node.show), // 确保show字段是布尔类型
        tags: node.tags || [],
        group_id: node.group_id || [],
        route_id: node.route_id || [],
        updating: false,
        deleting: false
      }))
    }
  } catch (error: any) {
    message.error(error.message || '获取节点列表失败')
  } finally {
    loading.value = false
  }
}

const toggleNodeStatus = async (node: ServerNode, value: boolean) => {
  node.updating = true
  try {
    let response
    const updateData = { id: node.id, show: value ? 1 : 0 }

    // 根据节点类型调用对应的更新方法
    switch (node.type) {
      case 'shadowsocks':
        response = await adminApiClient.updateShadowsocksNode(updateData)
        break
      case 'vmess':
        response = await adminApiClient.updateVmessNode(updateData)
        break
      case 'trojan':
        response = await adminApiClient.updateTrojanNode(updateData)
        break
      case 'vless':
        response = await adminApiClient.updateVlessNode(updateData)
        break
      case 'hysteria':
        response = await adminApiClient.updateHysteriaNode(updateData)
        break
      case 'anytls':
        response = await adminApiClient.updateAnytlsNode(updateData)
        break
      default:
        throw new Error(`不支持的节点类型: ${node.type}`)
    }

    if (response.data) {
      node.show = value
      message.success(`节点${value ? '显示' : '隐藏'}成功`)
    }
  } catch (error: any) {
    message.error(error.message || '更新节点状态失败')
    // 恢复原状态
    node.show = !value
  } finally {
    node.updating = false
  }
}

const showCreateModal = () => {
  editingNode.value = null
  showTypeModal.value = true
}

const selectNodeType = (type: string) => {
  showTypeModal.value = false
  resetFormData()
  formData.value.type = type
  showModal.value = true
}

const editNode = (node: ServerNode) => {
  editingNode.value = node
  console.log('编辑节点 - 原始group_id:', node.group_id, '类型:', typeof node.group_id)

  // 确保group_id是数字数组
  let groupIds: number[] = []
  if (node.group_id && Array.isArray(node.group_id)) {
    groupIds = node.group_id.map(id => parseInt(String(id)))
  } else if (node.group_id !== undefined && node.group_id !== null) {
    groupIds = [parseInt(String(node.group_id))]
  }
  console.log('编辑节点 - 处理后group_id:', groupIds)

  // 填充表单数据
  const baseFormData = {
    type: node.type,
    name: node.name,
    host: node.host,
    port: node.port?.toString() || '',
    server_port: node.server_port?.toString() || '',
    show: node.show,
    tags: node.tags || [],
    group_id: groupIds,
    route_id: node.route_id || [],
    parent_id: node.parent_id || null,
    rate: node.rate || 1
  }

  // 根据协议类型添加特定字段
  if (node.type === 'shadowsocks') {
    Object.assign(baseFormData, {
      cipher: (node as any).cipher || 'chacha20-ietf-poly1305'
    })
  } else if (node.type === 'vmess') {
    Object.assign(baseFormData, {
      tls: (node as any).tls || 0,
      network: (node as any).network || 'tcp',
      networkSettings: (node as any).networkSettings || ''
    })
  } else if (node.type === 'trojan') {
    Object.assign(baseFormData, {
      server_name: (node as any).server_name || '',
      allow_insecure: (node as any).allow_insecure || 0,
      network: (node as any).network || 'tcp',
      network_settings: (node as any).network_settings || ''
    })
  } else if (node.type === 'vless') {
    Object.assign(baseFormData, {
      tls: (node as any).tls || 0,
      network: (node as any).network || 'tcp',
      network_settings: (node as any).network_settings || '',
      tls_settings: (node as any).tls_settings || '',
      flow: (node as any).flow || null
    })
  } else if (node.type === 'hysteria') {
    Object.assign(baseFormData, {
      version: (node as any).version || 2,
      insecure: (node as any).insecure || 0,
      server_name: (node as any).server_name || '',
      obfs: (node as any).obfs || null,
      obfs_password: (node as any).obfs_password || '',
      up_mbps: (node as any).up_mbps || '',
      down_mbps: (node as any).down_mbps || ''
    })
  } else if (node.type === 'tuic') {
    Object.assign(baseFormData, {
      insecure: (node as any).insecure || 0,
      disable_sni: (node as any).disable_sni || 0,
      server_name: (node as any).server_name || '',
      udp_relay_mode: (node as any).udp_relay_mode || 'native',
      congestion_control: (node as any).congestion_control || 'cubic',
      zero_rtt_handshake: (node as any).zero_rtt_handshake || 0
    })
  } else if (node.type === 'anytls') {
    Object.assign(baseFormData, {
      insecure: (node as any).insecure || 0,
      server_name: (node as any).server_name || '',
      padding_scheme: (node as any).padding_scheme || ''
    })
  }

  formData.value = baseFormData
  showModal.value = true
}

const copyNode = async (node: ServerNode) => {
  try {
    let response

    // 根据节点类型调用对应的复制方法
    switch (node.type) {
      case 'shadowsocks':
        response = await adminApiClient.copyShadowsocksNode(node.id)
        break
      case 'vmess':
        response = await adminApiClient.copyVmessNode(node.id)
        break
      case 'trojan':
        response = await adminApiClient.copyTrojanNode(node.id)
        break
      case 'vless':
        response = await adminApiClient.copyVlessNode(node.id)
        break
      case 'hysteria':
        response = await adminApiClient.copyHysteriaNode(node.id)
        break
      case 'anytls':
        response = await adminApiClient.copyAnytlsNode(node.id)
        break
      default:
        throw new Error(`不支持的节点类型: ${node.type}`)
    }

    if (response.data) {
      message.success('节点复制成功')
      await refreshNodes()
    }
  } catch (error: any) {
    message.error(error.message || '复制节点失败')
  }
}

const deleteNode = (node: ServerNode) => {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除节点 "${node.name}" 吗？此操作不可恢复。`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      node.deleting = true
      try {
        let response

        // 根据节点类型调用对应的删除方法
        switch (node.type) {
          case 'shadowsocks':
            response = await adminApiClient.deleteShadowsocksNode(node.id)
            break
          case 'vmess':
            response = await adminApiClient.deleteVmessNode(node.id)
            break
          case 'trojan':
            response = await adminApiClient.deleteTrojanNode(node.id)
            break
          case 'vless':
            response = await adminApiClient.deleteVlessNode(node.id)
            break
          case 'hysteria':
            response = await adminApiClient.deleteHysteriaNode(node.id)
            break
          case 'anytls':
            response = await adminApiClient.deleteAnytlsNode(node.id)
            break
          default:
            throw new Error(`不支持的节点类型: ${node.type}`)
        }

        if (response.data) {
          message.success('节点删除成功')
          await refreshNodes()
        }
      } catch (error: any) {
        message.error(error.message || '删除节点失败')
      } finally {
        node.deleting = false
      }
    }
  })
}

const resetFormData = () => {
  const baseData = {
    type: 'shadowsocks',
    name: '',
    host: '',
    port: '',
    server_port: '',
    show: true,
    tags: [],
    group_id: [], // 改为空数组，需要用户主动选择
    route_id: [],
    parent_id: null,
    rate: 1
  }

  // 根据协议类型添加特定字段
  if (baseData.type === 'shadowsocks') {
    Object.assign(baseData, {
      cipher: 'chacha20-ietf-poly1305'
    })
  } else if (baseData.type === 'vmess') {
    Object.assign(baseData, {
      tls: 0,
      network: 'tcp',
      networkSettings: ''
    })
  } else if (baseData.type === 'trojan') {
    Object.assign(baseData, {
      server_name: '',
      allow_insecure: 0,
      network: 'tcp',
      network_settings: ''
    })
  } else if (baseData.type === 'vless') {
    Object.assign(baseData, {
      tls: 0,
      network: 'tcp',
      network_settings: '',
      tls_settings: '',
      flow: null
    })
  } else if (baseData.type === 'hysteria') {
    Object.assign(baseData, {
      version: 2,
      insecure: 0,
      server_name: '',
      obfs: null,
      obfs_password: '',
      up_mbps: '',
      down_mbps: ''
    })
  } else if (baseData.type === 'tuic') {
    Object.assign(baseData, {
      insecure: 0,
      disable_sni: 0,
      server_name: '',
      udp_relay_mode: 'native',
      congestion_control: 'cubic',
      zero_rtt_handshake: 0
    })
  } else if (baseData.type === 'anytls') {
    Object.assign(baseData, {
      insecure: 0,
      server_name: '',
      padding_scheme: ''
    })
  }

  formData.value = baseData
}

const onNodeTypeChange = (type: string) => {
  // 根据节点类型重置特定字段
  console.log('节点类型变更:', type)

  // 清除之前协议的特定字段
  const currentData = { ...formData.value }
  delete currentData.cipher // shadowsocks
  delete currentData.tls // vmess
  delete currentData.network // vmess
  delete currentData.networkSettings // vmess
  delete currentData.server_name // trojan
  delete currentData.allow_insecure // trojan
  delete currentData.network_settings // trojan
  delete currentData.flow // vless
  delete currentData.tls_settings // vless
  delete currentData.version // hysteria
  delete currentData.insecure // hysteria
  delete currentData.obfs // hysteria
  delete currentData.obfs_password // hysteria
  delete currentData.up_mbps // hysteria
  delete currentData.down_mbps // hysteria
  delete currentData.disable_sni // tuic
  delete currentData.udp_relay_mode // tuic
  delete currentData.congestion_control // tuic
  delete currentData.zero_rtt_handshake // tuic
  delete currentData.padding_scheme // anytls

  // 根据新协议类型添加特定字段
  if (type === 'shadowsocks') {
    Object.assign(currentData, {
      cipher: 'chacha20-ietf-poly1305'
    })
  } else if (type === 'vmess') {
    Object.assign(currentData, {
      tls: 0,
      network: 'tcp',
      networkSettings: ''
    })
  } else if (type === 'trojan') {
    Object.assign(currentData, {
      server_name: '',
      allow_insecure: 0,
      network: 'tcp',
      network_settings: ''
    })
  } else if (type === 'vless') {
    Object.assign(currentData, {
      tls: 0,
      network: 'tcp',
      network_settings: '',
      tls_settings: '',
      flow: null
    })
  } else if (type === 'hysteria') {
    Object.assign(currentData, {
      version: 2,
      insecure: 0,
      server_name: '',
      obfs: null,
      obfs_password: '',
      up_mbps: '',
      down_mbps: ''
    })
  } else if (type === 'tuic') {
    Object.assign(currentData, {
      insecure: 0,
      disable_sni: 0,
      server_name: '',
      udp_relay_mode: 'native',
      congestion_control: 'cubic',
      zero_rtt_handshake: 0
    })
  } else if (type === 'anytls') {
    Object.assign(currentData, {
      insecure: 0,
      server_name: '',
      padding_scheme: ''
    })
  }

  formData.value = currentData
}

// 获取网络协议模板
const getNetworkTemplate = (network: string) => {
  const templates = {
    tcp: JSON.stringify({
      header: {
        "type": "http",
        "request": {
          "path": ["/"],
          "headers": {
            "Host": ["www.baidu.com", "www.bing.com"]
          }
        },
        "response": {}
      }
    }, null, 4),
    ws: JSON.stringify({
      path: "/",
      headers: {
        Host: "v2ray.com"
      }
    }, null, 4),
    grpc: JSON.stringify({
      serviceName: "GunService"
    }, null, 4),
    kcp: JSON.stringify({
      header: {
        type: "none"
      },
      seed: ""
    }, null, 4),
    httpupgrade: JSON.stringify({
      path: "/",
      host: "xtls.github.io"
    }, null, 4),
    xhttp: JSON.stringify({
      path: "/",
      host: "xtls.github.io"
    }, null, 4)
  }

  return templates[network as keyof typeof templates] || ''
}

// 网络协议变更处理
const onNetworkChange = (network: string) => {
  // 只有VMess协议才处理networkSettings
  if (formData.value.type === 'vmess') {
    // 如果没有设置过networkSettings，使用模板
    if (!formData.value.networkSettings) {
      formData.value.networkSettings = getNetworkTemplate(network)
    }
  }
}

// 获取Trojan网络协议模板
const getTrojanNetworkTemplate = (network: string) => {
  const templates = {
    tcp: JSON.stringify({
      header: {
        "type": "http",
        "request": {
          "path": ["/"],
          "headers": {
            "Host": ["www.baidu.com", "www.bing.com"]
          }
        },
        "response": {}
      }
    }, null, 4),
    ws: JSON.stringify({
      path: "/",
      headers: {
        Host: "v2ray.com"
      }
    }, null, 4),
    grpc: JSON.stringify({
      serviceName: "GunService"
    }, null, 4)
  }

  return templates[network as keyof typeof templates] || ''
}

// Trojan网络协议变更处理
const onTrojanNetworkChange = (network: string) => {
  // 只有Trojan协议才处理network_settings
  if (formData.value.type === 'trojan') {
    // 如果没有设置过network_settings，使用模板
    if (!formData.value.network_settings) {
      formData.value.network_settings = getTrojanNetworkTemplate(network)
    }
  }
}

// 获取VLESS TLS模板（已删除）
/*
const getVlessTlsTemplate = (tls: number) => {
  const templates = {
    1: JSON.stringify({
      serverName: "example.com",
      allowInsecure: false,
      alpn: ["h2", "http/1.1"]
    }, null, 4),
    2: JSON.stringify({
      serverName: "example.com",
      fingerprint: "chrome",
      publicKey: "",
      shortId: "",
      spiderX: ""
    }, null, 4)
  }

  return templates[tls as keyof typeof templates] || ''
}
*/

// 获取VLESS网络协议模板
const getVlessNetworkTemplate = (network: string) => {
  const templates = {
    tcp: JSON.stringify({
      header: {
        "type": "http",
        "request": {
          "path": ["/"],
          "headers": {
            "Host": ["www.baidu.com", "www.bing.com"]
          }
        },
        "response": {}
      }
    }, null, 4),
    ws: JSON.stringify({
      security: "auto", // 不支持vless，vmess可选加密类型：auto、aes-128-gcm、chacha20-poly1305、none
      path: "/",
      headers: {
        Host: "xtls.github.io"
      }
    }, null, 4),
    grpc: JSON.stringify({
      serviceName: "GunService"
    }, null, 4),
    kcp: JSON.stringify({
      mtu: 1350,
      tti: 50,
      uplinkCapacity: 5,
      downlinkCapacity: 20,
      congestion: false,
      readBufferSize: 2,
      writeBufferSize: 2,
      header: {
        type: "none"
      }
    }, null, 4),
    httpupgrade: JSON.stringify({
      path: "/",
      headers: {
        Host: "example.com"
      }
    }, null, 4),
    xhttp: JSON.stringify({
      path: "/",
      headers: {
        Host: "example.com"
      }
    }, null, 4)
  }

  return templates[network as keyof typeof templates] || ''
}

// VLESS TLS变更处理
const onVlessTlsChange = (_tls: number) => {
  if (formData.value.type === 'vless') {
    // 初始化vlessTlsConfig
    if (formData.value.tls_settings) {
      try {
        const settings = JSON.parse(formData.value.tls_settings)
        vlessTlsConfig.value = {
          server_name: settings.serverName || '',
          allow_insecure: settings.allowInsecure ? 1 : 0,
          dest: settings.dest || '',
          server_port: settings.server_port || '',
          xver: settings.xver || 0,
          private_key: settings.privateKey || '',
          public_key: settings.publicKey || '',
          short_id: settings.shortId || '',
          fingerprint: settings.fingerprint || 'chrome'
        }
      } catch (e) {
        // 如果解析失败，使用默认值
        vlessTlsConfig.value = {
          server_name: '',
          allow_insecure: 0,
          dest: '',
          server_port: '',
          xver: 0,
          private_key: '',
          public_key: '',
          short_id: '',
          fingerprint: 'chrome'
        }
      }
    } else {
      // 如果没有现有设置，使用默认值
      vlessTlsConfig.value = {
        server_name: '',
        allow_insecure: 0,
        dest: '',
        server_port: '',
        xver: 0,
        private_key: '',
        public_key: '',
        short_id: '',
        fingerprint: 'chrome'
      }
    }
  }
}

// 打开VLESS TLS设置模态框
const openVlessTlsSettings = () => {
  // 初始化vlessTlsConfig
  if (formData.value.tls_settings) {
    try {
      const settings = JSON.parse(formData.value.tls_settings)
      vlessTlsConfig.value = {
        server_name: settings.serverName || '',
        allow_insecure: settings.allowInsecure ? 1 : 0,
        dest: settings.dest || '',
        server_port: settings.server_port || '',
        xver: settings.xver || 0,
        private_key: settings.privateKey || '',
        public_key: settings.publicKey || '',
        short_id: settings.shortId || '',
        fingerprint: settings.fingerprint || 'chrome'
      }
    } catch (e) {
      // 如果解析失败，使用默认值
      vlessTlsConfig.value = {
        server_name: '',
        allow_insecure: 0,
        dest: '',
        server_port: '',
        xver: 0,
        private_key: '',
        public_key: '',
        short_id: '',
        fingerprint: 'chrome'
      }
    }
  } else {
    // 如果没有现有设置，使用默认值
    vlessTlsConfig.value = {
      server_name: '',
      allow_insecure: 0,
      dest: '',
      server_port: '',
      xver: 0,
      private_key: '',
      public_key: '',
      short_id: '',
      fingerprint: 'chrome'
    }
  }

  showVlessTlsSettings.value = true
}

// 保存VLESS TLS设置
const saveVlessTlsSettings = () => {
  const config = vlessTlsConfig.value

  // 根据TLS类型构建不同的配置对象
  let tlsSettings: any = {
    serverName: config.server_name,
    allowInsecure: config.allow_insecure === 1,
    fingerprint: config.fingerprint
  }

  // Reality特有字段
  if (parseInt(formData.value.tls) === 2) {
    tlsSettings = {
      ...tlsSettings,
      dest: config.dest,
      server_port: config.server_port,
      xver: config.xver,
      privateKey: config.private_key,
      publicKey: config.public_key,
      shortId: config.short_id
    }
  }

  // 将配置保存到formData
  formData.value.tls_settings = JSON.stringify(tlsSettings, null, 2)
  showVlessTlsSettings.value = false
}

// VLESS网络协议变更处理
const onVlessNetworkChange = (network: string) => {
  if (formData.value.type === 'vless') {
    if (!formData.value.network_settings) {
      formData.value.network_settings = getVlessNetworkTemplate(network)
    }
  }
}

// 获取AnyTLS填充方案模板
const getAnyTlsPaddingTemplate = () => {
  return JSON.stringify([
    "stop=8",
    "0=30-30",
    "1=100-400",
    "2=400-500,c,500-1000,c,500-1000,c,500-1000,c,500-1000",
    "3=9-9,500-1000",
    "4=500-1000",
    "5=500-1000",
    "6=500-1000",
    "7=500-1000"
  ], null, 4)
}

// 打开AnyTLS填充方案设置模态框
const openAnyTlsPaddingSettings = () => {
  showAnyTlsPaddingSettings.value = true
}

const saveNode = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
    saving.value = true

    const nodeData = { ...formData.value }

    // 转换端口字段为数字
    if (nodeData.port) {
      nodeData.port = parseInt(nodeData.port as string)
    }
    if (nodeData.server_port) {
      nodeData.server_port = parseInt(nodeData.server_port as string)
    }

    // 根据节点类型调用对应的保存方法
    let response
    switch (nodeData.type) {
      case 'shadowsocks':
        response = await adminApiClient.saveShadowsocksNode(nodeData)
        break
      case 'vmess':
        response = await adminApiClient.saveVmessNode(nodeData)
        break
      case 'trojan':
        response = await adminApiClient.saveTrojanNode(nodeData)
        break
      case 'vless':
        response = await adminApiClient.saveVlessNode(nodeData)
        break
      case 'hysteria':
        response = await adminApiClient.saveHysteriaNode(nodeData)
        break
      case 'anytls':
        response = await adminApiClient.saveAnytlsNode(nodeData)
        break
      default:
        throw new Error(`不支持的节点类型: ${nodeData.type}`)
    }

    if (response.data) {
      message.success(editingNode.value ? '节点更新成功' : '节点创建成功')
      showModal.value = false
      await refreshNodes()
    }
  } catch (error: any) {
    if (error.message) {
      message.error(error.message)
    }
  } finally {
    saving.value = false
  }
}

// 生命周期
onMounted(() => {
  refreshNodes()
  fetchGroups()
})
</script>

<style scoped>
.node-management {
  padding: 24px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0 0 8px 0;
}

.page-subtitle {
  color: #666;
  margin: 0;
  font-size: 14px;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.action-left {
  display: flex;
  gap: 8px;
}

.action-right {
  display: flex;
  gap: 8px;
}

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}



.id-column {
  display: flex;
  align-items: center;
  gap: 8px;
}

.node-type-tag {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  color: white;
  min-width: 50px;
  text-align: center;
}

/* 原版V2Board颜色方案 */
.node-type-tag.type-shadowsocks {
  background: #489851;
}

.node-type-tag.type-vmess {
  background: #CB3180;
}

.node-type-tag.type-trojan {
  background: #EAB854;
}

.node-type-tag.type-vless {
  background: #4080FF;
}

.node-type-tag.type-hysteria {
  background: #1A1A1A;
}

.node-type-tag.type-tuic {
  background: #9400D3;
}

.node-type-tag.type-anytls {
  background: #FF8C00;
}

.node-id {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 13px;
  color: #666;
}

.name-column {
  display: flex;
  align-items: center;
}

.node-name-cell {
  display: flex;
  align-items: center;
}

.node-disabled {
  opacity: 0.6;
}

.child-node {
  background: #f9f9f9;
}

/* 表格内的样式 */
.id-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.name-cell {
  display: flex;
  align-items: center;
}

.group-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
}

.empty-state svg {
  margin-bottom: 16px;
  opacity: 0.5;
}

.empty-state h3 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #666;
}

.empty-state p {
  margin: 0 0 20px 0;
  color: #999;
}

/* 节点类型选择样式 */
.node-type-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 8px 0;
}

.node-type-card {
  display: flex;
  align-items: center;
  padding: 16px;
  border: 2px solid #e0e0e6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #fff;
}

.node-type-card:hover {
  border-color: #36ad6a;
  box-shadow: 0 2px 8px rgba(54, 173, 106, 0.15);
  transform: translateY(-1px);
}

.type-icon {
  margin-right: 12px;
  flex-shrink: 0;
}

.type-info {
  flex: 1;
}

.type-info h4 {
  margin: 0 0 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.type-info p {
  margin: 0;
  font-size: 12px;
  color: #666;
  line-height: 1.4;
}

/* 选择的类型显示 */
.selected-type-display {
  display: flex;
  align-items: center;
  gap: 8px;
}

.type-change-hint {
  font-size: 12px;
  color: #999;
}

/* 模态框样式 */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

/* 排序模式表格样式 */
.sort-table-container {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e0e0e6;
}

.sort-table {
  width: 100%;
  border-collapse: collapse;
}

.sort-table thead th {
  background: #fafafa;
  padding: 12px 16px;
  text-align: left;
  font-weight: 500;
  color: #333;
  border-bottom: 1px solid #e0e0e6;
}

.sort-table tbody tr {
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.sort-table tbody tr:hover {
  background: #f8f9fa;
}

.sort-table tbody tr.child-node {
  background: #f0f9ff;
}

.sort-table tbody tr.node-disabled {
  opacity: 0.5;
  background: #f5f5f5;
}

.sort-table td {
  padding: 12px 16px;
  vertical-align: middle;
}

/* 排序模式专用列样式 */
.sort-drag-column {
  text-align: center;
  width: 100px;
}

.sort-id-column {
  width: 150px;
}

.sort-name-column {
  color: #333;
  font-weight: 500;
}

.sort-table .drag-handle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  cursor: move;
  color: #999;
  transition: color 0.2s ease;
}

.sort-table .drag-handle:hover {
  color: #36ad6a;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .node-management {
    padding: 16px;
  }

  .action-bar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .action-left,
  .action-right {
    justify-content: center;
  }

  /* 移动端排序表格适配 */
  .sort-table-container {
    overflow-x: auto;
  }

  .sort-table {
    min-width: 500px;
  }
}
</style>
