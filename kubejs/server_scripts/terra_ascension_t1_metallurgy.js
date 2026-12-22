// Terra Ascension T1: make the first metallurgical loop feel active without
// changing material amounts, temperatures, or the Tinkers tool progression.
// The recipe keys are the documented Tinkers recipe fields; recipes without a
// numeric time field are left untouched and reported for runtime verification.

const TA_T1_RECIPE_PROFILES = [
  { type: 'tconstruct:melting', key: 'time', multiplier: 0.5 },
  { type: 'tconstruct:ore_melting', key: 'time', multiplier: 0.5 },
  { type: 'tconstruct:casting_table', key: 'cooling_time', multiplier: 0.75 },
  { type: 'tconstruct:casting_basin', key: 'cooling_time', multiplier: 0.75 }
]

function taT1ScaleRecipe(recipe, key, multiplier) {
  try {
    const current = Number(recipe.get(key))
    if (isNaN(current) || current <= 1) return false
    recipe.set(key, Math.max(1, Math.floor(current * multiplier)))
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

  let changed = 0
  TA_T1_RECIPE_PROFILES.forEach(profile => {
    event.forEachRecipe({ type: profile.type }, recipe => {
      if (taT1ScaleRecipe(recipe, profile.key, profile.multiplier)) changed++
    })
  })

  console.info(`[Terra Ascension] T1 adjusted ${changed} Neo Tinkers melting/casting recipes.`)
})
