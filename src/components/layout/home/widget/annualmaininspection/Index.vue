<template>
  <!-- 年度主检情况 -->
  <div class="annual-maininspection-index">
    <div class="annual-maininspection-index-content">
      <PublicEcharts ref="publicecharts" id="annualmaininspection"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import PublicEcharts from '../publicecharts/Index'

export default {
  name: 'AnnualMaininspectionIndex',
  components: { PublicEcharts },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      peTypeList: [],
      statisticsType: 4,
      statisticsTimeType: 1,
      xData: [],
      seriesList: []
    }
  },
  // 方法集合
  methods: {
    // 工作量-按时间分组查询
    getWidgetBhkDateCount() {
      const params = { statisticsType: this.statisticsType, statisticsTimeType: this.statisticsTimeType }
      this.$msSystem.get(this.api + '/npe/getWidgetBhkDateCount-1', params, true, true, this.getWidgetBhkDateCountSuccess, this.onError)
    },
    getWidgetBhkDateCountSuccess(data) {
      if (data.type === '00') {
        this.xData = []
        const bhkCount1 = []
        const bhkCount2 = []
        const bhkCount3 = []
        const bhkCount4 = []
        const bhkCount5 = []
        const bhkCount6 = []
        data.dateCountList.forEach((obj, index) => {
          // if (index % 5 == 0) {
          const arr = obj.dateStr.split('-')
          this.xData.push(arr[1].replace(/\b(0+)/gi, '') + '月')
          // }
          bhkCount1.push(obj.bhkCount1)
          bhkCount2.push(obj.bhkCount2)
          bhkCount3.push(obj.bhkCount3)
          bhkCount4.push(obj.bhkCount4)
          bhkCount5.push(obj.bhkCount5)
          bhkCount6.push(obj.bhkCount6)
        })
        this.seriesList.forEach(obj => {
          switch (obj.name) {
            case '从业体检':
              obj.data = bhkCount1
              break
            case '招工体检':
              obj.data = bhkCount2
              break
            case '职业体检':
              obj.data = bhkCount3
              break
            case '放射体检':
              obj.data = bhkCount4
              break
            case '公卫体检':
              obj.data = bhkCount5
              break
            case '福利体检':
              obj.data = bhkCount6
              break
          }
        })
        this.showhistogram()
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    showhistogram() {
      this.option = {
        title: {
          text: '{a|}{b|年度主检情况 （人）}',
          padding: [20, 0, 0, 20],
          textStyle: {
            rich: {
              a: { width: 3, height: 12, backgroundColor: { image: require('@/assets/images/home/rectangle.svg') }, linHeight: 18, verticalAlign: 'top' },
              b: { fontFamily: '微软雅黑', fontSize: 18, fontWeight: 500, linHeight: 18, color: 'rgba(61, 61, 61, 1)', padding: [0, 0, 0, 8] }
            }
          }
        },
        color: ['rgba(100, 148, 236, 1)', 'rgba(165, 214, 63, 1)', 'rgba(40, 212, 180, 1)', 'rgba(150, 76, 224, 1)', 'rgba(255, 197, 61, 1)', 'rgba(247, 104, 123, 1)'],

        legend: {
          top: '7%',
          right: '5%',
          icon: 'circle',
          itemWidth: 8,
          itemHeight: 8,
          lineHeight: 8
        },
        tooltip: {
          // show: false,
        },
        grid: {
          left: 50, //x 偏移量
          y: '20%', // y 偏移量
          width: '90%', // 宽度
          height: '65%' // 高度
        },
        xAxis: {
          type: 'category',
          // boundaryGap: false,
          data: this.xData,
          axisTick: {
            show: false
          },
          axisLine: {
            lineStyle: {
              type: 'solid',
              color: 'rgba(225, 229, 244, 1)', //左边线的颜色
              width: '1' //坐标线的宽度
            }
          },
          axisLabel: {
            color: 'rgba(102, 102, 102, 0.97)',
            fontSize: 12
          }
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed'
            }
          },
          axisTick: {
            show: false
          },
          axisLine: {
            lineStyle: {
              type: 'solid',
              color: 'rgba(225, 229, 244, 1)', //左边线的颜色
              width: '1' //坐标线的宽度
            }
          },
          axisLabel: {
            color: 'rgba(102, 102, 102, 0.97)',
            fontSize: 12
          }
        },
        // dataset: {
        //   dimensions: ['开票', '作废'],
        //   source: this.valueData,
        // },
        series: this.seriesList
      }
      this.$refs.publicecharts.getOption(this.option)
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
      data
        .sort((a, b) => {
          return a.key - b.key
        })
        .forEach(obj => {
          this.seriesList.push({
            name: obj.value,
            type: 'bar',
            stack: 'total',
            barWidth: 10,
            label: {
              // show: true,
            },
            emphasis: {
              focus: 'series'
            },
            data: []
          })
        })
    })
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.getWidgetBhkDateCount()
  }
}
</script>

<style lang="less" scoped>
.annual-maininspection-index {
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4);
  &-content {
    // flex: 1;
    height: 100%;
  }
}
</style>
