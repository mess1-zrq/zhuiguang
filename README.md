# 追光高中 · 校园三维模型

用 Three.js 按建筑尺寸、楼层和开间生成校园。模型包含校门、教学楼、宿舍、食堂、实验室、办公楼、运动场、看台和室外绿化。室内陈设包括课桌椅、黑板、床铺、餐桌和实验台。

## 接入场景

在仓库根目录运行 `npm ci` 安装 Three.js 0.175.0。将源码和 `materials/` 目录一起放入支持 ES 模块的浏览器项目，保留相对路径。下例使用已有的 Three.js 场景和相机。

```js
import { campus } from './campus.js'

const site = await campus(scene)
site.lod(camera.position, 90)
```

`campus(scene)` 加载贴图和字体，将模型添加到场景并返回建模数据。可通过 `site.buildings` 查看各建筑及构件。模型默认显示全部细节。若需减少远景绘制量，可在相机位置变化时调用 `site.lod`，第二个参数为细节显示距离，单位为米。

坐标系以 Y 轴向上，X 轴正向为东，Z 轴正向为南。场景采用米制，建筑尺寸根据公开资料和照片估算，仅供视觉展示。

## 源码索引

| 内容 | 主要文件 |
| --- | --- |
| 场景组装、局部坐标和实例化 | [campus.js](campus.js)、[structure.js](structure.js) |
| 楼体、立面、门窗和屋顶 | [buildings.js](buildings.js)、[facades.js](facades.js)、[doors.js](doors.js)、[roofs.js](roofs.js) |
| 教室、宿舍、食堂和实验室 | [classroom.js](classroom.js)、[dormitory.js](dormitory.js)、[dining.js](dining.js)、[laboratory.js](laboratory.js) |
| 校门、运动场、地面和植被 | [gate.js](gate.js)、[field.js](field.js)、[grounds.js](grounds.js)、[trees.js](trees.js) |
| 材质、表面处理和纹理 | [materials.js](materials.js)、[finishes.js](finishes.js)、[materials/](materials/) |

贴图与字体来源见 [materials/credits.txt](materials/credits.txt)，字体许可见 [materials/OFL.txt](materials/OFL.txt)。
