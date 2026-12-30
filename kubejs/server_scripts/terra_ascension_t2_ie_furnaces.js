// Terra Ascension T2: speed up the non-electric Immersive Engineering
// temperature machines. Electric multiblocks use the official server config
// configs in config/ and defaultconfigs/.

const TA_T2_RECIPE_PROFILES = [
  { type: 'immersiveengineering:coke_oven', multiplier: 0.25 },
  { type: 'immersiveengineering:blast_furnace', multiplier: 1 / 3 },
  { type: 'immersiveengineering:alloy', multiplier: 0.5 }
]

function taT2ScaleRecipe(recipe, multiplier) {
  try {
    const time = recipe.json.get('time')
    if (time !== null && (!time.isJsonPrimitive() || !time.getAsJsonPrimitive().isNumber())) return false

    // All three pinned IE serializers use 200 ticks when time is omitted.
    const current = time === null ? 200 : Number(time.getAsInt())
    if (current <= 1) return false

    // JSON merging also works for machines without a registered KubeJS schema.
    recipe.merge({ time: Math.max(1, Math.floor(current * multiplier)) })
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
      if (taT2ScaleRecipe(recipe, profile.multiplier)) changed++
    })
  })

  console.info(`[Terra Ascension] T2 adjusted ${changed} Immersive Engineering furnace recipes.`)
})
