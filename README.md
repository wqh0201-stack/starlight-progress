# Starlight Progress / 星光进度条

Hana Player 里两条连在一起的动效，被拆成一个独立的 Remotion 项目：

1. **星光进度条**：已播放区不是纯色，而是一层六区封面色场 + 36 颗漂移的星。
2. **歌词消散**：切句时，旧句整句化开、从真实字迹里升起星尘，新句从尘里浮现。

仓库里既有可复用的 React 组件，也有一条 18 秒的横条演示片；渲染、调色、改速度都不需要回头动播放器。

演示片：[Motion Face · 星光进度条（15 s thin-bar 版）](https://motionface.cc/?recording=1b0c4d12-1b06-42ca-883a-e75f475a9436)

> Motion Face 的一个发布任务只对应一个视频，同任务不能换片。18 s 横条 + 歌词消散版是最新剪辑（`out/starlight-strip.mp4`），要上广场需要新的发布任务凭证。

## 它是什么

- **横条播放器**：封面在左，条内是歌名/歌手、居中的歌词、底部时间；进度填充就是那条星光带。条的宽度可以拉得很长，歌词始终在条中线。
- **进度填充**：封面按 2 行 × 3 列取样，六个色区各自变成一枚柔光椭圆；已播放区是这六枚椭圆的叠加，未播放区是同一张色场压暗。
- **36 颗星**：六档粒径（1.1 / 1.4 / 1.5 / 1.8 / 2.3 / 2.8 px，以 14 px 进度条为基准），每 6 颗里有 1 颗带细十字；每颗有自己的闪烁周期（2.4–5.8 s）和飞行周期（5.2–8.3 s）。
- **歌词消散**：旧句的 `opacity` 在下落、`blur` 在上升；144 颗星尘从旧句的真实字迹采样点出发，先在外侧散开、再向上飘；新句在切句点按 `cubic-bezier(.22,.61,.36,1)` 淡入。尘的出生窗是消散前 38%，所以不是「一下全爆」。
- **拖动**：前沿出现一片玻璃光片与椭圆辉光，进度跳跃。

## 来源

原实现是 `hanako-audio-player-simple`（Hana v2 App，AGPL-3.0）：

| 原文件 | 取走的什么 |
|---|---|
| `ui/index.html` `.strip-sparkles` | 36 条 `strip-flight` 的内联参数（位置、粒径、周期、延迟、颜色槽、十字分组） |
| `ui/style.css` `.progress-*` / `.strip-*` | 轨道叠层、前沿裁切、辉光呼吸、星点闪烁/漂移、玻璃光片、歌词行与时间字 |
| `ui/app.js` `stripColorField()` | 封面六区 → 色场 / 辉光 / 星色 |
| `ui/app.js` `stripLyricTransitionDuration()` / `createStripLyricDust()` / `paintStripLyricDust()` | 句间时长、星尘预算与出生窗、粒子速度/重力/尾迹、旧句模糊、新句淡入 |

原来的动画由浏览器 `animation-play-state` 和 canvas rAF 驱动，和播放器状态耦合。本项目把所有周期改成 **frame 驱动**：给定 `time` 就能确定任意一帧的星点位置、透明度、粒子坐标，所以 Remotion 的并发渲染不会出现帧间跳变。

原 CSS 里还有两个变量是历史遗留、当前关键帧并不使用：`--spark-left` 与 `--spark-x`。数据仍保留在 `SPARKS` 里，方便对照原实现，但不参与渲染。

## 结构

```
src/
  components/StarlightStrip.tsx      横条播放器（封面、身份、歌词、进度填充、星场、拖动光片）
  components/StarlightProgress.tsx   单独一条 14px 进度条（thin bar，可选）
  components/LyricDust.tsx           歌词星尘（SVG，144 粒子/次）
  components/Stage.tsx               背景、封面、角标
  compositions/StarlightStripDemo.tsx  18 秒横条演示片
  compositions/StarlightProgressDemo.tsx 15 秒 thin-bar 演示片（保留）
  lib/palette.ts                     六区色场 / 辉光 / 星色派生
  lib/sparks.ts                      36 条星轨的原始参数
  lib/lyric.ts                       句间时长 / 消散 / 淡入
  lib/lyric-dust.ts                  三句歌词的字迹采样点（em 坐标）
  lib/anim.ts                        CSS keyframe 采样、循环、缓动、确定性随机
  Root.tsx                           StarlightStrip / StarlightProgressBar 两个 composition
remotion.config.ts                   系统 Chrome、H.264、CRF、像素格式
public/grain.png                     演示片的静态胶片颗粒（256×256，平铺）
tools/make-lyric-dust.py             从系统字体采样歌词字迹，生成 lyric-dust.ts
docs/extraction.md                   逐项对照表与移植说明
```

## 用法

```tsx
import {StarlightStrip} from './components/StarlightStrip';
import {DEMO_FIELD} from './lib/palette';

<StarlightStrip
  width={1680}          // 整条（含封面）
  height={112}          // 条高；内部所有间距按 height/64 缩放
  progress={0.42}       // 0..1
  time={seconds}        // 秒，驱动星点与辉光
  field={DEMO_FIELD}
  cover={<YourCover />}   // 任意 React 节点，按 height*0.97 放进封面槽
  title="夜航星"
  artist="星尘电台"
  lyric={{
    text: '让风替我们翻页',
    opacity: 1,
    previous: '把夜色折成一张唱片',
    previousOpacity: 0.3,
    previousBlur: 0.6,
  }}
  lyricFontSize={38}
  durationSec={284}
  chromeOpacity={1}      // 0 = 只留歌词与星场（微距时用）
  dust={{text: '把夜色折成一张唱片', elapsed: 240, dissolve: 592, tail: 1014, idPrefix: 'a'}}
/>
```

`height` 是横向尺度，`lyricFontSize` 是歌词尺度。星尘的 `elapsed` 是毫秒；`dissolve` / `tail` 来自 `lyricTiming(interval)`，与播放器同一套公式。

想要别的封面配色，把 `DEMO_ZONES` 换成六个 `[h, s, l]` 色区，再跑 `buildStripField()`。想要别的歌词，改 `tools/make-lyric-dust.py` 里的三行文本并重跑，得到新的 `LYRIC_DUST`。

## 演示片

- 1920 × 1080，30 fps，18 s，H.264 / yuv420p / bt709。
- 分镜：横条入场 → 第一句淡入 → 第一句化开成星尘、第二句浮现 → 第二句化开、第三句浮现 → 拖动跳跃 → 片尾标题。
- 两次消散各有一小段 1.55× 推镜；推镜时封面/身份/时间淡出，只留歌词与星场。
- 成片低于 20 MB 的发布线。

```bash
npm install
npm run dev                  # Remotion Studio
npm run render               # out/starlight-strip.mp4（CRF 18 预览）
npm run render:master        # out/master.mp4（CRF 14 母版）
npm run encode               # 转 yuv420p/bt709，8 Mbps，出 out/starlight-strip.mp4
npm run typecheck
```

渲染机如果没有 `/Applications/Google Chrome.app`，删掉 `remotion.config.ts` 里的 `setBrowserExecutable`，Remotion 会自己下载 Headless Shell。

## 许可

AGPL-3.0。动效常量、色场算法、歌词消散的粒子逻辑来自 AGPL-3.0 的 `hanako-audio-player-simple`，所以这个拆出来的项目沿用同一许可；演示片的画面也按 AGPL-3.0 提供。
