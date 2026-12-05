# Tianxu environment sprite checklist

The environment needs **21 biome tilesets** across 12 mainland dominions and 9 Hollow Maw zones. It also needs shared sheets for buildings, interiors, interactive objects, and weather effects. The base tile is **16 × 16 px**. Trees, towers, gates, and other large objects can span multiple tiles.

## Shared terrain

| Sheet | Sprites needed |
|---|---|
| Ground | Base and alternate ground textures, bare patches, cracks, pebbles, puddles, and ground cover |
| Roads and paths | Straight sections, bends, T-junctions, crossroads, ends, edges, and ground transitions. Include village paths, city roads, and plaza paving |
| Water | Shallow and deep water, shorelines, corners, depth transitions, frozen ponds, ice edges, and temporary Frost Bridge tiles |
| Cliffs and ledges | Cliff tops, faces, bases, inner and outer corners, and north-, east-, south-, and west-facing ledges |
| Vegetation | Short and tall grass, flowers, shrubs, reeds, tree trunks, and separate overhead canopies and branches |
| Crossings and boundaries | Wooden bridges, boardwalks, stone crossings, rails, walls, fences, gates, stairs, and ramps |
| Hazards | Lava banks, deep void edges, thick forest boundaries, and Miasma ground |

Water, cliffs, paths, roads, and tall grass use **47-tile autotile sets**. Water uses **four frames** at 0.5 seconds per frame. Flowers and banners use **two frames**. Plan spring, summer, autumn, and winter palettes for mainland biomes.

## Mainland biomes

| Dominion | Ground and water | Distinctive props |
|---|---|---|
| Blade | Red clay, canyon cliffs, dry riverbeds | Iron bamboo, clay boulders, canyon debris |
| Spear | Riverbanks, fertile soil, terraced fields, valley water | Pines, crop rows, terrace retaining walls |
| Sword | Moonlit highland ground, pale rock, clear lakeshores | Silver grass, pale birch, highland rocks |
| Fist | Granite foothills, scree, rocky trails, snowy summits | Boulder clusters, pushable boulders, snow-covered rocks |
| Palm | Marsh mud, shallow pools, deep channels, boardwalks | Lotus flowers and pads, willows, reeds |
| Finger | Salt flats, cracked lakebeds, stone shelves | Stone needles, salt deposits, seal-marked doors and chests |
| Fire | Basalt, ash, lava rivers, hot springs | Volcanic rocks, ash deposits, spring vents, brambles |
| Water | Lakebeds, spring pools, wet shores, frozen banks | Spring outlets, ice formations, reeds |
| Thunder | Copper plateau, exposed cliffs, rocky paths | Inactive and powered lightning pylons, connected gates |
| Wind | Open grassland, sandy tracks, dunes near Sandwhisper | Windmills, dry grasses, updraft markers |
| Earth | Mine terraces, quarry floors, exposed rock seams | Cave mouths, ore deposits, cracked rocks, quarry debris |
| Wood | Forest floor, flower meadows, root-covered paths | Giant trees with separate canopies, flower clusters, vines, sprout bridges |

## Hollow Maw

All nine zones share a Rift Anchor platform, Miasma, resource nodes, chests, and hidden-item markers.

| Zone | Sprites needed |
|---|---|
| 1 · Ashgrass | Ash grass, dry ground, bone piles, rocks, pond edges |
| 2 · Hollowroot | Black marsh, tangled roots, wet soil, dark pools |
| 3 · Glasshide | Crystal ground, crystal shards and clusters, rock piles |
| 4 · Cinder | Basalt cave floors, cave walls, lava channels and banks |
| 5 · Drowned | Black water, floating isles, island shores, waterlogged debris |
| 6 · Fangspine | Bone ridges, rib arches, bone-strewn floors, cavern walls |
| 7 · Whisper | Ruined library floors, room walls, corridors, broken shelves, rubble, ink pools |
| 8 · Voidtooth | Floating island tops and sides, void edges, bridge spans and ends |
| 9 · Throne | Red stone, organic walls and floors, corridors, throne, arena platform |

## Settlements, routes, and interiors

- **Building exteriors and roofs.** City gates, School Hall, Pillar Hall, dormitories, Library, Alchemy House or Alchemist, Meditation Hall, Breakthrough Altar, Clinic, Inn, General Shop, Sparring Ring, Task Hall, Village Shop, and houses. Include entrances, walls, windows, roof edges, and corners. The design estimates **12 architecture styles**.
- **Plazas and villages.** Rift Gate, Gate Shrine, Notice Board, fountain, market stalls, lit and dark Lantern Tower, lamps, wells, meditation mats, fences, gardens, and fields.
- **Village props.** Farm crops and tools, mining carts and crates, fishing nets and docks, shrine offerings, herbalist drying racks, and guard-post equipment.
- **Routes and passes.** Direction signs, entrance markers, guard posts, rest pavilions, hidden-hollow entrances, and side paths.
- **Seal Wall.** Repeatable lantern pillars, barrier segments, fort entrances and walls, defense-area props, and the red sky backdrop.
- **Interiors.** Floor and wall tiles, corners, south-facing exit doors, counters, shelves, beds, tables, chairs, storage, clinic cots, alchemy braziers, altar fixtures, and training props. The design estimates **six interior tilesets**.

## Interactive objects and effects

| Group | Sprites and states |
|---|---|
| Field Arts | Vines and cut brush, vaultable fence, deep- and shallow-water crossings, pushable boulder, sealed door or chest, burned brush, temporary ice bridge, inactive and powered pylon, updraft, cracked and broken rock, and unbuilt and grown sprout bridge |
| Gatherables | Herbs, ore, Mountain Stones, Spirit Seeds, six elemental Qi Essence springs, Wind Spirits, and Lightning Stones. Include available and depleted states where applicable |
| Loot | Visible pickup, hidden-item sparkle, closed and open chest, closed and open Treasure Cache |
| Environmental effects | Rain, storm lightning, snow, fog, dust, ash, wind streaks, pollen, and sandstorm. Include Rift Gate glow, Miasma mist, and Seal Wall light. Clear skies need no particles |
| World indicators | Gold quest exclamation mark, silver turn-in question mark, and duelist or beast alert mark. Keep these separate from character sprites |

The current renderer looks up a tileset per map and uses a fixed atlas mapping. This checklist also covers planned terrain variants, overhead layers, and animated states that still need renderer integration. [World-building notes](world_building.md) · [Map renderer](views/mapView.gd)
