<template>
  <!-- 年度体检登记趋势 -->
  <div class="annual-physicalregistration-index">
    <!-- <div class="annual-physicalregistration-index-title"> -->
    <!-- <img src="@/assets/images/home/rectangle.svg" draggable="false" />
      <div class="annual-physicalregistration-index-title-left">年度体检趋势</div> -->
    <!-- </div> -->
    <div class="annual-physicalregistration-index-content">
      <PublicEcharts ref="publicecharts" id="annualphysicalregistration"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import PublicEcharts from '../publicecharts/Index'

export default {
  name: 'AnnualPhysicalregistrationIndex',
  components: { PublicEcharts },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      statisticsType: 1,
      statisticsTimeType: 1,
      legendData: [],
      valueData: [],
    }
  },
  // 方法集合
  methods: {
    // 工作量-按时间分组查询
    getWidgetBhkDateCount() {
      let params = { statisticsType: this.statisticsType, statisticsTimeType: this.statisticsTimeType }
      this.$msSystem.get(this.api + '/npe/getWidgetBhkDateCount-1', params, true, true, this.getWidgetBhkDateCountSuccess, this.onError)
    },
    getWidgetBhkDateCountSuccess(data) {
      if (data.type === '00') {
        this.legendData = ['product']
        this.valueData = []
        let arr1 = [...data.dateCountList].splice(0, 12)
        let arr2 = [...data.dateCountList].splice(12, data.dateCountList?.length)
        data.dateCountList.forEach((obj, index) => {
          this.legendData.push(obj.dateStr?.split('-')[0])
        })
        this.legendData = [...new Set(this.legendData)]
        data.dateCountList.forEach((obj, index) => {
          if (index < 12) {
            this.valueData.push({
              product: index + 1 + '月',
              [this.legendData[1]]: arr1[index]?.bhkCount || 0,
              [this.legendData[2]]: arr2[index]?.bhkCount || 0,
            })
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
          text: '{a|}{b|年度体检趋势}',
          padding: [20, 0, 0, 20],
          textStyle: {
            rich: {
              a: { width: 3, height: 12, backgroundColor: { image: require('@/assets/images/home/rectangle.svg') }, linHeight: 18, verticalAlign: 'top' },
              b: { fontFamily: '微软雅黑', fontSize: 18, fontWeight: 500, linHeight: 18, color: 'rgba(61, 61, 61, 1)', padding: [0, 0, 0, 8] },
            },
          },
        },
        color: [
          {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(255, 141, 26, 1)' }, // 设置颜色渐变
              { offset: 1, color: 'rgba(255, 195, 0, 1)' },
            ],
          },
          {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(56, 96, 232, 1)' }, // 设置颜色渐变
              { offset: 1, color: 'rgba(143, 207, 238, 1)' },
            ],
          },
        ],

        legend: {
          top: '7%',
          right: '5%',
          icon: 'circle',
          itemWidth: 8,
          itemHeight: 8,
          lineHeight: 8,
        },
        tooltip: {
          // show: false,
        },
        grid: {
          left: 50, //x 偏移量
          y: '20%', // y 偏移量
          width: '90%', // 宽度
          height: '65%', // 高度
        },
        xAxis: {
          type: 'category',
          // data: this.legendData,
          // boundaryGap: false,
          axisTick: {
            show: false,
          },
          axisLine: {
            lineStyle: {
              type: 'solid',
              color: 'rgba(225, 229, 244, 1)', //左边线的颜色
              width: '1', //坐标线的宽度
            },
          },
          axisLabel: {
            color: 'rgba(102, 102, 102, 0.97)',
            fontSize: 12,
          },
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          splitLine: {
            show: true,
            lineStyle: {
              type: 'dashed',
            },
          },
          axisTick: {
            show: false,
          },
          axisLine: {
            lineStyle: {
              type: 'solid',
              color: 'rgba(225, 229, 244, 1)', //左边线的颜色
              width: '1', //坐标线的宽度
            },
          },
          axisLabel: {
            color: 'rgba(102, 102, 102, 0.97)',
            fontSize: 12,
          },
        },
        dataset: {
          dimensions: this.legendData,
          source: this.valueData,
        },
        series: [
          {
            type: 'bar',
            barWidth: 10,
            itemStyle: {
              normal: {
                //这里设置柱形图圆角 [左上角，右上角，右下角，左下角]
                barBorderRadius: [10, 10, 0, 0],
              },
            },
          },
          {
            type: 'bar',
            barWidth: 10,
            itemStyle: {
              normal: {
                //这里设置柱形图圆角 [左上角，右上角，右下角，左下角]
                barBorderRadius: [10, 10, 0, 0],
              },
            },
          },
        ],
      }
      this.$refs.publicecharts.getOption(this.option)
    },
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
  },
}
</script>

<style lang="less" scoped>
.annual-physicalregistration-index {
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4);
  display: flex;
  flex-direction: column;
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
    // flex: 1;
    height: 100%;
  }
}
</style>
