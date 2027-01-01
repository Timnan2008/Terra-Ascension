// Run with: node --test scripts/equipment-startup.test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../kubejs/startup_scripts/terra_ascension_disabled_equipment.js', import.meta.url), 'utf8')

test('vanilla gear is disabled while Mekanism suits keep native attributes', () => {
  const ids = [
    'minecraft:diamond_pickaxe', 'minecraft:golden_chestplate',
    'mekanism:mekasuit_helmet', 'mekanism:mekasuit_bodyarmor',
    'mekanism:mekasuit_pants', 'mekanism:mekasuit_boots',
    'mekanism:hazmat_mask', 'mekanismtools:refined_obsidian_chestplate'
  ]
  const items = new Map(ids.map(id => [id, { id, getDefaultInstance: () => ({
    has: () => false, isDamageableItem: () => false, get: () => null
  }) }]))
  let scan
  let attributeHandler
  let disabled = []
  const global = {}
  runInNewContext(source, {
    global,
    Java: { loadClass: name => {
      if (name === 'net.minecraft.core.registries.BuiltInRegistries') return {
        ITEM: { keySet: () => ({ toArray: () => ids }), get: id => items.get(id), getKey: item => item.id }
      }
      if (name === 'net.minecraft.core.component.DataComponents') return { TOOL: 'tool', ATTRIBUTE_MODIFIERS: 'attributes' }
      if (name === 'net.minecraft.world.item.BlockItem') return class BlockItem {}
      if (name.startsWith('net.minecraft.world.item.')) return class EquipmentType {}
      throw Error(`Unexpected Java binding: ${name}`)
    } },
    Item: { exists: id => items.has(id) },
    ItemEvents: { modification: callback => { scan = callback } },
    NativeEvents: { onEvent: (_name, callback) => { attributeHandler = callback } },
    console: { info() {}, warn() {} }
  })
  scan({ modify: found => { disabled = found } })
  assert.deepEqual(Array.from(disabled).sort(), ['minecraft:diamond_pickaxe', 'minecraft:golden_chestplate'])

  function stack(id) { return { isEmpty: () => false, getItem: () => items.get(id) } }
  for (const id of ids) {
    const shouldDisable = id.startsWith('minecraft:')
    assert.equal(global.taIsDisabledEquipmentStack(stack(id)), shouldDisable, id)
    let cleared = false
    attributeHandler({ getItemStack: () => stack(id), clearModifiers: () => { cleared = true } })
    assert.equal(cleared, shouldDisable, id)
  }
})
