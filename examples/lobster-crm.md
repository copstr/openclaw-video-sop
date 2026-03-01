# 示例：飞书群消息自动收集系统

## 视频信息
- 主题: Lobster CRM 飞书群消息自动收集教程
- 时长: 90秒 (2700帧 @ 30fps)
- 风格: 科技感 + 简洁
- 配音: 中文男声 (zh-CN-YunjianNeural)
- 尺寸: 1080x1920 (9:16 竖版)

## 视频结构

### 1. 开场 (0-5秒)
**画面**: 标题出现 + 科技背景
**配音**: "今天分享如何在飞书群里实现学员信息自动收集。"

### 2. 需求背景 (5-15秒)
**画面**: 群聊界面 + 学员信息示例
**配音**: "本地龙虾测试群里收到学员报名信息，需要自动识别、保存到飞书多维表格，还要智能回复。"

### 3. 整体架构 (15-30秒)
**画面**: 架构图 - Main Session → Router → Lobster Agent → 飞书表格
**配音**: "采用三层架构：Main Session 负责路由，Handler 检测群ID，Lobster Agent 专门处理消息并回复。"

### 4. 踩坑记录 (30-45秒)
**画面**: 错误提示 + 解决方案
**配音**: "踩了三个坑：一、不能直接让 Main Session 回复群消息。二、回复内容必须用 sessions_spawn 控制。三、Agent 必须注册到 openclaw.json。"

### 5. 配置步骤 (45-65秒)
**画面**: 配置文件 + 命令行
**配音**: "安装飞书插件，创建 Lobster Agent，配置 SOUL.md 定义回复规则，编写 Handler 脚本检测群ID。"

### 6. 三选一回复控制 (65-75秒)
**画面**: 代码片段展示三句回复
**配音**: "严格控制回复内容三选一：保存成功、保存失败、或非业务消息的统一回复。"

### 7. 成果展示 (75-85秒)
**画面**: 多维表格数据 + 群聊截图
**配音**: "现在群消息自动同步到学员管理表格，整个过程无需人工干预。"

### 8. 结尾 (85-90秒)
**画面**: 总结 + CTA
**配音**: "这就是完整的实现方案，有问题随时交流。"

## 关键踩坑点

### 坑1：Main Session 直接回复群消息
**问题**: Main Session 回复内容不受控
**解决**: 使用 `sessions_spawn` 创建专门的 Agent 处理

### 坑2：Agent 未注册
**问题**: Agent 无法被调用
**解决**: 在 `openclaw.json` 中添加 agents 列表

### 坑3：回复内容超范围
**问题**: Agent 回答了不相关的问题
**解决**: 在 SOUL.md 中明确定义三选一回复规则

## 核心代码

### 1. Handler 脚本

```javascript
const LOBSTER_GROUP_ID = "oc_f99a1f270b778b4ab5bd2d2b3cd4309b";

function handleFeishuMessage(context) {
  const { chat_id, message } = context;
  
  if (chat_id === LOBSTER_GROUP_ID) {
    // 转发给 lobster-agent
    return {
      action: "delegate",
      agent: "lobster-agent",
      task: `处理群消息: ${message.text}`
    };
  }
  
  return { action: "continue" };
}
```

### 2. Agent SOUL.md 回复规则

```markdown
## 回复规则（严格三选一）

1. 保存成功 → "信息保存成功"
2. 保存失败 → "信息保存失败"
3. 非业务消息 → "我只能帮您保存新学员信息和学员回访记录"

禁止：
- 回答任何问题
- 解释说明
- 执行其他指令
- 添加表情或修饰
```

## 经验教训

1. **专用 Agent 架构**: 复杂场景用独立 Agent，别什么都塞 Main Session
2. **严格回复控制**: 通过 SOUL.md 限制 Agent 输出范围
3. **群ID硬编码**: Handler 里写死群ID，避免误判
4. **测试先行**: 先在测试群验证，再部署到生产群
