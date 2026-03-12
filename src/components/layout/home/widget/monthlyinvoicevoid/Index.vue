<template>
  <!-- 月度开票作废情况 -->
  <div class="monthly-invoicevoid-index">
    <div class="monthly-invoicevoid-index-content">
      <PublicEcharts ref="publicecharts" id="monthlyinvoicevoid"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import PublicEcharts from '../publicecharts/Index'

export default {
  name: 'MonthlyInvoicevoidIndex',
  components: { PublicEcharts },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      statisticsType: 2,
      statisticsTimeType: 2,
      xData: [],
      valueData: [],
      valueData2: [],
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
        this.xData = []
        this.valueData = []
        this.valueData2 = []
        data.dateCountList.forEach((obj, index) => {
          // if (index % 5 == 0) {
          let arr = obj.dateStr.split('-')
          this.xData.push(arr[1].replace(/\b(0+)/gi, '') + '月' + arr[2].replace(/\b(0+)/gi, '') + '日')
          this.valueData.push(obj.bhkCount)
          this.valueData2.push(obj.bhkCount2)
          // }
        })
        this.showhistogram()
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    showhistogram() {
      this.option = {
        title: {
          text: '{a|}{b|月度开票、作废情况（张）}',
          padding: [20, 0, 0, 20],
          textStyle: {
            rich: {
              a: { width: 3, height: 12, backgroundColor: { image: require('@/assets/images/home/rectangle.svg') }, linHeight: 18, verticalAlign: 'top' },
              b: { fontFamily: '微软雅黑', fontSize: 18, fontWeight: 500, linHeight: 18, color: 'rgba(61, 61, 61, 1)', padding: [0, 0, 0, 8] },
            },
          },
        },
        color: ['rgba(56, 96, 232, 1)', 'rgba(255, 141, 26, 1)'],
        backgroundColor: 'white',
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
          // boundaryGap: false,
          data: this.xData,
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
        // dataset: {
        //   dimensions: ['开票', '作废'],
        //   source: this.valueData,
        // },
        series: [
          {
            name: '开票',
            type: 'bar',
            stack: 'total',
            barWidth: 10,
            label: {
              // show: true,
            },
            emphasis: {
              focus: 'series',
            },
            data: this.valueData,
          },
          {
            name: '作废',
            type: 'bar',
            stack: 'total',
            barWidth: 10,
            label: {
              // show: true,
            },
            emphasis: {
              focus: 'series',
            },
            data: this.valueData2,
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
.monthly-invoicevoid-index {
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4);
  &-content {
    // flex: 1;
    height: 100%;
  }
}
</style>
