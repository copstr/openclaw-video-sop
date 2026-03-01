# 示例：OpenClaw 经验分享视频

## 视频信息
- 尺寸: 1080x1920 (9:16 竖版)
- 帧率: 30fps
- 时长: 75秒 (2250帧)
- 风格: 科技感
- 配音: 中文女声 (zh-CN-XiaoxiaoNeural)

## 分镜脚本

### 第1段：开场 (0:00-0:05, 150帧)
**配音**: 昨天我成功用 OpenClaw 做了一个视频。今天我来分享完整经验。
**画面**: OpenClaw Logo 动效 + 文字浮现

### 第2段：创建视频团队 (0:05-0:15, 300帧)
**配音**: 首先，我创建了三个专业 Agent。video-operator 负责运营策划，video-creator 负责脚本创作和渲染，video-designer 负责封面设计。
**画面**: 三个 Agent 头像/图标 + 每个 Agent 的职责说明

### 第3段：安装技能包 (0:15-0:25, 300帧)
**配音**: 然后安装了必要的技能包。Remotion 视频工具包、Video Cog 长视频生成、还有视频生成技能。
**画面**: clawhub install 命令展示 + 技能包图标和说明

### 第4段：工作流程 (0:25-0:50, 750帧)
**配音**: 工作流程是这样的。我给出主题，运营小助手开始策划，创作小助手写出脚本并调用 TTS 生成配音，然后用 Remotion 渲染成视频。整个过程全自动，我只要等成品就行。
**画面**: 流程图动画 + 每个步骤的可视化

### 第5段：提示词示例 (0:50-1:05, 450帧)
**配音**: 提示词很简单。就像这样告诉我想做什么样的视频：帮我做一个关于什么的竖版视频，多长时间，什么风格。剩下的交给 Agent 团队自动完成。
**画面**: 提示词输入框 + 示例文字高亮

### 第6段：总结 (1:05-1:15, 300帧)
**配音**: 这就是用 OpenClaw 做视频的完整流程。从创建团队到安装技能，再到提示词交互，全流程自动化。现在你也可以试试了。
**画面**: 总结要点 + CTA 号召

## 配音分段表

| 段落 | 时间 | 帧数 | 配音内容 |
|------|------|------|----------|
| 1 | 0:00-0:05 | 0-150 | 昨天我成功用 OpenClaw 做了一个视频。今天我来分享完整经验。 |
| 2 | 0:05-0:15 | 150-450 | 首先，我创建了三个专业 Agent。video-operator 负责运营策划，video-creator 负责脚本创作和渲染，video-designer 负责封面设计。 |
| 3 | 0:15-0:25 | 450-750 | 然后安装了必要的技能包。Remotion 视频工具包、Video Cog 长视频生成、还有视频生成技能。 |
| 4 | 0:25-0:50 | 750-1500 | 工作流程是这样的。我给出主题，运营小助手开始策划，创作小助手写出脚本并调用 TTS 生成配音，然后用 Remotion 渲染成视频。整个过程全自动，我只要等成品就行。 |
| 5 | 0:50-1:05 | 1500-1950 | 提示词很简单。就像这样告诉我想做什么样的视频：帮我做一个关于什么的竖版视频，多长时间，什么风格。剩下的交给 Agent 团队自动完成。 |
| 6 | 1:05-1:15 | 1950-2250 | 这就是用 OpenClaw 做视频的完整流程。从创建团队到安装技能，再到提示词交互，全流程自动化。现在你也可以试试了。 |

## 生成配音命令

```bash
# 创建目录
mkdir -p /path/to/remotion-studio/public/openclaw-tutorial

# 生成6段配音
edge-tts --voice zh-CN-XiaoxiaoNeural --text "昨天我成功用 OpenClaw 做了一个视频。今天我来分享完整经验。" --write-media voice-1.mp3

edge-tts --voice zh-CN-XiaoxiaoNeural --text "首先，我创建了三个专业 Agent。video-operator 负责运营策划，video-creator 负责脚本创作和渲染，video-designer 负责封面设计。" --write-media voice-2.mp3

# ... 以此类推
```

## 关键代码片段

### 垂直均匀分布布局

```typescript
<div style={{
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-evenly",
  alignItems: "center",
  height: "100%",
  padding: "50px",
}}>
  <Title />      {/* 均匀分布 */}
  <Content />    {/* 均匀分布 */}
  <Footer />     {/* 均匀分布 */}
</div>
```

### 配音同步

```typescript
const FPS = 30;

// 第1段: 0-5秒 (150帧)
<Sequence from={0} durationInFrames={150}>
  <Audio src={staticFile('openclaw-tutorial/voice-1.mp3')} />
  <Scene1 />
</Sequence>

// 第2段: 5-15秒 (300帧)
<Sequence from={150} durationInFrames={300}>
  <Audio src={staticFile('openclaw-tutorial/voice-2.mp3')} />
  <Scene2 />
</Sequence>
```

## 经验教训

1. **文字要大**: 手机观看，标题至少 48px
2. **均匀分布**: 使用 `space-evenly` 充分利用 1920px 高度
3. **无缝过渡**: 场景之间不要留空白静止时间
4. **文件名加时间戳**: `openclaw-tutorial_20260228_143022.mp4`
5. **配音提前生成**: 用 edge-tts 确保中文朗读准确
