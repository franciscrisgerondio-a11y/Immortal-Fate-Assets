# Unity Pixel-Crisp Import Guide

1. Copy the desired resolution folder (`01_Native_640x360` for pixel-perfect 360p cameras,
   or `03_FullHD_1920x1080` for standard 1080p canvases) into `Assets/Art/Battlebacks/`.
2. Optional auto-importer: copy `BattlebackPixelImportPreset.cs` into `Assets/Editor/`.
   It automatically configures any texture inside a `*Battlebacks*` path with:
   - `Filter Mode`: **Point (no filter)**
   - `Compression`: **None**
   - `Generate Mip Maps`: **Disabled**
   - `Non-Power of 2`: **None**
3. Pair with a Pixel Perfect Camera (`Assets Pixels Per Unit = 1` or integer scale) when using
   the `640x360` native edition.
