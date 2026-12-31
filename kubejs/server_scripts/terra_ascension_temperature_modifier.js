// Direct Cold Sweat WORLD temperature correction for Neo Tinkers armor.
// Set this to true only when tracing Cold Sweat event handling.
var TA_THERMAL_DEBUG = false

var TA_THERMAL_API = undefined
var TA_THERMAL_DIAG = {
  eventCount: 0,
  lastEventLog: 0,
  lastFilterLog: 0,
  lastLevelsLog: 0,
  lastCorrectionLog: 0,
  lastErrorLog: 0
}

function taThermalNow() {
  return Date.now()
}

function taThermalLogEvery(field, intervalMs) {
  var now = taThermalNow()
  if (TA_THERMAL_DIAG[field] === 0 || now - TA_THERMAL_DIAG[field] >= intervalMs) {
    TA_THERMAL_DIAG[field] = now
    return true
  }
  return false
}

function taThermalError(stage, error) {
  if (taThermalLogEvery('lastErrorLog', 2000)) {
    console.error('[Terra Ascension][thermal] ERROR at ' + stage + ': ' + String(error && error.stack ? error.stack : error))
  }
}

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
    if (TA_THERMAL_DEBUG) console.info('[TA Thermal Debug] Neo Tinkers API loaded; modifier IDs cold=' + TA_THERMAL_API.coldId + ', heat=' + TA_THERMAL_API.heatId)
  } catch (error) {
    TA_THERMAL_API = null
    taThermalError('loading Neo Tinkers API', error)
  }
  return TA_THERMAL_API
}

function taThermalLevels(player, api) {
  var cold = 0
  var heat = 0
  var slotReport = []
  var slots = [
    { name: 'HEAD', value: api.equipmentSlot.HEAD },
    { name: 'CHEST', value: api.equipmentSlot.CHEST },
    { name: 'LEGS', value: api.equipmentSlot.LEGS },
    { name: 'FEET', value: api.equipmentSlot.FEET }
  ]

  slots.forEach(slot => {
    var stack = player.getItemBySlot(slot.value)
    if (stack === null || stack === undefined || stack.isEmpty()) {
      slotReport.push(slot.name + '=empty')
      return
    }

    var coldLevel = api.modifierUtil.getModifierLevel(stack, api.coldId)
    var heatLevel = api.modifierUtil.getModifierLevel(stack, api.heatId)
    cold += coldLevel
    heat += heatLevel
    slotReport.push(slot.name + '=' + String(stack.id) + '[cold=' + coldLevel + ',heat=' + heatLevel + ']')
  })

  return { cold: cold, heat: heat, slots: slotReport.join('; ') }
}

function taThermalTemperatureC(value, scale) {
  try {
    return Math.round(coldsweat.convertTemperature(value, scale, 'c', true) * 10) / 10
  } catch (error) {
    return 'convert-error:' + String(error)
  }
}

function taHandleThermalTemperatureChanged(event) {
  TA_THERMAL_DIAG.eventCount++
  try {
    var player = event.getEntity()
    var entityType = player === null || player === undefined ? String(player) : String(player.type)
    var trait = String(event.getTrait())
    var current = event.getTemperature()

    if (TA_THERMAL_DEBUG && (TA_THERMAL_DIAG.eventCount <= 8 || taThermalLogEvery('lastEventLog', 10000))) {
      console.info('[TA Thermal Debug] event #' + TA_THERMAL_DIAG.eventCount + ': entityType=' + entityType + ', trait=' + trait + ', rawTemperature=' + current + ', rawTemperatureC=' + taThermalTemperatureC(current, 'mc'))
    }

    if (player === null || player === undefined) {
      if (TA_THERMAL_DEBUG && taThermalLogEvery('lastFilterLog', 10000)) console.info('[TA Thermal Debug] SKIP: event entity is null/undefined.')
      return
    }
    if (entityType !== 'minecraft:player') {
      if (TA_THERMAL_DEBUG && taThermalLogEvery('lastFilterLog', 10000)) console.info('[TA Thermal Debug] SKIP: entity type did not match minecraft:player; got ' + entityType)
      return
    }
    if (trait.toLowerCase().indexOf('world') < 0) {
      if (TA_THERMAL_DEBUG && taThermalLogEvery('lastFilterLog', 10000)) console.info('[TA Thermal Debug] SKIP: trait did not contain WORLD; got ' + trait)
      return
    }

    var comfort = coldsweat.convertTemperature(20, 'c', 'mc', true)
    if (TA_THERMAL_DEBUG && (TA_THERMAL_DIAG.eventCount <= 8 || taThermalLogEvery('lastFilterLog', 10000))) {
      console.info('[TA Thermal Debug] WORLD accepted: player=' + String(player.getName().getString()) + ', current=' + current + ' (' + taThermalTemperatureC(current, 'mc') + ' C), comfort=' + comfort + ' (' + taThermalTemperatureC(comfort, 'mc') + ' C)')
    }

    var api = taThermalApi()
    if (api === null) return

    var levels = taThermalLevels(player, api)
    if (levels.cold <= 0 && levels.heat <= 0) {
      if (TA_THERMAL_DEBUG && taThermalLogEvery('lastLevelsLog', 10000)) {
        console.info('[TA Thermal Debug] NO LINING LEVELS: player=' + String(player.getName().getString()) + ', totals cold=' + levels.cold + ', heat=' + levels.heat + '; slots: ' + levels.slots)
      }
      return
    }

    var isHot = current > comfort
    var level = isHot ? levels.heat : levels.cold
    if (level <= 0) {
      if (TA_THERMAL_DEBUG && taThermalLogEvery('lastLevelsLog', 10000)) {
        console.info('[TA Thermal Debug] LINING FOUND BUT WRONG DIRECTION: current=' + (isHot ? 'hot' : 'cold') + ', totals cold=' + levels.cold + ', heat=' + levels.heat + '; slots: ' + levels.slots)
      }
      return
    }

    var remainingGap = Math.pow(0.25, level)
    var corrected = comfort + (current - comfort) * remainingGap
    event.setTemperature(corrected)
    var afterSet = TA_THERMAL_DEBUG ? event.getTemperature() : null

    if (TA_THERMAL_DEBUG && taThermalLogEvery('lastCorrectionLog', 5000)) {
      console.info('[TA Thermal Debug] APPLIED ' + (isHot ? 'HEAT' : 'COLD') + ' correction to WORLD input: level=' + level + ', gapMultiplier=' + remainingGap + ', before=' + taThermalTemperatureC(current, 'mc') + ' C, target=' + taThermalTemperatureC(corrected, 'mc') + ' C, eventReadback=' + taThermalTemperatureC(afterSet, 'mc') + ' C, coldTotal=' + levels.cold + ', heatTotal=' + levels.heat + '; slots: ' + levels.slots)
    }
  } catch (error) {
    taThermalError('temperatureChanged event #' + TA_THERMAL_DIAG.eventCount, error)
  }
}

try {
  if (typeof ColdSweatEvents === 'undefined') {
    console.error('[Terra Ascension][thermal] ColdSweatEvents is undefined; temperature handler was NOT registered.')
  } else if (typeof ColdSweatEvents.temperatureChanged !== 'function') {
    console.error('[Terra Ascension][thermal] ColdSweatEvents.temperatureChanged is not a function; available API type=' + typeof ColdSweatEvents)
  } else {
    ColdSweatEvents.temperatureChanged(taHandleThermalTemperatureChanged)
    if (TA_THERMAL_DEBUG) console.info('[TA Thermal Debug] Handler registered successfully; waiting for WORLD temperatureChanged events.')
  }
} catch (error) {
  taThermalError('registering temperatureChanged handler', error)
}
