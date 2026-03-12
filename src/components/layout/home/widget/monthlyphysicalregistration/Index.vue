<template>
  <!-- 月度体检登记趋势 -->
  <div class="monthly-physicalregistration-index">
    <div class="monthly-physicalregistration-index-title">
      <img src="@/assets/images/home/rectangle.svg" draggable="false" />
      <div class="monthly-physicalregistration-index-title-left">月度体检趋势</div>
    </div>
    <div class="monthly-physicalregistration-index-content">
      <PublicEcharts ref="publicecharts" id="monthlyphysicalregistration"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import PublicEcharts from '../publicecharts/Index'

export default {
  name: 'MonthlyPhysicalregistrationIndex',
  components: { PublicEcharts },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      statisticsType: 1,
      statisticsTimeType: 2,
      xData: [],
      valueData: []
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
        this.valueData = []
        data.dateCountList.forEach((obj, index) => {
          // if (index % 5 == 0) {
          const arr = obj.dateStr.split('-')
          this.xData.push(arr[1].replace(/\b(0+)/gi, '') + '月' + arr[2].replace(/\b(0+)/gi, '') + '日')
          this.valueData.push(obj.bhkCount)
          // }
        })
        this.showhistogram()
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    showhistogram() {
      this.option = {
        tooltip: {
          show: true,
          trigger: 'axis',
          formatter: '{b0}: {c0}'
        },
        grid: {
          left: 50, //x 偏移量
          y: '10%', // y 偏移量
          width: '90%', // 宽度
          height: '70%' // 高度
        },
        xAxis: {
          type: 'category',
          data: this.xData,
          // boundaryGap: false,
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
        series: [
          {
            data: this.valueData,
            type: 'line',
            smooth: true,
            itemStyle: {
              normal: {
                color: 'rgba(76, 124, 237, 1)', //改变折线点颜色
                lineStyle: {
                  color: 'rgba(76, 124, 237, 1)' //改变折线颜色
                }
              }
            },
            symbol: 'circle',
            // symbolSize:0,
            showSymbol: false,
            areaStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  {
                    offset: 0,
                    color: 'rgba(89, 220, 240, 1)' // 0% 处的颜色
                  },
                  {
                    offset: 0.5,
                    color: 'rgba(105, 205, 255, 0.15)' //
                  },
                  {
                    offset: 1,
                    color: 'rgba(44,254,239,0)' //
                  }
                ],
                global: false // 缺省为 false
              }
            }
          }
        ]
      }
      this.$refs.publicecharts.getOption(this.option)
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.getWidgetBhkDateCount()
  }
}
</script>

<style lang="less" scoped>
.monthly-physicalregistration-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4);
  &-title {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding: 16px 20px 8px;
    &-left {
      flex: 1;
      padding-left: 8px;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 18px;
      font-weight: 500;
      line-height: 18px;
      color: rgba(61, 61, 61, 1);
    }
  }
  &-content {
    flex: 1;
  }
}
</style>
