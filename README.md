# Sola · 玻璃山景时钟

[打开在线时钟](https://peckzou.github.io/sola-clock/)

拖动钟面或底部刻度调时。右下角色点切换四个时段，Play a day 播放昼夜变化。左上方可切到当地时间，界面下方可选世界时钟或专注计时。

网页的玻璃机身、桌面和山景由 GLSL 实时绘制。浏览器需支持 WebGL 2。修改代码后运行 `python3 build.py` 更新 `docs/index.html`。

[打开可旋转三维模型](https://peckzou.github.io/sola-clock/model.html)。Blender 工程和 GLB 在仓库根目录。四张表盘贴图由新网页的 WebGL 画面生成。

重新生成三维版本时依次运行 `npm install`、`node capture-dials.cjs`、`python3 crop-dials.py`、`blender -b -P model.py` 和 `python3 viewbuild.py`。截取贴图需要 Chromium 和 Pillow。可用 `CHROMIUM` 指定现有浏览器。
