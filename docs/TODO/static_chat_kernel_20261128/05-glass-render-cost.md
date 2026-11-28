---
title: 玻璃渲染开销
status: done
---

# 05 玻璃渲染开销 [DONE]

## 旧实现

- `Modifier.liquidGlass` 每个面板依次做 vibrancy、blur、lens 三段效果，其中 lens 开启 `chromaticAberration`。
- 色散会对同一区域再做多次通道采样，模糊半径不设上限。
- 聊天列表里每个气泡、每个输入框、抽屉每一项都是独立玻璃面板，滚动时每帧都要逐面板重采样。
- 背景图另外叠加一次全屏 `Modifier.blur`，半径完全由用户设置决定，没有上限。

## 意图修正

- 观感来自“半透明 + 轻微磨砂 + 边缘高光”，不来自色散与大半径模糊；后者只是把 GPU 时间换成肉眼几乎看不出的差异。
- 给所有模糊半径加上限，避免用户把半径拉满时让整机掉帧。

## 新实现

- `LiquidGlass` 模糊半径钳制到 `12dp`。
- 关闭 `chromaticAberration`，lens 折射从 12/18dp 降到 8/12dp。
- `Theme` 与 `AppBackgroundLayer` 的全屏背景模糊半径钳制到 `16dp`。

## 影响

- 每个玻璃面板的采样次数与采样核同时下降，列表滚动时掉帧应明显缓解。
- 观感变化很小：磨砂仍在，边缘高光仍在，只有色散彩边消失。

## 待评估

- 滚动期间临时降级为半透明卡片（需要接入列表滚动状态）。
- 背景图按显示尺寸降采样后加载，减少全屏模糊的输入分辨率。
- `release` 目前 `isMinifyEnabled = false`、`isShrinkResources = false`，开启 R8 与资源压缩是包体积的最大单项收益，需要先补全 keep 规则并在真机验证。