# 地球纹理来源

- 文件：earth_atmos_2048.jpg（2048 × 1024）
- 上游：[Three.js 官方仓库](https://github.com/mrdoob/three.js/blob/dev/examples/textures/planets/earth_atmos_2048.jpg)
- 示例：[misc_controls_fly](https://github.com/mrdoob/three.js/blob/dev/examples/misc_controls_fly.html)
- 获取日期：2026-10-10。仓库许可证另附 THREE-LICENSE.txt。
- 只用作地表外观，不用于实时天气、国界、太阳位置或昼夜时长计算。太阳位置及昼夜边界由本项目几何与光照产生；原图中云的分布为静态纹理。
- 教学地形、细胞、纸模、实验器材及实验台材质均由本项目代码生成。

## 日地月课程补充纹理 · 2026-12-16

- [NASA’s Scientific Visualization Studio · CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/)，Ernie Wright。lroc_color_2k.jpg 为 LRO LROC 月面图，中央经线 0°，北向上。教学可视化，未使用机构标志。[NASA 使用说明](https://www.nasa.gov/nasa-brand-center/images-and-media/)。
- lola-slope.png 由同页的 [LOLA 4 像素每度高程网格](https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/ldem_4_uint.tif) 计算。执行 node scripts/lunar-terrain.mjs ldem_4_uint.tif 可重建。横纵两个通道分别存东、北方向坡度。极区经度差分作限幅处理。仅近看月球时使用，未模拟地形投影、天平动或精确星历。
- [earth_lights_2048.png](https://github.com/mrdoob/three.js/blob/dev/examples/textures/planets/earth_lights_2048.png) 来自 Three.js 仓库的行星纹理示例，仓库许可见 THREE-LICENSE.txt。仅作静态夜间灯光示意。
