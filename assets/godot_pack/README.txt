TIANXU — GODOT 4.3+ PIXEL ART PILOT PACK
=========================================

Scope in this Pilot Pack:
- Hero: jian_qingxuan (2048x1024 SpriteFrames, 8x4 of 256x256, 8-frame human walk per direction)
- NPCs: sword_disciple_youth, sword_disciple_young_adult, sword_disciple_middle_aged, sword_disciple_elder
- Tileset: sword_jian_atlas.png (256x176, 16x16 tiles, 3x47 blob autotiles, 4-frame animated water)
- Props: sect_and_shrine (12 props in 16px multiples, including 80x80 x 6-frame rift_gate)
- Originals: Untouched source artwork preserved under godot_pack/originals/

1. GODOT 4.3+ PROJECT SETTINGS
-----------------------------------------
Open Project -> Project Settings -> Display -> Window:
- Size -> Viewport Width:  480
- Size -> Viewport Height: 270
- Stretch -> Mode:         viewport
- Stretch -> Aspect:       keep
- Stretch -> Scale Mode:   integer

Open Project -> Project Settings -> Rendering -> Textures:
- Canvas Textures -> Default Texture Filter: Nearest

Open Project -> Project Settings -> Rendering -> 2D:
- Snap -> Snap 2D Transforms to Pixel: ON
- Snap -> Snap 2D Vertices to Pixel:   ON

2. DEFAULT PNG IMPORT SETTINGS (Recommended)
-----------------------------------------
In the Import dock for all converted PNG files (characters/, tilesets/, props/):
- Compress -> Mode:         Lossless
- Mipmaps -> Generate:      OFF
- Process -> Fix Alpha Border: OFF (alpha is already strict 0/255)
Click "Set as Default for 'Texture2D'" then Reimport.

3. HOW TO USE IN GODOT 4.3+
-----------------------------------------
- Characters: Add an AnimatedSprite2D node and assign
  res://assets/characters/<name>/<name>.tres to Sprite Frames.
  Animations included: idle_down, idle_left, idle_right, idle_up,
  walk_down, walk_left, walk_right, walk_up (8 frames @ 10 fps, looping).
  Set Offset -> Centered: ON so the bottom-center foot baseline
  aligns directly onto your tile center!

- Tileset: Add a TileMapLayer node and assign
  res://assets/tilesets/sword_jian/sword_jian.tres to Tile Set.
  Terrain Set 0 includes 4 terrains (ground, water, path, cliff) with
  full 47-tile 3x3 Minimal blob peering bits + 4-frame animated water
  + Physics Layer 0 collision + Custom Data layers:
  walkable (bool), water_depth (int), ledge_dir (String),
  footstep (String), encounter (String).

- Props: Place Sprite2D (or AnimatedSprite2D for rift_gate, lantern_tower,
  fountain, incense_censer) using the bottom-center anchor and tile footprints
  listed in godot_pack/manifest.json.
