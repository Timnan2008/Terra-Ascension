// Terra Ascension T1: make the first metallurgical loop feel active without
// changing material amounts, temperatures, or the Tinkers tool progression.
// Neo Tinkers recipes can load without a KubeJS component schema.
// Read the native JSON fields and keep recipes without a numeric duration.

const TA_T1_RECIPE_PROFILES = [
  { type: 'tconstruct:melting', key: 'time', multiplier: 0.5 },
  { type: 'tconstruct:ore_melting', key: 'time', multiplier: 0.5 },
  { type: 'tconstruct:casting_table', key: 'cooling_time', multiplier: 0.75 },
  { type: 'tconstruct:casting_basin', key: 'cooling_time', multiplier: 0.75 }
]

function taT1ScaleRecipe(recipe, key, multiplier) {
  try {
    const duration = recipe.json.get(key)
    if (duration === null || !duration.isJsonPrimitive() || !duration.getAsJsonPrimitive().isNumber()) return false
    const current = Number(duration.getAsInt())
    const adjusted = Math.max(1, Math.floor(current * multiplier))
    if (adjusted >= current) return false
    const patch = {}
    patch[key] = adjusted
    recipe.merge(patch)
    return true
  } catch (error) {
    console.warn(`[Terra Ascension] Could not scale T1 recipe ${recipe.id}: ${error}`)
    return false
  }
}

ServerEvents.recipes(event => {
  if (!Item.exists('tconstruct:seared_melter')) {
    console.warn('[Terra Ascension] Neo Tinkers was not found; T1 timing changes were skipped.')
    return
  }

  const counts = TA_T1_RECIPE_PROFILES.map(profile => {
    let matched = 0
    let adjusted = 0
    event.forEachRecipe({ type: profile.type }, recipe => {
      matched++
      if (taT1ScaleRecipe(recipe, profile.key, profile.multiplier)) adjusted++
    })
    return `${profile.type}=${adjusted}/${matched}`
  })

  console.info(`[Terra Ascension] T1 recipe times (adjusted/matched): ${counts.join(', ')}.`)
})
