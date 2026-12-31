// Terra Ascension T3 gate: Mekanism machines require an Immersive Engineering
// steel component. This keeps the IE steel, power and engineering workshop
// loop as the mandatory bridge into Mekanism instead of allowing a direct jump
// from Tinkers into Mek machines.
//
// The gate changes an existing iron ingredient rather than adding a reusable
// tool. That keeps the recipes deterministic for AE2 processing/crafting and
// avoids a circular "machine requires the machine used to make its tool"
// dependency. Advanced Mekanism machines remain naturally gated by their
// already-gated base machines and circuits.

const TA_IE_MACHINE_GATE = 'immersiveengineering:component_steel'
const TA_IE_ADVANCED_GATE = 'immersiveengineering:heavy_engineering'

const TA_MEKANISM_BASE_MACHINES = [
  'mekanism:metallurgic_infuser',
  'mekanism:enrichment_chamber',
  'mekanism:energized_smelter',
  'mekanism:crusher',
  'mekanism:osmium_compressor',
  'mekanism:combiner',
  'mekanism:purification_chamber',
  'mekanism:chemical_injection_chamber',
  'mekanism:electrolytic_separator',
  'mekanism:chemical_infuser',
  'mekanism:pressurized_reaction_chamber',
  'mekanism:chemical_washer',
  'mekanism:chemical_dissolution_chamber',
  'mekanism:chemical_crystallizer',
  'mekanism:rotary_condensentrator',
  'mekanism:precision_sawmill',
  'mekanism:electric_pump',
  'mekanism:fluidic_plenisher',
  'mekanism:formulaic_assemblicator',
  'mekanism:resistive_heater',
  'mekanism:seismic_vibrator',
  'mekanism:solar_neutron_activator',
  'mekanism:fuelwood_heater',
  'mekanism:nutritional_liquifier',
  'mekanism:modification_station',
  'mekanism:thermal_evaporation_controller',
  'mekanism:thermal_evaporation_valve',
  'mekanism:boiler_casing',
  'mekanism:boiler_valve'
]

const TA_MEKANISM_GENERATOR_MACHINES = [
  'mekanismgenerators:heat_generator',
  'mekanismgenerators:bio_generator',
  'mekanismgenerators:wind_generator',
  'mekanismgenerators:solar_generator',
  'mekanismgenerators:gas_burning_generator',
  'mekanismgenerators:advanced_solar_generator',
  'mekanismgenerators:electromagnetic_coil',
  'mekanismgenerators:turbine_casing',
  'mekanismgenerators:turbine_valve',
  'mekanismgenerators:turbine_vent',
  'mekanismgenerators:turbine_controller',
  'mekanismgenerators:fission_reactor_casing',
  'mekanismgenerators:fission_reactor_port',
  'mekanismgenerators:fission_reactor_logic_adapter',
  'mekanismgenerators:fusion_reactor_controller',
  'mekanismgenerators:fusion_reactor_frame',
  'mekanismgenerators:fusion_reactor_port',
  'mekanismgenerators:fusion_reactor_logic_adapter'
]

const TA_MEKANISM_GATED_OUTPUTS = TA_MEKANISM_BASE_MACHINES.concat(TA_MEKANISM_GENERATOR_MACHINES)

function taGateMekanismIronInputs(event, filter) {
  // Mekanism's generated crafting recipes use both common iron tags and the
  // vanilla item directly across the machine families. exact=true prevents a
  // broad replacement from touching unrelated ingredients that merely happen
  // to be accepted by an iron tag.
  event.replaceInput(
    filter,
    { match: '#c:ingots/iron', exact: true },
    TA_IE_MACHINE_GATE
  )
  event.replaceInput(
    filter,
    { match: '#forge:ingots/iron', exact: true },
    TA_IE_MACHINE_GATE
  )
  event.replaceInput(
    filter,
    { match: 'minecraft:iron_ingot', exact: true },
    TA_IE_MACHINE_GATE
  )
}

ServerEvents.recipes(event => {
  if (!Item.exists(TA_IE_MACHINE_GATE) || !Item.exists(TA_IE_ADVANCED_GATE)) {
    console.warn('[Terra Ascension] IE machine gate skipped: Immersive Engineering component items are unavailable.')
    return
  }

  // A global output filter calls getResultItem on casting recipes before
  // Mantle's server config exists. Match serialized machine results first.
  var ids = []
  event.forEachRecipe('*', recipe => {
    var json = recipe.json || recipe.originalJson
    if (!json) return
    var result = json.get('result')
    if (!result || !result.isJsonObject()) return
    var id = result.getAsJsonObject().get('id')
    if (id && id.isJsonPrimitive() && TA_MEKANISM_GATED_OUTPUTS.indexOf(String(id.getAsString())) !== -1) {
      ids.push(String(recipe.id).replace(/\./g, '\\.'))
    }
  })
  if (ids.length === 0) {
    console.warn('[Terra Ascension] No Mekanism machine recipes matched the IE gate.')
    return
  }
  var filter = { id: new RegExp('^(' + ids.join('|') + ')$') }
  taGateMekanismIronInputs(event, filter)

  // Late Mekanism structures that use a steel casing are gated by IE's heavy
  // engineering component as well. Base machines remain the main entry gate;
  // this prevents a casing-heavy shortcut around the IE stage.
  event.replaceInput(
    filter,
    { match: 'mekanism:steel_casing', exact: true },
    TA_IE_ADVANCED_GATE
  )

  // Keep a visible audit in the server log. Mekanism generates some recipes
  // in code, so this catches a future recipe-shape change instead of silently
  // letting one machine bypass the IE stage.
  var audited = 0
  event.forEachRecipe(filter, recipe => {
    var raw = String(recipe.json)
    if (raw.indexOf(TA_IE_MACHINE_GATE) !== -1 || raw.indexOf(TA_IE_ADVANCED_GATE) !== -1) {
      audited++
    } else {
      console.warn(`[Terra Ascension] Mekanism recipe did not receive the IE gate: ${recipe.id}`)
    }
  })
  console.info(`[Terra Ascension] Mekanism IE gate audit: ${audited} recipe(s) contain an IE engineering component.`)
})
