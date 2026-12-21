// Terra Ascension: provide a safe fluid target for metals that Neo Tinkers does
// not ship a molten fluid for. Existing Tinkers fluids are never replaced.

const TA_METAL_FLUIDS = [
  ['iron', 0xA7A7A7],
  ['copper', 0xC87533],
  ['gold', 0xFFD83D],
  ['aluminum', 0xD8E1E8],
  ['tin', 0xC9D2D8],
  ['lead', 0x545B68],
  ['silver', 0xDDE6F0],
  ['nickel', 0xB5B08C],
  ['zinc', 0xB7C4C9],
  ['uranium', 0x6CBE4B],
  ['osmium', 0x7B91B8],
  ['titanium', 0xAAB7C4],
  ['platinum', 0xD7E6F2],
  ['cobalt', 0x2F65C8],
  ['steel', 0x7C8792],
  ['bronze', 0xCD7F32],
  ['brass', 0xD6A83B],
  ['electrum', 0xF0D85A],
  ['constantan', 0xB87333],
  ['invar', 0x8E8F91],
  ['dark_steel', 0x30343B],
  ['conductive_iron', 0xD0875E],
  ['energetic_alloy', 0xE46C31],
  ['vibrant_alloy', 0x73E0A0],
  ['redstone_alloy', 0x9B3D3D],
  ['pulsating_alloy', 0x8F5B9F],
  ['soularium', 0xB18D63],
  ['enderium', 0x3BC4C9],
  ['signalum', 0xE36B4C],
  ['lumium', 0xF2E08A],
  ['atomic_alloy', 0x8AA7A5],
  ['refined_obsidian', 0x34334F],
  ['compressed_iron', 0x9DA7AC],
  ['neutronium', 0x3B3B46]
]

StartupEvents.registry('fluid', event => {
  TA_METAL_FLUIDS.forEach(entry => {
    const id = entry[0]
    const color = entry[1]
    const tconstructFluid = `tconstruct:molten_${id}`

    if (!Fluid.exists(tconstructFluid)) {
      event.create(`molten_${id}`, 'thick')
        .tint(color)
        .noBucket()
        .noBlock()
    }
  })
})
