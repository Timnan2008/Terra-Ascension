// Terra Ascension T2: speed up the non-electric Immersive Engineering
// temperature machines. Electric multiblocks use the official server config
// template in defaultconfigs/immersiveengineering-server.toml so time and
// energy can be balanced together there.

const TA_T2_RECIPE_PROFILES = [
  { type: 'immersiveengineering:coke_oven', key: 'time', multiplier: 0.25 },
  { type: 'immersiveengineering:blast_furnace', key: 'time', multiplier: 1 / 3 },
  { type: 'immersiveengineering:alloy', key: 'time', multiplier: 0.5 }
]

function taT2ScaleRecipe(recipe, key, multiplier) {
  try {
    const current = Number(recipe.get(key))
    if (isNaN(current) || current <= 1) return false
    recipe.set(key, Math.max(1, Math.floor(current * multiplier)))
    return true
  } catch (error) {
    console.warn(`[Terra Ascension] Could not scale T2 recipe ${recipe.id}: ${error}`)
    return false
  }
}

ServerEvents.recipes(event => {
  if (!Item.exists('immersiveengineering:cokebrick')) {
    console.warn('[Terra Ascension] Immersive Engineering was not found; T2 furnace timing changes were skipped.')
    return
  }

  let changed = 0
  TA_T2_RECIPE_PROFILES.forEach(profile => {
    event.forEachRecipe({ type: profile.type }, recipe => {
      if (taT2ScaleRecipe(recipe, profile.key, profile.multiplier)) changed++
    })
  })

  console.info(`[Terra Ascension] T2 adjusted ${changed} Immersive Engineering furnace recipes.`)
})
