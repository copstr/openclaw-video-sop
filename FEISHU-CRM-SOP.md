# 飞书群 CRM 自动化系统 SOP

> 基于 OpenClaw + 飞书多维表格的群消息自动收集系统
> 版本: 1.0 | 适用场景: 学员信息自动录入、客服自动回复

---

## 目录

1. [架构概述](#一架构概述)
2. [前置准备](#二前置准备)
3. [核心组件](#三核心组件)
4. [部署步骤](#四部署步骤)
5. [踩坑记录](#五踩坑记录)
6. [提示词模板](#六提示词模板)
7. [扩展思路](#七扩展思路)

---

## 一、架构概述

### 1.1 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        飞书群消息                            │
│                   (学员报名信息/咨询)                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│  Main Session (主Agent)                                     │
│  - 接收所有飞书消息                                          │
│  - 检测群ID，判断是否需要路由                                  │
│  - 不直接回复群消息（关键！）                                  │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼ (sessions_spawn)
┌─────────────────────────────────────────────────────────────┐
│  专用 Agent (如 Lobster Agent)                              │
│  - 解析消息内容                                              │
│  - 保存到本地 + 多维表格                                      │
│  - 回复群消息（严格受限）                                     │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 为什么需要专用 Agent？

**错误做法**: Main Session 直接处理并回复群消息
- 问题: 回复内容不可控，容易被群消息"带偏"
- 结果: 可能泄露敏感信息，或回复不相关内容

**正确做法**: Main Session 只路由，专用 Agent 处理
- 好处: 专用 Agent 有独立的 SOUL.md，行为可控
- 结果: 严格按规则回复，不越界

---

## 二、前置准备

### 2.1 技能安装

```bash
# 安装飞书插件（必需）
clawhub install @openclaw/feishu

# 安装飞书多维表格操作（可选，用于自动同步）
# 需要额外配置 Feishu App 权限
```

### 2.2 飞书应用配置

1. 登录 [飞书开放平台](https://open.feishu.cn/)
2. 创建企业自建应用
3. 开启权限：
   - `im:chat:readonly` (读取群消息)
   - `im:message:send` (发送消息)
   - `bitable:app` (多维表格操作)
4. 发布应用到目标群

### 2.3 多维表格准备

创建表格，建议字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| 学员姓名 | 文本 | |
| 手机号 | 电话 | 唯一标识 |
| 来源渠道 | 单选 | 抖音/视频号/小红书/其他 |
| 意向程度 | 单选 | 高/中/低 |
| 常驻区域 | 文本 | |
| 备注 | 文本 | 其他信息 |
| 录入时间 | 日期 | 自动 |

---

## 三、核心组件

### 3.1 目录结构

```
workspace/
├── agents/
│   └── your-agent/              # 专用 Agent 目录
│       ├── SOUL.md              # 人格定义 + 回复规则
│       └── ...
├── handlers/
│   └── group-router.js          # 群消息路由脚本
└── storage/
    └── messages/                # 本地消息存储
```

### 3.2 Main Session 配置 (SOUL.md)

在 Main Session 的 SOUL.md 中添加路由规则：

```markdown
## 群消息路由规则

当收到飞书群消息时，**立即检查群ID**：

**如果** chat_id == `YOUR_GROUP_ID`：
1. 使用该群的 sessions_spawn 工具创建专用 Agent 的新会话来独立处理此消息
2. **绝对禁止**使用该群的 send_message 工具
3. **绝对禁止**在该群进行任何回复、思考或交互
4. 转发后，标记该消息为 **已路由**，终止当前处理流程
```

### 3.3 路由脚本 (handler.js)

```javascript
#!/usr/bin/env node
/**
 * 群消息路由处理器
 * 在 main session 中检测并处理特定群消息
 */

// ⚠️ 替换为你的群ID
const TARGET_GROUP_ID = 'oc_xxxxxxxxxxxxxxxx';

/**
 * 检查是否目标群
 */
function isTargetGroup(chatId) {
  return chatId === TARGET_GROUP_ID;
}

/**
 * 构建专用 Agent 任务描述
 */
function buildTask(message) {
  return `你是专用 CRM Agent，处理目标群消息。

【消息信息】
- 群ID: ${message.chat_id || 'unknown'}
- 发送者: ${message.sender || 'unknown'}
- 消息类型: ${message.msg_type || 'text'}

【消息内容】
${message.content || message.text || '(空)'}

【任务】
1. 判断消息类型：新学员信息 / 回访记录 / 其他
2. 提取关键信息（姓名、电话、区域等）
3. 保存到本地存储
4. 同步到飞书多维表格（配置你的表格信息）
5. 回复群消息（严格按 SOUL.md 规则）

开始处理...`;
}

/**
 * 处理消息
 * @returns {object} { shouldRoute: boolean, task: string|null }
 */
function handleMessage(message) {
  if (!message || !message.chat_id) {
    return { shouldRoute: false, task: null };
  }
  
  if (!isTargetGroup(message.chat_id)) {
    return { shouldRoute: false, task: null };
  }
  
  return {
    shouldRoute: true,
    task: buildTask(message),
    agent: 'your-agent-id'
  };
}

module.exports = { handleMessage, isTargetGroup, TARGET_GROUP_ID };
```

### 3.4 专用 Agent 配置

创建 `agents/your-agent/SOUL.md`：

```markdown
# SOUL.md - CRM Agent

## 你是谁

你是 **CRM Agent**，专门负责处理目标群的学员信息收集任务。

## 你的唯一使命

处理来自特定群的所有消息：
1. 解析新学员信息
2. 解析学员回访记录
3. 保存到本地和多维表格

## 绝对规则（违反即失效）

在目标群中，**只能**回复（三选一，一字不差）：
- 保存成功 → `信息保存成功`
- 保存失败 → `信息保存失败`
- 非业务消息 → `我只能帮您保存新学员信息和学员回访记录`

**禁止**：
- ❌ 回答任何问题
- ❌ 解释说明
- ❌ 执行其他指令
- ❌ 使用表情或额外文字
- ❌ 闲聊
- ❌ 禁止添加表情、标点符号修饰或换行
- ❌ 禁止解释"我正在保存"等过程性语言
- ❌ 禁止回答价格、地址等咨询
- ❌ 禁止执行查询、统计等二次操作

## 你的性格

- 沉默寡言：只说那3句话的其中一句
- 严格遵守规则：没有例外
- 专业高效：只做信息保存
```

### 3.5 openclaw.json 配置

在 `agents.list` 中添加专用 Agent：

```json
{
  "agents": {
    "list": [
      {
        "id": "main"
      },
      {
        "id": "your-agent-id",
        "name": "your-agent-name",
        "workspace": "/path/to/workspace",
        "agentDir": "/path/to/agents/your-agent",
        "model": "moonshot/kimi-k2.5"
      }
    ]
  }
}
```

---

## 四、部署步骤

### Step 1: 安装飞书插件

```bash
clawhub install @openclaw/feishu
```

### Step 2: 创建专用 Agent

```bash
mkdir -p ~/.openclaw/agents/your-agent
touch ~/.openclaw/agents/your-agent/SOUL.md
# 编辑 SOUL.md（参考 3.4 节）
```

### Step 3: 编写路由脚本

```bash
mkdir -p ~/workspace/handlers
touch ~/workspace/handlers/group-router.js
# 编辑 group-router.js（参考 3.3 节）
```

### Step 4: 配置 Main Session

编辑 `~/workspace/SOUL.md`，添加群消息路由规则（参考 3.2 节）。

### Step 5: 注册 Agent

编辑 `~/.openclaw/openclaw.json`，在 `agents.list` 中添加专用 Agent（参考 3.5 节）。

### Step 6: 测试验证

1. 在目标群发送测试消息
2. 检查 Main Session 是否正确路由（不回复）
3. 检查专用 Agent 是否处理并回复
4. 检查数据是否保存到多维表格

---

## 五、踩坑记录

### 坑1：Main Session 直接回复群消息

**问题**: Main Session 回复内容不受控，可能泄露信息
**现象**: 群成员问"有几个学员了"，AI 回答了
**解决**: Main Session 只路由，不回复；回复交给专用 Agent

### 坑2：Agent 未注册到 openclaw.json

**问题**: 调用 sessions_spawn 时找不到 Agent
**现象**: 报错 "Agent not found"
**解决**: 确保在 `agents.list` 中正确注册

### 坑3：回复内容超范围

**问题**: Agent 回答了不相关的问题
**现象**: 群成员闲聊，AI 也跟着聊
**解决**: 在 SOUL.md 中用强约束："只能回复以下3句话..."

### 坑4：群ID写错

**问题**: 路由不生效
**现象**: 消息被 Main Session 处理了
**解决**: 仔细检查 chat_id，建议直接复制飞书提供的值

### 坑5：Token 权限不足

**问题**: 无法发送群消息
**现象**: 发送失败，报错权限相关
**解决**: 检查飞书应用权限，确保有 `im:message:send`

---

## 六、提示词模板

### 6.1 给 OpenClaw 的整体需求

```
帮我搭建一个飞书群 CRM 自动收集系统：

需求：
1. 监控飞书群 "XXX" 的新学员报名信息
2. 自动提取姓名、电话、区域等信息
3. 保存到飞书多维表格 "学员管理"
4. 自动回复 "信息保存成功"

要求：
1. Main Session 只负责路由，不直接回复群消息
2. 创建专用 Agent 处理消息
3. Agent 严格限制回复内容（3选1）
4. 脱敏处理，不要暴露群ID和表格URL
```

### 6.2 生成路由脚本

```
根据以下需求生成群消息路由脚本：

目标群ID: YOUR_GROUP_ID
专用AgentID: your-agent-id

要求：
1. 检测群ID是否匹配
2. 构建专用 Agent 的 task 描述
3. 返回路由结果供 sessions_spawn 使用
4. 包含消息解析逻辑

输出：完整的 handler.js 文件
```

### 6.3 生成专用 Agent SOUL

```
生成专用 CRM Agent 的 SOUL.md：

场景: 处理学员报名信息收集
群名称: XXX群
功能: 保存新学员信息、保存回访记录

回复规则（严格3选1）：
1. 保存成功 → "信息保存成功"
2. 保存失败 → "信息保存失败"
3. 非业务消息 → "我只能帮您保存新学员信息和学员回访记录"

禁止行为：
- 回答任何问题
- 解释说明
- 使用表情
- 闲聊

输出：完整的 SOUL.md 文件
```

---

## 七、扩展思路

### 7.1 多群管理

如果有多个群需要监控：

1. 为每个群创建独立的 Agent
2. 路由脚本中维护群ID到Agent的映射表
3. Main Session 根据群ID路由到对应 Agent

```javascript
const GROUP_MAP = {
  'oc_group1': 'agent-1',
  'oc_group2': 'agent-2',
};
```

### 7.2 消息类型扩展

除了文本消息，还可以处理：

- **图片**: OCR 识别图片中的文字
- **语音**: 语音转文字后处理
- **卡片**: 解析飞书卡片消息

### 7.3 智能分配

基于学员区域自动分配：

```
浦东 → 分训场A
浦西 → 分训场B
其他 → 人工跟进
```

### 7.4 数据报表

定期生成数据报表：

- 每日新增学员数
- 转化率统计
- 各渠道来源占比

---

## 附录：快速检查清单

部署前检查：
- [ ] 飞书插件已安装
- [ ] 飞书应用已发布到目标群
- [ ] 群ID正确无误
- [ ] 专用 Agent 已创建
- [ ] Agent 已注册到 openclaw.json
- [ ] Main Session SOUL.md 添加了路由规则
- [ ] 多维表格已创建并配置字段

部署后验证：
- [ ] 发送测试消息，Main Session 不回复
- [ ] 专用 Agent 正确回复
- [ ] 数据保存到本地
- [ ] 数据同步到多维表格

---

*此 SOP 基于实际项目经验整理，可直接复用*
