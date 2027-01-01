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
  get(component) { return this.components[component] }
  set(component, value) { this.components[component] = value }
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
    set: (index, item) => { items[index] = item },
    iterator: () => {
      let index = 0
      return { hasNext: () => index < items.length, next: () => items[index++] }
    }
  }
}

function loadEquipment({ lootJs = true, tinkers = true, disabledEquipmentIds } = {}) {
  const nativeEvents = new Map()
  const tickEvents = []
  const spawnEvents = []
  const slots = Object.fromEntries(['MAINHAND', 'OFFHAND', 'HEAD', 'CHEST', 'LEGS', 'FEET'].map(name => [name, Symbol(name)]))
  const modifiers = []
  const warnings = []
  const sword = { getToolDefinition: () => 'sword definition' }
  const items = new Map(tinkers ? [
    [tinkersSword, sword],
    ['tconstruct:longbow', { getToolDefinition: () => 'longbow definition' }],
    ['tconstruct:crossbow', { getToolDefinition: () => 'crossbow definition' }],
    ['tconstruct:sledge_hammer', { getToolDefinition: () => 'hammer definition' }],
    ['tconstruct:javelin', { getToolDefinition: () => 'javelin definition' }],
    ...['plate_helmet', 'plate_chestplate', 'plate_leggings', 'plate_boots',
      'hand_axe', 'pickaxe', 'mattock', 'kama'].map(name =>
      [`tconstruct:${name}`, { getToolDefinition: () => `${name} definition` }])
  ] : [])
  const classes = new Map([
    ['net.minecraft.core.registries.BuiltInRegistries', {
      ITEM: { containsKey: id => items.has(id), get: id => items.get(id) }
    }],
    ['net.minecraft.resources.ResourceLocation', { tryParse: value => value }],
    ['net.minecraft.core.component.DataComponents', Object.fromEntries([
      'CUSTOM_NAME', 'ITEM_NAME', 'LORE', 'ENCHANTMENTS', 'STORED_ENCHANTMENTS', 'REPAIR_COST'
    ].map(name => [name, name.toLowerCase()]))],
    ['net.minecraft.world.entity.EquipmentSlot', slots],
    ['net.minecraft.world.InteractionHand', { MAIN_HAND: 'main_hand' }],
    ['net.minecraft.world.item.ItemStack', { EMPTY: new ItemStack('minecraft:air', 0) }],
    ['net.neoforged.neoforge.common.util.TriState', { FALSE: false }],
    ['net.minecraft.world.item.trading.MerchantOffer', MerchantOffer],
    ['net.minecraft.network.protocol.game.ClientboundMerchantOffersPacket', class {
      constructor(containerId, offers, level, xp, showProgress, canRestock) {
        Object.assign(this, { containerId, offers, level, xp, showProgress, canRestock })
      }
    }],
    ['slimeknights.tconstruct.library.tools.nbt.ToolStack', {
      createTool: (item, definition, materials) => {
        const toolId = [...items].find(([, value]) => value === item)?.[0]
        assert.ok(toolId)
        assert.equal(definition, item.getToolDefinition())
        return { createStack: () => new ItemStack(toolId, 1, { materials }) }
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
      getMaterial: id => ({ getIdentifier: () =>
        ['tconstruct:iron', 'tconstruct:wood', 'tconstruct:rose_gold', 'tconstruct:slimesteel', 'tconstruct:manyullyn'].includes(id) ? id : 'tconstruct:unknown' })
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
      taDisabledEquipmentIds: disabledEquipmentIds ?? [ironSword, 'minecraft:golden_sword', 'minecraft:diamond_sword',
        'minecraft:netherite_sword', 'minecraft:bow', 'minecraft:crossbow',
        'minecraft:trident', 'minecraft:mace', 'avaritia:infinity_sword'],
      taRestoredEquipmentIds: ['minecraft:elytra']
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
    setItem: (_index, item) => { stack = item; writes++ },
    getClass: () => ({ getName: () => 'test.StorageContainer', getSuperclass: () => null })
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

test('opening an existing chest converts its sword and keeps name and enchantments', () => {
  const game = loadEquipment()
  const original = storedSword()
  const chest = storage(original)
  game.open({}, chest.menu)
  assert.equal(chest.contents().id, tinkersSword)
  assert.equal(chest.contents().components.custom_name, '旧剑')
  assert.deepEqual(chest.contents().components.enchantments, { sharpness: 3 })
  assert.equal(chest.writes(), 1)
  assert.deepEqual(game.warnings, [])
})

test('missing LootJS still converts a stored chest weapon', () => {
  const game = loadEquipment({ lootJs: false })
  const original = storedSword()
  const chest = storage(original)
  const player = {}
  game.open(player, chest.menu)
  game.tick([player], 10)
  assert.equal(chest.contents().id, tinkersSword)
  assert.equal(chest.writes(), 1)
  const fresh = new ItemStack(ironSword)
  assert.equal(game.generateLoot(fresh), fresh)
  assert.match(game.warnings.join('\n'), /LootJS is missing/)
})

test('late chest fill is converted on the next server tick', () => {
  const game = loadEquipment()
  const player = {}
  const chest = storage()
  game.open(player, chest.menu)
  const original = storedSword()
  chest.put(original)
  game.tick([player])
  assert.equal(chest.contents().id, tinkersSword)
  assert.equal(chest.writes(), 1)
})

test('opening a chest does not convert the player inventory slot', () => {
  const game = loadEquipment()
  const original = storedSword()
  const chest = storage(original)
  const inventory = storage(original)
  inventory.menu.slots.get(0).container.getClass = () => ({
    getName: () => 'net.minecraft.world.entity.player.Inventory', getSuperclass: () => null
  })
  const menu = { slots: list([chest.menu.slots.get(0), inventory.menu.slots.get(0)]) }
  game.open({}, menu)
  assert.equal(chest.contents().id, tinkersSword)
  assertStored(inventory, original)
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

test('vanilla ranged and rare weapons use their corresponding tools and material tiers', () => {
  const game = loadEquipment()
  for (const [source, tool, material, parts] of [
    ['minecraft:bow', 'tconstruct:longbow', 'tconstruct:wood', 4],
    ['minecraft:crossbow', 'tconstruct:crossbow', 'tconstruct:wood', 3],
    ['minecraft:golden_sword', 'tconstruct:sword', 'tconstruct:rose_gold', 3],
    ['minecraft:diamond_sword', 'tconstruct:sword', 'tconstruct:slimesteel', 3],
    ['minecraft:netherite_sword', 'tconstruct:sword', 'tconstruct:manyullyn', 3],
    ['minecraft:trident', 'tconstruct:javelin', 'tconstruct:slimesteel', 4],
    ['minecraft:mace', 'tconstruct:sledge_hammer', 'tconstruct:manyullyn', 4]
  ]) {
    const converted = game.generateLoot(new ItemStack(source))
    assert.equal(converted.id, tool, source)
    assert.deepEqual(converted.components.materials, Array(parts).fill(material), source)
  }
})

test('all iron, gold, diamond and netherite suit pieces convert even when the startup scan is empty', () => {
  const game = loadEquipment({ disabledEquipmentIds: [] })
  for (const [sourceMaterial, tinkersMaterial] of [
    ['iron', 'iron'], ['golden', 'rose_gold'],
    ['diamond', 'slimesteel'], ['netherite', 'manyullyn']
  ]) {
    for (const piece of ['helmet', 'chestplate', 'leggings', 'boots']) {
      const source = `minecraft:${sourceMaterial}_${piece}`
      const converted = game.generateLoot(new ItemStack(source))
      assert.equal(converted.id, `tconstruct:plate_${piece}`, source)
      assert.deepEqual(converted.components.materials, Array(2).fill(`tconstruct:${tinkersMaterial}`), source)
    }
  }
})

test('vanilla diamond tools and gold armor in trades convert with the original price', () => {
  const game = loadEquipment({ disabledEquipmentIds: [] })
  const offers = list([
    new MerchantOffer({ emeralds: 13 }, null, new ItemStack('minecraft:diamond_pickaxe'), 3, 15, 0.2),
    new MerchantOffer({ emeralds: 8 }, null, new ItemStack('minecraft:golden_chestplate'), 5, 10, 0.1)
  ])
  game.interact({ type: 'minecraft:villager', getOffers: () => offers })
  assert.equal(offers.get(0).getResult().id, 'tconstruct:pickaxe')
  assert.equal(offers.get(0).getResult().components.materials[0], 'tconstruct:slimesteel')
  assert.deepEqual(offers.get(0).getItemCostA(), { emeralds: 13 })
  assert.equal(offers.get(1).getResult().id, 'tconstruct:plate_chestplate')
  assert.equal(offers.get(1).getResult().components.materials[0], 'tconstruct:rose_gold')
  assert.deepEqual(offers.get(1).getItemCostA(), { emeralds: 8 })
})

test('Mekanism suits and Mekanism Tools armor are kept in chests and trades', () => {
  const game = loadEquipment({ disabledEquipmentIds: [
    'mekanism:mekasuit_helmet', 'mekanism:mekasuit_bodyarmor',
    'mekanism:mekasuit_pants', 'mekanism:mekasuit_boots',
    'mekanismtools:refined_obsidian_chestplate'
  ] })
  for (const id of [
    'mekanism:mekasuit_helmet', 'mekanism:mekasuit_bodyarmor',
    'mekanism:mekasuit_pants', 'mekanism:mekasuit_boots',
    'mekanismtools:refined_obsidian_chestplate'
  ]) {
    const stack = new ItemStack(id)
    assert.equal(game.generateLoot(stack), stack)
    const offers = list([new MerchantOffer({ emeralds: 1 }, null, stack, 1, 1, 0.1)])
    game.interact({ type: 'minecraft:villager', getOffers: () => offers })
    assert.equal(offers.get(0).getResult(), stack)
  }
})

test('new loot retains Avaritia, restored equipment, and a sword with no replacement', () => {
  const game = loadEquipment()
  for (const id of ['avaritia:infinity_sword', 'minecraft:elytra']) {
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
  chest.menu.slots.get(0).container.getClass = () => ({
    getName: () => 'net.minecraft.world.inventory.MerchantContainer', getSuperclass: () => null
  })
  const offers = list([original])
  game.open({}, { ...chest.menu, getOffers: () => offers })
  assertConvertedOffer(offers.get(0), original)
  assertStored(chest, stored)
  assert.deepEqual(game.warnings, [])
})

test('a new offer appearing during an open trade cycle is converted', () => {
  const game = loadEquipment()
  const offers = list([new MerchantOffer({}, null, new ItemStack('minecraft:bread'), 8, 1, 0.1)])
  const sent = []
  const player = { connection: { send: packet => sent.push(packet) } }
  game.open(player, {
    containerId: 42, getOffers: () => offers, getTraderLevel: () => 3,
    getTraderXp: () => 65, showProgressBar: () => true, canRestock: () => true
  })
  const original = swordOffer()
  offers.set(0, original)
  game.tick([player], 20)
  assertConvertedOffer(offers.get(0), original)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].containerId, 42)
  assert.equal(sent[0].offers, offers)
  assert.equal(sent[0].level, 3)
  game.tick([player], 20)
  assert.equal(sent.length, 1)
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
