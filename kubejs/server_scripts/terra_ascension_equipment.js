// Terra Ascension equipment route.
// Metal tools, weapons and armor must be made through Neo Tinkers parts and
// casting. Wood and stone also use Tinkers templates/parts; original equipment
// recipes, chest loot and mob starting equipment are converted, except for
// equipment from Avaritia/Re:Avaritia.

const TA_EQUIPMENT_RECIPE_OUTPUT = /^(?!tconstruct:|terra_ascension:|avaritia:|reavaritia:|ultimate_avaritia:|ultimateavaritia:)(?!minecraft:armor_stand)[^:]+:.*(?:sword|axe|pickaxe|shovel|hoe|dagger|knife|mace|hammer|spear|javelin|staff|wand|bow|crossbow|trident|scythe|katana|rapier|cleaver|chakram|glaive|halberd|flail|morning_star|gun|blaster|rifle|laser|drill|chainsaw|excavator|paxel|multitool|saw|tool|fishing_rod|flint_and_steel|shears|helmet|chestplate|leggings|boots|greaves|cuirass|spacesuit|space_suit|jet_suit|shield|armor|armour)(?:$|_)/i

const TA_GEM_FALLBACKS = [
  'minecraft:diamond',
  'minecraft:emerald',
  'minecraft:amethyst_shard',
  'eternal_starlight:starlit_diamond',
  'eternal_starlight:starcore',
  'eternal_starlight:malarite',
  'eternal_starlight:ice_shard',
  'biomesoplenty:ruby',
  'biomesoplenty:topaz',
  'biomesoplenty:peridot',
  'biomesoplenty:tanzanite',
  'biomesoplenty:malachite',
  'biomesoplenty:sapphire',
  'biomesoplenty:amber'
]

const TA_EQUIPMENT_SLOTS = ['mainhand', 'offhand', 'head', 'chest', 'legs', 'feet']

// Longest names must be checked first so conductive_iron does not become iron.
const TA_MATERIAL_ALIASES = [
  ['conductive_iron', 'conductive_alloy'],
  ['conductive_alloy', 'conductive_alloy'],
  ['energetic_alloy', 'energetic_alloy'],
  ['vibrant_alloy', 'vibrant_alloy'],
  ['redstone_alloy', 'redstone_alloy'],
  ['pulsating_alloy', 'pulsating_alloy'],
  ['refined_obsidian', 'refined_obsidian'],
  ['compressed_iron', 'compressed_iron'],
  ['atomic_alloy', 'atomic_alloy'],
  ['dark_steel', 'dark_steel'],
  ['manyullyn', 'manyullyn'],
  ['slimesteel', 'slimesteel'],
  ['pig_iron', 'pig_iron'],
  ['knightslime', 'knightslime'],
  ['deepsilver', 'deepsilver'],
  ['unrealium', 'unrealium'],
  ['heavy_metal', 'heavy_metal'],
  ['golem_steel', 'steel'],
  ['golemsteel', 'steel'],
  ['netherite', 'netherite'],
  ['diamond', 'diamond'],
  ['emerald', 'emerald'],
  ['amethyst', 'amethyst'],
  ['wooden', 'wood'],
  ['wood', 'wood'],
  ['bamboo', 'bamboo'],
  ['blazewood', 'blazewood'],
  ['stone', 'rock'],
  ['cobblestone', 'rock'],
  ['flint', 'flint'],
  ['iron', 'iron'],
  ['copper', 'copper'],
  ['gold', 'gold'],
  ['aluminum', 'aluminum'],
  ['aluminium', 'aluminum'],
  ['tin', 'tin'],
  ['lead', 'lead'],
  ['silver', 'silver'],
  ['nickel', 'nickel'],
  ['zinc', 'zinc'],
  ['uranium', 'uranium'],
  ['osmium', 'osmium'],
  ['titanium', 'titanium'],
  ['platinum', 'platinum'],
  ['cobalt', 'cobalt'],
  ['steel', 'steel'],
  ['bronze', 'bronze'],
  ['brass', 'brass'],
  ['electrum', 'electrum'],
  ['constantan', 'constantan'],
  ['invar', 'invar'],
  ['desh', 'desh'],
  ['ostrum', 'ostrum'],
  ['tharsite', 'tharsite'],
  ['plutonium', 'plutonium'],
  ['corronium', 'corronium'],
  ['neptunium', 'neptunium'],
  ['solerium', 'solerium']
]

let TA_TINKERS_API = undefined

function taIsAvaritiaId(itemId) {
  return /^(?:avaritia|reavaritia|ultimate_avaritia|ultimateavaritia):/i.test(itemId)
}

function taIsOriginalEquipmentId(itemId) {
  if (typeof itemId !== 'string' || itemId.indexOf(':') === -1 || taIsAvaritiaId(itemId)) return false
  if (/^(?:tconstruct|terra_ascension):/i.test(itemId)) return false
  return TA_EQUIPMENT_RECIPE_OUTPUT.test(itemId)
}

function taTinkersApi() {
  if (TA_TINKERS_API !== undefined) return TA_TINKERS_API
  try {
    TA_TINKERS_API = {
      ToolStack: Java.loadClass('slimeknights.tconstruct.library.tools.nbt.ToolStack'),
      MaterialNBT: Java.loadClass('slimeknights.tconstruct.library.tools.nbt.MaterialNBT'),
      MaterialRegistry: Java.loadClass('slimeknights.tconstruct.library.materials.MaterialRegistry'),
      MaterialId: Java.loadClass('slimeknights.tconstruct.library.materials.definition.MaterialId'),
      ModifierId: Java.loadClass('slimeknights.tconstruct.library.modifiers.ModifierId'),
      ToolDefinitions: Java.loadClass('slimeknights.tconstruct.tools.ToolDefinitions')
    }
  } catch (error) {
    TA_TINKERS_API = null
    console.warn(`[Terra Ascension] Neo Tinkers ToolStack API is unavailable: ${error}`)
  }
  return TA_TINKERS_API
}

function taMaterialToken(itemId) {
  const path = itemId.substring(itemId.indexOf(':') + 1).toLowerCase()
  for (let i = 0; i < TA_MATERIAL_ALIASES.length; i++) {
    if (path.indexOf(TA_MATERIAL_ALIASES[i][0]) !== -1) return TA_MATERIAL_ALIASES[i][1]
  }
  return 'iron'
}

function taMaterial(api, token) {
  const candidates = [`tconstruct:${token}`]
  for (let i = 0; i < candidates.length; i++) {
    try {
      const id = api.MaterialId.tryParse(candidates[i])
      if (id === null) continue
      const material = api.MaterialRegistry.getMaterial(id)
      if (material !== null && material.isCraftable() && String(material.getIdentifier()) !== 'tconstruct:unknown') return material
    } catch (error) {
      // Try the next namespace; a material can be supplied by either one.
    }
  }
  return null
}

function taMaterialNBT(api, material, count) {
  if (count === 2) return api.MaterialNBT.of(material, material)
  if (count === 4) return api.MaterialNBT.of(material, material, material, material)
  return api.MaterialNBT.of(material, material, material)
}

function taToolSpec(itemId) {
  const path = itemId.substring(itemId.indexOf(':') + 1).toLowerCase()
  if (/(helmet|headgear|mask)$/.test(path) || path.indexOf('_helmet') !== -1) return ['plate_helmet', 'PLATE_HELMET', 2]
  if (/(chestplate|cuirass|chest_armor|chest_armour)$/.test(path) || path.indexOf('_chestplate') !== -1) return ['plate_chestplate', 'PLATE_CHESTPLATE', 2]
  if (/(leggings|greaves)$/.test(path) || path.indexOf('_leggings') !== -1) return ['plate_leggings', 'PLATE_LEGGINGS', 2]
  if (/(boots|shoes)$/.test(path) || path.indexOf('_boots') !== -1) return ['plate_boots', 'PLATE_BOOTS', 2]
  if (path.indexOf('shield') !== -1) return ['plate_shield', 'PLATE_SHIELD', 2]
  if (path.indexOf('crossbow') !== -1) return ['crossbow', 'CROSSBOW', 3]
  if (/(bow|longbow)/.test(path)) return ['longbow', 'LONGBOW', 4]
  if (/(javelin|spear|trident|lance|pike)/.test(path)) return ['javelin', 'JAVELIN', 4]
  if (/(dagger|knife|kris)/.test(path)) return ['dagger', 'DAGGER', 2]
  if (/(pickaxe|pick|drill)/.test(path)) return ['pickaxe', 'PICKAXE', 3]
  if (/(hammer|maul|warhammer)/.test(path)) return ['sledge_hammer', 'SLEDGE_HAMMER', 4]
  if (/(excavator)/.test(path)) return ['excavator', 'EXCAVATOR', 4]
  if (/(shovel|spade)/.test(path)) return ['mattock', 'MATTOCK', 3]
  if (/(hoe|kama)/.test(path)) return ['kama', 'KAMA', 3]
  if (/(axe|hatchet|tomahawk|cleaver)/.test(path)) return ['hand_axe', 'HAND_AXE', 3]
  if (/(staff|wand|rod|gun|blaster|rifle|laser|cannon)/.test(path)) return ['javelin', 'JAVELIN', 4]
  return ['sword', 'SWORD', 3]
}

function taCreateTinkerEquipment(itemId) {
  const api = taTinkersApi()
  if (api === null) return null

  const spec = taToolSpec(itemId)
  const toolId = `tconstruct:${spec[0]}`
  if (!Item.exists(toolId)) return null

  try {
    const material = taMaterial(api, taMaterialToken(itemId)) || taMaterial(api, 'iron')
    if (material === null) return null
    const tool = api.ToolStack.createTool(Item.getItem(toolId), api.ToolDefinitions[spec[1]], taMaterialNBT(api, material, spec[2]))

    const lower = itemId.toLowerCase()
    if (/(starcore|starlit_diamond|malarite|ice_shard|diamond|emerald|amethyst|ruby|sapphire|topaz|peridot|tanzanite|malachite)/.test(lower)) {
      try {
        const modifierId = api.ModifierId.tryParse('tconstruct:diamond')
        if (modifierId !== null) tool.addModifier(modifierId, 1)
      } catch (error) {
        // Some tool definitions do not expose the diamond modifier slot. Keep
        // the valid Tinkers replacement instead of falling back to the old
        // mod item when an optional inlay cannot be attached.
      }
    }
    return tool.createStack()
  } catch (error) {
    console.warn(`[Terra Ascension] Could not create a Tinkers replacement for ${itemId}: ${error}`)
    return null
  }
}

function taEquipmentItemIds(matcher) {
  try {
    const javaIds = Ingredient.of(matcher).getItemIds().toArray()
    const ids = []
    for (let i = 0; i < javaIds.length; i++) {
      const id = String(javaIds[i])
      if (ids.indexOf(id) === -1 && Item.exists(id)) ids.push(id)
    }
    return ids
  } catch (error) {
    return []
  }
}

function taAddEquipmentUnique(target, values) {
  values.forEach(value => {
    if (target.indexOf(value) === -1) target.push(value)
  })
}

function taGemInlayItems() {
  const ids = []
  taAddEquipmentUnique(ids, taEquipmentItemIds('#c:gems'))
  taAddEquipmentUnique(ids, taEquipmentItemIds('#forge:gems'))
  TA_GEM_FALLBACKS.forEach(id => {
    if (Item.exists(id)) taAddEquipmentUnique(ids, [id])
  })
  return ids
}

function taEquipmentRecipeId(prefix, itemId) {
  return `terra_ascension:${prefix}/${itemId.replace(':', '_').replace(/[^a-z0-9_\-/]/g, '_')}`
}

ServerEvents.recipes(event => {
  // Do not remove a player's only tool route if Neo Tinkers is absent.
  if (!Item.exists('tconstruct:smeltery_controller')) {
    console.warn('[Terra Ascension] Neo Tinkers was not found; equipment recipes were left untouched.')
    return
  }

  let removed = 0
  try {
    removed = event.findRecipeIds({ output: TA_EQUIPMENT_RECIPE_OUTPUT }).length
  } catch (error) {
    console.warn(`[Terra Ascension] Could not count equipment recipes before removal: ${error}`)
  }
  event.remove({ output: TA_EQUIPMENT_RECIPE_OUTPUT })
  console.info(`[Terra Ascension] Removed ${removed} original non-Avaritia equipment recipes; use Neo Tinkers templates, parts and casting.`)

  // Every registered gem is an inlay ingredient. The existing Tinkers diamond
  // modifier is used as the common, visible inlay effect so no custom modifier
  // implementation is needed and all gem types behave consistently.
  let inlays = 0
  taGemInlayItems().forEach(gemId => {
    event.custom({
      type: 'tconstruct:modifier',
      inputs: [{ item: gemId }],
      tools: { tag: 'tconstruct:modifiable' },
      result: { name: 'tconstruct:diamond', level: 1 },
      max_level: 1
    }).id(taEquipmentRecipeId('gem_inlay', gemId))
    inlays++
  })
  console.info(`[Terra Ascension] Added ${inlays} gem inlay recipes using the Tinkers diamond modifier.`)
})

function taStackId(stack) {
  if (stack === null || stack === undefined) return null
  try {
    if (stack.isEmpty()) return null
  } catch (error) {
    return null
  }
  try {
    return String(stack.id)
  } catch (error) {
    try {
      return String(Item.getId(stack))
    } catch (ignored) {
      return null
    }
  }
}

function taReplaceEntityEquipment(entity) {
  if (entity === null || entity === undefined || typeof entity.getItemBySlot !== 'function') return 0
  if (String(entity.type) === 'minecraft:player') return 0

  let replaced = 0
  TA_EQUIPMENT_SLOTS.forEach(slot => {
    const stack = entity.getItemBySlot(slot)
    const itemId = taStackId(stack)
    if (!taIsOriginalEquipmentId(itemId)) return

    const replacement = taCreateTinkerEquipment(itemId)
    if (replacement === null) return
    entity.setItemSlot(slot, replacement)
    replaced++
  })
  return replaced
}

// This covers all modded mobs without maintaining a brittle hardcoded entity
// list. It also runs when old entities are loaded from chunks; Tinkers items
// are excluded by taIsOriginalEquipmentId, so the operation is idempotent.
EntityEvents.spawned(event => {
  const replaced = taReplaceEntityEquipment(event.entity)
  if (replaced > 0) console.info(`[Terra Ascension] Replaced ${replaced} original equipment slot(s) on ${event.entity.type}.`)
})

// Minecraft 1.21.1 removed KubeJS's native chest loot events. LootJS is a
// server-side KubeJS addon declared by the pack and lets this callback handle
// vanilla, modded and Lootr-backed chest tables uniformly.
if (typeof LootJS !== 'undefined') {
  LootJS.modifiers(event => {
    event.addTableModifier(LootType.CHEST).modifyLoot(ItemFilter.ANY, item => {
      const itemId = taStackId(item)
      if (!taIsOriginalEquipmentId(itemId)) return item

      const replacement = taCreateTinkerEquipment(itemId)
      if (replacement === null) return item
      replacement.setCount(item.getCount())
      return replacement
    })
  })
} else {
  console.warn('[Terra Ascension] LootJS is missing; chest equipment conversion is disabled.')
}
