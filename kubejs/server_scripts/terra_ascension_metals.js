// Terra Ascension metal compatibility for Neo Tinkers' (Tinkers' Construct 3
// port). This file deliberately discovers registered items at runtime instead
// of assuming every optional mod is installed.

const TA_DISABLE_SECONDARY_ORE_BREAKING = true

const TA_METALS = [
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
  { id: 'conductive_iron', aliases: ['conductive_iron'], temperature: 1000, time: 180, oreAmount: 180 },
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
  { id: 'neutronium', aliases: ['neutronium'], temperature: 1600, time: 300, oreAmount: 180 }
]

// These are alloys or processed materials. Their ore blocks are not part of
// the intended progression, even if an optional mod happens to add one.
const TA_SECONDARY_ORE_METALS = [
  'steel',
  'bronze',
  'brass',
  'electrum',
  'constantan',
  'invar',
  'dark_steel',
  'conductive_iron',
  'energetic_alloy',
  'vibrant_alloy',
  'redstone_alloy',
  'pulsating_alloy',
  'soularium',
  'enderium',
  'signalum',
  'lumium',
  'atomic_alloy',
  'refined_obsidian',
  'compressed_iron',
  'neutronium'
]

const TA_TAG_KINDS = [
  'ores',
  'raw_materials',
  'ingots',
  'nuggets',
  'storage_blocks',
  'dusts',
  'plates',
  'gears'
]

function taEscapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function taItemIds(matcher) {
  try {
    const javaIds = Ingredient.of(matcher).getItemIds().toArray()
    const ids = []
    for (let i = 0; i < javaIds.length; i++) {
      const id = String(javaIds[i])
      if (ids.indexOf(id) === -1 && Item.exists(id)) ids.push(id)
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
    if (target.indexOf(value) === -1) target.push(value)
  })
}

function taFamilyMatcher(metal) {
  const alias = `(?:${metal.aliases.map(taEscapeRegex).join('|')})`
  const forms = [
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
    `wire_${alias}`
  ]
  return new RegExp(`^[^:]+:(?:${forms.join('|')})$`)
}

function taDiscoverMetalItems(metal) {
  const ids = taItemIds(taFamilyMatcher(metal))

  metal.aliases.forEach(alias => {
    TA_TAG_KINDS.forEach(kind => {
      taAddUnique(ids, taItemIds(`#c:${kind}/${alias}`))
      taAddUnique(ids, taItemIds(`#forge:${kind}/${alias}`))
    })
  })

  return ids
}

function taItemKind(id) {
  const name = id.substring(id.indexOf(':') + 1)
  if (/(^|_)(ore)$/.test(name) || name.indexOf('_ore') !== -1 || name.indexOf('ore_') === 0) return 'ore'
  if (name.indexOf('raw_') === 0 && name.indexOf('_block') !== -1) return 'raw_block'
  if (name.indexOf('_raw_block') !== -1) return 'raw_block'
  if (name.indexOf('raw_') === 0 || name.indexOf('_raw') !== -1) return 'raw'
  if (name.indexOf('nugget') !== -1) return 'nugget'
  if (name.indexOf('ingot') !== -1 || name.indexOf('dust') !== -1 || name.indexOf('plate') !== -1 || name.indexOf('sheet') !== -1 || name.indexOf('rod') !== -1 || name.indexOf('wire') !== -1) return 'unit'
  if (name.indexOf('gear') !== -1) return 'gear'
  if (name.indexOf('block') !== -1 || name.indexOf('storage') !== -1) return 'block'
  return 'unit'
}

function taFluidFor(metal) {
  const tconstructFluid = `tconstruct:molten_${metal.id}`
  if (Fluid.exists(tconstructFluid)) return tconstructFluid

  const kubejsFluid = `kubejs:molten_${metal.id}`
  if (Fluid.exists(kubejsFluid)) return kubejsFluid

  return null
}

function taMetalById(id) {
  for (let i = 0; i < TA_METALS.length; i++) {
    if (TA_METALS[i].id === id) return TA_METALS[i]
  }
  return null
}

function taRecipeId(prefix, itemId) {
  return `terra_ascension:${prefix}/${itemId.replace(':', '_').replace(/[^a-z0-9_\-/]/g, '_')}`
}

function taBlockReplacement(itemId) {
  const name = itemId.substring(itemId.indexOf(':') + 1)
  if (name.indexOf('deepslate') !== -1) return 'minecraft:deepslate'
  if (name.indexOf('netherrack') !== -1 || name.indexOf('nether') !== -1) return 'minecraft:netherrack'
  if (name.indexOf('end_stone') !== -1) return 'minecraft:end_stone'
  return 'minecraft:stone'
}

// Keep c: and forge: aliases in sync. This makes old Neo Tinkers datapacks
// and newer NeoForge mods consume exactly the same entries.
ServerEvents.tags('item', event => {
  TA_METALS.forEach(metal => {
    const items = taDiscoverMetalItems(metal)
    if (items.length === 0) return

    const byKind = {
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
      const kind = taItemKind(item)
      if (kind === 'ore') byKind.ores.push(item)
      if (kind === 'raw') byKind.raw_materials.push(item)
      if (kind === 'unit') {
        const name = item.substring(item.indexOf(':') + 1)
        if (name.indexOf('ingot') !== -1) byKind.ingots.push(item)
        if (name.indexOf('nugget') !== -1) byKind.nuggets.push(item)
        if (name.indexOf('dust') !== -1) byKind.dusts.push(item)
        if (name.indexOf('plate') !== -1 || name.indexOf('sheet') !== -1) byKind.plates.push(item)
      }
      if (kind === 'gear') byKind.gears.push(item)
      if (kind === 'block' || kind === 'raw_block') byKind.storage_blocks.push(item)
    })

    TA_TAG_KINDS.forEach(kind => {
      if (byKind[kind].length === 0) return
      event.add(`c:${kind}/${metal.id}`, byKind[kind])
      event.add(`forge:${kind}/${metal.id}`, byKind[kind])
    })
  })
})

// Neo Tinkers' uses tconstruct:melting for ordinary items and
// tconstruct:ore_melting for ores. Ore recipes use the native metal rate so
// the smeltery gets the same multiplier behavior as vanilla ores.
ServerEvents.recipes(event => {
  if (!Item.exists('tconstruct:smeltery_controller')) {
    console.warn('[Terra Ascension] Neo Tinkers was not found; metal recipes were skipped.')
    return
  }

  let added = 0
  TA_METALS.forEach(metal => {
    const fluid = taFluidFor(metal)
    if (fluid === null) {
      console.warn(`[Terra Ascension] No molten fluid registered for ${metal.id}; its items were left untouched.`)
      return
    }

    taDiscoverMetalItems(metal).forEach(item => {
      const kind = taItemKind(item)
      if (kind === 'ore') {
        event.remove({ type: 'tconstruct:ore_melting', input: item })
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

      let amount = 144
      if (kind === 'nugget') amount = 16
      if (kind === 'gear') amount = 576
      if (kind === 'block' || kind === 'raw_block') amount = 1296

      event.remove({ type: 'tconstruct:melting', input: item })
      event.custom({
        type: 'tconstruct:melting',
        ingredient: { item: item },
        time: metal.time,
        result: { fluid: fluid, amount: amount },
        temperature: metal.temperature
      }).id(taRecipeId('melting', item))
      added++
    })
  })

  console.info(`[Terra Ascension] Added or replaced ${added} Neo Tinkers metal melting recipes.`)
})

// Minecraft 1.21.1 removed KubeJS WorldgenEvents. We still make disabled
// secondary ores non-obtainable in survival and replace already-generated
// blocks when a player attempts to break them. This also covers old worlds.
if (TA_DISABLE_SECONDARY_ORE_BREAKING) {
  const disabledOreItems = []
  TA_SECONDARY_ORE_METALS.forEach(id => {
    const metal = taMetalById(id)
    if (metal === null) return
    taDiscoverMetalItems(metal).forEach(item => {
      if (taItemKind(item) === 'ore' && disabledOreItems.indexOf(item) === -1) disabledOreItems.push(item)
    })
  })

  disabledOreItems.forEach(oreId => {
    BlockEvents.broken(oreId, event => {
      if (event.player && event.player.isCreative()) return
      event.block.set(taBlockReplacement(oreId))
      event.cancel()
    })
  })

  console.info(`[Terra Ascension] Disabled survival breaking for ${disabledOreItems.length} secondary alloy ore blocks.`)
}

// Hide disabled secondary ores from JEI/EMI/REI without deleting the item
// registry entry. Recipes and old-world blocks remain recoverable by admins.
RecipeViewerEvents.removeEntriesCompletely('item', event => {
  const disabledOreItems = []
  TA_SECONDARY_ORE_METALS.forEach(id => {
    const metal = taMetalById(id)
    if (metal === null) return
    taDiscoverMetalItems(metal).forEach(item => {
      if (taItemKind(item) === 'ore' && disabledOreItems.indexOf(item) === -1) disabledOreItems.push(item)
    })
  })
  if (disabledOreItems.length > 0) event.remove(disabledOreItems)
})
