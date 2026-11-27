# 从播放器里拆出来的东西

这份文档只回答一个问题：演示片里每一帧的星、光、色，分别对应播放器源码里的哪一行规则。
代码自己会说话的部分（React 结构、镜头关键帧）不在这里重复。

## 1. 尺度的基准

播放器有两条尺度：细进度条 **14 px**（`.progress-ambient`），横条 **64 px**（`.strip-layout` 的 `--strip-height`）。
本项目保留两套比例尺：

- `StarlightProgress`（细条）以 14 为 `BASE_HEIGHT`，所有几何乘 `height / 14`。
- `StarlightStrip`（横条）以 64 为 `BASE_STRIP_HEIGHT`，条内间距乘 `height / 64`；星点另用 `sparkScale = 1.15 × height / 64`，因为原横条的星径仍是 1.1–2.8 px，不随条高变大。

| 量 | 生产值（14 / 64） | 演示（24 细条 / 112 横条） |
|---|---:|---:|
| 条高 | 14 / 64 | 24 / 112 |
| 星径 | 1.1–2.8 | 1.9–4.8 / 2.0–5.0 |
| 星辉光 | 4 / 10 px | 6.9 / 17.1 px（细条）· 8 / 20 px（横条） |
| 十字线宽 | 1 | 1.7 / 2.0 |
| 身份区宽 | 112 | —/ 196 |
| 歌词字号 | 16–22 | —/ 38 |
| 时间字号 | 11 | 18.9 / 14 |
| 前沿光片宽 | clamp(24, 7%, 64) | 同左 × 1.71 / 112 |

歌词字号 38 是从「64 px 条最高 22 px」按 112/64 推出来的：22 × 1.75 = 38.5。身份区、上下文左右 inset（136）同理。

## 2. 星轨数据

36 条 `strip-flight` 的内联样式原样搬进 `src/lib/sparks.ts`：

```html
<span class="strip-flight"
  style="--spark-left:3.00%;--spark-top:15%;--spark-size:1.4px;
         --spark-period:2.400s;--spark-delay:-0.000s;
         --spark-x:4px;--spark-y:-2px;
         --spark-color:var(--strip-star-0);
         --flow-period:5.200s;--flow-delay:-0.182s">
```

对应字段：`left / top / size / period / delay / x / y / color / flow / flowDelay`。

两个容易看漏的点：

- **`--spark-left` 和 `--spark-x` 在当前 CSS 里没有被任何关键帧使用。** 飞行轨道的宽度是「已播放宽度」，星点在 `left: calc(100% - 2px)`，所以每颗星都从前沿出发；`left` 是旧版铺满全宽的遗留数据。移植时保留，但不参与计算。
- **`top` 的百分比是相对 `.strip-sparkles` 的高度**，不是相对 1 px 高的飞行轨道。`strip-flight` 只有 1 px 高，`top: 15%` 落在 14 px 条的 2.1 px 处。

## 3. 动画函数

### 闪烁 `strip-ambient-spark`

```
0%   opacity .18, scale .65
28%  opacity .68
55%  opacity 1,   scale 1.25
78%  opacity .38
100% opacity .18, scale .65
```

`ease-in-out`，每颗星用自己的 `period / delay` 循环。实现是 `keyframes(pulse, [...])`，负延迟通过 `cycle(time, period, delay)` 还原成 0..1 的相位。

### 漂移 `strip-ambient-flow`

```
0%   opacity 0,   translate(0, 0)
6%   opacity 1
85%  opacity 1
100% opacity 0,   translate(-100%, var(--spark-y))
```

`linear`，周期 `flow`，相位 `flowDelay`。`translateX(-100%)` 的 100% 是飞行轨道的宽度，也就是「已播放区宽度」，所以星点正好从前沿走到条的最左端。

### 辉光呼吸

`.progress-played::before` 7.6 s，`::after` 10.3 s：

```
before  opacity .36 → .76 → .36, translate(-10,-2) scale(1.02) → (10,3) scale(1.08)
after   opacity .24 → .48 → .24, scaleX(-1) translateX(-8) → scaleX(-1) translateX(12)
```

两条周期互质，叠在一起不会同相呼吸。

### 十字

`.strip-flight:nth-child(6n+2) .strip-spark::before/::after`：第 2、8、14… 颗星各带一条横线和一条竖线，宽度是星径 + 6 px，1 px 高，两端透明的纸色渐变，90% 不透明。0 基索引里就是 `index % 6 === 1`。

### 前沿

`.progress-played` 用 `clip-path: inset(0 calc(100% - fill) 0 0 round 999px)` 做硬裁切。星点本身在 `overflow: hidden` 的已播放区里，所以越过前沿的部分会被裁掉，形成干净的圆角头。

拖动时 `.strip-front` 出现在 `left: fill` 处，`translateX(-100%)` 贴在头左侧：

- 光片宽度 `clamp(24px, 7%, 64px)`，左端用 `mask-image` 渐隐；
- 辉光宽度 `clamp(50px, 26%, 140px)`，`radial-gradient(ellipse at right center, ...)`；
- 松手后辉光走 `strip-seek-tap-glow` 1.4 s 或 `strip-seek-drag-glow`。

演示片的 11.2 s 拖动用的就是这套光片。

## 4. 六区色场

`ui/app.js` 的 `stripColorField(data, w, h)`：

1. 封面切成 2 行 × 3 列，共六个区；每区取「有彩主色」得到 `colors[0..5]`。
2. 同一份像素里挑较亮的有彩样本，得到 `brightColors[0..5]`。
3. 暗色场：每区 `hsl(h, s, .24)` 的椭圆径向渐变，位置 `(i%3*50%, i<3?0:100%)`，`transparent 68%`；最后再叠一条 `colors[0] → colors[5]` 的对角线渐变（L .22）。六个渐变按反序拼起来。
4. 星色：`hsl(h, min(1, s*1.15), clamp(L, .62, .78))`，L 取亮样本的明度。
5. 辉光：六颗星色各做一枚 `ellipse 22% 90% at (8 + i*17)% (i%2?88:12)%`，`transparent 80%`。

本项目的 `DEMO_ZONES` 是手选的六个色区（靛 / 青 / 紫 / 玫 / 钢蓝 / 琥珀），跑的是同一套 `buildStripField()`。演示片的封面图也是按这六个色区画的，所以「六区取色」的标注对得上。

## 5. 轨道叠层

生产 CSS 的 `.progress-track-base::before/::after` 是同一张色场，分别 10% 和 88% 叠两次；上面再盖 38% 的主题面纱。已播放区则是 `background-image: var(--strip-glow)`，没有底色，所以未播放区是「暗色场」，已播放区是「六枚亮椭圆」，两者的分界就是前沿。

组件里的顺序：

```
track base: field 10% + field 88% + surface 38%
played:     glow 100%（clip 到 progress）
            ├─ glow breathe ×2
            ├─ 36 flights（垂直 mask）
            └─ （拖动时）front glow + front band
time:       左侧当前 / 右侧总长
```

## 6. 和原实现的差异

| 项 | 原播放器 | 本项目 |
|---|---|---|
| 动画时钟 | CSS animation，随 `data-progress-motion` 暂停/播放 | JS 每帧采样，`time` 推进 |
| 星点垂直遮罩 | `.progress-sparkles` 的 3/8/13/17/23/27 px 固定 stops | 同样的 stops × `height/14` |
| 色场来源 | 真实封面 `getImageData` | 手选六区，跑同一套派生 |
| 尺寸 | 固定 14 / 64 px | 细条以 14 为基准，横条以 64 为基准 |
| 时间字 | 播放器状态驱动 | `durationSec * progress` |
| 玻璃光片 | 悬停/拖动触发 | `front` prop，演示片在 11.9 s 驱动 |
| 星轨 `left` / `x` | 数据存在但未使用 | 保留字段，未使用 |

垂直遮罩的 stops 在原 CSS 里是按更高的横条写的，落到 14 px 的进度条上只会吃到前 14 px。本项目按 `height/14` 等比缩放整组 stops，这样 24 px 和 56 px 的版本边缘过渡一致；如果你要的是「像素级复刻 14 px」，把 `verticalMask` 里的 `unit` 去掉即可。


## 7. 歌词消散

横条的歌词切换不是简单换字：旧句先化开，星尘从旧句的字迹里升起，新句再从尘里淡入。

### 7.1 时长

`ui/app.js` 的 `stripLyricTransitionDuration(interval, nextInterval)`：

```
pace     = clamp(interval, 0.35, 3.2)
dissolve = round((200 + pace * 80) * 1.3)
appear   = round((150 + pace * 40) * 1.3)
tail     = round((300 + pace * 150) * 1.3)
particles = dissolve + tail
lead     = round(dissolve * 0.72)
```

`1.3` 是罐头要的「更慢点」。`lead` 是句尾提前量：旧句在切句前就开始起雾，切句点已经基本化开。若还有下一句，`dissolve / appear / particles` 再用 `nextInterval * 650 / 520 / 900` 封顶，防止快歌积压。

演示片的两处：

| 切句 | interval | dissolve | appear | tail | lead | particles |
|---|---:|---:|---:|---:|---:|---:|
| 4.6 s | 3.2 s | 592 ms | 361 ms | 1014 ms | 426 ms | 1606 ms |
| 9.4 s | 4.8 s | 748 ms | 460 ms | 1365 ms | 539 ms | 2113 ms |

### 7.2 旧句

`paintStripLyricDust()`：

```
progress = smoothstep(elapsed / dissolve)
opacity  = 1 - progress
blur     = progress * 0.8 px
```

整句同时淡化，没有左→右擦除。`smoothstep` 是 `t*t*(3-2t)`。

### 7.3 星尘

- 预算：`round(320 * 0.45) = 144` 颗粒子（`STRIP_DUST_STRENGTH = 0.45`）。
- 采样：原实现把每个字画到离屏 canvas，按 `fontSize/7` 的步长取 alpha > 96 的像素，保证粒子真的落在笔画上。本项目用 `tools/make-lyric-dust.py` 在 Hiragino Sans GB 160 px 上做同一件事，把三句歌词的 144 个墨点存成 `em` 坐标（相对字迹盒中心），运行时不再读 canvas。
- 出生：`birth = rand(i+5) * dissolve * 0.38`，所以粒子在前 38% 的消散窗里陆续出现。
- 速度：`vx = (ox*34 + (rx-.5)*42) * (0.55 + strength*0.6)`，`vy = (oy*22 + (ry-.5)*30 - 12) * 同系数`；`ox/oy` 是墨点相对字迹盒的归一化坐标。
- 漂移：`x = x0 + vx*sec + sin(sec*5.2 + phase) * amp * sec`，`y = y0 + vy*sec - 3*sec²`；`amp` 1.4–5.6 px。
- 生命：`fadeIn = min(1, age/80)`，`fadeOut = max(0, 1 - max(0, life-.16)/.84)`，总 alpha 峰值 `0.35 + 0.6*strength`。
- 形状：`ry > 0.93` 是 flare（十字星芒），`ry > 0.8` 是 nebula（更大的柔光），其余是 dot；`ry < 0.22` 带一条沿速度反方向的短线尾迹。
- 颜色：六颗星色 + 歌词色，按 `rand(seed+3)` 取；精灵是白亮芯 + 彩色径向柔光，不是实心圆。

`src/components/LyricDust.tsx` 用 SVG 复刻：7 个 `radialGradient`（六星色 + 纸色），每颗粒子一个 `<g>`，内含柔光圆、白芯、flare 十字、可选尾迹。`strength` 在演示片里调到 0.6，比播放器的 0.45 稍强，为了在 1080p 里读得清。

### 7.4 新句

`renderStripLyric()` 在切句点给新句一个 `opacity: 0 → 1` 的 Web Animations 过渡，时长 `appearMs`，缓动 `cubic-bezier(.22,.61,.36,1)`。演示片用 `lyricAppear(elapsed, appear)` 采样同一条曲线；旧句的尘还在飘，新句从尘里浮出来。

### 7.5 演示片额外的两个镜头

- **推镜**：每次消散时，整条以歌词中心为原点推到 1.55×，封面、身份、时间用 `chromeOpacity` 淡到 0，只留歌词与星场。没有这一步，112 px 条里的尘在 1080p 画面上只有几个像素。
- **落镜**：切句后 0.6–0.9 s 拉回 1×，正好接住下一段播放。

这两步是演示片的镜头语言，不在播放器里；组件本身只负责 `chromeOpacity` 这一个开关。
