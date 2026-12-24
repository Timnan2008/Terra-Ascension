// Direct Cold Sweat temperature correction for Neo Tinkers armor.
// This intentionally uses TemperatureChangedEvent instead of registering or
// attaching a TempModifier. It adjusts the final BODY value whenever any
// source changes it, including block heat, biome/ambient temperature, weather,
// dimensions, and other mods that integrate with Cold Sweat.

var TA_THERMAL_API = undefined
var TA_THERMAL_LOGGED_ACTIVE = false

function taThermalApi() {
  if (TA_THERMAL_API !== undefined) return TA_THERMAL_API
  try {
    var modifierId = Java.loadClass('slimeknights.tconstruct.library.modifiers.ModifierId')
    TA_THERMAL_API = {
      equipmentSlot: Java.loadClass('net.minecraft.world.entity.EquipmentSlot'),
      modifierUtil: Java.loadClass('slimeknights.tconstruct.library.tools.helper.ModifierUtil'),
      coldId: new modifierId('terra_ascension:cold_insulation'),
      heatId: new modifierId('terra_ascension:heat_insulation')
    }
  } catch (error) {
    TA_THERMAL_API = null
    console.error('[Terra Ascension] Cannot read Neo Tinkers thermal upgrade levels: ' + error)
  }
  return TA_THERMAL_API
}

function taThermalLevels(player, api) {
  var cold = 0
  var heat = 0
  ;[api.equipmentSlot.HEAD, api.equipmentSlot.CHEST, api.equipmentSlot.LEGS, api.equipmentSlot.FEET].forEach(slot => {
    var stack = player.getItemBySlot(slot)
    if (stack === null || stack === undefined || stack.isEmpty()) return
    cold += api.modifierUtil.getModifierLevel(stack, api.coldId)
    heat += api.modifierUtil.getModifierLevel(stack, api.heatId)
  })
  return { cold: cold, heat: heat }
}

if (typeof ColdSweatEvents !== 'undefined') {
  ColdSweatEvents.temperatureChanged(event => {
    var player = event.getEntity()
    if (player === null || player === undefined || String(player.type) !== 'minecraft:player') return
    if (String(event.getTrait()).toLowerCase() !== 'body') return

    var current = event.getTemperature()
    var comfort = coldsweat.convertTemperature(20, 'c', 'mc', true)
    if (current === comfort) return

    var api = taThermalApi()
    if (api === null) return
    var levels = taThermalLevels(player, api)
    var level = current > comfort ? levels.heat : levels.cold
    if (level <= 0) return

    // Each upgrade level removes three quarters of the remaining gap:
    // level 1 leaves 25%, level 2 leaves 6.25%, and level 3 leaves 1.56%.
    var remainingGap = Math.pow(0.25, level)
    var corrected = comfort + (current - comfort) * remainingGap
    event.setTemperature(corrected)

    if (!TA_THERMAL_LOGGED_ACTIVE) {
      TA_THERMAL_LOGGED_ACTIVE = true
      var currentCelsius = coldsweat.convertTemperature(current, 'mc', 'c', true)
      var correctedCelsius = coldsweat.convertTemperature(corrected, 'mc', 'c', true)
      var kind = current > comfort ? 'heat' : 'cold'
      console.info('[Terra Ascension] Direct BODY temperature correction active: ' + kind + ' insulation level ' + level + ', ' + (Math.round(currentCelsius * 10) / 10) + ' C -> ' + (Math.round(correctedCelsius * 10) / 10) + ' C.')
    }
  })

  console.info('[Terra Ascension] Registered direct Cold Sweat BODY temperature correction.')
} else {
  console.error('[Terra Ascension] Cold Sweat KubeJS events are unavailable; thermal armor upgrades cannot affect body temperature.')
}
