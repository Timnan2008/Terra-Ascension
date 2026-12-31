// Show the thermal lining's effect on the effective ambient temperature in Neo Tinkers
// armor tooltips. The value is the temperature-gap reduction for this item
// by itself; equipped lining levels across all armor pieces stack in-game.
var TA_THERMAL_TOOLTIP_API = undefined
var TA_THERMAL_TOOLTIP_DEBUG = false
var TA_THERMAL_TOOLTIP_DEBUGGED = {}

function taThermalTooltipApi() {
  if (TA_THERMAL_TOOLTIP_API !== undefined) return TA_THERMAL_TOOLTIP_API
  try {
    TA_THERMAL_TOOLTIP_API = {
      modifierUtil: Java.loadClass('slimeknights.tconstruct.library.tools.helper.ModifierUtil'),
      modifierId: Java.loadClass('slimeknights.tconstruct.library.modifiers.ModifierId')
    }
    TA_THERMAL_TOOLTIP_API.coldId = new TA_THERMAL_TOOLTIP_API.modifierId('terra_ascension:cold_insulation')
    TA_THERMAL_TOOLTIP_API.heatId = new TA_THERMAL_TOOLTIP_API.modifierId('terra_ascension:heat_insulation')
  } catch (error) {
    TA_THERMAL_TOOLTIP_API = null
    console.error('[Terra Ascension] Cannot read thermal lining levels for armor tooltips: ' + error)
  }
  return TA_THERMAL_TOOLTIP_API
}

function taThermalTooltipPercent(level) {
  return (Math.round((1 - Math.pow(0.25, level)) * 10000) / 100).toFixed(2).replace(/\.?0+$/, '')
}

function taAddThermalTooltip(event) {
  if (!event.shift) return

  var api = taThermalTooltipApi()
  if (api === null) return

  var cold = api.modifierUtil.getModifierLevel(event.item, api.coldId)
  var heat = api.modifierUtil.getModifierLevel(event.item, api.heatId)
  if (cold <= 0 && heat <= 0) return

  if (TA_THERMAL_TOOLTIP_DEBUG) {
    var stackId = String(event.item.id)
    var debugKey = stackId + ':' + cold + ':' + heat
    if (!TA_THERMAL_TOOLTIP_DEBUGGED[debugKey]) {
      TA_THERMAL_TOOLTIP_DEBUGGED[debugKey] = true
      console.info('[TA Thermal Debug][client] Shift tooltip found ' + stackId + ' with cold=' + cold + ', heat=' + heat)
    }
  }

  if (heat > 0) {
    var heatPercent = taThermalTooltipPercent(heat)
    event.lines.add(Text.translate('tooltip.terra_ascension.heat_insulation', String(heat), heatPercent + '%'))
  }
  if (cold > 0) {
    var coldPercent = taThermalTooltipPercent(cold)
    event.lines.add(Text.translate('tooltip.terra_ascension.cold_insulation', String(cold), coldPercent + '%'))
  }
}

;[
  'tconstruct:plate_helmet',
  'tconstruct:plate_chestplate',
  'tconstruct:plate_leggings',
  'tconstruct:plate_boots'
].forEach(itemId => ItemEvents.dynamicTooltips(itemId, taAddThermalTooltip))

if (TA_THERMAL_TOOLTIP_DEBUG) console.info('[TA Thermal Debug][client] Dynamic thermal tooltip handlers registered for the four Neo Tinkers plate armor items.')
