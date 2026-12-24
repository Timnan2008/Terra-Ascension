// Terra Ascension — T0 survival baseline for Minecraft 1.21.1 + NeoForge.
//
// Health growth is configured by Spice of Life: Carrot Edition in
// defaultconfigs/solcarrot-server.toml. The one-time player migration below
// only repairs the T0 starting value for players created before the server
// config was applied; after that marker is saved, SOL Carrot owns all growth.

const TA_T0_PLAYER_BASE_HEALTH = 10.0

const TA_T0_HEIGHTMAP = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap')

const TA_T0_EXTREME_BIOME_PARTS = [
  'desert',
  'badlands',
  'savanna',
  'jungle',
  'mangrove',
  'swamp',
  'ocean',
  'river',
  'beach',
  'snow',
  'ice',
  'frozen',
  'cold',
  'tundra',
  'glacier',
  'volcano',
  'nether',
  'end',
  'marsh',
  'bog',
  'bayou'
]

// Fixed T0 values are deliberately modest. Equipment modifiers are preserved,
// so an armed mob remains more dangerous than an unarmed one.
const TA_T0_MOB_PROFILES = {
  'minecraft:zombie': { maxHealth: 10.0, attackDamage: 2.0 },
  'minecraft:husk': { maxHealth: 10.0, attackDamage: 2.0 },
  'minecraft:drowned': { maxHealth: 10.0, attackDamage: 2.0 },
  'minecraft:skeleton': { maxHealth: 10.0, attackDamage: 1.5 },
  'minecraft:stray': { maxHealth: 10.0, attackDamage: 1.5 },
  'minecraft:bogged': { maxHealth: 10.0, attackDamage: 1.5 },
  'minecraft:spider': { maxHealth: 9.0, attackDamage: 2.0 },
  'minecraft:cave_spider': { maxHealth: 8.0, attackDamage: 1.5 },
  'minecraft:silverfish': { maxHealth: 6.0, attackDamage: 1.0 },
  'minecraft:endermite': { maxHealth: 4.0, attackDamage: 1.0 },
  'minecraft:witch': { maxHealth: 20.0, attackDamage: 2.0 },
  'minecraft:phantom': { maxHealth: 12.0, attackDamage: 2.0 },
  'minecraft:enderman': { maxHealth: 30.0, attackDamage: 5.0 }
}

function taT0IsOverworld(level) {
  // In NeoForge 1.21.1 dimension is a ResourceKey, not a string.  Comparing
  // it with == invokes Rhino's special ResourceKey equality and can throw an
  // NPE while the level is being created.
  return level && String(level.dimension) === 'minecraft:overworld'
}

function taT0IsMildBiome(holder) {
  if (holder === null || holder === undefined) return false
  var biome = holder.value()
  var climate = biome.getModifiedClimateSettings()
  var temperature = climate.temperature()
  if (temperature < 0.5 || temperature > 0.95 ||
      !biome.hasPrecipitation() || climate.downfall() < 0.25) return false

  var biomeKey = holder.unwrapKey().orElse(null)
  if (biomeKey === null) return false
  var biomeWords = String(biomeKey).toLowerCase().split(/[^a-z0-9]+/)
  for (var part of TA_T0_EXTREME_BIOME_PARTS) {
    if (biomeWords.indexOf(part) !== -1) return false
  }
  return true
}

function taT0CanStand(level, surface) {
  var feet = new BlockPos(surface.x, surface.y + 1, surface.z)
  var head = new BlockPos(surface.x, surface.y + 2, surface.z)

  return !level.isWaterAt(surface) &&
    !level.isWaterAt(feet) &&
    level.isEmptyBlock(feet) &&
    level.isEmptyBlock(head)
}

function taT0FindMildSpawn(level) {
  var origin = level.sharedSpawnPos
  var started = Date.now()
  var biomeSource
  var sampler
  try {
    var chunkSource = level.getChunkSource()
    biomeSource = chunkSource.getGenerator().getBiomeSource()
    sampler = chunkSource.randomState().sampler()
  } catch (error) {
    console.warn('[Terra Ascension] Could not sample seed biomes for spawn: ' + error)
    return null
  }

  // Biome-source samples do not request terrain chunks. The seed controls which
  // temperate biome appears at each position; other biomes stay in place.
  var offsets = [[0, 0]]
  for (var radius = 64; radius <= 1024; radius += 64) {
    var half = radius / 2
    offsets.push([radius, 0], [-radius, 0], [0, radius], [0, -radius],
      [radius, radius], [-radius, radius], [radius, -radius], [-radius, -radius],
      [radius, half], [radius, -half], [-radius, half], [-radius, -half],
      [half, radius], [-half, radius], [half, -radius], [-half, -radius])
  }

  var candidates = []
  var seenBiomes = Object.create(null)
  for (var offset of offsets) {
    try {
      var x = origin.x + offset[0]
      var z = origin.z + offset[1]
      var biome = biomeSource.getNoiseBiome(Math.floor(x / 4), 20, Math.floor(z / 4), sampler)
      if (taT0IsMildBiome(biome)) {
        var biomeId = String(biome.unwrapKey().orElse(null))
        if (seenBiomes[biomeId] !== true) {
          seenBiomes[biomeId] = true
          candidates.push({ pos: new BlockPos(x, 0, z), biomeId: biomeId })
        }
      }
      if (candidates.length === 8) break
    } catch (error) {
      console.warn('[Terra Ascension] Spawn biome sample failed: ' + error)
      break
    }
  }

  // Pick among distinct nearby temperate biomes using the world seed, then
  // generate surface terrain for at most three candidates.
  var seed = String(level.getSeed())
  var choice = 0
  for (var i = 0; i < seed.length; i++) choice = (choice * 31 + seed.charCodeAt(i)) >>> 0
  for (var attempt = 0; attempt < Math.min(3, candidates.length); attempt++) {
    var candidate = candidates[(choice + attempt) % candidates.length]
    var probe = candidate.pos
    try {
      var surface = level.getHeightmapPos(TA_T0_HEIGHTMAP.Types.MOTION_BLOCKING_NO_LEAVES, probe)
      if (taT0CanStand(level, surface) && taT0IsMildBiome(level.getBiome(surface))) {
        console.info(`[Terra Ascension] T0 temperate spawn selected from ${candidate.biomeId} in ${Date.now() - started} ms.`)
        return new BlockPos(surface.x, surface.y + 1, surface.z)
      }
    } catch (error) {
      console.warn(`[Terra Ascension] T0 spawn surface probe failed at ${probe.x},${probe.z}: ${error}`)
    }
  }

  console.info(`[Terra Ascension] T0 seed biome search found ${candidates.length} biome types in ${Date.now() - started} ms.`)
  return null
}

// Only initialize once per world. Existing worlds keep their chosen spawn after
// the first successful T0 initialization instead of moving on every reload.
LevelEvents.loaded('minecraft:overworld', event => {
  const level = event.level
  const data = level.persistentData
  if (data.getBoolean('terraAscensionT0SpawnInitialized')) return

  const spawn = taT0FindMildSpawn(level)
  if (spawn) {
    level.setDefaultSpawnPos(spawn, 0.0)
    console.info(`[Terra Ascension] T0 spawn selected at ${spawn.x}, ${spawn.y}, ${spawn.z}.`)
  } else {
    console.warn('[Terra Ascension] No mild biome found near the existing spawn; keeping the vanilla spawn.')
  }

  data.putBoolean('terraAscensionT0SpawnInitialized', true)
})

// Repair players in an existing world whose serverconfig was generated with
// the old 10-heart default. This is intentionally one-shot: future health
// increases must come from SOL Carrot's unique-food milestones.
PlayerEvents.loggedIn(event => {
  const player = event.player
  const data = player.persistentData
  if (data.getBoolean('terraAscensionT0HealthBaselineApplied')) return

  event.server.scheduleInTicks(5, () => {
    if (!player.isAlive()) return

    player.setMaxHealth(TA_T0_PLAYER_BASE_HEALTH)
    if (player.health > TA_T0_PLAYER_BASE_HEALTH) {
      player.setHealth(TA_T0_PLAYER_BASE_HEALTH)
    }
    data.putBoolean('terraAscensionT0HealthBaselineApplied', true)
    console.info(`[Terra Ascension] Applied T0 player baseline health to ${player.name}.`)
  })
})

// Stop creepers before natural spawning, and also remove overworld creepers
// that may already exist in a world created before this script was installed.
EntityEvents.checkSpawn('minecraft:creeper', event => {
  if (taT0IsOverworld(event.level)) event.cancel()
})

EntityEvents.spawned('minecraft:creeper', event => {
  if (taT0IsOverworld(event.level)) event.cancel()
})

// spawned also runs when saved entities are loaded. The persistent marker makes
// this idempotent and prevents repeated attribute changes after chunk reloads.
EntityEvents.spawned(event => {
  if (!taT0IsOverworld(event.level)) return

  const profile = TA_T0_MOB_PROFILES[event.entity.type]
  if (!profile) return

  const data = event.entity.persistentData
  if (data.getBoolean('terraAscensionT0MobBalanced')) return

  event.entity.setMaxHealth(profile.maxHealth)
  event.entity.setAttributeBaseValue('minecraft:generic.attack_damage', profile.attackDamage)
  if (event.entity.health > profile.maxHealth) event.entity.setHealth(profile.maxHealth)
  data.putBoolean('terraAscensionT0MobBalanced', true)
})
