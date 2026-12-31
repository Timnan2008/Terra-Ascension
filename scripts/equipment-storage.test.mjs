// Run with: node --test scripts/equipment-storage.test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const equipmentPath = new URL('../kubejs/server_scripts/terra_ascension_equipment.js', import.meta.url)
const equipmentSource = readFileSync(equipmentPath, 'utf8')
const openEvent = 'net.neoforged.neoforge.event.entity.player.PlayerContainerEvent$Open'
const interactEvent = 'net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$EntityInteract'
const ironSword = 'minecraft:iron_sword'
const tinkersSword = 'tconstruct:sword'

class ItemStack {
  constructor(id, count = 1, components = {}) {
    this.id = id
    this.count = count
    this.components = components
  }

  getCount() { return this.count }
  setCount(count) { this.count = count }
  isEmpty() { return this.count === 0 }
}

class MerchantOffer {
  constructor(costA, costB, result, maxUses, xp, priceMultiplier) {
    Object.assign(this, { costA, costB, result, maxUses, xp, priceMultiplier })
    this.uses = 0
    this.specialPriceDiff = 0
  }

  getItemCostA() { return this.costA }
  getItemCostB() { return this.costB }
  getResult() { return this.result }
  getMaxUses() { return this.maxUses }
  getXp() { return this.xp }
  getPriceMultiplier() { return this.priceMultiplier }
  getUses() { return this.uses }
  getSpecialPriceDiff() { return this.specialPriceDiff }
  setSpecialPriceDiff(price) { this.specialPriceDiff = price }
  increaseUses() { this.uses++ }
}

function list(items) {
  return {
    size: () => items.length,
    get: index => items[index],
    set: (index, item) => { items[index] = item }
  }
}

function loadEquipment({ lootJs = true, tinkers = true } = {}) {
  const nativeEvents = new Map()
  const tickEvents = []
  const spawnEvents = []
  const slots = Object.fromEntries(['MAINHAND', 'OFFHAND', 'HEAD', 'CHEST', 'LEGS', 'FEET'].map(name => [name, Symbol(name)]))
  const modifiers = []
  const warnings = []
  const sword = { getToolDefinition: () => 'sword definition' }
  const items = new Map(tinkers ? [[tinkersSword, sword]] : [])
  const classes = new Map([
    ['net.minecraft.core.registries.BuiltInRegistries', {
      ITEM: { containsKey: id => items.has(id), get: id => items.get(id) }
    }],
    ['net.minecraft.resources.ResourceLocation', { tryParse: value => value }],
    ['net.minecraft.world.entity.EquipmentSlot', slots],
    ['net.minecraft.world.InteractionHand', { MAIN_HAND: 'main_hand' }],
    ['net.minecraft.world.item.ItemStack', { EMPTY: new ItemStack('minecraft:air', 0) }],
    ['net.neoforged.neoforge.common.util.TriState', { FALSE: false }],
    ['net.minecraft.world.item.trading.MerchantOffer', MerchantOffer],
    ['slimeknights.tconstruct.library.tools.nbt.ToolStack', {
      createTool: (item, definition, materials) => {
        assert.equal(item, sword)
        assert.equal(definition, 'sword definition')
        return { createStack: () => new ItemStack(tinkersSword, 1, { materials }) }
      }
    }],
    ['java.util.Collections', { nCopies: (count, id) => Array(count).fill(id) }],
    ['slimeknights.tconstruct.library.tools.nbt.MaterialNBT', {
      builder: () => {
        return { add(ids) {
          if (!Array.isArray(ids)) throw Error('Rhino cannot choose add(MaterialVariantId) or add(List)')
          return { build: () => ids }
        } }
      }
    }],
    ['slimeknights.tconstruct.library.materials.MaterialRegistry', {
      getMaterial: id => ({ getIdentifier: () => id === 'tconstruct:iron' ? id : 'tconstruct:unknown' })
    }],
    ['slimeknights.tconstruct.library.materials.definition.MaterialId', { tryParse: id => id }],
    ['slimeknights.tconstruct.library.materials.definition.MaterialVariant', { of: id => id }]
  ])
  for (const name of [
    'net.minecraft.world.entity.player.Inventory',
    'net.minecraft.world.SimpleContainer',
    'net.minecraft.world.inventory.TransientCraftingContainer',
    'net.minecraft.world.inventory.ResultContainer',
    'net.minecraft.world.inventory.MerchantContainer',
    'slimeknights.tconstruct.library.modifiers.ModifierId',
    'slimeknights.tconstruct.library.tools.item.IModifiable',
    'slimeknights.tconstruct.tools.ToolDefinitions'
  ]) {
    classes.set(name, class {})
  }

  // Supply startup classification and native bindings. Execute the full server
  // script and invoke the callbacks it actually registers.
  const sandbox = {
    global: {
      taDisabledEquipmentIds: [ironSword, 'minecraft:trident', 'avaritia:infinity_sword'],
      taRestoredEquipmentIds: ['minecraft:trident']
    },
    Java: {
      loadClass(name) {
        assert.ok(classes.has(name), `Unexpected Java binding: ${name}`)
        return classes.get(name)
      }
    },
    NativeEvents: {
      onEvent(name, handler) {
        if (!nativeEvents.has(name)) nativeEvents.set(name, [])
        nativeEvents.get(name).push(handler)
      }
    },
    ServerEvents: { recipes() {}, tick: handler => tickEvents.push(handler) },
    PlayerEvents: { tick() {} },
    EntityEvents: { spawned: handler => spawnEvents.push(handler) },
    ItemEvents: { rightClicked() {}, entityInteracted() {} },
    console: { info() {}, warn: warning => warnings.push(warning) }
  }
  if (lootJs) {
    sandbox.LootType = { CHEST: Symbol('chest') }
    sandbox.ItemFilter = { ANY: Symbol('any') }
    sandbox.LootJS = {
      modifiers(register) {
        register({
          addTableModifier: type => ({
            modifyLoot: (filter, modify) => modifiers.push({ type, filter, modify })
          })
        })
      }
    }
  }
  runInNewContext(equipmentSource, sandbox, { filename: equipmentPath.pathname })

  function post(name, event) {
    for (const handler of nativeEvents.get(name) ?? []) handler(event)
  }

  return {
    warnings,
    slots,
    spawn(entity) {
      for (const handler of spawnEvents) handler({ entity })
    },
    open: (player, menu) => {
      player.containerMenu = menu
      post(openEvent, { getContainer: () => menu, getEntity: () => player })
    },
    tick(players, count = 1) {
      const event = { server: { getPlayerList: () => ({ getPlayers: () => list(players) }) } }
      for (let tick = 0; tick < count; tick++) {
        for (const handler of tickEvents) handler(event)
      }
    },
    generateLoot(stack, kind = 'CHEST') {
      for (const { type, filter, modify } of modifiers) {
        assert.equal(filter, sandbox.ItemFilter.ANY)
        if (type === sandbox.LootType[kind]) stack = modify(stack)
      }
      return stack
    },
    interact: (target, clientSide = false) => post(interactEvent, {
      getLevel: () => ({ isClientSide: () => clientSide }),
      getTarget: () => target
    })
  }
}

function storedSword() {
  return new ItemStack(ironSword, 1, {
    custom_name: '旧剑', damage: 83, enchantments: { sharpness: 3 }, lore: ['保管中']
  })
}

function storage(initial = new ItemStack('minecraft:air', 0)) {
  let stack = initial
  let writes = 0
  const container = {
    getItem: () => stack,
    setItem: (_index, item) => { stack = item; writes++ }
  }
  const slot = { container, getItem: container.getItem, set: item => container.setItem(0, item) }
  return {
    menu: { slots: list([slot]) },
    put: item => { stack = item },
    contents: () => stack,
    writes: () => writes
  }
}

function assertStored(chest, original) {
  assert.equal(chest.contents(), original)
  assert.deepEqual(original, storedSword())
  assert.equal(chest.writes(), 0)
}

test('opening an existing chest preserves a named, worn, enchanted sword', () => {
  const game = loadEquipment()
  const original = storedSword()
  const chest = storage(original)
  game.open({}, chest.menu)
  assertStored(chest, original)
  assert.deepEqual(game.warnings, [])
})

test('missing LootJS preserves stored gear and leaves newly generated loot alone', () => {
  const game = loadEquipment({ lootJs: false })
  const original = storedSword()
  const chest = storage(original)
  const player = {}
  game.open(player, chest.menu)
  game.tick([player], 10)
  assertStored(chest, original)
  const fresh = new ItemStack(ironSword)
  assert.equal(game.generateLoot(fresh), fresh)
  assert.match(game.warnings.join('\n'), /LootJS is missing/)
})

test('equipment deposited before the next tick stays in the open chest', () => {
  const game = loadEquipment()
  const player = {}
  const chest = storage()
  game.open(player, chest.menu)
  const original = storedSword()
  chest.put(original)
  game.tick([player])
  assertStored(chest, original)
})

test('closing the menu before the next tick does not expose the stored equipment', () => {
  const game = loadEquipment()
  const player = {}
  const chest = storage()
  game.open(player, chest.menu)
  const original = storedSword()
  chest.put(original)
  player.containerMenu = storage().menu
  game.tick([player])
  assertStored(chest, original)
})

test('equipment deposited after the first tick survives later tick scans', () => {
  const game = loadEquipment()
  const player = {}
  const chest = storage()
  game.open(player, chest.menu)
  game.tick([player], 6)
  const original = storedSword()
  chest.put(original)
  game.tick([player], 10)
  assertStored(chest, original)
})

test('the second online player can keep a menu open without an Open callback', () => {
  const game = loadEquipment()
  const original = storedSword()
  const chest = storage(original)
  game.tick([{ containerMenu: storage().menu }, { containerMenu: chest.menu }], 10)
  assertStored(chest, original)
})

test('another player can reopen the same saved contents after a script restart', () => {
  const original = storedSword()
  const chest = storage(original)
  loadEquipment().open({ name: 'first player' }, chest.menu)
  const restarted = loadEquipment()
  const player = { name: 'second player' }
  restarted.open(player, chest.menu)
  restarted.tick([player], 10)
  assertStored(chest, original)
})

test('new chest loot converts with count and iron parts, and the result is idempotent', () => {
  const game = loadEquipment()
  const generated = new ItemStack(ironSword, 2)
  assert.equal(game.generateLoot(generated, 'ENTITY'), generated)
  const result = game.generateLoot(generated)
  assert.notEqual(result, generated)
  assert.equal(generated.id, ironSword)
  assert.equal(result.id, tinkersSword)
  assert.equal(result.count, 2)
  assert.deepEqual(result.components.materials, ['tconstruct:iron', 'tconstruct:iron', 'tconstruct:iron'])
  assert.equal(game.generateLoot(result), result)
  assert.deepEqual(game.warnings, [])
})

test('new loot retains Avaritia, restored equipment, and a sword with no replacement', () => {
  const game = loadEquipment()
  for (const id of ['avaritia:infinity_sword', 'minecraft:trident']) {
    const item = new ItemStack(id)
    assert.equal(game.generateLoot(item), item)
  }
  const original = storedSword()
  assert.equal(loadEquipment({ tinkers: false }).generateLoot(original), original)
  assert.deepEqual(original, storedSword())
})

test('a mob converts both hands once, independently of LootJS and without touching players', () => {
  const game = loadEquipment({ lootJs: false })
  const hands = new Map([[game.slots.MAINHAND, storedSword()], [game.slots.OFFHAND, storedSword()]])
  const writes = []
  const entity = {
    type: 'minecraft:player',
    getItemBySlot: slot => hands.get(slot),
    setItemSlot(slot, stack) {
      hands.set(slot, stack)
      writes.push(slot)
    }
  }
  game.spawn(entity)
  assert.deepEqual(writes, [])
  entity.type = 'minecraft:zombie'
  game.spawn(entity)
  game.spawn(entity)
  assert.deepEqual(writes, [game.slots.MAINHAND, game.slots.OFFHAND])
  for (const stack of hands.values()) assert.equal(stack.id, tinkersSword)
})

function swordOffer() {
  const offer = new MerchantOffer({ emeralds: 5 }, { diamonds: 1 }, new ItemStack(ironSword, 2), 8, 6, 0.2)
  offer.increaseUses()
  offer.increaseUses()
  offer.setSpecialPriceDiff(-2)
  return offer
}

function assertConvertedOffer(offer, original) {
  assert.notEqual(offer, original)
  assert.equal(offer.getResult().id, tinkersSword)
  assert.equal(offer.getResult().getCount(), 2)
  assert.equal(original.getResult().id, ironSword)
  for (const getter of [
    'getItemCostA', 'getItemCostB', 'getMaxUses', 'getXp', 'getPriceMultiplier',
    'getUses', 'getSpecialPriceDiff'
  ]) {
    assert.equal(offer[getter](), original[getter](), getter)
  }
}

test('server-side villager interaction converts the offer and repeat interaction is idempotent', () => {
  const game = loadEquipment()
  const original = swordOffer()
  const breadOffer = new MerchantOffer({ emeralds: 1 }, null, new ItemStack('minecraft:bread'), 8, 6, 0.2)
  const offers = list([original, breadOffer])
  const villager = { type: 'minecraft:villager', getOffers: () => offers }
  game.interact(villager)
  const converted = offers.get(0)
  assertConvertedOffer(converted, original)
  assert.equal(offers.get(1), breadOffer)
  game.interact(villager)
  assert.equal(offers.get(0), converted)
  assert.deepEqual(game.warnings, [])
})

test('opening a trading menu converts its offer and preserves its slot contents', () => {
  const game = loadEquipment()
  const original = swordOffer()
  const stored = storedSword()
  const chest = storage(stored)
  const offers = list([original])
  game.open({}, { ...chest.menu, getOffers: () => offers })
  assertConvertedOffer(offers.get(0), original)
  assertStored(chest, stored)
  assert.deepEqual(game.warnings, [])
})

test('client-side interaction and an unavailable replacement preserve the offer', () => {
  const original = swordOffer()
  const offers = list([original])
  const villager = { type: 'minecraft:villager', getOffers: () => offers }
  loadEquipment().interact(villager, true)
  assert.equal(offers.get(0), original)
  const game = loadEquipment({ tinkers: false })
  game.interact(villager)
  game.open({}, { getOffers: () => offers })
  assert.equal(offers.get(0), original)
})
