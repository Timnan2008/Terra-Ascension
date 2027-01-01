// Terra Ascension equipment route.
// Metal tools, weapons and armor must be made through Neo Tinkers parts and
// casting. Wood and stone also use Tinkers templates/parts; original equipment
// recipes, chest loot and mob starting equipment are converted, except for
// Avaritia/Re:Avaritia and the explicit quantum/firearm progression whitelist.

var TA_GEM_FALLBACKS = [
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

var TA_EQUIPMENT_SLOTS = ['MAINHAND', 'OFFHAND', 'HEAD', 'CHEST', 'LEGS', 'FEET']
var TA_MOB_LOGGED = Object.create(null)

// Longest names must be checked first so conductive_iron does not become iron.
var TA_MATERIAL_ALIASES = [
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

var TA_TINKERS_API = undefined
var TA_TAGGED_EQUIPMENT = Object.create(null)
var TA_DISABLED_EQUIPMENT = Object.create(null)
;(global.taDisabledEquipmentIds || []).forEach(id => { TA_DISABLED_EQUIPMENT[id] = true })
var TA_RESTORED_EQUIPMENT = Object.create(null)
;(global.taRestoredEquipmentIds || []).forEach(id => { TA_RESTORED_EQUIPMENT[id] = true })
var TA_TINKERS_DAGGER_SOURCE_IDS = Object.create(null)
;(global.taTinkersDaggerSourceIds || []).forEach(id => { TA_TINKERS_DAGGER_SOURCE_IDS[id] = true })

// Set TA_DEBUG to false to silence diagnostic lines. All debug lines use the
// "[Terra Ascension][debug]" prefix so they can be filtered quickly in logs.
var TA_DEBUG = true
var TA_DEBUG_CREATED = Object.create(null)
var TA_DEBUG_FAILED = Object.create(null)
var TA_DEBUG_UNRECOGNIZED = Object.create(null)
var TA_DEBUG_UNRECOGNIZED_COUNT = 0
var TA_DEBUG_UNRECOGNIZED_LIMIT = 20
var TA_DEBUG_LOOT_LOGGED = Object.create(null)
var TA_DEBUG_MATERIAL_FALLBACK = Object.create(null)
var TA_ITEM_REGISTRY = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ITEM
var TA_RESOURCE_LOCATION = Java.loadClass('net.minecraft.resources.ResourceLocation')

function taItemExists(itemId) {
  try {
    var rl = TA_RESOURCE_LOCATION.tryParse(String(itemId))
    return rl !== null && rl !== undefined && TA_ITEM_REGISTRY.containsKey(rl)
  } catch (error) {
    return false
  }
}

function taGetItem(itemId) {
  try {
    var rl = TA_RESOURCE_LOCATION.tryParse(String(itemId))
    if (rl === null || rl === undefined) return null
    return TA_ITEM_REGISTRY.get(rl)
  } catch (error) {
    return null
  }
}

function taObjectClassName(object) {
  if (object === null || object === undefined) return 'null'
  try {
    var clazz = object.getClass()
    try {
      var name = clazz.getName()
      if (name !== undefined && name !== null) return String(name)
    } catch (ignored) {
      // Fall back to the object's own string form below.
    }
    return String(clazz)
  } catch (error) {
    try {
      return String(object)
    } catch (ignored) {
      return 'unknown'
    }
  }
}

function taDebugInfo(message) {
  if (TA_DEBUG) console.info(`[Terra Ascension][debug] ${message}`)
}

function taDebugWarn(message) {
  if (TA_DEBUG) console.warn(`[Terra Ascension][debug] ${message}`)
}

function taErrorText(error) {
  if (error === null || error === undefined) return 'unknown error'
  try {
    var text = String(error)
    if (error.stack !== undefined && error.stack !== null) text += ' | stack: ' + String(error.stack)
    return text
  } catch (ignored) {
    return 'unprintable error'
  }
}

function taCreateFailed(itemId, reason) {
  if (TA_DEBUG_FAILED[reason] !== true) {
    TA_DEBUG_FAILED[reason] = true
    taDebugWarn(`Cannot convert ${itemId}: ${reason}`)
  }
  return null
}

function taDebugUnrecognized(itemId, source) {
  if (!TA_DEBUG || typeof itemId !== 'string' || itemId.indexOf(':') === -1) return
  if (TA_DEBUG_UNRECOGNIZED[itemId] === true) return
  if (TA_RESTORED_EQUIPMENT[itemId] === true) return
  if (/^(?:tconstruct|terra_ascension|avaritia|reavaritia|ultimate_avaritia|ultimateavaritia|ultimateavaritiaadditions):/i.test(itemId)) return
  if (!/(?:^|_)(?:sword|axe|pickaxe|shovel|hoe|dagger|knife|mace|hammer|spear|javelin|staff|wand|bow|crossbow|trident|scythe|katana|rapier|cleaver|chakram|glaive|halberd|flail|gun|blaster|rifle|drill|chainsaw|excavator|paxel|multitool|saw|helmet|chestplate|leggings|boots|greaves|cuirass|spacesuit|shield|armor|armour)(?:$|_)/i.test(itemId.substring(itemId.indexOf(':') + 1))) return
  TA_DEBUG_UNRECOGNIZED[itemId] = true
  if (TA_DEBUG_UNRECOGNIZED_COUNT >= TA_DEBUG_UNRECOGNIZED_LIMIT) return
  TA_DEBUG_UNRECOGNIZED_COUNT++
  taDebugWarn(`Unrecognized equipment item in ${source}: ${itemId} (not in tagged or disabled equipment lists)`)
  if (TA_DEBUG_UNRECOGNIZED_COUNT === TA_DEBUG_UNRECOGNIZED_LIMIT) taDebugWarn('Further unrecognized equipment IDs are suppressed for this script load.')
}

function taIsAvaritiaId(itemId) {
  return /^(?:avaritia|reavaritia|ultimate_avaritia|ultimateavaritia|ultimateavaritiaadditions):/i.test(itemId)
}

function taIsProtectedMekanismArmor(itemId) {
  return /^mekanism:(?:mekasuit_(?:helmet|bodyarmor|pants|boots)|hazmat_(?:mask|gown|pants|boots)|scuba_(?:mask|tank)|free_runners|(?:armored_)?jetpack)$/.test(itemId) ||
    /^mekanismtools:[a-z0-9_]+_(?:helmet|chestplate|leggings|boots)$/.test(itemId)
}

// Explicit vanilla IDs remain eligible even if a startup registry scan or an
// item tag omits them. Villagers and loot tables can roll any equipment tier.
var TA_VANILLA_EQUIPMENT = Object.create(null)
;['wooden', 'stone', 'iron', 'golden', 'diamond', 'netherite'].forEach(material => {
  ;['sword', 'axe', 'pickaxe', 'shovel', 'hoe'].forEach(tool => {
    TA_VANILLA_EQUIPMENT[`minecraft:${material}_${tool}`] = true
  })
})
;['leather', 'chainmail', 'iron', 'golden', 'diamond', 'netherite'].forEach(material => {
  ;['helmet', 'chestplate', 'leggings', 'boots'].forEach(piece => {
    TA_VANILLA_EQUIPMENT[`minecraft:${material}_${piece}`] = true
  })
})
;['bow', 'crossbow', 'shield', 'trident', 'mace'].forEach(name => {
  TA_VANILLA_EQUIPMENT[`minecraft:${name}`] = true
})

function taIsOriginalEquipmentId(itemId) {
  if (typeof itemId !== 'string' || itemId.indexOf(':') === -1 || taIsAvaritiaId(itemId) || taIsProtectedMekanismArmor(itemId)) return false
  if (TA_RESTORED_EQUIPMENT[itemId] === true) return false
  if (/^(?:tconstruct|terra_ascension):/i.test(itemId)) return false
  return TA_VANILLA_EQUIPMENT[itemId] === true || TA_TAGGED_EQUIPMENT[itemId] === true || TA_DISABLED_EQUIPMENT[itemId] === true
}

function taIsRestoredEquipmentId(itemId) {
  return typeof itemId === 'string' && (TA_RESTORED_EQUIPMENT[itemId] === true || taIsProtectedMekanismArmor(itemId))
}

function taTinkersApi() {
  if (TA_TINKERS_API !== undefined) return TA_TINKERS_API
  try {
    TA_TINKERS_API = {
      ToolStack: Java.loadClass('slimeknights.tconstruct.library.tools.nbt.ToolStack'),
      Collections: Java.loadClass('java.util.Collections'),
      MaterialNBT: Java.loadClass('slimeknights.tconstruct.library.tools.nbt.MaterialNBT'),
      MaterialRegistry: Java.loadClass('slimeknights.tconstruct.library.materials.MaterialRegistry'),
      MaterialId: Java.loadClass('slimeknights.tconstruct.library.materials.definition.MaterialId'),
      ModifierId: Java.loadClass('slimeknights.tconstruct.library.modifiers.ModifierId'),
      IModifiable: Java.loadClass('slimeknights.tconstruct.library.tools.item.IModifiable')
    }
  } catch (error) {
    TA_TINKERS_API = null
    console.warn(`[Terra Ascension] Neo Tinkers ToolStack API is unavailable: ${error}`)
  }
  return TA_TINKERS_API
}

function taMaterialToken(itemId) {
  // Diamond and netherite are modifiers rather than ordinary Tinkers part
  // materials. Use materials of the same progression tier instead of silently
  // falling back to iron parts.
  if (itemId === 'minecraft:bow' || itemId === 'minecraft:crossbow') return 'wood'
  if (itemId.indexOf('minecraft:golden_') === 0) return 'rose_gold'
  if (itemId === 'minecraft:trident' || itemId.indexOf('minecraft:diamond_') === 0) return 'slimesteel'
  if (itemId === 'minecraft:mace' || itemId.indexOf('minecraft:netherite_') === 0) return 'manyullyn'
  var path = itemId.substring(itemId.indexOf(':') + 1).toLowerCase()
  for (var i = 0; i < TA_MATERIAL_ALIASES.length; i++) {
    if (path.indexOf(TA_MATERIAL_ALIASES[i][0]) !== -1) return TA_MATERIAL_ALIASES[i][1]
  }
  return 'iron'
}

function taMaterial(api, token) {
  try {
    var id = api.MaterialId.tryParse(`tconstruct:${token}`)
    if (id === null) return null
    var material = api.MaterialRegistry.getMaterial(id)
    if (material !== null && String(material.getIdentifier()) !== 'tconstruct:unknown') return material
  } catch (error) {
    if (TA_DEBUG_FAILED['material|' + token] !== true) {
      TA_DEBUG_FAILED['material|' + token] = true
      taDebugWarn(`Material lookup failed for ${token}: ${taErrorText(error)}`)
    }
  }
  return null
}

function taMaterialNBT(api, material, count) {
  // Rhino also treats a single MaterialId as convertible to List. Supply
  // the complete Java list so Builder.add(List) is the exact match.
  var ids = api.Collections.nCopies(count, material.getIdentifier())
  return api.MaterialNBT.builder().add(ids).build()
}

function taToolSpec(itemId) {
  var path = itemId.substring(itemId.indexOf(':') + 1).toLowerCase()
  if (itemId === 'minecraft:mace') return ['sledge_hammer', 'SLEDGE_HAMMER', 4]
  if (TA_TINKERS_DAGGER_SOURCE_IDS[itemId] === true) return ['dagger', 'DAGGER', 2]
  if (/(helmet|headgear|mask)$/.test(path) || path.indexOf('_helmet') !== -1) return ['plate_helmet', 'PLATE_HELMET', 2]
  if (/(chestplate|cuirass|chest_armor|chest_armour)$/.test(path) || path.indexOf('_chestplate') !== -1) return ['plate_chestplate', 'PLATE_CHESTPLATE', 2]
  if (/(leggings|greaves)$/.test(path) || path.indexOf('_leggings') !== -1) return ['plate_leggings', 'PLATE_LEGGINGS', 2]
  if (/(boots|shoes)$/.test(path) || path.indexOf('_boots') !== -1) return ['plate_boots', 'PLATE_BOOTS', 2]
  if (path.indexOf('shield') !== -1) return ['plate_shield', 'PLATE_SHIELD', 1]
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

var TA_EQUIPMENT_CREATE_WARNED = Object.create(null)

function taCreateTinkerEquipment(itemId) {
  var api = taTinkersApi()
  if (api === null) return null

  var spec = taToolSpec(itemId)
  var toolId = `tconstruct:${spec[0]}`
  if (!taItemExists(toolId)) return taCreateFailed(itemId, `missing Tinkers tool item ${toolId}`)

  try {
    var materialToken = taMaterialToken(itemId)
    var material = taMaterial(api, materialToken)
    if (material === null && materialToken !== 'iron') {
      if (TA_DEBUG_MATERIAL_FALLBACK[materialToken] !== true) {
        TA_DEBUG_MATERIAL_FALLBACK[materialToken] = true
        taDebugWarn(`Material fallback: ${itemId} requested tconstruct:${materialToken}; using iron`)
      }
      material = taMaterial(api, 'iron')
    }
    if (material === null) return taCreateFailed(itemId, `missing Tinkers material for token ${materialToken}`)
    var toolItem = taGetItem(toolId)
    if (toolItem === null) return taCreateFailed(itemId, `registry lookup returned null for ${toolId}`)
    // Armor definitions live separately from ordinary tool definitions.
    // Ask the item itself first, then fall back to the IModifiable static
    // helper, which returns ToolDefinition.EMPTY for non-Tinkers items.
    var definition = null
    var directError = null
    try {
      definition = toolItem.getToolDefinition()
    } catch (error) {
      directError = error
      definition = null
    }
    if (definition === null || definition === undefined) {
      try {
        definition = api.IModifiable.getToolDefinition(toolItem)
      } catch (error) {
        return taCreateFailed(itemId, `tool definition lookup failed for ${toolId} (direct=${taErrorText(directError)}, static=${taErrorText(error)})`)
      }
    }
    if (definition === null || definition === undefined) {
      return taCreateFailed(itemId, `missing tool definition for ${toolId} (direct=${taErrorText(directError)})`)
    }
    var tool = api.ToolStack.createTool(toolItem, definition, taMaterialNBT(api, material, spec[2]))

    var lower = itemId.toLowerCase()
    if (/(starcore|starlit_diamond|malarite|ice_shard|diamond|emerald|amethyst|ruby|sapphire|topaz|peridot|tanzanite|malachite)/.test(lower)) {
      try {
        var modifierId = api.ModifierId.tryParse('tconstruct:diamond')
        if (modifierId !== null) tool.addModifier(modifierId, 1)
      } catch (error) {
        // Some tool definitions do not expose the diamond modifier slot. Keep
        // the valid Tinkers replacement instead of falling back to the old
        // mod item when an optional inlay cannot be attached.
      }
    }
    var created = tool.createStack()
    if (TA_DEBUG_CREATED[itemId] !== true) {
      TA_DEBUG_CREATED[itemId] = true
      taDebugInfo(`Created replacement ${itemId} -> ${taStackId(created)} (tool=${toolId}, material=${String(material.getIdentifier())}, parts=${spec[2]})`)
    }
    return created
  } catch (error) {
    var failure = String(error)
    if (TA_EQUIPMENT_CREATE_WARNED[failure] !== true) {
      TA_EQUIPMENT_CREATE_WARNED[failure] = true
      console.warn(`[Terra Ascension] Could not create a Tinkers replacement for ${itemId} (tool=${toolId}, material=${taMaterialToken(itemId)}): ${taErrorText(error)}`)
    }
    return null
  }
}

var TA_EQUIPMENT_TAGS = ['#minecraft:swords', '#minecraft:axes', '#minecraft:pickaxes',
  '#minecraft:shovels', '#minecraft:hoes', '#c:tools', '#c:weapons', '#c:armors', '#c:shields']
var TA_GEM_TAGS = ['#c:gems', '#forge:gems']

function taTaggedItemIds(tags) {
  var matches = Object.create(null)
  var ingredients = []
  tags.forEach(tag => {
    matches[tag] = []
    try {
      ingredients.push({ tag: tag, ingredient: Ingredient.of(tag) })
    } catch (error) {
      console.warn(`[Terra Ascension] Could not load item tag ${tag}: ${taErrorText(error)}`)
    }
  })

  try {
    // Reuse one stack for all tags and avoid the missing getItems() API.
    var ItemStack = Java.loadClass('net.minecraft.world.item.ItemStack')
    var itemIds = TA_ITEM_REGISTRY.keySet().iterator()
    var scanned = 0
    while (itemIds.hasNext()) {
      var id = itemIds.next()
      var itemId = String(id)
      if (itemId === 'minecraft:air' || itemId === 'minecraft:barrier') continue
      var stack = new ItemStack(TA_ITEM_REGISTRY.get(id))
      scanned++
      for (var i = 0; i < ingredients.length; i++) {
        var entry = ingredients[i]
        if (entry.ingredient === null) continue
        try {
          if (entry.ingredient.test(stack)) matches[entry.tag].push(itemId)
        } catch (error) {
          console.warn(`[Terra Ascension] Could not test item tag ${entry.tag}: ${taErrorText(error)}`)
          entry.ingredient = null
          matches[entry.tag] = []
        }
      }
    }
    var summary = tags.map(tag => tag + '=' + matches[tag].length)
    taDebugInfo('Tag scan: items=' + scanned + '; ' + summary.join(', '))
  } catch (error) {
    console.warn(`[Terra Ascension] Item tag scan failed: ${taErrorText(error)}`)
  }
  return matches
}

function taAddEquipmentUnique(target, values) {
  values.forEach(value => {
    if (target.indexOf(value) === -1) target.push(value)
  })
}

function taGemInlayItems(taggedItems) {
  var ids = []
  TA_GEM_TAGS.forEach(tag => taAddEquipmentUnique(ids, taggedItems[tag]))
  TA_GEM_FALLBACKS.forEach(id => {
    if (taItemExists(id)) taAddEquipmentUnique(ids, [id])
  })
  return ids
}

function taEquipmentRecipeId(prefix, itemId) {
  return `terra_ascension:${prefix}/${itemId.replace(':', '_').replace(/[^a-z0-9_\-/]/g, '_')}`
}

// Read the raw output fields. Asking unknown recipes for their resolved
// result can invoke Mantle's tag preference before the server config loads.
function taRecipeOutputMatches(value, predicate) {
  if (value === null || value === undefined) return false
  if (typeof value === 'string') return predicate(value.indexOf(':') === -1 ? 'minecraft:' + value : value)
  if (Array.isArray(value)) return value.some(entry => taRecipeOutputMatches(entry, predicate))
  if (typeof value !== 'object') return false
  return ['id', 'item', 'stack', 'result', 'output', 'value', 'resource', 'item_output'].some(key =>
    taRecipeOutputMatches(value[key], predicate))
}

function taRecipeJsonMatches(json, predicate) {
  if (json === null || json === undefined) return false
  return ['result', 'results', 'output', 'outputs', 'product', 'products'].some(key =>
    taRecipeOutputMatches(json[key], predicate)) ||
    taRecipeJsonMatches(json.recipe, predicate)
}

function taRemoveRecipesByResult(event, predicate) {
  var started = Date.now()
  var removed = 0
  var preserved = 0
  event.forEachRecipe('*', recipe => {
    var rawJson = recipe.json || recipe.originalJson
    if (rawJson === null || rawJson === undefined) return
    var json
    try {
      json = JSON.parse(String(rawJson))
    } catch (error) {
      console.warn('[Terra Ascension] Could not inspect recipe ' + recipe.getId() + ': ' + error)
      return
    }
    if (taRecipeJsonMatches(json, taIsRestoredEquipmentId)) {
      preserved++
      return
    }
    if (taRecipeJsonMatches(json, predicate)) {
      recipe.remove()
      removed++
    }
  })
  console.info(`[Terra Ascension] Checked recipe outputs in ${Date.now() - started} ms; removed ${removed}, preserved ${preserved} restored equipment/ammo recipes.`)
  return removed
}

ServerEvents.recipes(event => {
  // Do not remove a player's only tool route if Neo Tinkers is absent.
  if (!taItemExists('tconstruct:smeltery_controller')) {
    console.warn('[Terra Ascension] Neo Tinkers was not found; equipment recipes were left untouched.')
    return
  }

  TA_TAGGED_EQUIPMENT = Object.create(null)
  var taggedItems = taTaggedItemIds(TA_EQUIPMENT_TAGS.concat(TA_GEM_TAGS))
  TA_EQUIPMENT_TAGS.forEach(tag => {
    taggedItems[tag].forEach(id => {
      if (/^(?:tconstruct|terra_ascension):/.test(id) || taIsAvaritiaId(id) ||
          id === 'minecraft:armor_stand') return
      TA_TAGGED_EQUIPMENT[id] = true
    })
  })
  ;(global.taTinkersDaggerSourceIds || []).forEach(id => {
    if (Item.exists(id)) TA_TAGGED_EQUIPMENT[id] = true
  })
  if (TA_EQUIPMENT_TAGS.every(tag => taggedItems[tag].length === 0)) {
    console.warn('[Terra Ascension] No equipment tags matched; chest and trade conversion may miss items outside the explicit equipment list.')
  }
  var removed = taRemoveRecipesByResult(event, taIsOriginalEquipmentId)
  console.info(`[Terra Ascension] Removed ${removed} original equipment recipes; quantum armor, selected firearms and ammunition recipes are preserved.`)
  taDebugInfo(`Equipment lists: tagged=${Object.keys(TA_TAGGED_EQUIPMENT).length}, disabled=${Object.keys(TA_DISABLED_EQUIPMENT).length}, removedRecipes=${removed}`)

  // Every registered gem is an inlay ingredient. The existing Tinkers diamond
  // modifier is used as the common, visible inlay effect so no custom modifier
  // implementation is needed and all gem types behave consistently.
  var inlays = 0
  taGemInlayItems(taggedItems).forEach(gemId => {
    if (gemId === 'minecraft:diamond') return
    event.custom({
      type: 'tconstruct:modifier',
      inputs: [{ item: gemId }],
      tools: { tag: 'tconstruct:modifiable/durability' },
      result: 'tconstruct:diamond',
      level: 1,
      slots: { upgrades: 1 },
      allow_crystal: true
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
    var id = String(stack.id)
    if (id.indexOf(':') !== -1) return id
  } catch (error) {
    // Native NeoForge events can supply a raw ItemStack.
  }
  try {
    return String(Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ITEM.getKey(stack.getItem()))
  } catch (ignored) {
    return null
  }
}

// Keep non-tool identity and rolled enchantments when a loot table or trade
// supplies a decorated vanilla stack. Tinkers' own material/tool components
// remain those of the replacement, so its stats still follow the chosen parts.
var TA_TRANSFER_COMPONENTS = Java.loadClass('net.minecraft.core.component.DataComponents')
function taCopyEquipmentDetails(original, replacement) {
  if (original === null || replacement === null) return replacement
  ;['CUSTOM_NAME', 'ITEM_NAME', 'LORE', 'ENCHANTMENTS', 'STORED_ENCHANTMENTS', 'REPAIR_COST'].forEach(name => {
    try {
      var component = TA_TRANSFER_COMPONENTS[name]
      if (component === null || component === undefined) return
      var value = original.get(component)
      if (value !== null && value !== undefined) replacement.set(component, value)
    } catch (ignored) {
      // LootJS wrappers do not expose every native component accessor.
    }
  })
  return replacement
}

// Recipes alone cannot prevent old items, command-created items or loot
// from being used. Keep the original stacks intact and cancel their use.
NativeEvents.onEvent('net.neoforged.neoforge.event.entity.player.AttackEntityEvent', event => {
  var player = event.getEntity()
  var stack = player.getMainHandItem()
  if (!taIsOriginalEquipmentId(taStackId(stack))) return
  event.setCanceled(true)
  // Perform the same player action with an empty hand. The original stack
  // is restored even if another mod aborts the action.
  player.setItemInHand(TA_MAIN_HAND, TA_EMPTY_EQUIPMENT_STACK)
  try {
    player.attack(event.getTarget())
  } finally {
    player.setItemInHand(TA_MAIN_HAND, stack)
  }
})

NativeEvents.onEvent('net.neoforged.neoforge.event.entity.player.PlayerEvent$HarvestCheck', event => {
  if (!taIsOriginalEquipmentId(taStackId(event.getEntity().getMainHandItem()))) return
  event.setCanHarvest(!event.getTargetBlock().requiresCorrectToolForDrops())
})

NativeEvents.onEvent('net.neoforged.neoforge.event.entity.player.PlayerEvent$BreakSpeed', event => {
  if (!taIsOriginalEquipmentId(taStackId(event.getEntity().getMainHandItem()))) return
  event.setNewSpeed(Math.min(1, event.getNewSpeed()))
})

NativeEvents.onEvent('net.neoforged.neoforge.event.entity.living.LivingEntityUseItemEvent$Start', event => {
  if (String(event.getEntity().type) === 'minecraft:player' && taIsOriginalEquipmentId(taStackId(event.getItem()))) event.setCanceled(true)
})

ItemEvents.rightClicked(event => {
  if (taIsOriginalEquipmentId(taStackId(event.item))) event.cancel()
})

ItemEvents.entityInteracted(event => {
  if (taIsOriginalEquipmentId(taStackId(event.item))) event.cancel()
})

NativeEvents.onEvent('net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$RightClickBlock', event => {
  if (taIsOriginalEquipmentId(taStackId(event.getItemStack()))) event.setUseItem(TA_DENY_ITEM_USE)
})

var TA_ARMOR_SLOTS = Java.loadClass('net.minecraft.world.entity.EquipmentSlot')
var TA_MAIN_HAND = Java.loadClass('net.minecraft.world.InteractionHand').MAIN_HAND
var TA_EMPTY_EQUIPMENT_STACK = Java.loadClass('net.minecraft.world.item.ItemStack').EMPTY
var TA_DENY_ITEM_USE = Java.loadClass('net.neoforged.neoforge.common.util.TriState').FALSE

// Prevent equipped legacy armor from supplying passive effects, even when
// obtained through commands. Return it to inventory, or drop it if full.
PlayerEvents.tick(event => {
  var player = event.player
  var inventory = player.getInventory()
  ;[TA_ARMOR_SLOTS.HEAD, TA_ARMOR_SLOTS.CHEST, TA_ARMOR_SLOTS.LEGS, TA_ARMOR_SLOTS.FEET].forEach(slot => {
    var stack = player.getItemBySlot(slot)
    if (!taIsOriginalEquipmentId(taStackId(stack))) return
    var emptySlot = inventory.getFreeSlot()
    if (emptySlot < 0) {
      if (player.drop(stack.copy(), false) === null) return
    } else {
      inventory.setItem(emptySlot, stack)
    }
    player.setItemSlot(slot, TA_EMPTY_EQUIPMENT_STACK)
    inventory.setChanged()
  })
})

function taReplaceEntityEquipment(entity) {
  if (entity === null || entity === undefined || typeof entity.getItemBySlot !== 'function') return 0
  if (String(entity.type) === 'minecraft:player') return 0

  var replaced = 0
  TA_EQUIPMENT_SLOTS.forEach(name => {
    try {
      var slot = TA_ARMOR_SLOTS[name]
      var stack = entity.getItemBySlot(slot)
      var itemId = taStackId(stack)
      if (!taIsOriginalEquipmentId(itemId)) return
      var replacement = taCreateTinkerEquipment(itemId)
      if (replacement === null) return
      entity.setItemSlot(slot, replacement)
      replaced++
      if (TA_DEBUG && !TA_MOB_LOGGED[itemId]) {
        TA_MOB_LOGGED[itemId] = true
        taDebugInfo(`Mob ${entity.type} ${name}: ${itemId} -> ${taStackId(entity.getItemBySlot(slot))}`)
      }
    } catch (error) {
      var key = 'slot|' + name
      if (TA_DEBUG_FAILED[key]) return
      TA_DEBUG_FAILED[key] = true
      console.warn(`[Terra Ascension] Mob ${entity.type} ${name}: ${taErrorText(error)}`)
    }
  })
  return replaced
}

// This covers all modded mobs without maintaining a brittle hardcoded entity
// list. It also runs when old entities are loaded from chunks; Tinkers items
// are excluded by taIsOriginalEquipmentId, so the operation is idempotent.
EntityEvents.spawned(event => {
  taReplaceEntityEquipment(event.entity)
})

// Minecraft 1.21.1 removed KubeJS's native chest loot events. LootJS is a
// server-side KubeJS addon declared by the pack and lets this callback handle
// vanilla, modded and Lootr-backed chest tables uniformly.
if (typeof LootJS !== 'undefined') {
  taDebugInfo('LootJS detected; registering chest loot modifier.')
  LootJS.modifiers(event => {
    event.addTableModifier(LootType.CHEST).modifyLoot(ItemFilter.ANY, item => {
      var itemId = taStackId(item)
      if (!taIsOriginalEquipmentId(itemId)) {
        taDebugUnrecognized(itemId, 'LootJS chest loot')
        return item
      }

      var replacement = taCreateTinkerEquipment(itemId)
      if (replacement === null) return item
      replacement.setCount(item.getCount())
      taCopyEquipmentDetails(item, replacement)
      if (TA_DEBUG_LOOT_LOGGED[itemId] !== true) {
        TA_DEBUG_LOOT_LOGGED[itemId] = true
        taDebugInfo(`LootJS chest loot: ${itemId} -> ${taStackId(replacement)} (count=${replacement.getCount()})`)
      }
      return replacement
    })
  })
} else {
  console.warn('[Terra Ascension] LootJS is missing; new chest loot equipment will remain unchanged. Install lootjs-neoforge-1.21.1-3.7.0.jar and restart.')
}

// A few mods fill inventories after the loot table modifier, and old unopened
// chests may already contain vanilla gear. Inspect only storage-backed slots;
// player inventory, crafting slots and merchant inputs must not be rewritten.
var TA_NON_STORAGE_CONTAINERS = [
  'net.minecraft.world.entity.player.Inventory',
  'net.minecraft.world.SimpleContainer',
  'net.minecraft.world.inventory.TransientCraftingContainer',
  'net.minecraft.world.inventory.ResultContainer',
  'net.minecraft.world.inventory.MerchantContainer'
]
var TA_CONTAINER_WARNED = false
var TA_PENDING_CONTAINERS = []

function taIsStorageContainer(container) {
  if (container === null || container === undefined) return false
  try {
    var type = container.getClass()
    while (type !== null && type !== undefined) {
      if (TA_NON_STORAGE_CONTAINERS.indexOf(String(type.getName())) !== -1) return false
      type = type.getSuperclass()
    }
    return true
  } catch (ignored) {
    return false
  }
}

function taConvertStorageSlots(menu) {
  if (menu === null || menu === undefined || menu.slots === null || menu.slots === undefined) return 0
  var changed = 0
  for (var i = 0; i < menu.slots.size(); i++) {
    try {
      var slot = menu.slots.get(i)
      if (slot === null || !taIsStorageContainer(slot.container)) continue
      var stack = slot.getItem()
      var itemId = taStackId(stack)
      if (!taIsOriginalEquipmentId(itemId)) continue
      var replacement = taCreateTinkerEquipment(itemId)
      if (replacement === null) continue
      replacement.setCount(stack.getCount())
      taCopyEquipmentDetails(stack, replacement)
      slot.set(replacement)
      changed++
      taDebugInfo(`Container: ${itemId} -> ${taStackId(replacement)}`)
    } catch (error) {
      if (!TA_CONTAINER_WARNED) {
        TA_CONTAINER_WARNED = true
        console.warn('[Terra Ascension] Container slot conversion failed safely: ' + taErrorText(error))
      }
    }
  }
  if (changed > 0) console.info(`[Terra Ascension] Replaced ${changed} original equipment stack(s) in an opened container.`)
  return changed
}

// Villager and wandering trader offers are MerchantOffer objects stored on
// the merchant entity. Convert their vanilla/modded equipment results to the
// matching Neo Tinkers item before the trade menu is built and sent to the
// client. Existing villagers keep their offers in NBT, so this must run at
// interaction time as well as when a trade menu is opened.
var TA_MERCHANT_OFFER_CLASS = undefined
var TA_TRADE_CONVERSION_LOGGED = false
var TA_TRADE_CONVERSION_WARNED = false
var TA_DEBUG_EMPTY_TRADE_COUNT = 0

function taMerchantOfferClass() {
  if (TA_MERCHANT_OFFER_CLASS !== undefined) return TA_MERCHANT_OFFER_CLASS
  try {
    TA_MERCHANT_OFFER_CLASS = Java.loadClass('net.minecraft.world.item.trading.MerchantOffer')
  } catch (error) {
    TA_MERCHANT_OFFER_CLASS = null
    console.warn('[Terra Ascension] MerchantOffer API is unavailable: ' + taErrorText(error))
  }
  return TA_MERCHANT_OFFER_CLASS
}

function taConvertOfferList(offers, source, logNoop) {
  if (offers === null || offers === undefined) return 0
  var offerClass = taMerchantOfferClass()
  if (offerClass === null) return 0
  var sourceLabel = source || 'merchant'

  var changed = 0
  var eligible = 0
  var failed = 0
  for (var i = 0; i < offers.size(); i++) {
    var offer
    try {
      offer = offers.get(i)
    } catch (error) {
      continue
    }
    if (offer === null || offer === undefined) continue
    var stack = offer.getResult()
    var itemId = taStackId(stack)
    if (!taIsOriginalEquipmentId(itemId)) {
      if (!stack.isEmpty()) taDebugUnrecognized(itemId, sourceLabel)
      continue
    }

    eligible++
    var replacement = taCreateTinkerEquipment(itemId)
    if (replacement === null) {
      failed++
      continue
    }
    replacement.setCount(stack.getCount())
    taCopyEquipmentDetails(stack, replacement)
    try {
      // MerchantOffer.result is final in 1.21.1, so rebuild the offer with the
      // same costs and limits instead of mutating it in place.
      var specialPriceDiff = offer.getSpecialPriceDiff()
      var usedCount = offer.getUses()
      var converted = new offerClass(
        offer.getItemCostA(),
        offer.getItemCostB(),
        replacement,
        offer.getMaxUses(),
        offer.getXp(),
        offer.getPriceMultiplier()
      )
      converted.setSpecialPriceDiff(specialPriceDiff)
      for (var used = 0; used < usedCount; used++) converted.increaseUses()
      offers.set(i, converted)
      changed++
      taDebugInfo(`${sourceLabel}: trade result ${itemId} -> ${taStackId(replacement)} x${replacement.getCount()} (maxUses=${offer.getMaxUses()}, xp=${offer.getXp()}, priceMultiplier=${offer.getPriceMultiplier()}, used=${usedCount}, specialPriceDiff=${specialPriceDiff})`)
    } catch (error) {
      failed++
      var failKey = 'trade|' + itemId
      if (TA_DEBUG_FAILED[failKey] !== true) {
        TA_DEBUG_FAILED[failKey] = true
        console.warn(`[Terra Ascension] Could not convert a villager trade result for ${itemId}: ${taErrorText(error)}`)
      }
    }
  }
  if (changed > 0) {
    taDebugInfo(`${sourceLabel}: offers=${offers.size()}, eligible=${eligible}, converted=${changed}, failed=${failed}`)
    if (!TA_TRADE_CONVERSION_LOGGED) {
      TA_TRADE_CONVERSION_LOGGED = true
      console.info(`[Terra Ascension] Replaced ${changed} original equipment stack(s) in villager trades with Neo Tinkers equipment.`)
    }
  }
  if (changed === 0 && logNoop && (eligible > 0 || TA_DEBUG_EMPTY_TRADE_COUNT < 12)) {
    if (eligible === 0) TA_DEBUG_EMPTY_TRADE_COUNT++
    taDebugInfo(`${sourceLabel}: offers=${offers.size()}, eligible=${eligible}, converted=0, failed=${failed}`)
  }
  return changed
}

function taConvertMerchantEntity(entity) {
  if (entity === null || entity === undefined) return 0
  var offers
  try {
    offers = entity.getOffers()
  } catch (error) {
    // Not a merchant entity.
    return 0
  }
  var entityType = 'unknown-entity'
  try {
    entityType = String(entity.type)
  } catch (error) {
    // Keep the fallback label.
  }
  return taConvertOfferList(offers, `merchant entity ${entityType}`, true)
}

function taConvertMerchantMenu(menu) {
  if (menu === null || menu === undefined) return 0
  var offers
  try {
    offers = menu.getOffers()
  } catch (error) {
    // Not a merchant menu.
    return 0
  }
  return taConvertOfferList(offers, `merchant menu ${taObjectClassName(menu)}`)
}

var TA_MERCHANT_PACKET_CLASS = undefined
function taSyncMerchantMenu(player, menu, changed) {
  if (changed === 0 || player === null || player === undefined || !player.connection) return
  try {
    if (TA_MERCHANT_PACKET_CLASS === undefined) {
      TA_MERCHANT_PACKET_CLASS = Java.loadClass('net.minecraft.network.protocol.game.ClientboundMerchantOffersPacket')
    }
    player.connection.send(new TA_MERCHANT_PACKET_CLASS(
      menu.containerId, menu.getOffers(), menu.getTraderLevel(), menu.getTraderXp(),
      menu.showProgressBar(), menu.canRestock()
    ))
  } catch (error) {
    if (!TA_TRADE_CONVERSION_WARNED) {
      TA_TRADE_CONVERSION_WARNED = true
      console.warn('[Terra Ascension] Could not sync converted villager offers: ' + taErrorText(error))
    }
  }
}

NativeEvents.onEvent('net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$EntityInteract', event => {
  try {
    var level = event.getLevel()
    if (level === null || level.isClientSide()) return
    taConvertMerchantEntity(event.getTarget())
  } catch (error) {
    if (!TA_TRADE_CONVERSION_WARNED) {
      TA_TRADE_CONVERSION_WARNED = true
      console.warn('[Terra Ascension] Villager trade conversion failed safely: ' + taErrorText(error))
    }
  }
})

// Menu opening can refresh merchant offers without modifying storage slots.
NativeEvents.onEvent('net.neoforged.neoforge.event.entity.player.PlayerContainerEvent$Open', event => {
  try {
    var menu = event.getContainer()
    taConvertStorageSlots(menu)
    var player = event.getEntity()
    taSyncMerchantMenu(player, menu, taConvertMerchantMenu(menu))
    TA_PENDING_CONTAINERS.push({ player: player, menu: menu })
  } catch (error) {
    if (!TA_CONTAINER_WARNED) {
      TA_CONTAINER_WARNED = true
      console.warn('[Terra Ascension] Container conversion failed safely on menu open: ' + taErrorText(error))
    }
  }
})

var TA_TRADE_TICK = 0
ServerEvents.tick(event => {
  // Some loot inventories and merchant offers are populated after Open.
  var pending = TA_PENDING_CONTAINERS
  TA_PENDING_CONTAINERS = []
  pending.forEach(entry => {
    if (entry.player.containerMenu !== entry.menu) return
    try {
      taConvertStorageSlots(entry.menu)
      taSyncMerchantMenu(entry.player, entry.menu, taConvertMerchantMenu(entry.menu))
    } catch (error) {
      if (!TA_CONTAINER_WARNED) {
        TA_CONTAINER_WARNED = true
        console.warn('[Terra Ascension] Deferred container conversion failed safely: ' + taErrorText(error))
      }
    }
  })
  if (++TA_TRADE_TICK < 20) return
  TA_TRADE_TICK = 0
  var players = event.server.getPlayerList().getPlayers().iterator()
  while (players.hasNext()) {
    var player = players.next()
    try {
      taSyncMerchantMenu(player, player.containerMenu, taConvertMerchantMenu(player.containerMenu))
    } catch (error) {
      if (!TA_TRADE_CONVERSION_WARNED) {
        TA_TRADE_CONVERSION_WARNED = true
        console.warn('[Terra Ascension] Villager trade cycle conversion failed safely: ' + taErrorText(error))
      }
    }
  }
})

taDebugInfo(`Script loaded: revision=2027-01-01-chest-trade, LootJS=${typeof LootJS !== 'undefined'}, disabledEquipment=${Object.keys(TA_DISABLED_EQUIPMENT).length}, debug=${TA_DEBUG}`)
