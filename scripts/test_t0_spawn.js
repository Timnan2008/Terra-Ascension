// Run with node --test scripts/test_t0_spawn.js. These are offline API doubles.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')

const source = fs.readFileSync(path.join(__dirname, '../kubejs/server_scripts/terra_ascension_t0_survival.js'), 'utf8')
const initializedKey = 'terraAscensionT0SpawnInitialized'

class BlockPos {
  constructor(x, y, z) {
    Object.assign(this, { x, y, z })
  }

  below() { return new BlockPos(this.x, this.y - 1, this.z) }
  above() { return new BlockPos(this.x, this.y + 1, this.z) }
}

function biome(id) {
  return {
    unwrapKey: () => ({ orElse: () => ({ location: () => id }) }),
    value: () => ({
      getModifiedClimateSettings: () => ({ temperature: () => 0.8, downfall: () => 0.4 }),
      hasPrecipitation: () => true
    })
  }
}

function world({
  initialized = false,
  spawn = new BlockPos(0, 64, 0),
  support = 'stone',
  obstructionY,
  existingBiome = 'minecraft:plains',
  candidateX = 0,
  gameTime = 0
} = {}) {
  let loaded
  let heightmapReads = 0
  const loginHandlers = []
  const spawnChecks = []
  const spawnedHandlers = []
  const writes = []
  const log = []
  const mild = biome('minecraft:plains')
  const oldBiome = biome(existingBiome)
  const classes = {
    'net.minecraft.world.level.levelgen.Heightmap': { Types: { MOTION_BLOCKING_NO_LEAVES: 'surface' } },
    'net.minecraft.core.Direction': { UP: 'up' },
    'net.minecraft.world.entity.EntityType': { PLAYER: { isBlockDangerous: state => state.dangerous } },
    'net.minecraft.world.entity.ai.attributes.Attributes': { MAX_HEALTH: 'max_health' }
  }

  const scope = vm.createContext({
    BlockPos,
    Java: { loadClass: name => {
      assert.ok(Object.hasOwn(classes, name), name)
      return classes[name]
    } },
    console: { info: line => log.push(line), warn: line => log.push(line) },
    LevelEvents: { loaded: (dimension, callback) => {
      assert.equal(dimension, 'minecraft:overworld')
      loaded = callback
    } },
    PlayerEvents: { loggedIn: callback => loginHandlers.push(callback) },
    EntityEvents: {
      checkSpawn: (type, callback) => spawnChecks.push({ type, callback }),
      spawned(type, callback) {
        spawnedHandlers.push(callback ? { type, callback } : { callback: type })
      }
    }
  })
  vm.runInContext(source, scope)

  const data = new Map([[initializedKey, initialized]])
  const level = {
    sharedSpawnPos: spawn,
    persistentData: {
      getBoolean: key => data.get(key) === true,
      putBoolean: (key, value) => data.set(key, value)
    },
    getBiome: pos => pos.x === candidateX && pos.y === 64 ? mild : oldBiome,
    getSeed: () => 0,
    getChunkSource: () => ({
      getGenerator: () => ({
        getBiomeSource: () => ({
          getNoiseBiome: (quartX, _, quartZ) => quartX === candidateX / 4 && quartZ === 0 ? mild : biome('minecraft:snowy_plains')
        })
      }),
      randomState: () => ({ sampler: () => null })
    }),
    getHeightmapPos: (type, probe) => {
      assert.equal(type, 'surface')
      heightmapReads += 1
      // The top matching block is at Y=63; the API returns the next Y.
      return new BlockPos(probe.x, 64, probe.z)
    },
    isOutsideBuildHeight: pos => pos.y < -64 || pos.y >= 320,
    getBlockState: pos => {
      const material = pos.y === 63 ? support : 'air'
      return {
        getFluidState: () => ({ isEmpty: () => !['water', 'lava', 'waterlogged'].includes(material) }),
        isFaceSturdy: (subject, ground, face) => {
          assert.equal(subject, level)
          assert.equal(ground, pos)
          assert.equal(face, 'up')
          return ['stone', 'waterlogged', 'magma'].includes(material)
        },
        dangerous: material === 'magma'
      }
    },
    isEmptyBlock: pos => pos.y > 63 && pos.y !== obstructionY,
    setDefaultSpawnPos: pos => {
      writes.push(pos)
      level.sharedSpawnPos = pos
    }
  }
  function emitSpawn(entity, dimension, handlers = spawnedHandlers) {
    let cancelled = false
    const event = { level: { dimension, getGameTime: () => gameTime }, entity, cancel: () => { cancelled = true } }
    for (const { type, callback } of handlers) {
      if (type === undefined || type === entity.type) callback(event)
    }
    return cancelled
  }

  return {
    data, writes, log,
    reads: () => heightmapReads,
    load: () => loaded({ level }),
    login(player) {
      const scheduled = []
      const server = { scheduleInTicks: (ticks, callback) => scheduled.push({ ticks, callback }) }
      for (const handler of loginHandlers) handler({ player, server })
      scheduled.sort((first, second) => first.ticks - second.ticks)
      for (const { callback } of scheduled) callback()
      return scheduled.length
    },
    spawn: emitSpawn,
    checkSpawn: (entity, dimension) => emitSpawn(entity, dimension, spawnChecks)
  }
}

test('dry column uses the heightmap feet position on first load', () => {
  const fixture = world()
  fixture.load()
  assert.deepEqual(fixture.writes, [new BlockPos(0, 64, 0)])
  assert.equal(fixture.data.get(initializedKey), true)
})

for (const [name, options] of [
  ['water surface', { support: 'water' }],
  ['lava surface', { support: 'lava' }],
  ['waterlogged solid support', { support: 'waterlogged' }],
  ['dangerous solid support', { support: 'magma' }],
  ['missing support', { support: 'air' }],
  ['blocked feet', { obstructionY: 64 }],
  ['blocked head', { obstructionY: 65 }]
]) {
  test(`rejects ${name} and keeps the existing spawn on fallback`, () => {
    const fixture = world(options)
    fixture.load()
    assert.equal(fixture.reads(), 1)
    assert.equal(fixture.writes.length, 0)
    assert.ok(fixture.log.some(line => line.includes('FALLBACK')))
  })
}

test('keeps a safe initialized spawn without probing terrain', () => {
  const fixture = world({ initialized: true })
  fixture.load()
  assert.equal(fixture.reads(), 0)
  assert.deepEqual(fixture.writes, [])
})

test('migrates an initialized spawn one block above the correct feet Y', () => {
  const fixture = world({ initialized: true, spawn: new BlockPos(0, 65, 0) })
  fixture.load()
  fixture.load()
  assert.equal(fixture.reads(), 1)
  assert.deepEqual(fixture.writes, [new BlockPos(0, 64, 0)])
  assert.ok(fixture.log.some(line => line.includes('MIGRATE')))
})

test('moves an initialized snowy spawn to a dry temperate column once', () => {
  const fixture = world({ initialized: true, existingBiome: 'minecraft:snowy_plains', candidateX: 64 })
  fixture.load()
  fixture.load()
  assert.equal(fixture.reads(), 1)
  assert.deepEqual(fixture.writes, [new BlockPos(64, 64, 0)])
})

function livingEntity(type, { baseHealth, health, modifier = 0, flags = {} }) {
  const savedFlags = new Map(Object.entries(flags))
  const writes = []
  return {
    type, baseHealth, health, modifier, savedFlags, writes,
    isBaby: () => false,
    get maxHealth() { return Math.max(1, this.baseHealth + this.modifier) },
    persistentData: {
      getBoolean: key => savedFlags.get(key) === true,
      putBoolean: (key, value) => savedFlags.set(key, value)
    },
    isAlive: () => true,
    getAttribute(attribute) {
      assert.equal(attribute, 'max_health')
      return {
        getBaseValue: () => this.baseHealth,
        setBaseValue: value => {
          this.baseHealth = value
          writes.push(['maxHealthBase', value])
        }
      }
    },
    setMaxHealth(value) {
      this.baseHealth = value
      writes.push(['maxHealthBase', value])
    },
    setHealth(value) {
      this.health = Math.min(value, this.maxHealth)
      writes.push(['health', value])
    },
    setAttributeBaseValue(attribute, value) {
      writes.push([attribute, value])
    }
  }
}

const oldHealthMarker = 'terraAscensionT0HealthBaselineApplied'
const mobMarker = 'terraAscensionT0MobBalanced'
const overworld = 'minecraft:overworld'

// SOL Carrot 1.16.6 adds an attribute modifier to vanilla's 20 HP base.
// These are post-SOL login states, not a simulation of its food tracking.
for (const [name, baseHealth, modifier, health, marked] of [
  ['a five-heart new player', 20, -10, 10, false],
  ['a player with two food milestones', 20, -6, 13, false],
  ['a player in an unmigrated world with food rewards', 20, 4, 23, false],
  ['an unmarked player with a custom health base', 10, -6, 4, false]
]) {
  test(`preserves the health and save data of ${name} on login and reconnect`, () => {
    const flags = marked ? { [oldHealthMarker]: true } : {}
    const player = livingEntity('minecraft:player', { baseHealth, modifier, health, flags })
    const session = world()
    for (let login = 0; login < 2; login++) {
      const scheduled = session.login(player)
      assert.deepEqual(
        [player.baseHealth, player.maxHealth, player.health],
        [baseHealth, baseHealth + modifier, health]
      )
      assert.deepEqual(player.writes, [])
      assert.deepEqual([...player.savedFlags], Object.entries(flags))
      assert.equal(scheduled, 0)
    }
  })
}

test('repairs only the exact legacy player health base once', () => {
  const player = livingEntity('minecraft:player', {
    baseHealth: 10, modifier: -10, health: 1,
    flags: { [oldHealthMarker]: true }
  })
  const session = world()
  assert.equal(session.login(player), 1)
  assert.deepEqual([player.baseHealth, player.maxHealth, player.health], [20, 10, 10])
  assert.deepEqual(player.writes, [['maxHealthBase', 20], ['health', 10]])
  assert.equal(player.savedFlags.get('terraAscensionT0HealthBaseRestored'), true)
  player.writes.length = 0
  assert.equal(session.login(player), 0)
  assert.deepEqual(player.writes, [])
})

test('preserves a marked player whose health base was already changed', () => {
  const player = livingEntity('minecraft:player', {
    baseHealth: 20, modifier: -10, health: 6,
    flags: { [oldHealthMarker]: true }
  })
  assert.equal(world().login(player), 1)
  assert.deepEqual(player.writes, [])
  assert.equal(player.savedFlags.get('terraAscensionT0HealthBaseRestored'), true)
})

for (const [mob, hp, damage] of [
  ['zombie', 10, 2], ['husk', 10, 2], ['drowned', 10, 2],
  ['skeleton', 10, 1.5], ['stray', 10, 1.5], ['bogged', 10, 1.5],
  ['spider', 9, 2], ['cave_spider', 8, 1.5], ['silverfish', 6, 1],
  ['endermite', 4, 1], ['witch', 20, 2], ['phantom', 12, 2], ['enderman', 30, 5]
]) {
  test(`preserves the T0 ${mob} profile and skips writes after reloading`, () => {
    const entity = livingEntity(`minecraft:${mob}`, { baseHealth: 40, health: 40 })
    world().spawn(entity, overworld)
    assert.deepEqual(entity.writes, [
      ['maxHealthBase', hp], ['minecraft:generic.attack_damage', damage], ['health', hp]
    ])
    assert.equal(entity.savedFlags.get(mobMarker), true)

    entity.health = hp - 1
    entity.writes.length = 0
    world().spawn(entity, overworld)
    assert.deepEqual(entity.writes, [])
    assert.equal(entity.health, hp - 1)
  })
}

test('the general spawn handler leaves players and out-of-scope mobs alone', () => {
  const session = world()
  for (const [type, dimension] of [
    ['minecraft:player', overworld],
    ['minecraft:blaze', overworld],
    ['minecraft:zombie', 'minecraft:the_nether']
  ]) {
    const entity = livingEntity(type, { baseHealth: 20, health: 20 })
    assert.equal(session.spawn(entity, dimension), false)
    assert.deepEqual(entity.writes, [])
    assert.equal(entity.savedFlags.size, 0)
  }
})

test('blocks new and existing creepers only in the overworld', () => {
  const session = world()
  const creeper = { type: 'minecraft:creeper' }
  assert.equal(session.checkSpawn(creeper, overworld), true)
  assert.equal(session.spawn(creeper, overworld), true)
  assert.equal(session.checkSpawn(creeper, 'minecraft:the_nether'), false)
  assert.equal(session.spawn(creeper, 'minecraft:the_nether'), false)
})

test('delays baby hostile mobs for seven world days', () => {
  const early = world({ gameTime: 167999 })
  const unlocked = world({ gameTime: 168000 })
  const babyZombie = { type: 'minecraft:zombie', isBaby: () => true,
    persistentData: { getBoolean: () => true } }
  const adultZombie = { ...babyZombie, isBaby: () => false }
  for (const type of ['mekanismadditions:baby_skeleton', 'mekanismadditions:baby_creeper']) {
    assert.equal(early.spawn({ type }, overworld), true)
    assert.equal(unlocked.spawn({ type }, overworld), false)
  }
  assert.equal(early.spawn(babyZombie, overworld), true)
  assert.equal(unlocked.spawn(babyZombie, overworld), false)
  assert.equal(early.spawn(adultZombie, overworld), false)
})
