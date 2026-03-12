<template>
  <ms-skin-theme v-if="ifInitJsStore"></ms-skin-theme>
</template>

<script>
export default {
  data() {
    return {
      ifInitJsStore: false
    }
  },
  created() {
    // document.oncontextmenu = new Function('event.returnValue=false')

    this.$msJsStore.initJsStore(this).then(() => {
      this.ifInitJsStore = true
    })

    if (!this.$msElectron.baseIsElectron()) window.addEventListener('keydown', this.keyDown, { capture: true })
  },
  methods: {
    keyDown(event) {
      if (event.keyCode === 122) {
        event.returnValue = false
        this.$msSystem.windowTop()['screenFull'] && this.$msSystem.windowTop()['screenFull']()
      }
    }
  },
  beforeDestroy() {
    if (!this.$msElectron.baseIsElectron()) window.removeEventListener('keydown', this.keyDown, { capture: true })
  }
}
</script>

<style lang="less" scoped>
/deep/ .ms-tabs .ms-tabs-list .el-tabs__content .el-tab-pane .ms-iframe-parent .ms-iframe,
/deep/.ms-table.el-table,
/deep/.el-table__expanded-cell,
/deep/.ms-tree {
  background: #fff !important;
}
</style>
