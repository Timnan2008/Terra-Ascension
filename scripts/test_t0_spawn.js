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
  candidateX = 0
} = {}) {
  let loaded
  let heightmapReads = 0
  const writes = []
  const log = []
  const mild = biome('minecraft:plains')
  const oldBiome = biome(existingBiome)
  const classes = {
    'net.minecraft.world.level.levelgen.Heightmap': { Types: { MOTION_BLOCKING_NO_LEAVES: 'surface' } },
    'net.minecraft.core.Direction': { UP: 'up' },
    'net.minecraft.world.entity.EntityType': { PLAYER: { isBlockDangerous: state => state.dangerous } }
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
    PlayerEvents: { loggedIn() {} },
    EntityEvents: { checkSpawn() {}, spawned() {} }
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
  return { data, writes, log, reads: () => heightmapReads, load: () => loaded({ level }) }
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
