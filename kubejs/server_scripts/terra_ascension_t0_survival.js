// Terra Ascension — T0 survival baseline for Minecraft 1.21.1 + NeoForge.
//
// Health growth is configured by Spice of Life: Carrot Edition in
// defaultconfigs/solcarrot-server.toml. The one-time player migration below
// only repairs the T0 starting value for players created before the server
// config was applied; after that marker is saved, SOL Carrot owns all growth.

const TA_T0_PLAYER_BASE_HEALTH = 10.0

const TA_T0_HEIGHTMAP = Java.loadClass('net.minecraft.world.level.levelgen.Heightmap')

const TA_T0_MILD_BIOME_PARTS = [
  'plains',
  'forest',
  'grove',
  'meadow',
  'temperate',
  'prairie',
  'woodland',
  'orchard',
  'garden',
  'valley'
]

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
  'end'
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
  return level && level.dimension == 'minecraft:overworld'
}

function taT0IsMildBiome(level, surface) {
  const biomeId = String(level.getBlock(surface).biomeId).toLowerCase()

  for (const part of TA_T0_EXTREME_BIOME_PARTS) {
    if (biomeId.indexOf(part) !== -1) return false
  }

  for (const part of TA_T0_MILD_BIOME_PARTS) {
    if (biomeId.indexOf(part) !== -1) return true
  }

  return false
}

function taT0CanStand(level, surface) {
  const feet = new BlockPos(surface.x, surface.y + 1, surface.z)
  const head = new BlockPos(surface.x, surface.y + 2, surface.z)

  return !level.isWaterAt(surface) &&
    !level.isWaterAt(feet) &&
    level.isEmptyBlock(feet) &&
    level.isEmptyBlock(head)
}

function taT0FindMildSpawn(level) {
  const origin = level.sharedSpawnPos
  const offsets = [[0, 0]]

  // Search close to the vanilla spawn first so that spawn relocation remains
  // local and does not turn world creation into a long-distance teleport.
  for (let radius = 16; radius <= 256; radius += 16) {
    offsets.push([radius, 0])
    offsets.push([-radius, 0])
    offsets.push([0, radius])
    offsets.push([0, -radius])
    offsets.push([radius, radius])
    offsets.push([-radius, radius])
    offsets.push([radius, -radius])
    offsets.push([-radius, -radius])
  }

  for (const offset of offsets) {
    try {
      const probe = new BlockPos(origin.x + offset[0], 0, origin.z + offset[1])
      const surface = level.getHeightmapPos(TA_T0_HEIGHTMAP.Types.MOTION_BLOCKING_NO_LEAVES, probe)

      if (taT0CanStand(level, surface) && taT0IsMildBiome(level, surface)) {
        return new BlockPos(surface.x, surface.y + 1, surface.z)
      }
    } catch (error) {
      console.warn(`[Terra Ascension] T0 spawn probe failed at ${offset[0]},${offset[1]}: ${error}`)
    }
  }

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
