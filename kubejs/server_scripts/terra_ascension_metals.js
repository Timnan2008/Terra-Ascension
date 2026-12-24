// Terra Ascension metal compatibility for Neo Tinkers' (Tinkers' Construct 3
// port). The explicit list gives important materials stable values and the
// common-tag scan catches metals added by optional mods without hardcoding
// every mod ID in the pack.

var TA_DISABLE_SECONDARY_ORE_BREAKING = true

var TA_METALS = [
  { id: 'iron', aliases: ['iron'], temperature: 800, time: 150, oreAmount: 180 },
  { id: 'copper', aliases: ['copper'], temperature: 800, time: 150, oreAmount: 180 },
  { id: 'gold', aliases: ['gold'], temperature: 800, time: 150, oreAmount: 180 },
  { id: 'aluminum', aliases: ['aluminum', 'aluminium'], temperature: 750, time: 150, oreAmount: 180 },
  { id: 'tin', aliases: ['tin'], temperature: 450, time: 100, oreAmount: 180 },
  { id: 'lead', aliases: ['lead'], temperature: 500, time: 110, oreAmount: 180 },
  { id: 'silver', aliases: ['silver'], temperature: 650, time: 125, oreAmount: 180 },
  { id: 'nickel', aliases: ['nickel'], temperature: 900, time: 160, oreAmount: 180 },
  { id: 'zinc', aliases: ['zinc'], temperature: 420, time: 95, oreAmount: 180 },
  { id: 'uranium', aliases: ['uranium', 'yellorium', 'uraninite'], temperature: 1200, time: 210, oreAmount: 180 },
  { id: 'osmium', aliases: ['osmium'], temperature: 1000, time: 180, oreAmount: 180 },
  { id: 'titanium', aliases: ['titanium'], temperature: 1200, time: 220, oreAmount: 180 },
  { id: 'platinum', aliases: ['platinum'], temperature: 1100, time: 200, oreAmount: 180 },
  { id: 'cobalt', aliases: ['cobalt'], temperature: 1200, time: 220, oreAmount: 180 },
  { id: 'steel', aliases: ['steel', 'golem_steel', 'golemsteel'], temperature: 1000, time: 180, oreAmount: 180 },
  { id: 'bronze', aliases: ['bronze'], temperature: 950, time: 170, oreAmount: 180 },
  { id: 'brass', aliases: ['brass', 'aluminum_brass', 'aluminium_brass'], temperature: 900, time: 160, oreAmount: 180 },
  { id: 'electrum', aliases: ['electrum'], temperature: 850, time: 150, oreAmount: 180 },
  { id: 'constantan', aliases: ['constantan'], temperature: 950, time: 170, oreAmount: 180 },
  { id: 'invar', aliases: ['invar'], temperature: 1050, time: 190, oreAmount: 180 },
  { id: 'dark_steel', aliases: ['dark_steel', 'darksteel'], temperature: 1100, time: 200, oreAmount: 180 },
  // Ender IO calls this material conductive_alloy. conductive_iron is kept as
  // an alias for older packs and for mods that use the literal iron name.
  { id: 'conductive_alloy', aliases: ['conductive_alloy', 'conductive_iron'], temperature: 1000, time: 180, oreAmount: 180 },
  { id: 'energetic_alloy', aliases: ['energetic_alloy'], temperature: 1200, time: 210, oreAmount: 180 },
  { id: 'vibrant_alloy', aliases: ['vibrant_alloy'], temperature: 1250, time: 220, oreAmount: 180 },
  { id: 'redstone_alloy', aliases: ['redstone_alloy'], temperature: 1000, time: 180, oreAmount: 180 },
  { id: 'pulsating_alloy', aliases: ['pulsating_alloy'], temperature: 1100, time: 200, oreAmount: 180 },
  { id: 'soularium', aliases: ['soularium'], temperature: 1100, time: 200, oreAmount: 180 },
  { id: 'enderium', aliases: ['enderium'], temperature: 1300, time: 240, oreAmount: 180 },
  { id: 'signalum', aliases: ['signalum'], temperature: 1000, time: 180, oreAmount: 180 },
  { id: 'lumium', aliases: ['lumium'], temperature: 900, time: 160, oreAmount: 180 },
  { id: 'atomic_alloy', aliases: ['atomic_alloy'], temperature: 1500, time: 280, oreAmount: 180 },
  { id: 'refined_obsidian', aliases: ['refined_obsidian'], temperature: 1400, time: 260, oreAmount: 180 },
  { id: 'compressed_iron', aliases: ['compressed_iron'], temperature: 950, time: 170, oreAmount: 180 },
  { id: 'neutronium', aliases: ['neutronium'], temperature: 1600, time: 300, oreAmount: 180 },
  { id: 'manyullyn', aliases: ['manyullyn'], temperature: 1350, time: 240, oreAmount: 180 },
  { id: 'slimesteel', aliases: ['slimesteel', 'slime_steel'], temperature: 1150, time: 210, oreAmount: 180 },
  { id: 'pig_iron', aliases: ['pig_iron'], temperature: 1050, time: 190, oreAmount: 180 },
  { id: 'knightslime', aliases: ['knightslime', 'knight_slime'], temperature: 1250, time: 220, oreAmount: 180 },
  { id: 'alumite', aliases: ['alumite'], temperature: 1300, time: 230, oreAmount: 180 },
  { id: 'desh', aliases: ['desh'], temperature: 1350, time: 230, oreAmount: 180 },
  { id: 'ostrum', aliases: ['ostrum'], temperature: 1450, time: 250, oreAmount: 180 },
  { id: 'tharsite', aliases: ['tharsite'], temperature: 1200, time: 210, oreAmount: 180 },
  { id: 'plutonium', aliases: ['plutonium'], temperature: 1500, time: 280, oreAmount: 180 },
  { id: 'corronium', aliases: ['corronium'], temperature: 1350, time: 230, oreAmount: 180 },
  { id: 'neptunium', aliases: ['neptunium'], temperature: 1500, time: 280, oreAmount: 180 },
  { id: 'solerium', aliases: ['solerium'], temperature: 1450, time: 250, oreAmount: 180 },
  { id: 'deepsilver', aliases: ['deepsilver'], temperature: 850, time: 150, oreAmount: 180 },
  { id: 'unrealium', aliases: ['unrealium'], temperature: 1600, time: 300, oreAmount: 180 },
  { id: 'heavy_metal', aliases: ['heavy_metal'], temperature: 1050, time: 190, oreAmount: 180 }
]

// These materials are alloys or processed materials. Their ore blocks are not
// part of the intended progression, even if an optional mod happens to add one.
var TA_SECONDARY_ORE_METALS = [
  'steel', 'bronze', 'brass', 'electrum', 'constantan', 'invar', 'dark_steel',
  'conductive_alloy', 'energetic_alloy', 'vibrant_alloy', 'redstone_alloy',
  'pulsating_alloy', 'soularium', 'enderium', 'signalum', 'lumium',
  'atomic_alloy', 'refined_obsidian', 'compressed_iron', 'neutronium',
  'manyullyn', 'slimesteel', 'pig_iron', 'knightslime', 'alumite', 'unrealium'
]

// These get a material definition, stats and (where useful) a real Tinkers
// trait. Other discovered metals still get melting support automatically.
var TA_CUSTOM_MATERIALS = [
  { id: 'conductive_alloy', trait: 'tconstruct:conductive', tier: 3 },
  { id: 'energetic_alloy', trait: 'tconstruct:conducting', tier: 3 },
  { id: 'vibrant_alloy', trait: 'tconstruct:conductive', tier: 3 },
  { id: 'redstone_alloy', trait: 'tconstruct:conductive', tier: 3 },
  { id: 'pulsating_alloy', trait: null, tier: 3 },
  { id: 'soularium', trait: 'tconstruct:soulbound', tier: 3 },
  { id: 'dark_steel', trait: 'tconstruct:ductile', tier: 3 },
  { id: 'enderium', trait: 'tconstruct:enderference', tier: 4 },
  { id: 'signalum', trait: 'tconstruct:conductive', tier: 3 },
  { id: 'lumium', trait: 'tconstruct:lightspeed', tier: 3 },
  { id: 'atomic_alloy', trait: null, tier: 4 },
  { id: 'refined_obsidian', trait: 'tconstruct:ductile', tier: 4 },
  { id: 'compressed_iron', trait: null, tier: 2 },
  { id: 'neutronium', trait: null, tier: 4 },
  { id: 'desh', trait: null, tier: 3 },
  { id: 'ostrum', trait: null, tier: 4 },
  { id: 'tharsite', trait: null, tier: 3 },
  { id: 'plutonium', trait: null, tier: 4 },
  { id: 'corronium', trait: null, tier: 3 },
  { id: 'neptunium', trait: null, tier: 4 },
  { id: 'solerium', trait: 'tconstruct:fiery', tier: 4 },
  { id: 'deepsilver', trait: null, tier: 2 },
  { id: 'unrealium', trait: null, tier: 4 },
  { id: 'heavy_metal', trait: null, tier: 3 }
]

var TA_TAG_KINDS = [
  'ores',
  'raw_materials',
  'ingots',
  'nuggets',
  'storage_blocks',
  'dusts',
  'plates',
  'gears'
]

var TA_NON_METAL_TOKENS = [
  'redstone', 'quartz', 'diamond', 'emerald', 'lapis', 'coal', 'charcoal',
  'amethyst', 'certus_quartz', 'fluix', 'glass', 'obsidian', 'clay', 'salt',
  'sulfur', 'sulphur', 'ice', 'snow', 'wood', 'log', 'brick', 'silicon',
  'coke', 'hop_graphite', 'rubber', 'resin', 'plastic', 'biomass', 'sawdust',
  'gunpowder', 'niter', 'saltpeter', 'apatite', 'cinnabar', 'amber', 'ruby',
  'sapphire', 'peridot', 'topaz', 'malarite', 'starcore', 'starlit_diamond',
  'ice_shard', 'sand', 'stone', 'algal_end_stone'
]

// These are intentionally not metals. They remain separate resources so a
// special ore does not silently become iron/copper/etc. Their item forms are
// tagged as gems below and receive the shared Tinkers inlay route.
var TA_SPECIAL_GEM_TOKENS = [
  'starcore',
  'starlit_diamond',
  'malarite',
  'ice_shard'
]

function taEscapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

var taScanCache = {}
var taRegistryIds = null
var taActiveTagEvent = null

function taResetScanCache() {
  taScanCache = {}
}

function taItemIds(matcher) {
  var taKey = String(matcher)
  if (Object.prototype.hasOwnProperty.call(taScanCache, taKey)) return taScanCache[taKey].slice()
  var taResult = taItemIdsUncached(matcher)
  taScanCache[taKey] = taResult
  return taResult.slice()
}

function taItemIdsUncached(matcher) {
  try {
    if (matcher instanceof RegExp) {
      if (taRegistryIds === null) {
        var taItemRegistry = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ITEM
        var taJavaKeys = taItemRegistry.keySet().toArray()
        taRegistryIds = []
        for (var taKeyIndex = 0; taKeyIndex < taJavaKeys.length; taKeyIndex++) {
          taRegistryIds.push(String(taJavaKeys[taKeyIndex]))
        }
      }
      var keys = taRegistryIds
      var matches = []
      for (var i = 0; i < keys.length; i++) {
        var id = String(keys[i])
        if (matcher.test(id)) matches.push(id)
      }
      return matches
    }
    // Ingredient.of(empty tag) may expose Minecraft's barrier placeholder.
    // During tag construction read the actual datapack members instead.
    var javaIds = taActiveTagEvent !== null && String(matcher).startsWith('#')
      ? taActiveTagEvent.get(String(matcher).substring(1)).getObjectIds().toArray()
      : Ingredient.of(matcher).getItemIds().toArray()
    var ids = []
    for (var i = 0; i < javaIds.length; i++) {
      var id = String(javaIds[i])
      if (id !== 'minecraft:barrier' && id !== 'minecraft:air' && ids.indexOf(id) === -1 && Item.exists(id)) ids.push(id)
    }
    return ids
  } catch (error) {
    if (String(matcher).indexOf('#') !== 0) {
      console.warn(`[Terra Ascension] Could not resolve item matcher ${matcher}: ${error}`)
    }
    return []
  }
}

function taAddUnique(target, values) {
  values.forEach(value => {
    if (value !== 'minecraft:barrier' && value !== 'minecraft:air' && target.indexOf(value) === -1) target.push(value)
  })
}

function taSpecialGemItems() {
  var ids = []
  TA_SPECIAL_GEM_TOKENS.forEach(token => {
    taAddUnique(ids, taItemIds(new RegExp(`^[^:]+:.*${taEscapeRegex(token)}.*$`, 'i')))
    taAddUnique(ids, taItemIds(`#c:gems/${token}`))
    taAddUnique(ids, taItemIds(`#forge:gems/${token}`))
  })

  // Do not put the ore/block/raw forms themselves in the gem tag. The
  // dropped special resource is the inlay ingredient; the source ore remains
  // its own ore and is not rewritten into a common metal family.
  return ids.filter(itemId => {
    var name = itemId.substring(itemId.indexOf(':') + 1).toLowerCase()
    return !/(^|_)(ore|block|storage_block|raw|ingot|dust|nugget|plate|sheet|gear)(_|$)/.test(name)
  })
}

function taKnownMetalByAlias(alias) {
  var normalized = alias.toLowerCase()
  for (var i = 0; i < TA_METALS.length; i++) {
    if (TA_METALS[i].aliases.indexOf(normalized) !== -1 || TA_METALS[i].id === normalized) return TA_METALS[i]
  }
  return null
}

function taCanonicalToken(token) {
  var normalized = token.toLowerCase().replace(/[^a-z0-9_]/g, '_')
  // Planet prefixes only affect the canonical metal family. The original
  // item ID is never replaced: stellaris:venus_iron_ore remains that item,
  // but is tagged and melted as the common iron family.
  normalized = normalized.replace(/^(moon_|mars_|venus_|mercury_)/, '')
  var known = taKnownMetalByAlias(normalized)
  return known === null ? normalized : known.id
}

function taTokenIsMetal(token) {
  if (token === '' || token === 'block' || token === 'storage') return false
  if (TA_NON_METAL_TOKENS.indexOf(token) !== -1) return false
  return true
}

function taTokenFromItemId(itemId) {
  if (itemId === 'minecraft:barrier' || itemId === 'minecraft:air') return null
  var name = itemId.substring(itemId.indexOf(':') + 1).toLowerCase()

  for (var i = 0; i < 3; i++) {
    name = name.replace(/^(deepslate_|nether_|end_stone_|grimstone_|voidstone_|nightfall_mud_|packed_nightfall_mud_|haze_ice_|eternal_ice_|moon_|mars_|venus_|mercury_|storage_block_|block_of_|raw_|ore_|ingot_|nugget_|dust_|plate_|sheet_|gear_|rod_|wire_|grain_|piece_)/, '')
  }
  name = name.replace(/(_raw_block|_storage_block|_block|_ore|_raw|_ingot|_nugget|_dust|_plate|_sheet|_gear|_rod|_wire|_grain|_piece)$/, '')
  name = name.replace(/^(deepslate_|nether_|end_stone_|grimstone_|voidstone_|nightfall_mud_|packed_nightfall_mud_|haze_ice_|eternal_ice_|moon_|mars_|venus_|mercury_)/, '')
  name = taCanonicalToken(name)
  return taTokenIsMetal(name) ? name : null
}

function taFamilyMatcher(metal) {
  var alias = `(?:(?:moon_|mars_|venus_|mercury_)?(?:${metal.aliases.map(taEscapeRegex).join('|')}))`
  var forms = [
    alias,
    `raw_${alias}`,
    `${alias}_raw`,
    `(?:deepslate_|nether_|end_stone_)?${alias}_ore`,
    `ore_${alias}`,
    `raw_${alias}_block`,
    `${alias}_raw_block`,
    `${alias}_block`,
    `block_${alias}`,
    `block_of_${alias}`,
    `storage_block_${alias}`,
    `${alias}_storage_block`,
    `${alias}_ingot`,
    `ingot_${alias}`,
    `${alias}_nugget`,
    `nugget_${alias}`,
    `${alias}_dust`,
    `dust_${alias}`,
    `${alias}_plate`,
    `plate_${alias}`,
    `${alias}_sheet`,
    `sheet_${alias}`,
    `${alias}_gear`,
    `gear_${alias}`,
    `${alias}_rod`,
    `rod_${alias}`,
    `${alias}_wire`,
    `wire_${alias}`,
    `${alias}_grain`,
    `grain_${alias}`,
    `${alias}_piece`,
    `piece_${alias}`
  ]
  return new RegExp(`^[^:]+:(?:${forms.join('|')})$`)
}

function taDiscoverMetalItems(metal) {
  var taCacheKey = 'metal-items:' + metal.id
  if (taScanCache[taCacheKey]) return taScanCache[taCacheKey].slice()
  var ids = (taMetalItemIndex()[metal.id] || []).slice()

  metal.aliases.forEach(alias => {
    TA_TAG_KINDS.forEach(kind => {
      taAddUnique(ids, taItemIds(`#c:${kind}/${alias}`))
      taAddUnique(ids, taItemIds(`#forge:${kind}/${alias}`))
    })
  })

  taScanCache[taCacheKey] = ids
  return ids.slice()
}

function taMetalItemIndex() {
  if (taScanCache.metalIndex) return taScanCache.metalIndex
  var taIndex = Object.create(null)
  taDiscoverAllMetalItemIds().forEach(taId => {
    var taToken = taTokenFromItemId(taId)
    if (taToken === null) return
    if (!taIndex[taToken]) taIndex[taToken] = []
    taIndex[taToken].push(taId)
  })
  taScanCache.metalIndex = taIndex
  return taIndex
}

function taDiscoverAllMetalItemIds() {
  if (taScanCache.allItems) return taScanCache.allItems.slice()
  var ids = []
  TA_TAG_KINDS.forEach(kind => {
    taAddUnique(ids, taItemIds(`#c:${kind}`))
    taAddUnique(ids, taItemIds(`#forge:${kind}`))
  })

  // Old or badly tagged mods sometimes omit c:/forge: tags. The fallback is
  // intentionally limited to metal-shaped item names so ordinary resources
  // are not made into molten fluids.
  var fallback = taItemIds(/^[^:]+:(?:.+_(?:ingot|nugget|dust|plate|sheet|gear|rod|wire|grain|piece|ore|storage_block|block)|(?:ingot|nugget|dust|plate|sheet|gear|rod|wire|grain|piece|ore|raw)_.+)$/)
  var metalTokens = Object.create(null)
  TA_METALS.forEach(metal => { metalTokens[metal.id] = true })
  fallback.filter(id => /(?:_ingot$|:ingot_)/.test(id)).forEach(id => {
    var token = taTokenFromItemId(id)
    if (token !== null) metalTokens[token] = true
  })
  ids.forEach(id => {
    var token = taTokenFromItemId(id)
    if (token !== null) metalTokens[token] = true
  })
  taAddUnique(ids, fallback.filter(id => {
    var token = taTokenFromItemId(id)
    return token !== null && metalTokens[token] === true
  }))
  taScanCache.allItems = ids
  return ids.slice()
}

function taAllMetals() {
  if (taScanCache.metals) return taScanCache.metals
  var metals = TA_METALS.map(metal => ({
    id: metal.id,
    aliases: metal.aliases.slice(),
    temperature: metal.temperature,
    time: metal.time,
    oreAmount: metal.oreAmount
  }))
  var seen = {}
  metals.forEach(metal => { seen[metal.id] = metal })

  taDiscoverAllMetalItemIds().forEach(itemId => {
    var token = taTokenFromItemId(itemId)
    if (token === null) return
    if (seen[token] !== undefined) {
      return
    }

    var dynamic = {
      id: token,
      aliases: [token],
      temperature: 1000,
      time: 180,
      oreAmount: 180
    }
    seen[token] = dynamic
    metals.push(dynamic)
  })
  taScanCache.metals = metals
  return metals
}

// Supply book entries for additional discovered metals, using one ID per
// canonical family. Existing explicit materials keep their authored stats.
ServerEvents.generateData('after_mods', taDataEvent => {
  taResetScanCache()
  var taKnownIds = TA_METALS.map(taEntry => taEntry.id)
  taAllMetals().forEach(taEntry => {
    if (taKnownIds.indexOf(taEntry.id) !== -1) return
    if (taFluidFor(taEntry) === null) return
    var taIngot = taDiscoverMetalItems(taEntry).filter(taId => /(?:_ingot$|:ingot_)/.test(taId))[0]
    if (!taIngot) return
    var taPath = `tconstruct:tinkering/materials/`
    taDataEvent.json(`${taPath}definition/${taEntry.id}.json`, { craftable: true, tier: 3, sortOrder: 20 })
    taDataEvent.json(`${taPath}stats/${taEntry.id}.json`, { stats: {
      'tconstruct:head': { durability: 800, mining_speed: 8, melee_attack: 3.5, mining_tier: 'minecraft:diamond' },
      'tconstruct:handle': { durability: 0.12, mining_speed: 0.05, melee_damage: 0.08, melee_speed: 0 },
      'tconstruct:limb': { durability: 800, draw_speed: 1, velocity: 1, accuracy: 1 },
      'tconstruct:maille': {},
      'tconstruct:plating_helmet': { armor: 2, durability: 440, toughness: 2 },
      'tconstruct:plating_chestplate': { armor: 7, durability: 640, toughness: 2 },
      'tconstruct:plating_leggings': { armor: 5, durability: 600, toughness: 2 },
      'tconstruct:plating_boots': { armor: 3, durability: 520, toughness: 2 },
      'tconstruct:plating_shield': { durability: 720, toughness: 2 }
    } })
  })
})

function taItemKind(id) {
  var name = id.substring(id.indexOf(':') + 1)
  if (/(^|_)(ore)$/.test(name) || name.indexOf('_ore') !== -1 || name.indexOf('ore_') === 0) return 'ore'
  if (name.indexOf('raw_') === 0 && name.indexOf('_block') !== -1) return 'raw_block'
  if (name.indexOf('_raw_block') !== -1) return 'raw_block'
  if (name.indexOf('raw_') === 0 || name.indexOf('_raw') !== -1) return 'raw'
  if (name.indexOf('nugget') !== -1) return 'nugget'
  if (name.indexOf('ingot') !== -1 || name.indexOf('dust') !== -1 || name.indexOf('plate') !== -1 || name.indexOf('sheet') !== -1 || name.indexOf('rod') !== -1 || name.indexOf('wire') !== -1 || name.indexOf('grain') !== -1 || name.indexOf('piece') !== -1) return 'unit'
  if (name.indexOf('gear') !== -1) return 'gear'
  if (name.indexOf('block') !== -1 || name.indexOf('storage') !== -1) return 'block'
  return 'unit'
}

function taFluidFor(metal) {
  var tconstructFluid = `tconstruct:molten_${metal.id}`
  if (Fluid.exists(tconstructFluid)) return tconstructFluid

  var kubejsFluid = `kubejs:molten_${metal.id}`
  if (Fluid.exists(kubejsFluid)) return kubejsFluid

  return null
}

function taCustomMaterialById(id) {
  for (var i = 0; i < TA_CUSTOM_MATERIALS.length; i++) {
    if (TA_CUSTOM_MATERIALS[i].id === id) return TA_CUSTOM_MATERIALS[i]
  }
  return null
}

function taIsSecondaryOreMetal(id) {
  if (TA_SECONDARY_ORE_METALS.indexOf(id) !== -1) return true
  return id.indexOf('alloy') !== -1 || id.indexOf('steel') !== -1 || id.indexOf('bronze') !== -1 || id.indexOf('brass') !== -1
}

function taDisabledSecondaryOreItems() {
  var disabledOreItems = []
  taAllMetals().forEach(metal => {
    if (!taIsSecondaryOreMetal(metal.id)) return
    taDiscoverMetalItems(metal).forEach(item => {
      if (taItemKind(item) === 'ore' && disabledOreItems.indexOf(item) === -1) disabledOreItems.push(item)
    })
  })
  return disabledOreItems
}

// Raw alloy items are distinct from ore blocks (for example raw_steel and
// steel_raw). Include untagged items as well as common-tagged variants.
function taDisabledSecondaryRawItems() {
  var candidates = taItemIds(/^[^:]+:(?:raw_.+|.+_raw(?:_block)?|raw_.+_block)$/)
  return candidates.filter(id => {
    var token = taTokenFromItemId(id)
    return token !== null && taIsSecondaryOreMetal(token) &&
      (taItemKind(id) === 'raw' || taItemKind(id) === 'raw_block')
  })
}

ServerEvents.recipes(event => {
  var disabled = Object.create(null)
  taDisabledSecondaryRawItems().forEach(id => { disabled[id] = true })
  taRemoveRecipesByResult(event, id => disabled[id] === true)
})

function taRecipeId(prefix, itemId) {
  return `terra_ascension:${prefix}/${itemId.replace(':', '_').replace(/[^a-z0-9_\-/]/g, '_')}`
}

function taBlockReplacement(itemId) {
  var name = itemId.substring(itemId.indexOf(':') + 1)
  if (name.indexOf('deepslate') !== -1) return 'minecraft:deepslate'
  if (name.indexOf('netherrack') !== -1 || name.indexOf('nether') !== -1) return 'minecraft:netherrack'
  if (name.indexOf('end_stone') !== -1) return 'minecraft:end_stone'
  return 'minecraft:stone'
}

function taTagLists(items, metal) {
  var byKind = {
    ores: [],
    raw_materials: [],
    ingots: [],
    nuggets: [],
    storage_blocks: [],
    dusts: [],
    plates: [],
    gears: []
  }

  items.forEach(item => {
    var kind = taItemKind(item)
    var name = item.substring(item.indexOf(':') + 1)
    if (kind === 'ore') byKind.ores.push(item)
    if (kind === 'raw') byKind.raw_materials.push(item)
    if (kind === 'nugget') byKind.nuggets.push(item)
    if (kind === 'unit') {
      if (name.indexOf('ingot') !== -1) byKind.ingots.push(item)
      if (name.indexOf('nugget') !== -1) byKind.nuggets.push(item)
      if (name.indexOf('dust') !== -1) byKind.dusts.push(item)
      if (name.indexOf('plate') !== -1 || name.indexOf('sheet') !== -1) byKind.plates.push(item)
      if (metal !== undefined && metal.aliases.indexOf(name) !== -1) byKind.ingots.push(item)
    }
    if (kind === 'gear') byKind.gears.push(item)
    if (kind === 'block') byKind.storage_blocks.push(item)
  })

  // A few mods use a generic item path such as `conductive_alloy` and rely on
  // the ingot tag to describe it. Preserve that tag information instead of
  // guessing its form from the item name.
  if (metal !== undefined) {
    metal.aliases.forEach(alias => {
      TA_TAG_KINDS.forEach(kind => {
        taAddUnique(byKind[kind], taItemIds(`#c:${kind}/${alias}`))
        taAddUnique(byKind[kind], taItemIds(`#forge:${kind}/${alias}`))
      })
    })
  }
  return byKind
}

// Keep c: and forge: aliases in sync. This makes old Neo Tinkers datapacks
// and newer NeoForge mods consume exactly the same entries.
ServerEvents.tags('item', event => {
  taResetScanCache()
  event.removeAllTagsFrom('minecraft:barrier')
  taActiveTagEvent = event
  try {
    taAllMetals().forEach(metal => {
      var byKind = taTagLists(taDiscoverMetalItems(metal), metal)
      TA_TAG_KINDS.forEach(kind => {
        if (byKind[kind].length === 0) return
        event.add(`c:${kind}/${metal.id}`, byKind[kind])
        event.add(`forge:${kind}/${metal.id}`, byKind[kind])
      })
    })

    // Special space resources keep their original identities.
    var specialGemItems = taSpecialGemItems()
    if (specialGemItems.length > 0) {
      event.add('c:gems', specialGemItems)
      event.add('forge:gems', specialGemItems)
    }
  } finally {
    taActiveTagEvent = null
    taResetScanCache()
  }
})

// Neo Tinkers uses tconstruct:melting for ordinary items and
// tconstruct:ore_melting for ores. Ore recipes use the native metal rate so
// the smeltery gets the same multiplier behavior as vanilla ores.
ServerEvents.recipes(event => {
  taResetScanCache()
  if (!Item.exists('tconstruct:smeltery_controller')) {
    console.warn('[Terra Ascension] Neo Tinkers was not found; metal recipes were skipped.')
    return
  }

  var taRecipeStart = Date.now()
  var added = 0
  taAllMetals().forEach(metal => {
    var items = taDiscoverMetalItems(metal)
    if (items.length === 0) return

    var fluid = taFluidFor(metal)
    var customMaterial = taCustomMaterialById(metal.id)
    var needsMaterial = (customMaterial !== null || !TA_METALS.some(taEntry => taEntry.id === metal.id)) &&
      taItemIds(`#c:ingots/${metal.id}`).length > 0
    // The book obtains its representative item from material recipes.
    // Use the same ingot tag as the definition condition, even when a
    // molten fluid is unavailable. Each family gets one display recipe.
    if (needsMaterial) {
      event.custom({
        type: 'tconstruct:material',
        ingredient: { tag: `c:ingots/${metal.id}` },
        needed: 1,
        value: 1,
        material: `tconstruct:${metal.id}`
      }).id(`terra_ascension:material/${metal.id}`)
    }
    if (fluid === null) {
      console.warn(`[Terra Ascension] No molten fluid registered for ${metal.id}; its items were left untouched.`)
      return
    }

    items.forEach(item => {
      var kind = taItemKind(item)
      if (kind === 'ore') {
        event.custom({
          type: 'tconstruct:ore_melting',
          ingredient: { item: item },
          time: metal.time,
          result: { fluid: fluid, amount: metal.oreAmount },
          rate: 'metal',
          temperature: metal.temperature
        }).id(taRecipeId('ore_melting', item))
        added++
        return
      }

      var amount = 144
      if (kind === 'nugget') amount = 16
      if (kind === 'gear') amount = 576
      if (kind === 'block' || kind === 'raw_block') amount = 1296

      event.custom({
        type: 'tconstruct:melting',
        ingredient: { item: item },
        time: metal.time,
        result: { fluid: fluid, amount: amount },
        temperature: metal.temperature
      }).id(taRecipeId('melting', item))
      added++
    })

    if (needsMaterial) {
      var materialId = `tconstruct:${metal.id}`
      event.custom({
        type: 'tconstruct:material_fluid',
        fluid: { fluid: fluid, amount: 144 },
        temperature: metal.temperature,
        output: materialId
      }).id(`terra_ascension:material_fluid/${metal.id}`)
      event.custom({
        type: 'tconstruct:material_melting',
        input: materialId,
        temperature: metal.temperature,
        result: { fluid: fluid, amount: 144 }
      }).id(`terra_ascension:material_melting/${metal.id}`)
    }
  })

  console.info('[Terra Ascension] Metal recipe processing took ' + (Date.now() - taRecipeStart) + ' ms')
  var specialGemItems = taSpecialGemItems()
  console.info(`[Terra Ascension] Added or replaced ${added} Neo Tinkers metal melting recipes.`)
  console.info(`[Terra Ascension] Preserved ${specialGemItems.length} special space gem item forms for Tinkers inlay.`)
})

// Minecraft 1.21.1 removed KubeJS WorldgenEvents. We still make disabled
// secondary ores non-obtainable in survival and replace already-generated
// blocks when a player attempts to break them. This also covers old worlds.
if (TA_DISABLE_SECONDARY_ORE_BREAKING) {
  // Register one handler without scanning the registry during script loading.
  BlockEvents.broken(event => {
    if (event.player && event.player.isCreative()) return
    var taBrokenId = String(event.block.id)
    if (taItemKind(taBrokenId) !== 'ore') return
    var taBrokenToken = taTokenFromItemId(taBrokenId)
    if (taBrokenToken === null || !taIsSecondaryOreMetal(taBrokenToken)) return
    event.block.set(taBlockReplacement(taBrokenId))
    event.cancel()
  })
}

// Hide disabled secondary ores from JEI/EMI/REI without deleting the item
// registry entry. Recipes and old-world blocks remain recoverable by admins.
RecipeViewerEvents.removeEntriesCompletely('item', event => {
  var disabledOreItems = taDisabledSecondaryOreItems().concat(taDisabledSecondaryRawItems())
  if (disabledOreItems.length > 0) event.remove(disabledOreItems)
})

if (typeof LootJS !== 'undefined') {
  LootJS.modifiers(event => {
    var disabled = taDisabledSecondaryRawItems()
    disabled.forEach(id => {
      event.addLootTableModifier(/.*/).removeLoot(id)
    })
  })
}
