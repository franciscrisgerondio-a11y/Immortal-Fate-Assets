# Godot 4 Pixel-Crisp Import Guide

1. Copy `01_Native_640x360` (recommended for 640x360 base viewport) or `03_FullHD_1920x1080`
   into `res://assets/battlebacks/`.
2. Select all imported PNGs in the FileSystem dock -> **Import** tab:
   - `Compress / Mode`: **Lossless** (or VRAM Uncompressed for sharp edges)
   - `Mipmaps / Generate`: **Off**
   - Click **Reimport**.
3. On your `TextureRect` or `Sprite2D` node, set `Texture -> Filter` to **Nearest**.
4. Recommended `Project Settings -> Display -> Window`:
   - Viewport Width: `640`, Height: `360`
   - Stretch Mode: `viewport` (integer scaling optional).
