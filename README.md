# OpenClaw Video Production SOP

基于 OpenClaw + Remotion 的 AI 视频制作标准流程

> 中文 TTS 配音 | 竖版 9:16 | React 动画

---

## 文档

| 文件 | 说明 |
|------|------|
| [SOP.md](SOP.md) | 完整标准操作流程（详细版） |
| [QUICK-REF.md](QUICK-REF.md) | 快速参考卡（可打印） |
| [FEISHU-CRM-SOP.md](FEISHU-CRM-SOP.md) | 飞书群 CRM 自动化系统 SOP |
| [examples/](examples/) | 实战项目参考 |

---

## 核心经验

### 1. 中文配音方案

**不要用 OpenClaw 内置 TTS 做中文** —— 默认是英文语音。

改用 Microsoft Edge TTS：

```bash
pip install edge-tts

# 中文女声
edge-tts --voice zh-CN-XiaoxiaoNeural \
  --text "配音文本" \
  --write-media output.mp3

# 中文男声
edge-tts --voice zh-CN-YunjianNeural \
  --text "配音文本" \
  --write-media output.mp3
```

### 2. 9:16 竖版排版（血泪教训）

**❌ 错误**: 所有内容挤在屏幕上方（0-800px），下方大片空白

**✅ 正确**: 内容均匀分布在 1920px 高度内

```typescript
// 使用 space-evenly 均匀分布
div style={{
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-evenly", // 关键！
  height: "100%",
  padding: "50px",
}}>
```

| 元素 | 推荐大小 |
|------|----------|
| 主标题 | 48-56px |
| 副标题 | 28-32px |
| 正文 | 22-26px |
| 小字 | 18-20px |

### 3. 场景过渡（惨痛教训）

**❌ 禁止**: 场景之间有画面静止且无配音的空白时间

**✅ 正确**: 无缝衔接或配音覆盖过渡

```typescript
// 错误示例
const PAUSE_FRAMES = 15; // 0.5秒空白

// 正确示例
<Sequence from={startFrame + duration * FPS}> // 立即切换
  <Audio src={staticFile("audio/02.mp3")} />
  <Scene2 />
</Sequence>
```

### 4. 文件名规范

必须包含时间戳：`{project-name}_{YYYYMMDD}_{HHMMSS}.mp4`

示例：`lobster-tutorial_20260301_032011.mp4`

---

## 快速开始

```bash
# 1. 创建项目目录
mkdir my-video && cd my-video

# 2. 编写脚本 script.md
# 3. 生成配音
cd /path/to/remotion-studio/public/my-video
edge-tts --voice zh-CN-XiaoxiaoNeural --text "配音文本" --write-media voice.mp3

# 4. 创建 Remotion 组件
# 5. 渲染
npx remotion render src/index.tsx MyVideo out/video.mp4
```

---

## 项目结构

```
my-video/
├── script.md           # 视频脚本（含时间轴和配音文本）
├── src/
│   └── Video.tsx       # Remotion 视频组件
├── public/
│   └── voice.mp3       # 配音文件
└── README.md
```

---

## 相关资源

- [OpenClaw](https://github.com/openclaw/openclaw) - 多 Agent 自动化框架
- [Remotion](https://www.remotion.dev/) - React 视频制作
- [Edge-TTS](https://github.com/rany2/edge-tts) - 免费中文配音

---

## 许可证

MIT © 2026
