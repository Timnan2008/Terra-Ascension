// Terra Ascension: provide a safe fluid target for metals that Neo Tinkers
// does not ship a molten fluid for. Existing Tinkers fluids are never replaced.
// The registry scan also creates targets for metal names introduced by mods
// that are not explicitly listed below.

const TA_METAL_FLUIDS = [
  ['iron', 0xA7A7A7], ['copper', 0xC87533], ['gold', 0xFFD83D],
  ['aluminum', 0xD8E1E8], ['tin', 0xC9D2D8], ['lead', 0x545B68],
  ['silver', 0xDDE6F0], ['nickel', 0xB5B08C], ['zinc', 0xB7C4C9],
  ['uranium', 0x6CBE4B], ['osmium', 0x7B91B8], ['titanium', 0xAAB7C4],
  ['platinum', 0xD7E6F2], ['cobalt', 0x2F65C8], ['steel', 0x7C8792],
  ['bronze', 0xCD7F32], ['brass', 0xD6A83B], ['electrum', 0xF0D85A],
  ['constantan', 0xB87333], ['invar', 0x8E8F91], ['dark_steel', 0x30343B],
  ['conductive_alloy', 0xD0875E], ['conductive_iron', 0xD0875E],
  ['energetic_alloy', 0xE46C31], ['vibrant_alloy', 0x73E0A0],
  ['redstone_alloy', 0x9B3D3D], ['pulsating_alloy', 0x8F5B9F],
  ['soularium', 0xB18D63], ['enderium', 0x3BC4C9], ['signalum', 0xE36B4C],
  ['lumium', 0xF2E08A], ['atomic_alloy', 0x8AA7A5],
  ['refined_obsidian', 0x34334F], ['compressed_iron', 0x9DA7AC],
  ['neutronium', 0x3B3B46], ['manyullyn', 0x5A7FA5],
  ['slimesteel', 0x6FA4A8], ['pig_iron', 0xA77B72],
  ['knightslime', 0x8C65B7], ['alumite', 0xA68FBD],
  ['desh', 0xB5A7A3], ['ostrum', 0xA35B78], ['tharsite', 0x6B9C9E],
  ['plutonium', 0x91D36C], ['corronium', 0xC47B9B], ['neptunium', 0x5B7FE0],
  ['solerium', 0xF1B64A], ['deepsilver', 0xD8E5F0], ['unrealium', 0x8A6FD1],
  ['heavy_metal', 0x7B7E82]
]

const TA_FLUID_NON_METALS = [
  'redstone', 'quartz', 'diamond', 'emerald', 'lapis', 'coal', 'charcoal',
  'amethyst', 'certus_quartz', 'fluix', 'glass', 'obsidian', 'clay', 'salt',
  'sulfur', 'sulphur', 'ice', 'snow', 'wood', 'log', 'brick', 'silicon',
  'coke', 'hop_graphite', 'rubber', 'resin', 'plastic', 'biomass', 'sawdust',
  'gunpowder', 'niter', 'saltpeter', 'apatite', 'cinnabar', 'amber', 'ruby',
  'sapphire', 'peridot', 'topaz', 'malarite', 'starcore', 'starlit_diamond',
  'ice_shard', 'sand', 'stone', 'algal_end_stone'
]

function taFluidItemIds(matcher) {
  try {
    const javaIds = Ingredient.of(matcher).getItemIds().toArray()
    const ids = []
    for (let i = 0; i < javaIds.length; i++) {
      const id = String(javaIds[i])
      if (id !== 'minecraft:barrier' && id !== 'minecraft:air' && ids.indexOf(id) === -1 && Item.exists(id)) ids.push(id)
    }
    return ids
  } catch (error) {
    return []
  }
}

function taFluidAddUnique(target, values) {
  values.forEach(value => {
    if (target.indexOf(value) === -1) target.push(value)
  })
}

function taFluidCanonicalToken(token) {
  const aliases = {
    aluminium: 'aluminum',
    golem_steel: 'steel',
    golemsteel: 'steel',
    yellorium: 'uranium',
    uraninite: 'uranium',
    darksteel: 'dark_steel',
    slime_steel: 'slimesteel',
    knight_slime: 'knightslime',
    aluminum_brass: 'brass',
    aluminium_brass: 'brass'
  }
  let normalized = token.toLowerCase().replace(/[^a-z0-9_]/g, '_')
  normalized = normalized.replace(/^(moon_|mars_|venus_|mercury_)/, '')
  return aliases[normalized] === undefined ? normalized : aliases[normalized]
}

function taFluidTokenFromItemId(itemId) {
  if (itemId === 'minecraft:barrier' || itemId === 'minecraft:air') return null
  let name = itemId.substring(itemId.indexOf(':') + 1).toLowerCase()
  for (let i = 0; i < 3; i++) {
    name = name.replace(/^(deepslate_|nether_|end_stone_|grimstone_|voidstone_|nightfall_mud_|packed_nightfall_mud_|haze_ice_|eternal_ice_|moon_|mars_|venus_|mercury_|storage_block_|block_of_|raw_|ore_|ingot_|nugget_|dust_|plate_|sheet_|gear_|rod_|wire_|grain_|piece_)/, '')
  }
  name = name.replace(/(_raw_block|_storage_block|_block|_ore|_raw|_ingot|_nugget|_dust|_plate|_sheet|_gear|_rod|_wire|_grain|_piece)$/, '')
  name = name.replace(/^(deepslate_|nether_|end_stone_|grimstone_|voidstone_|nightfall_mud_|packed_nightfall_mud_|haze_ice_|eternal_ice_|moon_|mars_|venus_|mercury_)/, '')
  name = taFluidCanonicalToken(name)
  if (name === '' || TA_FLUID_NON_METALS.indexOf(name) !== -1) return null
  return name
}

function taFluidDiscoveredTokens() {
  const itemIds = []
  const kinds = ['ores', 'raw_materials', 'ingots', 'nuggets', 'storage_blocks', 'dusts', 'plates', 'gears']
  kinds.forEach(kind => {
    taFluidAddUnique(itemIds, taFluidItemIds(`#c:${kind}`))
    taFluidAddUnique(itemIds, taFluidItemIds(`#forge:${kind}`))
  })
  // This is useful during startup, before some optional mods have finished
  // exposing their common tags.
  taFluidAddUnique(itemIds, taFluidItemIds(/^[^:]+:(?:.*(?:ingot|nugget|raw|dust|plate|sheet|gear|rod|wire|grain|piece|ore|storage_block|_block).*)$/))

  const tokens = []
  itemIds.forEach(itemId => {
    const token = taFluidTokenFromItemId(itemId)
    if (token !== null && tokens.indexOf(token) === -1) tokens.push(token)
  })
  return tokens
}

StartupEvents.registry('fluid', event => {
  const fluids = TA_METAL_FLUIDS.slice()
  taFluidDiscoveredTokens().forEach(id => {
    let known = false
    for (let i = 0; i < fluids.length; i++) {
      if (fluids[i][0] === id) known = true
    }
    if (!known) fluids.push([id, 0x8A8F99])
  })

  fluids.forEach(entry => {
    const id = entry[0]
    const color = entry[1]
    const tconstructFluid = `tconstruct:molten_${id}`

    if (!Fluid.exists(tconstructFluid)) {
      event.create(`molten_${id}`, 'thick')
        .tint(color)
        .noBucket()
        .noBlock()
    }
  })
})
