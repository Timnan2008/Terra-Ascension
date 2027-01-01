// Terra Ascension — T0 survival baseline for Minecraft 1.21.1 + NeoForge.
//
// Spice of Life: Carrot Edition owns the player's starting health and food
// bonuses through its server config. The only player health write below repairs
// the exact 10 HP base left by an older T0 script on marked existing players.

// Spawn selection is intentionally allowlist-based. These IDs were checked
// against the biome JSON shipped by the terrain mods in the Terra Ascension
// 1.21.1 test pack. Do not replace this with a runtime registry scan: the
// whitelist makes snowy, frozen, oceanic and hot biomes fail closed.
const TA_T0_SPAWN_DEBUG = true
const TA_T0_MAX_HEALTH = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes').MAX_HEALTH
const TA_T0_TEMPERATE_BIOMES = [
  // Vanilla IDs used by vanilla generation and Terralith overlays.
  'minecraft:plains',
  'minecraft:sunflower_plains',
  'minecraft:forest',
  'minecraft:flower_forest',
  'minecraft:dark_forest',

  // Biomes O' Plenty.
  'biomesoplenty:jacaranda_glade',
  'biomesoplenty:lavender_field',
  'biomesoplenty:mediterranean_forest',
  'biomesoplenty:mystic_grove',
  'biomesoplenty:orchard',
  'biomesoplenty:pasture',
  'biomesoplenty:prairie',
  'biomesoplenty:redwood_forest',
  'biomesoplenty:woodland',

  // Oh The Biomes We've Gone.
  'biomeswevegone:allium_shrubland',
  'biomeswevegone:amaranth_grassland',
  'biomeswevegone:coconino_meadow',
  'biomeswevegone:ebony_woods',
  'biomeswevegone:enchanted_tangle',
  'biomeswevegone:forgotten_forest',
  'biomeswevegone:orchard',
  'biomeswevegone:overgrowth_woodlands',
  'biomeswevegone:rose_fields',
  'biomeswevegone:sakura_grove',
  'biomeswevegone:temperate_grove',

  // Regions Unexplored.
  'regions_unexplored:barley_fields',
  'regions_unexplored:deciduous_forest',
  'regions_unexplored:grassland',
  'regions_unexplored:old_growth_forest',
  'regions_unexplored:orchard',
  'regions_unexplored:poppy_fields',
  'regions_unexplored:prairie',
  'regions_unexplored:temperate_grove',

  // Terralith-specific temperate valleys and forests.
  'terralith:blooming_valley',
  'terralith:lavender_forest',
  'terralith:lavender_valley',
  'terralith:moonlight_grove',
  'terralith:moonlight_valley',
  'terralith:sakura_grove',
  'terralith:sakura_valley'
]

const TA_T0_TEMPERATE_BIOME_LOOKUP = Object.create(null)
for (var taT0AllowedBiomeId of TA_T0_TEMPERATE_BIOMES) {
  TA_T0_TEMPERATE_BIOME_LOOKUP[taT0AllowedBiomeId] = true
}

const TA_T0_SPAWN_DEBUG_SEEN = Object.create(null)
function taT0Debug(key, message) {
  if (!TA_T0_SPAWN_DEBUG || TA_T0_SPAWN_DEBUG_SEEN[key] === true) return
  TA_T0_SPAWN_DEBUG_SEEN[key] = true
  console.info(`[Terra Ascension][spawn-debug] ${message}`)
}

const TA_T0_HEIGHTMAP = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap')
const TA_T0_DIRECTION = Java.loadClass('net.minecraft.core.Direction')
const TA_T0_ENTITY_TYPE = Java.loadClass('net.minecraft.world.entity.EntityType')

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

function taT0BiomeId(holder) {
  if (!holder) return null
  try {
    var key = holder.unwrapKey().orElse(null)
    // Rhino calls ResourceKey.specialEquals even for a strict null comparison.
    if (!key) return null
    try {
      return String(key.location())
    } catch (ignored) {
      var text = String(key)
      var match = text.match(/\/\s*([a-z0-9_.-]+:[a-z0-9_./-]+)\]?$/i)
      if (match) return match[1]
      return text
    }
  } catch (error) {
    return null
  }
}

function taT0ClimateText(biome) {
  try {
    var climate = biome.getModifiedClimateSettings()
    return `temperature=${climate.temperature()}, downfall=${climate.downfall()}, precipitation=${biome.hasPrecipitation()}`
  } catch (error) {
    return `climate=unavailable:${error}`
  }
}

function taT0IsMildBiome(holder) {
  if (!holder) return false
  var biomeId = taT0BiomeId(holder)
  var biome = holder.value()
  if (biomeId === null) {
    taT0Debug('reject:unknown-id', `REJECT biome with no readable registry ID; ${taT0ClimateText(biome)}`)
    return false
  }
  if (TA_T0_TEMPERATE_BIOME_LOOKUP[biomeId] !== true) {
    taT0Debug(`reject:${biomeId}`, `REJECT biome=${biomeId} reason=not-in-fixed-temperate-array; ${taT0ClimateText(biome)}`)
    return false
  }

  var climate = biome.getModifiedClimateSettings()
  var temperature = Number(climate.temperature())
  var downfall = Number(climate.downfall())
  if (temperature < 0.65 || temperature > 0.85 ||
      !biome.hasPrecipitation() || downfall < 0.25) {
    taT0Debug(`reject-climate:${biomeId}`, `REJECT biome=${biomeId} reason=climate-check; ${taT0ClimateText(biome)}`)
    return false
  }

  taT0Debug(`accept:${biomeId}`, `ACCEPT biome=${biomeId}; ${taT0ClimateText(biome)}`)
  return true
}

function taT0CanStand(level, feet) {
  var ground = feet.below()
  var head = feet.above()
  if (level.isOutsideBuildHeight(ground) || level.isOutsideBuildHeight(head)) return false

  var support = level.getBlockState(ground)
  return support.getFluidState().isEmpty() &&
    support.isFaceSturdy(level, ground, TA_T0_DIRECTION.UP) &&
    !TA_T0_ENTITY_TYPE.PLAYER.isBlockDangerous(support) &&
    level.isEmptyBlock(feet) &&
    level.isEmptyBlock(head)
}

function taT0SpawnIsApproved(level, spawn) {
  if (spawn === null || spawn === undefined) return false
  try {
    var standable = taT0CanStand(level, spawn)
    var biome = level.getBiome(spawn)
    var approvedBiome = taT0IsMildBiome(biome)
    taT0Debug('existing-spawn-check', `EXISTING_SPAWN pos=${spawn.x},${spawn.y},${spawn.z} standable=${standable} approvedBiome=${approvedBiome} biome=${taT0BiomeId(biome)}`)
    return standable && approvedBiome
  } catch (error) {
    taT0Debug('existing-spawn-error', `EXISTING_SPAWN_CHECK failed: ${error}`)
    return false
  }
}

function taT0FindMildSpawn(level) {
  var origin = level.sharedSpawnPos
  var started = Date.now()
  taT0Debug('search-start', `START origin=${origin.x},${origin.z}; fixedTemperateBiomes=${TA_T0_TEMPERATE_BIOMES.length}; debug=${TA_T0_SPAWN_DEBUG}`)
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
        var biomeId = taT0BiomeId(biome)
        if (seenBiomes[biomeId] !== true) {
          seenBiomes[biomeId] = true
          candidates.push({ pos: new BlockPos(x, 0, z), biomeId: biomeId })
          taT0Debug(`candidate:${biomeId}`, `CANDIDATE biome=${biomeId} at sample=${x},${z}`)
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
  taT0Debug('search-candidates', `FOUND candidates=${candidates.length}; ids=${candidates.map(candidate => candidate.biomeId).join(',')}`)
  var seed = String(level.getSeed())
  var choice = 0
  for (var i = 0; i < seed.length; i++) choice = (choice * 31 + seed.charCodeAt(i)) >>> 0
  for (var attempt = 0; attempt < Math.min(3, candidates.length); attempt++) {
    var candidate = candidates[(choice + attempt) % candidates.length]
    var probe = candidate.pos
    try {
      // In 1.21.1 getHeightmapPos is one block above the top matching block.
      var feet = level.getHeightmapPos(TA_T0_HEIGHTMAP.Types.MOTION_BLOCKING_NO_LEAVES, probe)
      var standable = taT0CanStand(level, feet)
      var feetBiome = level.getBiome(feet)
      var feetBiomeId = taT0BiomeId(feetBiome)
      var feetMild = taT0IsMildBiome(feetBiome)
      taT0Debug(`probe:${attempt}:${probe.x}:${probe.z}`, `PROBE attempt=${attempt} candidate=${candidate.biomeId} sample=${probe.x},${probe.z} feet=${feet.x},${feet.y},${feet.z} feetBiome=${feetBiomeId} standable=${standable} whitelistClimate=${feetMild}`)
      if (standable && feetMild) {
        console.info(`[Terra Ascension] T0 temperate spawn selected from ${feetBiomeId} in ${Date.now() - started} ms.`)
        return feet
      }
    } catch (error) {
      console.warn(`[Terra Ascension] T0 spawn surface probe failed at ${probe.x},${probe.z}: ${error}`)
    }
  }

  console.info(`[Terra Ascension] T0 seed biome search found ${candidates.length} fixed-whitelist biome types in ${Date.now() - started} ms.`)
  taT0Debug('search-fallback', `FALLBACK no usable surface after ${Math.min(3, candidates.length)} probes; candidates=${candidates.map(candidate => candidate.biomeId).join(',') || 'none'}`)
  return null
}

// Keep a valid initialized spawn. Legacy or modified worlds with an unsafe
// spawn can search again when they load.
LevelEvents.loaded('minecraft:overworld', event => {
  const level = event.level
  const data = level.persistentData
  if (data.getBoolean('terraAscensionT0SpawnInitialized')) {
    if (taT0SpawnIsApproved(level, level.sharedSpawnPos)) {
      taT0Debug('already-initialized', 'SKIP spawn search because the existing spawn is already in the fixed temperate whitelist.')
      return
    }
    console.warn('[Terra Ascension] Existing T0 spawn is unsafe or outside the fixed temperate whitelist; searching for a replacement.')
    taT0Debug('migrate-invalid-spawn', 'MIGRATE existing spawn because it is not a standable fixed-whitelist temperate biome.')
  }

  const spawn = taT0FindMildSpawn(level)
  if (spawn) {
    level.setDefaultSpawnPos(spawn, 0.0)
    console.info(`[Terra Ascension] T0 spawn selected at ${spawn.x}, ${spawn.y}, ${spawn.z}.`)
    taT0Debug('selected', `SELECTED finalSpawn=${spawn.x},${spawn.y},${spawn.z}`)
  } else {
    console.warn('[Terra Ascension] No walkable temperate spawn found nearby; keeping the existing spawn.')
    taT0Debug('existing-spawn-fallback', 'FALLBACK keeping the existing spawn because no fixed-whitelist surface was usable.')
  }

  data.putBoolean('terraAscensionT0SpawnInitialized', true)
})

// The retired login script set the player's attribute base to 10 HP. SOL Carrot
// applies its five-heart modifier against the vanilla 20 HP base, which can
// leave these players at the minimum health. Repair only players carrying that
// script's marker and still having its exact base value.
PlayerEvents.loggedIn(event => {
  const player = event.player
  const data = player.persistentData
  const legacy = data.getBoolean('terraAscensionT0HealthBaselineApplied')
  const restored = data.getBoolean('terraAscensionT0HealthBaseRestored')
  if ((!legacy || restored) && player.maxHealth > 1) return

  event.server.scheduleInTicks(5, () => {
    if (!player.isAlive()) return
    const attribute = player.getAttribute(TA_T0_MAX_HEALTH)
    if (attribute === null || attribute === undefined) {
      console.warn('[Terra Ascension] Legacy player health repair skipped: max health attribute unavailable.')
      return
    }
    const base = attribute.getBaseValue()
    if (!legacy || restored) {
      if (player.maxHealth <= 1) {
        console.warn(`[Terra Ascension][health] ${player.name} base=${base} max=${player.maxHealth} current=${player.health} legacy=${legacy} restored=${restored}`)
      }
      return
    }
    if (base === 10) {
      attribute.setBaseValue(20)
      player.setHealth(player.maxHealth)
      console.info(`[Terra Ascension] Restored legacy player health base from 10 to 20 HP for ${player.name}; effective max=${player.maxHealth} HP.`)
    } else {
      console.info(`[Terra Ascension] Legacy player health repair skipped for ${player.name}: base=${base} HP.`)
    }
    data.putBoolean('terraAscensionT0HealthBaseRestored', true)
  })
})

// Block both new creepers and existing ones loaded from old overworld chunks.
EntityEvents.checkSpawn('minecraft:creeper', event => {
  if (taT0IsOverworld(event.level)) event.cancel()
})

EntityEvents.spawned('minecraft:creeper', event => {
  if (taT0IsOverworld(event.level)) event.cancel()
})

// Delay the fast baby hostile variants until seven full days of server world
// time have elapsed. Game time is persistent and does not jump when players
// sleep or use /time set. Mekanism Additions uses separate entity IDs for its
// baby skeleton and creeper; vanilla baby zombies share their adult ID.
const TA_T0_BABY_UNLOCK_TICKS = 7 * 24000
const TA_T0_BABY_ENTITY_IDS = new Set([
  'mekanismadditions:baby_creeper',
  'mekanismadditions:baby_skeleton'
])
const TA_T0_ZOMBIE_ENTITY_IDS = new Set([
  'minecraft:zombie', 'minecraft:husk', 'minecraft:drowned',
  'minecraft:zombie_villager'
])

EntityEvents.spawned(event => {
  if (event.level.getGameTime() >= TA_T0_BABY_UNLOCK_TICKS) return
  const type = String(event.entity.type)
  if (TA_T0_BABY_ENTITY_IDS.has(type) ||
      (TA_T0_ZOMBIE_ENTITY_IDS.has(type) && event.entity.isBaby())) event.cancel()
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
