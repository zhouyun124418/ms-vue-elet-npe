<template>
  <div class="public-echarts-index">
    <div class="public-echarts-index-content" :style="{ zoom: 1 / zoom }">
      <!-- <div v-if="title" class="public-echarts-index-content-title">{{ title }}</div> -->
      <div :id="id" style="flex:1;"></div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'PublicEcharts',
  props: {
    title: { type: String },
    id: { type: String }
  },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      currentvalue: '',
      type: 1,
      zoom: 1,
      chart: null
    }
  },
  async mounted() {
    await this.$nextTick()
    const electronZoomLevel = await this.$msJsStore.getJsStore('ZOOM_LEVEL')
    const zoomLevel = electronZoomLevel ? electronZoomLevel : 0
    this.zoom = zoomLevel == 0 ? 1.0 : zoomLevel == 1 ? 14 / 12 : 16 / 12
    this.$msSystem.zoomObserver(this.$data, 'zoom')
  },
  // 方法集合
  methods: {
    getOption(option, type) {
      this.type = type
      this.option = option
      const chartDom = document.getElementById(this.id)
      this.chart = echarts.init(chartDom, null, { devicePixelRatio: 2 })
      if (!this.chart) return
      this.chart.clear()
      option && this.chart.setOption(option)
      // 自适应
      window.addEventListener('resize', () => {
        this.$nextTick(() => {
          this.chart && this.chart.resize()
        })
      })
      if (type == 1) {
        const op = this.chart.getOption()
        this.chart.on('highlight', params => {
          /*添加鼠标事件*/
          this.chart.setOption({
            title: {
              text: ''
            }
          })
        })
        this.chart.on('mouseover', params => {
          /*添加鼠标事件*/
          this.chart.setOption({
            title: {
              text: ''
            }
          })
        })
        this.chart.on('mouseout', params => {
          /*添加鼠标事件*/
          this.chart.setOption({
            title: {
              text: op.title[0].text
            }
          })
        })
        this.chart.on('downplay', params => {
          /*添加鼠标事件*/
          this.chart.setOption({
            title: {
              text: op.title[0].text
            }
          })
        })
      }
    },

    onmouseover(myChart) {
      myChart.on('mouseover', params => {
        /*添加鼠标事件*/
        this.currentvalue = params.data?.value
        myChart.setOption({
          title: {
            text: ''
          }
        })
      })
    }
  },
  beforeDestroy() {
    if (!this.echartPackage) return
    this.echartPackage.dispose()
    this.echartPackage = null
  }
}
</script>

<style lang="less" scoped>
.public-echarts-index {
  position: relative;
  width: 100%;
  height: 100%;
  &-content {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    &-title {
      position: absolute;
      left: 18%;
      font-size: 16px;
      font-weight: 700;
      line-height: 16px;
      color: rgba(31, 45, 61, 1);
    }
  }
}
</style>
