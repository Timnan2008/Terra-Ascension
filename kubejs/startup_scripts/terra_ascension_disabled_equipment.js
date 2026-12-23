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
var taEquipmentTagKey = Java.loadClass('net.minecraft.tags.TagKey')
var taEquipmentRegistries = Java.loadClass('net.minecraft.core.registries.Registries')
var taEquipmentResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
var taEquipmentTags = ['minecraft:swords', 'minecraft:axes', 'minecraft:pickaxes',
  'minecraft:shovels', 'minecraft:hoes', 'c:tools', 'c:weapons', 'c:armors', 'c:shields']
  .map(id => taEquipmentTagKey.create(taEquipmentRegistries.ITEM, taEquipmentResourceLocation.parse(id)))
var taEquipmentDisabledLookup = Object.create(null)

global.taDisabledEquipmentIds = []
global.taIsDisabledEquipmentStack = stack => {
  if (stack === null || stack === undefined || stack.isEmpty()) return false
  var id = String(taEquipmentRegistry.getKey(stack.getItem()))
  if (taEquipmentExempt.test(id) || id === 'minecraft:barrier' || id === 'minecraft:armor_stand') return false
  // ItemStack.hasTag is a KubeJS extension that expects an ID, not a Java TagKey.
  // Minecraft's ItemStack.is(TagKey<Item>) accepts the TagKey directly.
  return taEquipmentDisabledLookup[id] === true || taEquipmentTags.some(tag => stack.is(tag))
}

ItemEvents.modification(event => {
  var ids = []
  var keys = taEquipmentRegistry.keySet().toArray()
  for (var i = 0; i < keys.length; i++) {
    var id = String(keys[i])
    if (taEquipmentExempt.test(id)) continue
    var item = taEquipmentRegistry.get(keys[i])
    if (item instanceof taEquipmentBlockItem) continue
    try {
      var stack = item.getDefaultInstance()
      var matches = stack.has(taEquipmentComponents.TOOL) ||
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
