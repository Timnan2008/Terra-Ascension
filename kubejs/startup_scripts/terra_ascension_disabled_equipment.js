// Inspect registered items once, before changing their default components.
// All script types use the same list. Never infer equipment from metal tags.
var taEquipmentRegistry = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries').ITEM
var taEquipmentComponents = Java.loadClass('net.minecraft.core.component.DataComponents')
var taEquipmentBaseTypes = [
  'TieredItem', 'ArmorItem', 'ProjectileWeaponItem', 'ShieldItem', 'TridentItem',
  'MaceItem', 'FishingRodItem', 'ShearsItem', 'FlintAndSteelItem', 'ElytraItem'
].map(name => Java.loadClass('net.minecraft.world.item.' + name))
var taEquipmentBlockItem = Java.loadClass('net.minecraft.world.item.BlockItem')
var taEquipmentName = /(?:^|_)(?:sword|axe|pickaxe|shovel|hoe|dagger|knife|mace|hammer|spear|javelin|staff|wand|bow|crossbow|trident|scythe|katana|rapier|cleaver|chakram|glaive|halberd|flail|gun|blaster|rifle|drill|chainsaw|excavator|paxel|multitool|saw|helmet|chestplate|leggings|boots|greaves|cuirass|spacesuit|shield|armor|armour)(?:$|_)/
var taEquipmentExempt = /^(?:tconstruct|terra_ascension|avaritia|reavaritia|ultimate_avaritia|ultimateavaritia|ultimateavaritiaadditions):/
// Mekanism's powered/protective suits and Mekanism Tools armor keep their
// native energy, radiation and armor behavior.
function taIsProtectedMekanismArmor(id) {
  return /^mekanism:(?:mekasuit_(?:helmet|bodyarmor|pants|boots)|hazmat_(?:mask|gown|pants|boots)|scuba_(?:mask|tank)|free_runners|(?:armored_)?jetpack)$/.test(id) ||
    /^mekanismtools:[a-z0-9_]+_(?:helmet|chestplate|leggings|boots)$/.test(id)
}
// Explicit pre-Infinity armor and selected firearms/ammunition whitelist.
global.taRestoredEquipmentIds = [
  'minecraft:elytra',
  'mekanism:mekasuit_helmet', 'mekanism:mekasuit_bodyarmor',
  'mekanism:mekasuit_pants', 'mekanism:mekasuit_boots',
  'advanced_ae:quantum_helmet', 'advanced_ae:quantum_chestplate',
  'advanced_ae:quantum_leggings', 'advanced_ae:quantum_boots',
  'ae2:matter_cannon', 'ae2:matter_ball',
  'immersiveengineering:revolver', 'immersiveengineering:railgun',
  'immersiveengineering:bullet_armor_piercing', 'immersiveengineering:bullet_buckshot',
  'immersiveengineering:bullet_casull', 'immersiveengineering:bullet_dragons_breath',
  'immersiveengineering:bullet_firework', 'immersiveengineering:bullet_flare',
  'immersiveengineering:bullet_he', 'immersiveengineering:bullet_homing',
  'immersiveengineering:bullet_potion', 'immersiveengineering:bullet_silver',
  'immersiveengineering:bullet_wolfpack',
  'pneumaticcraft:minigun', 'pneumaticcraft:gun_ammo',
  'pneumaticcraft:gun_ammo_ap', 'pneumaticcraft:gun_ammo_explosive',
  'pneumaticcraft:gun_ammo_freezing', 'pneumaticcraft:gun_ammo_incendiary',
  'pneumaticcraft:gun_ammo_weighted'
]
// Farmer's Delight knives are converted to the Neo Tinkers dagger tool.
global.taTinkersDaggerSourceIds = [
  'farmersdelight:flint_knife', 'farmersdelight:iron_knife',
  'farmersdelight:golden_knife', 'farmersdelight:diamond_knife',
  'farmersdelight:netherite_knife'
]
var taEquipmentTinkersDaggerLookup = Object.create(null)
global.taTinkersDaggerSourceIds.forEach(id => { taEquipmentTinkersDaggerLookup[id] = true })
var taEquipmentRestoredLookup = Object.create(null)
global.taRestoredEquipmentIds.forEach(id => { taEquipmentRestoredLookup[id] = true })
var taEquipmentDisabledLookup = Object.create(null)
var taVanillaEquipmentLookup = Object.create(null)
;['wooden', 'stone', 'iron', 'golden', 'diamond', 'netherite'].forEach(material => {
  ;['sword', 'axe', 'pickaxe', 'shovel', 'hoe'].forEach(tool => {
    taVanillaEquipmentLookup[`minecraft:${material}_${tool}`] = true
  })
})
;['leather', 'chainmail', 'iron', 'golden', 'diamond', 'netherite'].forEach(material => {
  ;['helmet', 'chestplate', 'leggings', 'boots'].forEach(piece => {
    taVanillaEquipmentLookup[`minecraft:${material}_${piece}`] = true
  })
})
;['bow', 'crossbow', 'shield', 'trident', 'mace'].forEach(name => {
  taVanillaEquipmentLookup[`minecraft:${name}`] = true
})

global.taDisabledEquipmentIds = []
global.taIsDisabledEquipmentStack = stack => {
  if (stack === null || stack === undefined || stack.isEmpty()) return false
  var id = String(taEquipmentRegistry.getKey(stack.getItem()))
  if (taEquipmentExempt.test(id) || taIsProtectedMekanismArmor(id) || taEquipmentRestoredLookup[id] === true || id === 'minecraft:barrier' || id === 'minecraft:armor_stand') return false
  // This runs during JEI's item scan. Avoid Java overload resolution and tag
  // lookups for every stack; the registry scan below builds the lookup once.
  return taEquipmentDisabledLookup[id] === true
}

ItemEvents.modification(event => {
  var ids = []
  var keys = taEquipmentRegistry.keySet().toArray()
  for (var i = 0; i < keys.length; i++) {
    var id = String(keys[i])
    if (taEquipmentExempt.test(id) || taIsProtectedMekanismArmor(id) || taEquipmentRestoredLookup[id] === true) continue
    var item = taEquipmentRegistry.get(keys[i])
    if (item instanceof taEquipmentBlockItem) continue
    try {
      var stack = item.getDefaultInstance()
      var matches = taVanillaEquipmentLookup[id] === true ||
        taEquipmentTinkersDaggerLookup[id] === true ||
        stack.has(taEquipmentComponents.TOOL) ||
        taEquipmentBaseTypes.some(type => item instanceof type) ||
        (stack.isDamageableItem() && taEquipmentName.test(id.substring(id.indexOf(':') + 1)))
      if (!matches) {
        var attributes = stack.get(taEquipmentComponents.ATTRIBUTE_MODIFIERS)
        if (attributes !== null) {
          var entries = attributes.modifiers().toArray()
          for (var j = 0; j < entries.length; j++) {
            if (/generic\.(attack_damage|attack_speed|armor|armor_toughness)\b/.test(String(entries[j].attribute().unwrapKey()))) {
              matches = true
              break
            }
          }
        }
      }
      if (matches) {
        ids.push(id)
        taEquipmentDisabledLookup[id] = true
      }
    } catch (error) {
      console.warn('[Terra Ascension] Could not inspect equipment ' + id + ': ' + error)
    }
  }
  global.taDisabledEquipmentIds = ids
  var restoredFound = []
  var restoredMissing = []
  global.taRestoredEquipmentIds.forEach(id => {
    try {
      if (Item.exists(id)) restoredFound.push(id)
      else restoredMissing.push(id)
    } catch (error) {
      restoredMissing.push(id + ' (lookup error: ' + error + ')')
    }
  })
  console.info('[Terra Ascension] Restored gear/ammo registry check: found ' + restoredFound.length + '/' + global.taRestoredEquipmentIds.length + ' IDs: ' + restoredFound.join(', '))
  if (restoredMissing.length > 0) console.warn('[Terra Ascension] Restored gear/ammo IDs not found: ' + restoredMissing.join(', '))
  var daggerSourcesFound = global.taTinkersDaggerSourceIds.filter(id => Item.exists(id))
  console.info('[Terra Ascension] Farmer\'s Delight knives routed to Neo Tinkers dagger: ' + daggerSourcesFound.join(', '))
  if (ids.length === 0) return
  event.modify(ids, item => {
    // No attack, mining, armor or movement attribute bonuses.
    item.setAttributeModifiers([])
    if (item.get('minecraft:tool') != null) {
      item.set('minecraft:tool', { rules: [], default_mining_speed: 1, damage_per_block: 0 })
    }
  })
  console.info('[Terra Ascension] Disabled default equipment attributes for ' + ids.length + ' registered items.')
})

// Custom stack components and mod-added attributes must obey the same rule.
NativeEvents.onEvent('net.neoforged.neoforge.event.ItemAttributeModifierEvent', event => {
  if (global.taIsDisabledEquipmentStack(event.getItemStack())) event.clearModifiers()
})
