NativeEvents.onEvent('net.neoforged.neoforge.event.entity.player.ItemTooltipEvent', event => {
  if (global.taIsDisabledEquipmentStack(event.getItemStack())) {
    event.getToolTip().add(Text.red('这个工具不匹配，无法使用'))
  }
})
