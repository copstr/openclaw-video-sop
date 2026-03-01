# OpenClaw 视频制作标准流程 (SOP)

> 版本: 1.2
> 更新日期: 2026-03-01
> 适用场景: 使用 OpenClaw + Remotion 制作竖版教学/演示视频

---

## 更新记录

- **v1.2 (2026-03-01)**: 增加 9:16 竖版排版规范、文件名时间戳规范、场景过渡规范
- **v1.1 (2026-02-28)**: 增加 Edge-TTS 中文配音方案、项目参考案例
- **v1.0 (2026-02-28)**: 初始版本

---

## 一、前置准备

### 1.1 已安装的工具
```bash
# 检查 Remotion 环境
ls /Users/drivevr/remotion-studio

# 检查 edge-tts (中文配音必需)
/Users/drivevr/Library/Python/3.9/bin/edge-tts --version
```

### 1.2 项目目录结构
```
projects/{project-name}_{YYYYMMDD}_{HHMMSS}/
├── script.md           # 视频脚本（含时间轴和配音文本）
├── src/
│   ├── Video.tsx       # Remotion 视频组件
│   ├── Root.tsx        # Composition 配置
│   └── index.tsx       # 入口文件
├── public/audio/       # 配音文件
│   ├── 01_intro.mp3
│   ├── 02_scene.mp3
│   └── ...
└── output/             # 输出目录
    └── {project-name}_{YYYYMMDD}_{HHMMSS}.mp4
```

**⚠️ 文件名规范**: 必须包含时间戳，格式 `{project-name}_{YYYYMMDD}_{HHMMSS}.mp4`

---

## 二、标准制作流程

### Step 1: 创建项目目录
```bash
mkdir -p projects/{project-name}/{src,assets,output}
```

### Step 2: 编写视频脚本 (script.md)

**模板结构:**
```markdown
# {视频标题}

## 视频信息
- 尺寸: 1080x1920 (9:16 竖版)
- 帧率: 30fps
- 总时长: {X}秒 ({X*30}帧)
- 风格: {科技感/简洁/活泼等}

## 分镜脚本

### 第1段: {标题} (0:00-0:{X}, {X*30}帧)
**配音**: {配音文本}
**画面**: {画面描述}

### 第2段: {标题} ...
...

## TTS 分段列表

| 段落 | 时间 | 帧数 | 配音内容 |
|------|------|------|----------|
| 1 | 0:00-0:05 | 0-150 | ... |
| 2 | 0:05-0:15 | 150-450 | ... |
```

### Step 3: 生成中文配音

**使用 Edge-TTS (推荐)**:
```bash
# 中文女声 (晓晓)
/Users/drivevr/Library/Python/3.9/bin/edge-tts \
  --voice zh-CN-XiaoxiaoNeural \
  --text "{配音文本}" \
  --write-media /Users/drivevr/remotion-studio/public/{project-name}/voice-{n}.mp3

# 中文男声 (云健)
/Users/drivevr/Library/Python/3.9/bin/edge-tts \
  --voice zh-CN-YunjianNeural \
  --text "{配音文本}" \
  --write-media /Users/drivevr/remotion-studio/public/{project-name}/voice-{n}.mp3
```

**可用中文语音列表**:
- `zh-CN-XiaoxiaoNeural` - 女声 (推荐)
- `zh-CN-YunjianNeural` - 男声
- `zh-CN-YunxiNeural` - 男声

### Step 4: 创建 Remotion 视频组件

**关键配置:**
```typescript
// 竖版视频标准尺寸
width: 1080,
height: 1920,
fps: 30,

// 颜色配置 (科技感)
const COLORS = {
  bgGradient: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
  primary: '#00d4ff',
  secondary: '#bd00ff',
  accent: '#00ff88',
  text: '#ffffff',
  textSecondary: '#a0a0a0',
  codeBg: '#282a36',
  cardBg: 'rgba(255,255,255,0.05)',
};
```

**📱 9:16 竖版排版规范 (重要!)**

手机屏幕比例特殊，必须适配：

| 元素 | 规范 | 说明 |
|------|------|------|
| 主标题 | 48-56px | 手机观看要清晰 |
| 副标题 | 28-32px | 辅助信息 |
| 正文 | 22-26px | 列表项、描述文字 |
| 小字 | 18-20px | 标签、备注 |
| 内边距 | 40-60px | 左右留出安全边距 |
| 垂直分布 | 均匀分散 | 不要只挤在屏幕上方！ |
| 列表间距 | 20-30px | 项与项之间 |

**❌ 错误示例**: 所有内容挤在高度 0-800px 区域，下方大片空白
**✅ 正确示例**: 内容从高度 200px 均匀分布到 1700px，充分利用竖屏空间

**布局代码模板:**
```typescript
// 使用 flex 垂直均匀分布
<div style={{
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-evenly", // 关键！均匀分布
  alignItems: "center",
  height: "100%",
  padding: "50px",
}}>
  {/* 内容会均匀分布在 1920px 高度内 */}
</div>
```
```

**配音同步:**
```typescript
// 时间段映射示例 (30fps)
// 第1段: 0-5秒 (0-150帧)
<Audio src={staticFile('{project-name}/voice-1.mp3')} />
<Sequence from={0} durationInFrames={150}>
  <Scene1 />
</Sequence>

// 第2段: 5-15秒 (150-450帧)
<Sequence from={150}>
  <Audio src={staticFile('{project-name}/voice-2.mp3')} />
</Sequence>
<Sequence from={150} durationInFrames={300}>
  <Scene2 />
</Sequence>
```

**🔄 场景过渡规范 (重要!)**

**❌ 禁止**: 场景之间有画面静止且无配音的空白时间
**✅ 正确做法**:
1. **直接切换**: 前一场景配音结束，下一场景配音立即开始，画面同步切换
2. **配音覆盖过渡**: 如果必须有视觉过渡效果，确保过渡期间有配音覆盖

**错误示例 (不要这样做):**
```typescript
// ❌ 错误：15帧静止空白
const PAUSE_FRAMES = 15; // 0.5秒空白
<Sequence from={startFrame} durationInFrames={duration * FPS + PAUSE_FRAMES}>
```

**正确示例:**
```typescript
// ✅ 正确：配音结束立即切换
<Sequence from={startFrame} durationInFrames={duration * FPS}>
  <Audio src={staticFile("audio/01.mp3")} />
  <Scene1 />
</Sequence>
<Sequence from={startFrame + duration * FPS}> // 无缝衔接
  <Audio src={staticFile("audio/02.mp3")} />
  <Scene2 />
</Sequence>
```

### Step 5: 复制到 Remotion 环境
```bash
# 复制视频组件
cp projects/{project-name}/src/Video.tsx \
   /Users/drivevr/remotion-studio/src/{ProjectName}.tsx

# 复制配音文件到 public 目录
mkdir -p /Users/drivevr/remotion-studio/public/{project-name}
cp projects/{project-name}/assets/*.mp3 \
   /Users/drivevr/remotion-studio/public/{project-name}/
```

### Step 6: 更新 Root.tsx
在 `/Users/drivevr/remotion-studio/src/Root.tsx` 中添加:
```typescript
import { ProjectName } from './ProjectName';

<Composition
  id="ProjectName"
  component={ProjectName}
  durationInFrames={1800}  // 根据实际时长调整
  fps={30}
  width={1080}
  height={1920}
/>
```

### Step 7: 渲染视频
```bash
cd /Users/drivevr/remotion-studio

# 文件名必须包含时间戳
OUTPUT_NAME="{project-name}_$(date +%Y%m%d_%H%M%S).mp4"

npx remotion render src/index.tsx ProjectName \
  out/$OUTPUT_NAME \
  --codec=h264 \
  --pixel-format=yuv420p
```

**⚠️ 文件名规范检查清单:**
- [ ] 包含项目名称
- [ ] 包含日期时间戳 (`YYYYMMDD_HHMMSS`)
- [ ] 示例: `lobster-crm-tutorial_20260301_032011.mp4`

### Step 8: 复制到项目输出目录
```bash
cp /Users/drivevr/remotion-studio/out/{output-name}.mp4 \
   projects/{project-name}/output/video.mp4
```

### Step 9: 确认并发送视频给用户

**9.1 确认文件位置**
```bash
# 检查视频文件是否在工作区
ls -la projects/{project-name}/output/video-final.mp4

# 如果文件不在工作区根目录，复制一份（方便发送）
cp projects/{project-name}/output/video-final.mp4 \
   video-final-{project-name}.mp4
```

**9.2 发送视频**
- 使用 OpenClaw 消息工具发送视频
- 附带视频信息：时长、分辨率、文件大小
- 确认发送成功

**发送格式示例：**
```
🎬 {视频标题}（{X}分钟版）

已确认文件位置：workspace/projects/{project-name}/output/video-final.mp4
规格：1080×1920，{X}秒，{X}MB
```

---

## 三、提示词模板

### 3.1 用户需求提示词 (给 OpenClaw)
```
帮我做一个关于【主题】的竖版视频，要求：
- 时长：【X】秒左右
- 风格：【科技感/简洁/活泼】
- 内容：【具体内容描述】
- 配音：中文女声

注意：
1. 使用 edge-tts 生成中文配音 (voice: zh-CN-XiaoxiaoNeural)
2. 配音长度与视频长度保持一致
3. 配音时间戳与视频内容同步
```

### 3.2 脚本生成提示词
```
根据以下主题生成视频脚本：

主题：【填写主题】
时长：【X】秒
受众：【目标受众】

要求：
1. 分【N】段，每段配独立配音
2. 每段包含：时间段、配音文本、画面描述
3. 开头要有吸引力（黄金3秒）
4. 结尾要有 CTA (行动号召)
5. 提供 TTS 分段表格

输出格式：Markdown
```

### 3.3 Remotion 代码生成提示词
```
根据以下脚本生成 Remotion 视频组件：

【粘贴 script.md 内容】

要求：
1. 竖版 1080x1920，30fps
2. 科技感配色（深蓝背景+霓虹色）
3. 每段 Scene 组件独立
4. 使用 interpolate 做入场动画
5. 配音与画面严格同步
6. 添加适当的 emoji 图标

输出：完整的 Video.tsx 文件
```

---

## 四、常见问题 (FAQ)

### Q1: 配音是英文而不是中文？
**原因**: OpenClaw 内置 TTS 默认使用英文 voice
**解决**: 使用 edge-tts 生成中文配音
```bash
/Users/drivevr/Library/Python/3.9/bin/edge-tts \
  --voice zh-CN-XiaoxiaoNeural \
  --text "中文文本" \
  --write-media output.mp3
```

### Q2: 视频渲染失败？
**检查清单**:
- [ ] Remotion 组件已添加到 Root.tsx
- [ ] Composition ID 正确
- [ ] 配音文件路径正确 (staticFile('path'))
- [ ] 配音文件已复制到 public 目录

### Q3: 配音与画面不同步？
**解决**: 
1. 检查每段配音的实际时长
2. 调整 Sequence durationInFrames 匹配实际帧数
3. 使用 `ffprobe -show_entries format=duration -of csv="p=0" audio.mp3` 获取精确时长

### Q4: 竖版视频内容挤在上方？
**原因**: 使用了默认的 flex 布局，没有充分利用 1920px 高度
**解决**:
```typescript
// ✅ 使用 space-evenly 均匀分布
<div style={{
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-evenly", // 关键！
  height: "100%",
}}>
```

### Q5: 场景之间有空白静止画面？
**原因**: 场景之间添加了过渡停留时间，但没有配音覆盖
**解决**: 移除 `PAUSE_FRAMES`，让场景无缝衔接，或者确保过渡期间有配音
```typescript
// ❌ 不要这样做
const PAUSE_FRAMES = 15; // 0.5秒空白

// ✅ 直接无缝切换
<Sequence from={startFrame + duration * FPS}> // 下一场景立即开始
```

---

## 五、快速复用命令

### 一键生成中文配音 (6段)
```bash
PROJECT="my-project"
TEXT1="第一段配音文本"
TEXT2="第二段配音文本"
# ...

mkdir -p /Users/drivevr/remotion-studio/public/$PROJECT

/Users/drivevr/Library/Python/3.9/bin/edge-tts --voice zh-CN-XiaoxiaoNeural --text "$TEXT1" --write-media /Users/drivevr/remotion-studio/public/$PROJECT/voice-1.mp3
/Users/drivevr/Library/Python/3.9/bin/edge-tts --voice zh-CN-XiaoxiaoNeural --text "$TEXT2" --write-media /Users/drivevr/remotion-studio/public/$PROJECT/voice-2.mp3
# ...
```

### 快速渲染
```bash
cd /Users/drivevr/remotion-studio
npx remotion render src/index.tsx VideoWorkflowDemo out/video.mp4 --codec=h264
```

---

## 六、项目参考

### 项目1: openclaw-video-tutorial
**视频主题**: OpenClaw 视频制作经验分享
**时长**: 60秒 (1800帧 @ 30fps)
**文件位置**: 
- 脚本: `projects/openclaw-video-tutorial/script.md`
- 组件: `/Users/drivevr/remotion-studio/src/VideoWorkflowDemo.tsx`
- 输出: `projects/openclaw-video-tutorial/output/video-final.mp4`

### 项目2: workflow-sop-share (本流程实践)
**视频主题**: OpenClaw 视频制作完整流程分享
**时长**: 300秒 (9000帧 @ 30fps)
**配音**: 中文男声 (zh-CN-YunjianNeural)
**内容**: 9段完整流程教学
**文件位置**:
- 脚本: `projects/workflow-sop-share/script.md`
- 组件: `/Users/drivevr/remotion-studio/src/WorkflowSopShare.tsx`
- 输出: `projects/workflow-sop-share/output/video-final.mp4`

---

## 七、制作检查清单

每次制作视频前必须检查：

### 制作前
- [ ] 确认视频时长需求
- [ ] 确认配音性别（男/女）
- [ ] 确认风格（科技感/简洁/活泼）

### 制作中
- [ ] 9:16 竖版排版适配
  - [ ] 文字大小：标题48-56px，正文22-26px
  - [ ] 垂直分布：使用 `justifyContent: "space-evenly"`
  - [ ] 安全边距：左右40-60px
- [ ] 配音与画面同步
- [ ] 场景过渡无空白静止画面

### 制作后
- [ ] 文件名包含时间戳 (`{name}_{YYYYMMDD}_{HHMMSS}.mp4`)
- [ ] 视频分辨率确认 (1080×1920)
- [ ] 文件大小正常 (MB级别)
- [ ] 发送前确认文件位置

---

*此流程已固化，可直接复用* ✅
