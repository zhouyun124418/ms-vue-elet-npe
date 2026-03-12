<template>
  <div class="home-index">
    <component v-bind:is="template" ref="template"></component>
  </div>
</template>

<script>
export default {
  data() {
    return {
      api: this.$store.state.api,
      template: null,
      templateData: null,
      intervalId: null,
      intervalZoomId: null,
      zoomRatio: null
    }
  },
  name: 'HomeIndex',
  beforeCreate() {},
  created() {},
  mounted() {
    this.queryHomeConfiguration()
  },
  beforeDestroy() {},
  methods: {
    // 查询首页配置
    queryHomeConfiguration() {
      this.$msSystem.get(this.api + '/npe/getHomeDistDetail-1', null, true, true, this.queryHomeConfigurationSuccess, this.error)
    },
    queryHomeConfigurationSuccess(data) {
      const homeDist = data.homeDist
      if (homeDist) {
        this.templateData = {}
        this.templateData.templateName = homeDist.tempName
        const widgetList = []
        if (homeDist.assemblyList) {
          homeDist.assemblyList.forEach(assembly => {
            const widgetData = {}
            widgetData.positionName = assembly.areaCode
            widgetData.widgetName = assembly.assemblyName
            widgetList.push(widgetData)
          })
        }
        this.templateData.widgetList = widgetList
        this.loadTemplate(this.templateData)
      }
    },
    // 加载模版以及组件
    loadTemplate(templateData) {
      this.template = () => import(`@/components/layout/home/template/${templateData.templateName}/Index.vue`)
      // this.template = () => import(`@/components/layout/home/template/simple/Index.vue`)
      // 用nextTick 不行，只能设置延迟
      this.intervalId = setInterval(() => {
        try {
          this.$refs.template.initWidget(templateData.widgetList, true)
          this.clear()
          if (templateData.templateName !== 'vertical') {
            this.intervalZoomRatio()
          }
          // eslint-disable-next-line no-empty
        } catch (e) {}
      }, 50)
    },
    clear() {
      clearInterval(this.intervalId)
    },
    intervalZoomRatio() {
      // 用nextTick 不行，只能设置延迟
      this.intervalZoomId = setInterval(() => {
        const ratio = this.detectZoom()
        if (ratio !== this.zoomRatio) {
          this.zoomRatio = ratio
          this.changeRatio()
        }
        clearInterval(this.intervalZoomId)
      }, 200)
    },
    detectZoom() {
      let ratio = 0
      const screen = window.screen
      const ua = navigator.userAgent.toLowerCase()
      if (window.devicePixelRatio !== undefined) {
        ratio = window.devicePixelRatio
      } else if (~ua.indexOf('msie')) {
        if (screen.deviceXDPI && screen.logicalXDPI) {
          ratio = screen.deviceXDPI / screen.logicalXDPI
        }
      } else if (window.outerWidth !== undefined && window.innerWidth !== undefined) {
        ratio = window.outerWidth / window.innerWidth
      }
      if (ratio) {
        ratio = Math.round(ratio * 100)
      }
      return ratio
    },
    changeRatio() {
      this.templateData.widgetList.forEach(widget => {
        try {
          if (this.$refs.template && this.$refs.template.$refs[widget.positionName] && this.$refs.template.$refs[widget.positionName].$el && this.$refs.template.$refs[widget.positionName].$el.children) {
            const item = this.$refs.template.$refs[widget.positionName].$el.children[0]
            // item.style.transform = `scale(${100 / this.zoomRatio})`
          }
          // eslint-disable-next-line no-empty
        } catch (e) {}
      })
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message('网络连接失败', 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.home-index {
  width: 100%;
  height: 100%;
}
</style>
