export type AtlasAssetId =
  | 'grass'
  | 'tall_grass'
  | 'wildflower'
  | 'dirt'
  | 'cobble'
  | 'water'
  | 'bridge_plank'
  | 'lotus_pond'
  | 'flagstone'
  | 'moss_stone'
  | 'brick_wall'
  | 'talisman_wall'
  | 'torch_wall'
  | 'rune_sigil'
  | 'spike_trap'
  | 'iron_gate'
  // Tianxu Biome Flora & Nature
  | 'bamboo_clump'
  | 'bamboo_tall'
  | 'tree_pine'
  | 'tree_peach'
  | 'willow_tree'
  | 'bush'
  | 'reeds'
  | 'boulder'
  | 'stone_lantern'
  | 'signpost'
  | 'incense_burner'
  | 'crystal'
  | 'fallen_log'
  | 'bamboo_fence'
  // Tianxu Sect Settlement & Landmarks
  | 'sect_pavilion'
  | 'archway'
  | 'shrine'
  | 'bagua_portal'
  | 'monolith'
  | 'notice_board'
  | 'pagoda_lantern'
  | 'alchemy_stall'
  | 'timber_bridge'
  // Tianxu Hollow Maw & Crypt Props
  | 'bagua_altar'
  | 'abyss_maw'
  | 'dry_bones'
  | 'demon_roots'
  | 'blood_crystal'
  | 'magma_rock'
  | 'mossy_pillar'
  | 'ribcage_arch'
  | 'ruined_bookcase'
  | 'fallen_pillar'
  | 'obsidian_crystal'
  | 'demon_throne'
  | 'pillar'
  | 'chest_silver'
  | 'urns'
  | 'jade_seal'
  // Tianxu Field Arts & Loot
  | 'bramble_barrier'
  | 'heavy_boulder'
  | 'sealed_door'
  | 'cliff_rocks'
  | 'lightning_spire'
  | 'qi_bridge'
  | 'spirit_herbs'
  | 'jade_ore_vein'
  | 'spirit_spring'
  | 'treasure_open'
  | 'chest_wood'
  // Tianxu Sect Interiors & Seal Walls
  | 'campfire'
  | 'tea_tatami'
  | 'scroll_bookcase'
  | 'herb_cabinet'
  | 'rosewood_bed'
  | 'training_rack'
  | 'lantern'
  | 'seal_barrier'
  | 'ink_screen'
  // Auxiliary overlay sprite (used internally for lotus_pond)
  | 'lotus_blossom';

export interface AtlasTileMeta {
  id: AtlasAssetId;
  label: string;
  layer: 'ground' | 'prop';
  zone: 'forest' | 'dungeon' | 'shared';
  solid: boolean;
  scaleW?: number;
  scaleH?: number;
  baseSinkRatio?: number;
  shadowKind?: 'organic' | 'isometric' | 'canopy' | 'none';
  glowColor?: string;
  glowRadius?: number;
  interactiveText?: string;
}

export const ATLAS_PALETTE: AtlasTileMeta[] = [
  // Bamboo Grove & Mountain Ground
  { id: 'grass', label: 'Jade Grass', layer: 'ground', zone: 'forest', solid: false },
  { id: 'tall_grass', label: 'Clover Turf', layer: 'ground', zone: 'forest', solid: false },
  { id: 'wildflower', label: 'Spirit Wildflowers', layer: 'ground', zone: 'forest', solid: false },
  { id: 'dirt', label: 'Mountain Trail', layer: 'ground', zone: 'forest', solid: false },
  { id: 'cobble', label: 'Temple Flagstone', layer: 'ground', zone: 'forest', solid: false },
  { id: 'water', label: 'Celadon Stream', layer: 'ground', zone: 'forest', solid: true },
  { id: 'bridge_plank', label: 'Timber Bridge Deck', layer: 'ground', zone: 'forest', solid: false },
  {
    id: 'lotus_pond',
    label: 'Lotus Water',
    layer: 'ground',
    zone: 'forest',
    solid: true,
    interactiveText: 'Pink spirit lotuses drift across the clear mountain pool.',
  },

  // Ancient Tomb & Crypt Ground
  { id: 'flagstone', label: 'Granite Flagstone', layer: 'ground', zone: 'dungeon', solid: false },
  { id: 'moss_stone', label: 'Mossy Crypt Floor', layer: 'ground', zone: 'dungeon', solid: false },
  { id: 'brick_wall', label: 'Cloud-Relief Wall', layer: 'ground', zone: 'dungeon', solid: true },
  {
    id: 'talisman_wall',
    label: 'Talisman Seal Wall',
    layer: 'ground',
    zone: 'dungeon',
    solid: true,
    interactiveText: 'A cinnabar Daoist sealing talisman suppresses demonic qi.',
  },
  {
    id: 'torch_wall',
    label: 'Bronze Sconce Wall',
    layer: 'ground',
    zone: 'dungeon',
    solid: true,
    glowColor: 'rgba(245, 158, 11, 0.28)',
    glowRadius: 1.5,
  },
  {
    id: 'rune_sigil',
    label: 'Bagua Teleport Seal',
    layer: 'ground',
    zone: 'dungeon',
    solid: false,
    glowColor: 'rgba(56, 189, 248, 0.28)',
    glowRadius: 1.5,
    interactiveText: 'Eight-Trigram Bagua array hums with cyan spiritual qi.',
  },
  {
    id: 'spike_trap',
    label: 'Tomb Spike Trap',
    layer: 'ground',
    zone: 'dungeon',
    solid: false,
    interactiveText: 'Concealed bronze spikes guard the outer tomb corridor.',
  },
  {
    id: 'iron_gate',
    label: 'Sealed Tomb Gate',
    layer: 'ground',
    zone: 'dungeon',
    solid: true,
    interactiveText: 'Heavy stone crypt archway sealed by ancient sword energy.',
  },

  // Tianxu Sect Settlement & Landmarks
  {
    id: 'sect_pavilion',
    label: 'Sect Hall Pavilion',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 2.3,
    scaleH: 2.1,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    interactiveText: 'Azure Sword Sect Hall: Elders gather here to bestow cultivation missions.',
  },
  {
    id: 'shrine',
    label: 'Lotus Jian Shrine',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.48,
    scaleH: 1.85,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    glowColor: 'rgba(94, 234, 212, 0.28)',
    glowRadius: 1.75,
    interactiveText: 'Lotus Jian Shrine: Spiritual qi replenished and cultivation record saved.',
  },
  {
    id: 'archway',
    label: 'Stone Paifang Gate',
    layer: 'prop',
    zone: 'shared',
    solid: false,
    scaleW: 1.82,
    scaleH: 1.76,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    interactiveText: 'Mossy stone paifang marking the outer mountain sect boundary.',
  },
  {
    id: 'bagua_portal',
    label: 'Dragon Bagua Portal',
    layer: 'prop',
    zone: 'shared',
    solid: false,
    scaleW: 1.75,
    scaleH: 1.82,
    baseSinkRatio: 0.07,
    shadowKind: 'isometric',
    glowColor: 'rgba(94, 234, 212, 0.34)',
    glowRadius: 1.8,
    interactiveText: 'Carved twin-dragon realm gate swirling with spatial spirit mist.',
  },
  {
    id: 'monolith',
    label: 'Bagua Daoist Stele',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.32,
    scaleH: 1.68,
    baseSinkRatio: 0.07,
    shadowKind: 'isometric',
    glowColor: 'rgba(56, 189, 248, 0.24)',
    glowRadius: 1.5,
    interactiveText: 'Daoist Stele: "One sword cleaves the mist; Eight Trigrams seal the abyss."',
  },
  {
    id: 'notice_board',
    label: 'Sect Quest Board',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.65,
    scaleH: 1.36,
    baseSinkRatio: 0.06,
    shadowKind: 'isometric',
    interactiveText: 'Bounty Board: Sect disciples post spirit-beast subjugation notices here.',
  },
  {
    id: 'pagoda_lantern',
    label: 'Pagoda Beacon Tower',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.32,
    scaleH: 1.86,
    baseSinkRatio: 0.07,
    shadowKind: 'isometric',
    glowColor: 'rgba(251, 191, 36, 0.32)',
    glowRadius: 1.75,
    interactiveText: 'Warm spirit-lamp light shines from the timber watchtower lantern.',
  },
  {
    id: 'alchemy_stall',
    label: 'Herb & Pill Stall',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.78,
    scaleH: 1.48,
    baseSinkRatio: 0.06,
    shadowKind: 'isometric',
    interactiveText: 'Apothecary Merchant: Freshly dried spirit herbs and porcelain elixir jars.',
  },
  {
    id: 'timber_bridge',
    label: 'Arched Cedar Bridge',
    layer: 'prop',
    zone: 'shared',
    solid: false,
    scaleW: 1.76,
    scaleH: 1.32,
    baseSinkRatio: 0.1,
    shadowKind: 'isometric',
  },

  // Tianxu Biome Flora & Nature
  {
    id: 'bamboo_clump',
    label: 'Bamboo Clump',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.56,
    scaleH: 1.72,
    baseSinkRatio: 0.04,
    shadowKind: 'canopy',
  },
  {
    id: 'bamboo_tall',
    label: 'Tall Bamboo Grove',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.48,
    scaleH: 1.82,
    baseSinkRatio: 0.04,
    shadowKind: 'canopy',
  },
  {
    id: 'tree_pine',
    label: 'Gnarled Spirit Pine',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.74,
    scaleH: 1.78,
    baseSinkRatio: 0.04,
    shadowKind: 'canopy',
  },
  {
    id: 'tree_peach',
    label: 'Peach Blossom Tree',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.68,
    scaleH: 1.78,
    baseSinkRatio: 0.04,
    shadowKind: 'canopy',
  },
  {
    id: 'willow_tree',
    label: 'Weeping Spirit Willow',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.66,
    scaleH: 1.78,
    baseSinkRatio: 0.04,
    shadowKind: 'canopy',
  },
  {
    id: 'bush',
    label: 'Fern & Spirit Shrub',
    layer: 'prop',
    zone: 'forest',
    solid: false,
    scaleW: 1.15,
    scaleH: 1.05,
    baseSinkRatio: 0.05,
    shadowKind: 'organic',
  },
  {
    id: 'reeds',
    label: 'Stream Reeds & Cattails',
    layer: 'prop',
    zone: 'forest',
    solid: false,
    scaleW: 1.1,
    scaleH: 1.24,
    baseSinkRatio: 0.04,
    shadowKind: 'organic',
  },
  {
    id: 'boulder',
    label: 'Mossy Boulder',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.14,
    scaleH: 1.08,
    baseSinkRatio: 0.06,
    shadowKind: 'organic',
  },
  {
    id: 'stone_lantern',
    label: 'Stone Courtyard Lantern',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 0.98,
    scaleH: 1.46,
    baseSinkRatio: 0.06,
    shadowKind: 'isometric',
    glowColor: 'rgba(251, 191, 36, 0.24)',
    glowRadius: 1.4,
    interactiveText: 'Warm candlelight flickers inside the carved stone lantern.',
  },
  {
    id: 'signpost',
    label: 'Sect Trail Signpost',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.02,
    scaleH: 1.36,
    baseSinkRatio: 0.04,
    shadowKind: 'organic',
    interactiveText: 'Wooden Signpost: "North to Lotus Sword Peak · East to Ancient Crypt."',
  },
  {
    id: 'incense_burner',
    label: 'Bronze Incense Censer',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.02,
    scaleH: 1.28,
    baseSinkRatio: 0.05,
    shadowKind: 'organic',
    interactiveText: 'Sandalwood smoke curls upward from the Daoist bronze censer.',
  },
  {
    id: 'crystal',
    label: 'Spirit Jade Crystal',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.1,
    scaleH: 1.32,
    baseSinkRatio: 0.07,
    shadowKind: 'organic',
    glowColor: 'rgba(94, 234, 212, 0.30)',
    glowRadius: 1.55,
    interactiveText: 'Condensed heaven-and-earth spiritual qi shimmers inside the jade crystal.',
  },
  {
    id: 'fallen_log',
    label: 'Mossy Fallen Pine',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.38,
    scaleH: 0.98,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
  },
  {
    id: 'bamboo_fence',
    label: 'Bamboo Railing',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.28,
    scaleH: 1.02,
    baseSinkRatio: 0.05,
    shadowKind: 'isometric',
  },

  // Tianxu Field Arts, Obstacles & Loot
  {
    id: 'spirit_herbs',
    label: 'Lingzhi & Spirit Ginseng',
    layer: 'prop',
    zone: 'forest',
    solid: false,
    scaleW: 1.15,
    scaleH: 1.15,
    baseSinkRatio: 0.05,
    shadowKind: 'organic',
    glowColor: 'rgba(110, 231, 183, 0.24)',
    glowRadius: 1.3,
    interactiveText: 'Gathered rare Crimson Lingzhi & Millennium Spirit Ginseng!',
  },
  {
    id: 'jade_ore_vein',
    label: 'Jade Crystal Vein',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.24,
    scaleH: 1.32,
    baseSinkRatio: 0.07,
    shadowKind: 'organic',
    glowColor: 'rgba(52, 211, 153, 0.24)',
    glowRadius: 1.4,
    interactiveText: 'High-grade spirit stone ore vein shimmering with wood-element qi.',
  },
  {
    id: 'spirit_spring',
    label: 'Spirit Spring Vortex',
    layer: 'prop',
    zone: 'shared',
    solid: false,
    scaleW: 1.35,
    scaleH: 1.1,
    baseSinkRatio: 0.08,
    shadowKind: 'none',
    glowColor: 'rgba(94, 234, 212, 0.30)',
    glowRadius: 1.5,
    interactiveText: 'Pure spirit spring water restores stamina and clears meridians.',
  },
  {
    id: 'lightning_spire',
    label: 'Thunder Qi Spire',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.1,
    scaleH: 1.58,
    baseSinkRatio: 0.06,
    shadowKind: 'isometric',
    glowColor: 'rgba(56, 189, 248, 0.32)',
    glowRadius: 1.6,
    interactiveText: 'Bronze Thunder-Array beacon humming with crackling lightning qi.',
  },
  {
    id: 'qi_bridge',
    label: 'Jade Qi Spirit Bridge',
    layer: 'prop',
    zone: 'forest',
    solid: false,
    scaleW: 1.66,
    scaleH: 1.34,
    baseSinkRatio: 0.08,
    shadowKind: 'none',
    glowColor: 'rgba(52, 211, 153, 0.28)',
    glowRadius: 1.6,
    interactiveText: 'Manifested Jade-Qi arch bridging across the mountain mist.',
  },
  {
    id: 'chest_wood',
    label: 'Carved Spirit Chest',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.08,
    scaleH: 1.08,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    interactiveText: 'Opened chest: Discovered 2× Spirit Condensation Pills and 120 Spirit Stones!',
  },
  {
    id: 'treasure_open',
    label: 'Gold-Ingot Coffer',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.18,
    scaleH: 1.14,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    glowColor: 'rgba(251, 191, 36, 0.28)',
    glowRadius: 1.4,
    interactiveText: 'Imperial Coffer: Overflowing with golden sycee ingots and jade pendants!',
  },
  {
    id: 'bramble_barrier',
    label: 'Thorny Bramble Barrier',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.24,
    scaleH: 1.18,
    baseSinkRatio: 0.05,
    shadowKind: 'organic',
    interactiveText: 'Dense spirit-thorns block the trail—requires Fire Qi or Sword Slash.',
  },
  {
    id: 'heavy_boulder',
    label: 'Movable Seal Boulder',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.24,
    scaleH: 1.28,
    baseSinkRatio: 0.06,
    shadowKind: 'organic',
  },
  {
    id: 'sealed_door',
    label: 'Talisman Tomb Door',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.3,
    scaleH: 1.6,
    baseSinkRatio: 0.06,
    shadowKind: 'isometric',
    glowColor: 'rgba(245, 158, 11, 0.28)',
    glowRadius: 1.45,
    interactiveText: 'Bronze tomb doors bound by a glowing Daoist sealing talisman.',
  },
  {
    id: 'cliff_rocks',
    label: 'Cracked Cliff Rocks',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.32,
    scaleH: 1.18,
    baseSinkRatio: 0.06,
    shadowKind: 'organic',
  },

  // Tianxu Sect Interiors & Formation Seals
  {
    id: 'campfire',
    label: 'Yin-Yang Alchemy Tripod',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.14,
    scaleH: 1.32,
    baseSinkRatio: 0.06,
    shadowKind: 'organic',
    glowColor: 'rgba(245, 158, 11, 0.34)',
    glowRadius: 1.75,
    interactiveText: 'Alchemy embers crackle inside the three-legged Yin-Yang bronze cauldron.',
  },
  {
    id: 'lantern',
    label: 'Talisman Pillar Lantern',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 0.96,
    scaleH: 1.56,
    baseSinkRatio: 0.06,
    shadowKind: 'isometric',
    glowColor: 'rgba(251, 146, 60, 0.34)',
    glowRadius: 1.6,
    interactiveText: 'Carved stone lantern engraved with glowing crimson sealing runes.',
  },
  {
    id: 'seal_barrier',
    label: 'Cinnabar Array Seal',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.42,
    scaleH: 1.32,
    baseSinkRatio: 0.04,
    shadowKind: 'none',
    glowColor: 'rgba(245, 158, 11, 0.36)',
    glowRadius: 1.7,
    interactiveText: 'Floating golden-crimson talisman array guarding the inner sanctum.',
  },
  {
    id: 'tea_tatami',
    label: 'Mat & Tea Scroll Table',
    layer: 'prop',
    zone: 'forest',
    solid: false,
    scaleW: 1.5,
    scaleH: 1.24,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    interactiveText: 'Bamboo meditation mat laid with jasmine tea and an unfinished scripture.',
  },
  {
    id: 'scroll_bookcase',
    label: 'Sect Scripture Rack',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.42,
    scaleH: 1.54,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    interactiveText: 'Neatly bound sword manuals and bamboo cultivation scrolls.',
  },
  {
    id: 'herb_cabinet',
    label: 'Apothecary Cabinet',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.42,
    scaleH: 1.48,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    interactiveText: 'Dozens of labeled wooden drawers stocked with spirit roots and pills.',
  },
  {
    id: 'rosewood_bed',
    label: 'Carved Rosewood Bed',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.48,
    scaleH: 1.3,
    baseSinkRatio: 0.09,
    shadowKind: 'isometric',
    interactiveText: 'Rest upon the celadon silk quilt to recover stamina and spirit qi.',
  },
  {
    id: 'training_rack',
    label: 'Martial Dummy & Weapons',
    layer: 'prop',
    zone: 'forest',
    solid: true,
    scaleW: 1.52,
    scaleH: 1.44,
    baseSinkRatio: 0.06,
    shadowKind: 'isometric',
    interactiveText: 'Wooden Wing-Chun training post beside Jian swords and halberds.',
  },
  {
    id: 'ink_screen',
    label: 'Mountain Ink Screen',
    layer: 'prop',
    zone: 'shared',
    solid: true,
    scaleW: 1.46,
    scaleH: 1.46,
    baseSinkRatio: 0.07,
    shadowKind: 'isometric',
  },

  // Tianxu Hollow Maw & Ancient Crypt Props
  {
    id: 'bagua_altar',
    label: 'Bagua Cultivation Dais',
    layer: 'prop',
    zone: 'shared',
    solid: false,
    scaleW: 1.44,
    scaleH: 1.12,
    baseSinkRatio: 0.09,
    shadowKind: 'isometric',
    glowColor: 'rgba(94, 234, 212, 0.28)',
    glowRadius: 1.55,
    interactiveText: 'Octagonal Bagua dais pulsing with ancient formation light.',
  },
  {
    id: 'abyss_maw',
    label: 'Dark Abyssal Maw',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.44,
    scaleH: 1.38,
    baseSinkRatio: 0.08,
    shadowKind: 'none',
    glowColor: 'rgba(168, 85, 247, 0.34)',
    glowRadius: 1.7,
    interactiveText: 'Violet-black demonic miasma swirls up from the Hollow Maw.',
  },
  {
    id: 'dry_bones',
    label: 'Withered Grass & Bones',
    layer: 'prop',
    zone: 'dungeon',
    solid: false,
    scaleW: 1.24,
    scaleH: 1.05,
    baseSinkRatio: 0.05,
    shadowKind: 'organic',
  },
  {
    id: 'demon_roots',
    label: 'Withered Demon Roots',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.32,
    scaleH: 1.18,
    baseSinkRatio: 0.05,
    shadowKind: 'organic',
  },
  {
    id: 'blood_crystal',
    label: 'Crimson Blood Crystal',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.1,
    scaleH: 1.36,
    baseSinkRatio: 0.07,
    shadowKind: 'organic',
    glowColor: 'rgba(244, 63, 94, 0.32)',
    glowRadius: 1.5,
    interactiveText: 'Condensed Blood-Qi shard resonating with demonic aura.',
  },
  {
    id: 'magma_rock',
    label: 'Magma Ore Rock',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.24,
    scaleH: 1.18,
    baseSinkRatio: 0.07,
    shadowKind: 'organic',
    glowColor: 'rgba(249, 115, 22, 0.30)',
    glowRadius: 1.45,
  },
  {
    id: 'mossy_pillar',
    label: 'Mossy Ruined Pillar',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.04,
    scaleH: 1.62,
    baseSinkRatio: 0.07,
    shadowKind: 'isometric',
  },
  {
    id: 'ribcage_arch',
    label: 'Giant Beast Ribcage',
    layer: 'prop',
    zone: 'dungeon',
    solid: false,
    scaleW: 1.56,
    scaleH: 1.56,
    baseSinkRatio: 0.05,
    shadowKind: 'organic',
  },
  {
    id: 'ruined_bookcase',
    label: 'Dusty Crypt Bookcase',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.28,
    scaleH: 1.46,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    interactiveText: 'Scattered forbidden scrolls spill from the weathered crypt shelf.',
  },
  {
    id: 'fallen_pillar',
    label: 'Fallen Stone Column',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.38,
    scaleH: 1.12,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
  },
  {
    id: 'obsidian_crystal',
    label: 'Obsidian Spirit Crystal',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.06,
    scaleH: 1.48,
    baseSinkRatio: 0.06,
    shadowKind: 'organic',
    glowColor: 'rgba(56, 189, 248, 0.34)',
    glowRadius: 1.6,
    interactiveText: 'Hovering yin-cold obsidian crystal veined with spirit light.',
  },
  {
    id: 'demon_throne',
    label: 'Crimson Demon Throne',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.46,
    scaleH: 1.62,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    glowColor: 'rgba(225, 29, 72, 0.32)',
    glowRadius: 1.7,
    interactiveText: 'Obsidian throne wreathed in crimson demonic flame.',
  },
  {
    id: 'pillar',
    label: 'Dragon Relief Pillar',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.02,
    scaleH: 1.72,
    baseSinkRatio: 0.07,
    shadowKind: 'isometric',
  },
  {
    id: 'chest_silver',
    label: 'Iron-Bound Tomb Chest',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.16,
    scaleH: 1.12,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    interactiveText: 'Opened tomb coffer: Found an Ancient Sword Manual fragment!',
  },
  {
    id: 'urns',
    label: 'Celadon Spirit Urns',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.18,
    scaleH: 1.12,
    baseSinkRatio: 0.07,
    shadowKind: 'organic',
  },
  {
    id: 'jade_seal',
    label: 'Jade Guardian Seal',
    layer: 'prop',
    zone: 'dungeon',
    solid: true,
    scaleW: 1.16,
    scaleH: 1.24,
    baseSinkRatio: 0.08,
    shadowKind: 'isometric',
    glowColor: 'rgba(94, 234, 212, 0.22)',
    glowRadius: 1.35,
    interactiveText: 'Carved jade lion seal resting upon a bronze-inlaid pedestal.',
  },
];

export const ATLAS_META_MAP = new Map<AtlasAssetId, AtlasTileMeta>(
  ATLAS_PALETTE.map((item) => [item.id, item])
);

type SheetKey = 'flora' | 'settlement' | 'hollow' | 'field' | 'interiors' | 'dungeon';

const SHEET_URLS: Record<SheetKey, string> = {
  flora: '/src/assets/images/tianxu_biome_flora_sheet_1796464762523.jpg',
  settlement: '/src/assets/images/tianxu_settlement_buildings_sheet_1796464764562.jpg',
  hollow: '/src/assets/images/tianxu_hollow_maw_sheet_1796464766077.jpg',
  field: '/src/assets/images/tianxu_field_arts_loot_sheet_1796464768399.jpg',
  interiors: '/src/assets/images/tianxu_interiors_sealwall_sheet_1796464770633.jpg',
  dungeon: '/src/assets/images/xianxia_dungeon_tileset_1796400059176.jpg',
};

interface WhiteGridCropSpec {
  sheet: Exclude<SheetKey, 'dungeon'>;
  cols: number;
  rows: number;
  col: number;
  row: number;
}

const WHITE_GRID_SPECS: Partial<Record<AtlasAssetId, WhiteGridCropSpec>> = {
  // tianxu_biome_flora_sheet (4x4)
  bamboo_clump: { sheet: 'flora', cols: 4, rows: 4, col: 0, row: 0 },
  bamboo_tall: { sheet: 'flora', cols: 4, rows: 4, col: 1, row: 0 },
  tree_pine: { sheet: 'flora', cols: 4, rows: 4, col: 2, row: 0 },
  tree_peach: { sheet: 'flora', cols: 4, rows: 4, col: 3, row: 0 },
  willow_tree: { sheet: 'flora', cols: 4, rows: 4, col: 0, row: 1 },
  bush: { sheet: 'flora', cols: 4, rows: 4, col: 1, row: 1 },
  reeds: { sheet: 'flora', cols: 4, rows: 4, col: 3, row: 1 },
  boulder: { sheet: 'flora', cols: 4, rows: 4, col: 0, row: 2 },
  stone_lantern: { sheet: 'flora', cols: 4, rows: 4, col: 1, row: 2 },
  signpost: { sheet: 'flora', cols: 4, rows: 4, col: 2, row: 2 },
  incense_burner: { sheet: 'flora', cols: 4, rows: 4, col: 3, row: 2 },
  lotus_blossom: { sheet: 'flora', cols: 4, rows: 4, col: 0, row: 3 },
  crystal: { sheet: 'flora', cols: 4, rows: 4, col: 1, row: 3 },
  fallen_log: { sheet: 'flora', cols: 4, rows: 4, col: 2, row: 3 },
  bamboo_fence: { sheet: 'flora', cols: 4, rows: 4, col: 3, row: 3 },

  // tianxu_settlement_buildings_sheet (3x3)
  sect_pavilion: { sheet: 'settlement', cols: 3, rows: 3, col: 0, row: 0 },
  archway: { sheet: 'settlement', cols: 3, rows: 3, col: 1, row: 0 },
  shrine: { sheet: 'settlement', cols: 3, rows: 3, col: 2, row: 0 },
  bagua_portal: { sheet: 'settlement', cols: 3, rows: 3, col: 0, row: 1 },
  monolith: { sheet: 'settlement', cols: 3, rows: 3, col: 1, row: 1 },
  notice_board: { sheet: 'settlement', cols: 3, rows: 3, col: 2, row: 1 },
  pagoda_lantern: { sheet: 'settlement', cols: 3, rows: 3, col: 0, row: 2 },
  alchemy_stall: { sheet: 'settlement', cols: 3, rows: 3, col: 1, row: 2 },
  timber_bridge: { sheet: 'settlement', cols: 3, rows: 3, col: 2, row: 2 },

  // tianxu_hollow_maw_sheet (4x4)
  bagua_altar: { sheet: 'hollow', cols: 4, rows: 4, col: 0, row: 0 },
  abyss_maw: { sheet: 'hollow', cols: 4, rows: 4, col: 1, row: 0 },
  dry_bones: { sheet: 'hollow', cols: 4, rows: 4, col: 2, row: 0 },
  demon_roots: { sheet: 'hollow', cols: 4, rows: 4, col: 3, row: 0 },
  blood_crystal: { sheet: 'hollow', cols: 4, rows: 4, col: 0, row: 1 },
  magma_rock: { sheet: 'hollow', cols: 4, rows: 4, col: 1, row: 1 },
  mossy_pillar: { sheet: 'hollow', cols: 4, rows: 4, col: 2, row: 1 },
  ribcage_arch: { sheet: 'hollow', cols: 4, rows: 4, col: 3, row: 1 },
  ruined_bookcase: { sheet: 'hollow', cols: 4, rows: 4, col: 0, row: 2 },
  fallen_pillar: { sheet: 'hollow', cols: 4, rows: 4, col: 1, row: 2 },
  obsidian_crystal: { sheet: 'hollow', cols: 4, rows: 4, col: 2, row: 2 },
  demon_throne: { sheet: 'hollow', cols: 4, rows: 4, col: 3, row: 2 },
  pillar: { sheet: 'hollow', cols: 4, rows: 4, col: 0, row: 3 },
  chest_silver: { sheet: 'hollow', cols: 4, rows: 4, col: 1, row: 3 },
  urns: { sheet: 'hollow', cols: 4, rows: 4, col: 2, row: 3 },
  jade_seal: { sheet: 'hollow', cols: 4, rows: 4, col: 3, row: 3 },

  // tianxu_field_arts_loot_sheet (4x3)
  bramble_barrier: { sheet: 'field', cols: 4, rows: 3, col: 0, row: 0 },
  heavy_boulder: { sheet: 'field', cols: 4, rows: 3, col: 1, row: 0 },
  sealed_door: { sheet: 'field', cols: 4, rows: 3, col: 2, row: 0 },
  cliff_rocks: { sheet: 'field', cols: 4, rows: 3, col: 3, row: 0 },
  lightning_spire: { sheet: 'field', cols: 4, rows: 3, col: 0, row: 1 },
  qi_bridge: { sheet: 'field', cols: 4, rows: 3, col: 1, row: 1 },
  spirit_herbs: { sheet: 'field', cols: 4, rows: 3, col: 2, row: 1 },
  jade_ore_vein: { sheet: 'field', cols: 4, rows: 3, col: 3, row: 1 },
  spirit_spring: { sheet: 'field', cols: 4, rows: 3, col: 0, row: 2 },
  treasure_open: { sheet: 'field', cols: 4, rows: 3, col: 1, row: 2 },
  chest_wood: { sheet: 'field', cols: 4, rows: 3, col: 2, row: 2 },

  // tianxu_interiors_sealwall_sheet (3x3)
  campfire: { sheet: 'interiors', cols: 3, rows: 3, col: 0, row: 0 },
  tea_tatami: { sheet: 'interiors', cols: 3, rows: 3, col: 1, row: 0 },
  scroll_bookcase: { sheet: 'interiors', cols: 3, rows: 3, col: 2, row: 0 },
  herb_cabinet: { sheet: 'interiors', cols: 3, rows: 3, col: 0, row: 1 },
  rosewood_bed: { sheet: 'interiors', cols: 3, rows: 3, col: 1, row: 1 },
  training_rack: { sheet: 'interiors', cols: 3, rows: 3, col: 2, row: 1 },
  lantern: { sheet: 'interiors', cols: 3, rows: 3, col: 0, row: 2 },
  seal_barrier: { sheet: 'interiors', cols: 3, rows: 3, col: 1, row: 2 },
  ink_screen: { sheet: 'interiors', cols: 3, rows: 3, col: 2, row: 2 },
};

const DUNGEON_TILE_SPECS: Partial<
  Record<AtlasAssetId, { sx: number; sy: number; sw: number; sh: number; stripParchment?: boolean }>
> = {
  brick_wall: { sx: 362, sy: 26, sw: 144, sh: 146 },
  talisman_wall: { sx: 518, sy: 26, sw: 144, sh: 146 },
  torch_wall: { sx: 679, sy: 26, sw: 144, sh: 146 },
  iron_gate: { sx: 841, sy: 26, sw: 144, sh: 146 },
  rune_sigil: { sx: 38, sy: 192, sw: 144, sh: 146 },
  spike_trap: { sx: 360, sy: 518, sw: 304, sh: 150, stripParchment: true },
};

export interface AtlasSpriteEntry {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  footCenterXRatio: number;
  footSpanRatio: number;
  solidBottomRatio: number;
  mips?: HTMLCanvasElement[];
}

export type TileAtlasMap = Partial<Record<AtlasAssetId, AtlasSpriteEntry>>;

function isNearWhite(r: number, g: number, b: number): boolean {
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  const chroma = maxC - minC;
  return minC >= 224 && chroma <= 28;
}

function isParchmentPixel(r: number, g: number, b: number): boolean {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const chroma = maxC - minC;
  const dist = Math.abs(r - 206) + Math.abs(g - 193) + Math.abs(b - 177);
  return dist <= 64 && chroma <= 42;
}

/**
 * Generates progressive 2x downscaled mipmaps with subtle unsharp ink preservation
 * so fine Gongbi lineart stays razor-sharp when drawn onto the tilemap.
 */
function buildSharpenedMipChain(base: HTMLCanvasElement): HTMLCanvasElement[] {
  const mips: HTMLCanvasElement[] = [base];
  let curr = base;

  while (curr.width > 96 && curr.height > 96 && mips.length < 4) {
    const nw = Math.max(1, Math.round(curr.width * 0.5));
    const nh = Math.max(1, Math.round(curr.height * 0.5));
    const next = document.createElement('canvas');
    next.width = nw;
    next.height = nh;
    const nCtx = next.getContext('2d');
    if (!nCtx) break;
    nCtx.imageSmoothingEnabled = true;
    nCtx.imageSmoothingQuality = 'high';
    nCtx.drawImage(curr, 0, 0, nw, nh);

    if (nw >= 64 && nh >= 64) {
      const img = nCtx.getImageData(0, 0, nw, nh);
      const src = img.data;
      const out = new Uint8ClampedArray(src);
      const amount = 0.25;
      for (let y = 1; y < nh - 1; y++) {
        for (let x = 1; x < nw - 1; x++) {
          const i = (y * nw + x) * 4;
          if (src[i + 3] < 40) continue;
          const up = ((y - 1) * nw + x) * 4;
          const dn = ((y + 1) * nw + x) * 4;
          const lf = (y * nw + (x - 1)) * 4;
          const rt = (y * nw + (x + 1)) * 4;
          for (let c = 0; c < 3; c++) {
            const blur = (src[up + c] + src[dn + c] + src[lf + c] + src[rt + c]) * 0.25;
            out[i + c] = Math.max(0, Math.min(255, Math.round(src[i + c] + (src[i + c] - blur) * amount)));
          }
        }
      }
      img.data.set(out);
      nCtx.putImageData(img, 0, 0);
    }

    mips.push(next);
    curr = next;
  }

  return mips;
}

function removeOrphanComponents(data: Uint8ClampedArray, w: number, h: number) {
  const label = new Int32Array(w * h);
  const compSizes: number[] = [0];
  const queue = new Int32Array(w * h);
  let currentLabel = 0;
  let largestSize = 0;

  for (let i = 0; i < w * h; i++) {
    if (data[i * 4 + 3] <= 24 || label[i] !== 0) continue;
    currentLabel += 1;
    let head = 0;
    let tail = 0;
    label[i] = currentLabel;
    queue[tail++] = i;

    while (head < tail) {
      const idx = queue[head++];
      const x = idx % w;
      const y = (idx - x) / w;
      const neighbors = [
        x > 0 ? idx - 1 : -1,
        x + 1 < w ? idx + 1 : -1,
        y > 0 ? idx - w : -1,
        y + 1 < h ? idx + w : -1,
      ];
      for (const n of neighbors) {
        if (n >= 0 && label[n] === 0 && data[n * 4 + 3] > 24) {
          label[n] = currentLabel;
          queue[tail++] = n;
        }
      }
    }

    compSizes[currentLabel] = tail;
    if (tail > largestSize) largestSize = tail;
  }

  const threshold = Math.min(36, Math.max(8, Math.floor(largestSize * 0.008)));
  for (let i = 0; i < w * h; i++) {
    const lbl = label[i];
    if (lbl > 0 && compSizes[lbl] < threshold) {
      data[i * 4 + 3] = 0;
    }
  }
}

export function stripWhiteSheetBackground(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const { width: w, height: h } = canvas;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isNearWhite(data[p], data[p + 1], data[p + 2])) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    tryPush(x + 1, y);
    tryPush(x - 1, y);
    tryPush(x, y + 1);
    tryPush(x, y - 1);
  }

  // 3-pass anti-aliased edge decontamination against white JPEG halos
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        if (data[p + 3] === 0) continue;
        const hasTransparentNeighbor =
          data[(idx - 1) * 4 + 3] === 0 ||
          data[(idx + 1) * 4 + 3] === 0 ||
          data[(idx - w) * 4 + 3] === 0 ||
          data[(idx + w) * 4 + 3] === 0;
        if (!hasTransparentNeighbor) continue;

        const minC = Math.min(data[p], data[p + 1], data[p + 2]);
        const maxC = Math.max(data[p], data[p + 1], data[p + 2]);
        const chroma = maxC - minC;
        if (minC > 180 && chroma <= 34) {
          if (pass < 2 && minC > 212) {
            data[p + 3] = 0;
          } else {
            const newAlpha = Math.max(0, Math.min(255, Math.round((228 - minC) * 4.2)));
            data[p + 3] = Math.min(data[p + 3], newAlpha);
            data[p] = Math.round(data[p] * 0.56);
            data[p + 1] = Math.round(data[p + 1] * 0.56);
            data[p + 2] = Math.round(data[p + 2] * 0.56);
          }
        }
      }
    }
  }

  removeOrphanComponents(data, w, h);
  ctx.putImageData(imgData, 0, 0);

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 28) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) return canvas;

  const trimW = maxX - minX + 1;
  const trimH = maxY - minY + 1;
  const trimmed = document.createElement('canvas');
  trimmed.width = trimW;
  trimmed.height = trimH;
  const tCtx = trimmed.getContext('2d');
  if (!tCtx) return canvas;
  tCtx.imageSmoothingEnabled = true;
  tCtx.imageSmoothingQuality = 'high';
  tCtx.drawImage(canvas, minX, minY, trimW, trimH, 0, 0, trimW, trimH);
  return trimmed;
}

function stripParchmentBackground(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const { width: w, height: h } = canvas;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const tryPush = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isParchmentPixel(data[p], data[p + 1], data[p + 2])) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    tryPush(x + 1, y);
    tryPush(x - 1, y);
    tryPush(x, y + 1);
    tryPush(x, y - 1);
  }

  removeOrphanComponents(data, w, h);
  ctx.putImageData(imgData, 0, 0);

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 30) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX <= minX || maxY <= minY) return canvas;
  const trimW = maxX - minX + 1;
  const trimH = maxY - minY + 1;
  const trimmed = document.createElement('canvas');
  trimmed.width = trimW;
  trimmed.height = trimH;
  const tCtx = trimmed.getContext('2d');
  if (!tCtx) return canvas;
  tCtx.drawImage(canvas, minX, minY, trimW, trimH, 0, 0, trimW, trimH);
  return trimmed;
}

/**
 * Finds the cleanest white-space split line near nominal cell boundaries
 * so no adjacent sprite edge is ever clipped.
 */
export function computeSheetSplits(img: HTMLImageElement, cols: number, rows: number) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  if (!ctx) {
    return {
      off,
      colBounds: Array.from({ length: cols + 1 }, (_, i) => Math.round((i * w) / cols)),
      rowBounds: Array.from({ length: rows + 1 }, (_, i) => Math.round((i * h) / rows)),
    };
  }
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;

  const colBounds: number[] = [0];
  for (let c = 1; c < cols; c++) {
    const nominal = Math.round((c * w) / cols);
    const search = Math.round(w * 0.045);
    let bestX = nominal;
    let bestScore = Infinity;
    for (let x = Math.max(1, nominal - search); x <= Math.min(w - 2, nominal + search); x++) {
      let dark = 0;
      for (let y = 0; y < h; y += 2) {
        const p = (y * w + x) * 4;
        if (!isNearWhite(data[p], data[p + 1], data[p + 2])) dark++;
      }
      if (dark < bestScore) {
        bestScore = dark;
        bestX = x;
      }
    }
    colBounds.push(bestX);
  }
  colBounds.push(w);

  const rowBounds: number[] = [0];
  for (let r = 1; r < rows; r++) {
    const nominal = Math.round((r * h) / rows);
    const search = Math.round(h * 0.045);
    let bestY = nominal;
    let bestScore = Infinity;
    for (let y = Math.max(1, nominal - search); y <= Math.min(h - 2, nominal + search); y++) {
      let dark = 0;
      for (let x = 0; x < w; x += 2) {
        const p = (y * w + x) * 4;
        if (!isNearWhite(data[p], data[p + 1], data[p + 2])) dark++;
      }
      if (dark < bestScore) {
        bestScore = dark;
        bestY = y;
      }
    }
    rowBounds.push(bestY);
  }
  rowBounds.push(h);

  return { off, colBounds, rowBounds };
}

/**
 * Unified seamless Gongbi ink-wash ground tile generators (zero square seams!).
 */
function buildGongbiMeadowBase(ctx: CanvasRenderingContext2D, s: number, variant: 'grass' | 'clover' | 'flower') {
  // Unified celadon-jade watercolor base across grass, clover, and wildflower so tiles blend invisibly
  ctx.fillStyle = '#6A946E';
  ctx.fillRect(0, 0, s, s);

  // Subtle soft mineral wash patches (toroidal wrapped across edges)
  const patches = [
    { x: 0.22, y: 0.28, r: 0.34, color: 'rgba(116, 160, 118, 0.24)' },
    { x: 0.76, y: 0.68, r: 0.32, color: 'rgba(92, 134, 96, 0.20)' },
    { x: 0.52, y: 0.14, r: 0.26, color: 'rgba(128, 170, 126, 0.16)' },
  ];
  patches.forEach((p) => {
    for (const ox of [-s, 0, s]) {
      for (const oy of [-s, 0, s]) {
        const cx = p.x * s + ox;
        const cy = p.y * s + oy;
        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, p.r * s);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, 'rgba(106, 148, 110, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, s, s);
      }
    }
  });

  // Delicate Gongbi grass wisps
  ctx.strokeStyle = 'rgba(42, 68, 48, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  const wisps = [
    [0.18, 0.34],
    [0.64, 0.24],
    [0.42, 0.78],
    [0.84, 0.56],
  ];
  wisps.forEach(([wx, wy]) => {
    const x = wx * s;
    const y = wy * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 3, y - 6, x - 5, y - 9);
    ctx.moveTo(x + 2, y + 1);
    ctx.quadraticCurveTo(x + 4, y - 5, x + 6, y - 8);
    ctx.stroke();
  });

  if (variant === 'clover') {
    const clusters = [
      [0.24, 0.26],
      [0.66, 0.32],
      [0.36, 0.68],
      [0.74, 0.74],
      [0.5, 0.48],
    ];
    clusters.forEach(([cxRatio, cyRatio]) => {
      const cx = cxRatio * s;
      const cy = cyRatio * s;
      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI * 2) / 3 - Math.PI / 6;
        const lx = cx + Math.cos(angle) * 4.2;
        const ly = cy + Math.sin(angle) * 3.8;
        ctx.fillStyle = '#4B7751';
        ctx.strokeStyle = 'rgba(32, 52, 36, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });
  } else if (variant === 'flower') {
    const blooms = [
      { x: 0.25, y: 0.28, color: '#F8F6EA' },
      { x: 0.7, y: 0.25, color: '#F5C4C8' },
      { x: 0.46, y: 0.54, color: '#FBE6A2' },
      { x: 0.28, y: 0.76, color: '#F5C4C8' },
      { x: 0.76, y: 0.72, color: '#F8F6EA' },
    ];
    blooms.forEach((b) => {
      const bx = b.x * s;
      const by = b.y * s;
      // Tiny Gongbi stem & leaves
      ctx.strokeStyle = 'rgba(38, 62, 42, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bx, by + 5);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // 5 soft petals
      ctx.fillStyle = b.color;
      ctx.strokeStyle = 'rgba(42, 52, 44, 0.45)';
      ctx.lineWidth = 0.8;
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.arc(bx + Math.cos(a) * 2.5, by + Math.sin(a) * 2.5, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#E5B24C';
      ctx.beginPath();
      ctx.arc(bx, by, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function buildSeamlessTileCanvas(kind: AtlasAssetId, lotusSprite?: HTMLCanvasElement): HTMLCanvasElement {
  const s = 96;
  const out = document.createElement('canvas');
  out.width = s;
  out.height = s;
  const ctx = out.getContext('2d');
  if (!ctx) return out;

  if (kind === 'grass') {
    buildGongbiMeadowBase(ctx, s, 'grass');
  } else if (kind === 'tall_grass') {
    buildGongbiMeadowBase(ctx, s, 'clover');
  } else if (kind === 'wildflower') {
    buildGongbiMeadowBase(ctx, s, 'flower');
  } else if (kind === 'dirt') {
    ctx.fillStyle = '#C29F6C';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = 'rgba(150, 114, 68, 0.25)';
    ctx.beginPath();
    ctx.ellipse(26, 30, 18, 10, 0.2, 0, Math.PI * 2);
    ctx.ellipse(70, 68, 20, 11, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(110, 86, 54, 0.45)';
    for (const [px, py] of [
      [18, 22],
      [62, 38],
      [34, 74],
      [78, 82],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'cobble') {
    ctx.fillStyle = '#8F9184';
    ctx.fillRect(0, 0, s, s);
    const stones = [
      { x: 4, y: 4, w: 42, h: 42, c: '#B6B4A6' },
      { x: 50, y: 4, w: 42, h: 28, c: '#ADA99B' },
      { x: 50, y: 36, w: 42, h: 56, c: '#BEBCB0' },
      { x: 4, y: 50, w: 42, h: 42, c: '#AAA89B' },
    ];
    stones.forEach((st) => {
      ctx.fillStyle = st.c;
      ctx.strokeStyle = '#3C413C';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(st.x, st.y, st.w, st.h, 5);
      ctx.fill();
      ctx.stroke();
    });
  } else if (kind === 'water' || kind === 'lotus_pond') {
    ctx.fillStyle = '#73AEA9';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(226, 248, 245, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.quadraticCurveTo(32, 20, 50, 24);
    ctx.moveTo(46, 68);
    ctx.quadraticCurveTo(64, 64, 82, 68);
    ctx.stroke();
    if (kind === 'lotus_pond' && lotusSprite) {
      const pad = 10;
      const scale = Math.min((s - pad * 2) / lotusSprite.width, (s - pad * 2) / lotusSprite.height);
      const dw = lotusSprite.width * scale;
      const dh = lotusSprite.height * scale;
      ctx.drawImage(lotusSprite, (s - dw) / 2, (s - dh) / 2, dw, dh);
    }
  } else if (kind === 'bridge_plank') {
    ctx.fillStyle = '#73AEA9';
    ctx.fillRect(0, 0, s, s);
    const topY = 18;
    const deckH = s - 36;
    const plankCount = 4;
    const plankH = deckH / plankCount;
    const colors = ['#BE7D54', '#B37149', '#C4845B', '#AF6D46'];
    for (let i = 0; i < plankCount; i++) {
      const py = topY + i * plankH;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(0, py, s, plankH);
      ctx.fillStyle = '#2B1B15';
      ctx.fillRect(0, py, s, 2);
    }
    ctx.fillStyle = '#2B1B15';
    ctx.fillRect(0, topY + deckH, s, 2);
    for (const ry of [11, s - 21]) {
      ctx.fillStyle = '#2B1B15';
      ctx.fillRect(0, ry, s, 9);
      ctx.fillStyle = '#9E563B';
      ctx.fillRect(0, ry + 2, s, 5);
    }
  } else if (kind === 'flagstone' || kind === 'moss_stone') {
    ctx.fillStyle = '#333C42';
    ctx.fillRect(0, 0, s, s);
    const slabs = [
      { x: 2, y: 2, w: 44, h: 44, c: '#475259' },
      { x: 50, y: 2, w: 44, h: 30, c: '#3F4A51' },
      { x: 50, y: 36, w: 44, h: 58, c: '#4B565D' },
      { x: 2, y: 50, w: 44, h: 44, c: '#424D54' },
    ];
    slabs.forEach((st) => {
      ctx.fillStyle = st.c;
      ctx.strokeStyle = '#1E2428';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(st.x, st.y, st.w, st.h, 3);
      ctx.fill();
      ctx.stroke();
    });
    if (kind === 'moss_stone') {
      ctx.fillStyle = 'rgba(84, 122, 82, 0.58)';
      ctx.beginPath();
      ctx.ellipse(26, 48, 15, 7, 0.3, 0, Math.PI * 2);
      ctx.ellipse(66, 35, 13, 6, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return out;
}

function measureContactFootprint(canvas: HTMLCanvasElement, isGroundTile: boolean): AtlasSpriteEntry {
  const w = canvas.width;
  const h = canvas.height;
  if (isGroundTile) {
    return {
      canvas,
      width: w,
      height: h,
      footCenterXRatio: 0.5,
      footSpanRatio: 1,
      solidBottomRatio: 1,
      mips: [canvas],
    };
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      canvas,
      width: w,
      height: h,
      footCenterXRatio: 0.5,
      footSpanRatio: 0.65,
      solidBottomRatio: 1,
      mips: buildSharpenedMipChain(canvas),
    };
  }

  const data = ctx.getImageData(0, 0, w, h).data;
  let solidBottomY = h - 1;
  for (let y = h - 1; y >= 0; y--) {
    let hasSolid = false;
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 140) {
        hasSolid = true;
        break;
      }
    }
    if (hasSolid) {
      solidBottomY = y;
      break;
    }
  }

  const bandTop = Math.max(0, Math.floor(solidBottomY - h * 0.14));
  let sumX = 0;
  let count = 0;
  let minX = w;
  let maxX = -1;

  for (let y = bandTop; y <= solidBottomY; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 125) {
        sumX += x;
        count++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }

  const footCenterXRatio = count > 0 ? sumX / count / w : 0.5;
  const footSpanRatio = maxX > minX ? Math.max(0.22, Math.min(0.9, (maxX - minX + 1) / w)) : 0.55;
  const solidBottomRatio = Math.max(0.84, (solidBottomY + 1) / h);

  return {
    canvas,
    width: w,
    height: h,
    footCenterXRatio,
    footSpanRatio,
    solidBottomRatio,
    mips: buildSharpenedMipChain(canvas),
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

let cachedAtlasPromise: Promise<TileAtlasMap> | null = null;

export function loadGeneratedTileAtlas(): Promise<TileAtlasMap> {
  if (cachedAtlasPromise) return cachedAtlasPromise;

  cachedAtlasPromise = (async () => {
    const [floraImg, settlementImg, hollowImg, fieldImg, interiorsImg, dungeonImg] =
      await Promise.all([
        loadImage(SHEET_URLS.flora),
        loadImage(SHEET_URLS.settlement),
        loadImage(SHEET_URLS.hollow),
        loadImage(SHEET_URLS.field),
        loadImage(SHEET_URLS.interiors),
        loadImage(SHEET_URLS.dungeon),
      ]);

    const splitCache = {
      flora: computeSheetSplits(floraImg, 4, 4),
      settlement: computeSheetSplits(settlementImg, 3, 3),
      hollow: computeSheetSplits(hollowImg, 4, 4),
      field: computeSheetSplits(fieldImg, 4, 3),
      interiors: computeSheetSplits(interiorsImg, 3, 3),
    };

    const atlas: TileAtlasMap = {};

    // 1. Extract all crisp white-background Gongbi sprites from the 5 Tianxu sheets
    (Object.keys(WHITE_GRID_SPECS) as AtlasAssetId[]).forEach((id) => {
      const spec = WHITE_GRID_SPECS[id];
      if (!spec) return;
      const sheetData = splitCache[spec.sheet];
      const sx = sheetData.colBounds[spec.col];
      const sw = sheetData.colBounds[spec.col + 1] - sx;
      const sy = sheetData.rowBounds[spec.row];
      const sh = sheetData.rowBounds[spec.row + 1] - sy;

      const raw = document.createElement('canvas');
      raw.width = sw;
      raw.height = sh;
      const ctx = raw.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(sheetData.off, sx, sy, sw, sh, 0, 0, sw, sh);

      const stripped = stripWhiteSheetBackground(raw);
      const meta = ATLAS_META_MAP.get(id);
      atlas[id] = measureContactFootprint(stripped, meta?.layer === 'ground');
    });

    // 2. Extract dungeon wall & formation floor crops
    (Object.keys(DUNGEON_TILE_SPECS) as AtlasAssetId[]).forEach((id) => {
      const spec = DUNGEON_TILE_SPECS[id];
      if (!spec) return;
      const raw = document.createElement('canvas');
      raw.width = spec.sw;
      raw.height = spec.sh;
      const ctx = raw.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(dungeonImg, spec.sx, spec.sy, spec.sw, spec.sh, 0, 0, spec.sw, spec.sh);

      let processed = spec.stripParchment ? stripParchmentBackground(raw) : raw;
      if (id === 'spike_trap') {
        const baseFlag = buildSeamlessTileCanvas('flagstone');
        const combined = document.createElement('canvas');
        combined.width = baseFlag.width;
        combined.height = baseFlag.height;
        const cCtx = combined.getContext('2d');
        if (cCtx) {
          cCtx.drawImage(baseFlag, 0, 0);
          const pad = Math.round(combined.width * 0.1);
          const dw = combined.width - pad * 2;
          const dh = Math.round((processed.height / processed.width) * dw);
          cCtx.drawImage(processed, pad, Math.round((combined.height - dh) / 2), dw, dh);
          processed = combined;
        }
      }
      atlas[id] = measureContactFootprint(processed, true);
    });

    // 3. Build unified seamless ground tiles (zero grid seams!)
    const lotusCanvas = atlas.lotus_blossom?.canvas;
    const seamlessIds: AtlasAssetId[] = [
      'grass',
      'tall_grass',
      'wildflower',
      'dirt',
      'cobble',
      'water',
      'bridge_plank',
      'lotus_pond',
      'flagstone',
      'moss_stone',
    ];
    seamlessIds.forEach((id) => {
      const tileCanvas = buildSeamlessTileCanvas(id, lotusCanvas);
      atlas[id] = measureContactFootprint(tileCanvas, true);
    });

    return atlas;
  })();

  return cachedAtlasPromise;
}

function pickSharpestAtlasMip(entry: AtlasSpriteEntry, targetDrawH: number): HTMLCanvasElement {
  const mips = entry.mips;
  if (!mips || mips.length === 0) return entry.canvas;
  let best = mips[0];
  for (let i = 1; i < mips.length; i++) {
    if (mips[i].height >= targetDrawH * 1.05) {
      best = mips[i];
    } else {
      break;
    }
  }
  return best;
}

/**
 * Draws a tilemap prop anchored cleanly to its ground contact plane using
 * sharpened mipmaps and soft Gongbi ink-wash ambient occlusion shadows.
 */
export function drawGroundedAtlasProp(
  ctx: CanvasRenderingContext2D,
  entry: AtlasSpriteEntry,
  meta: AtlasTileMeta | undefined,
  tileX: number,
  tileY: number,
  tileSize: number
) {
  const boxW = tileSize * (meta?.scaleW ?? 1.0);
  const boxH = tileSize * (meta?.scaleH ?? 1.0);
  const aspectScale = Math.min(boxW / entry.width, boxH / entry.height);
  const drawW = entry.width * aspectScale;
  const drawH = entry.height * aspectScale;

  const footCenterOffsetX = entry.footCenterXRatio * drawW;
  const dx = tileX + tileSize * 0.5 - footCenterOffsetX;

  const groundPlaneY = tileY + tileSize * 0.88;
  const sinkPx = drawH * (meta?.baseSinkRatio ?? 0.05);
  const solidBottomPx = drawH * entry.solidBottomRatio;
  const dy = groundPlaneY - solidBottomPx + sinkPx;

  const shadowCenterX = tileX + tileSize * 0.5;
  const shadowFootW = Math.max(tileSize * 0.34, drawW * entry.footSpanRatio);
  const shadowKind = meta?.shadowKind ?? 'organic';

  if (shadowKind !== 'none') {
    ctx.save();
    if (shadowKind === 'canopy') {
      ctx.fillStyle = 'rgba(12, 20, 16, 0.22)';
      ctx.beginPath();
      ctx.ellipse(
        shadowCenterX + 3,
        groundPlaneY - 1,
        Math.min(drawW * 0.38, tileSize * 0.68),
        tileSize * 0.16,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(10, 16, 15, 0.24)';
      ctx.beginPath();
      ctx.ellipse(
        shadowCenterX + 2,
        groundPlaneY + 1,
        Math.min(shadowFootW * 0.56, tileSize * 0.82),
        tileSize * 0.17,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Subtle soft ambient occlusion core directly under base contact
    ctx.fillStyle = 'rgba(8, 13, 12, 0.38)';
    ctx.beginPath();
    ctx.ellipse(
      shadowCenterX,
      groundPlaneY - 1,
      Math.min(shadowFootW * 0.42, tileSize * 0.62),
      tileSize * 0.09,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.restore();
  }

  const source = pickSharpestAtlasMip(entry, drawH);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, source.width, source.height, dx, dy, drawW, drawH);
  ctx.restore();
}

export function drawAtlasSpriteContain(
  ctx: CanvasRenderingContext2D,
  entry: AtlasSpriteEntry,
  ox: number,
  oy: number,
  tileSize: number,
  insetRatio = 0.06
) {
  const pad = tileSize * insetRatio;
  const maxW = tileSize - pad * 2;
  const maxH = tileSize - pad * 2;
  const scale = Math.min(maxW / entry.width, maxH / entry.height);
  const drawW = entry.width * scale;
  const drawH = entry.height * scale;
  const dx = ox + (tileSize - drawW) / 2;
  const dy = oy + tileSize - drawH - pad * 0.5;
  const source = pickSharpestAtlasMip(entry, drawH);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, source.width, source.height, dx, dy, drawW, drawH);
  ctx.restore();
}
