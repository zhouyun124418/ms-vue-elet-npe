<template>
  <div class="ms-handle-main">
    <ms-screenfull ref="msScreenfullRef" @screenfull="screenfull"></ms-screenfull>
    <el-dropdown v-if="layoutList.indexOf('setup') > -1" ref="msHandleMainDropdown" @command="setupClick" :placement="ifElectron ? 'bottom' : 'bottom-end'" trigger="click" :hide-on-click="false">
      <el-button class="ms-button ms-handle-main-button" icon="iconfont icon_setup"></el-button>
      <el-dropdown-menu class="ms-handle-main-dropdown-menu" slot="dropdown">
        <!-- 字体设置 -->
        <el-dropdown-item class="ms-handle-main-dropdown-menu-item-folder">
          <span>
            <i class="ms-handle-main-dropdown-menu-icon" :style="'background: url(' + fontIconPath + ') center center no-repeat;'"></i>
            字体设置
          </span>
        </el-dropdown-item>
        <el-dropdown-item key="normal" command="normal">
          <span style="margin-left: 20px !important">默认字体</span>
          <i v-if="zoomLevel == 0" class="ms-handle-main-dropdown-menu-icon-hook iconfont icon_op-Check-L"></i>
        </el-dropdown-item>
        <el-dropdown-item key="medium" command="medium">
          <span style="margin-left: 20px !important">中号字体</span>
          <i v-if="zoomLevel == 1" class="ms-handle-main-dropdown-menu-icon-hook iconfont icon_op-Check-L"></i>
        </el-dropdown-item>
        <el-dropdown-item key="large" command="large">
          <span style="margin-left: 20px !important">大号字体</span>
          <i v-if="zoomLevel == 2" class="ms-handle-main-dropdown-menu-icon-hook iconfont icon_op-Check-L"></i>
        </el-dropdown-item>
        <!-- 分割线 -->
        <div v-if="setupList && setupList.length > 0" class="ms-handle-main-dropdown-menu-line">
          <div></div>
        </div>
        <!-- 字体设置 -->
        <el-dropdown-item class="ms-handle-main-dropdown-menu-item-folder" v-if="hasPdjh">
          <span>
            <i class="ms-handle-main-dropdown-menu-icon" :style="'background: url(' + exeIconPath + ') center center no-repeat;'"></i>
            打开呼叫端
          </span>
        </el-dropdown-item>
        <el-dropdown-item key="exe1" command="exe1" v-if="hasPdjh">
          <span style="margin-left: 20px !important">呼叫端1</span>
        </el-dropdown-item>
        <el-dropdown-item key="exe2" command="exe2" v-if="hasPdjh">
          <span style="margin-left: 20px !important">呼叫端2</span>
        </el-dropdown-item>
        <el-dropdown-item key="exe3" command="exe3" v-if="hasPdjh">
          <span style="margin-left: 20px !important">呼叫端3</span>
        </el-dropdown-item>
        <!-- 分割线 -->
        <div v-if="hasPdjh" class="ms-handle-main-dropdown-menu-line">
          <div></div>
        </div>
        <!-- 自定义item -->
        <el-dropdown-item v-for="(item, index) in setupList" :key="index" :command="index">
          <span>
            <i class="ms-handle-main-dropdown-menu-icon" :style="'background: url(' + item.iconPath + ') center center no-repeat;'"></i>
            {{ item.content }}
          </span>
        </el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>
    <el-button class="ms-button ms-handle-main-button" :icon="fullScreenIcon" v-if="!ifElectron" @click="onToggle()"></el-button>
    <el-button class="ms-button ms-handle-main-button" icon="iconfont icon_minimize" v-if="ifElectron && layoutList.indexOf('minimize') > -1" @click="minimize()"></el-button>
    <el-button class="ms-button ms-handle-main-button" :icon="maximizeIcon" v-if="ifElectron && layoutList.indexOf('maximize') > -1" @click="maximize()"></el-button>
    <el-button class="ms-button ms-handle-main-button-x" icon="iconfont icon_close" v-if="ifElectron && layoutList.indexOf('close') > -1" @click="close()"></el-button>
  </div>
</template>

<script>
export default {
  name: 'MsHandleMain',
  props: {
    layout: { type: String, required: true },
    fontIconPath: { type: String, required: false },
    exeIconPath: { type: String, required: false },
    setupList: { type: Array, required: false },
    hasPdjh: { type: Boolean, default: false }
  },
  data() {
    return {
      ifElectron: false,
      ifScreenFull: false,
      ifMaximize: false,
      zoomLevel: 0
    }
  },
  created() {
    this.ifElectron = this.$msElectron.baseIsElectron()
  },
  mounted() {
    this.$msElectron.baseGetIpcRendererOn('electron-event-win-max', (event, flag) => {
      this.ifMaximize = flag
    })
    this.$msElectron.baseGetIpcRendererOn('electron-event-win-can-close', () => {
      this.$emit('close')
    })
    this.initZoomLevel()
  },
  computed: {
    layoutList() {
      return this.layout.replace(/ /g, '').split(',')
    },
    fullScreenIcon() {
      return `iconfont ${this.ifScreenFull ? 'icon_exit-full-screen' : 'icon_full-screen'}`
    },
    maximizeIcon() {
      return `iconfont ${this.ifMaximize ? 'icon_reduction' : 'icon_maximize'}`
    }
  },
  methods: {
    openexe(val) {
      this.$emit('openexe', val)
    },
    async initZoomLevel() {
      const electronZoomLevel = await this.$msJsStore.getJsStore('ZOOM_LEVEL')
      this.zoomLevel = electronZoomLevel ? electronZoomLevel : 0
      const toFactor = this.zoomLevel == 0 ? 1.0 : this.zoomLevel == 1 ? 14 / 12 : 16 / 12
      document.body.style.zoom = toFactor
    },
    setupClick(index) {
      if (index === undefined) return
      this.$refs['msHandleMainDropdown'] && this.$refs['msHandleMainDropdown'].hide()
      if (index === 'normal') this.setZoomLevel(0)
      else if (index === 'medium') this.setZoomLevel(1)
      else if (index === 'large') this.setZoomLevel(2)
      else if (index === 'exe1') this.openexe('1')
      else if (index === 'exe2') this.openexe('2')
      else if (index === 'exe3') this.openexe('3')
      else this.$emit('setup', index)
    },
    async setZoomLevel(level) {
      await this.$msJsStore.addJsStore([{ key: 'ZOOM_LEVEL', value: level }])
      const toFactor = level == 0 ? 1.0 : level == 1 ? 14 / 12 : 16 / 12
      this.$emit('zoomEvent', toFactor, level)
    },
    setZoomLevelAfter(level) {
      this.$refs['msHandleMainDropdown'] && this.$refs['msHandleMainDropdown'].hide()
      this.zoomLevel = level
    },
    screenfull(ifScreenFull) {
      this.ifScreenFull = ifScreenFull
    },
    onToggle() {
      this.$refs['msScreenfullRef'] && this.$refs['msScreenfullRef'].onToggle()
    },
    minimize() {
      this.$msElectron.baseElectronIpcRenderer('electron-win-min')
    },
    maximize() {
      this.$msElectron.baseElectronIpcRenderer('electron-win-max', !this.ifMaximize)
    },
    close() {
      this.$msElectron.baseElectronIpcRenderer('electron-win-close')
    },
    directClose() {
      this.$msElectron.baseElectronIpcRenderer('electron-win-direct-close')
    },
    setMax() {
      this.$msElectron.baseElectronIpcRenderer('electron-win-max', true)
      this.ifMaximize = true
    },
    internalDropdownHide() {
      this.$refs['msHandleMainDropdown'] && this.$refs['msHandleMainDropdown'].hide()
    }
  },
  beforeDestroy() {
    this.$msElectron.baseGetIpcRendererRemove(['electron-event-win-max', 'electron-event-win-can-close'])
  }
}
</script>

<style lang="less" scoped></style>
