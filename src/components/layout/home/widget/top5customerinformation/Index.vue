<template>
  <!-- Top5客户情况 -->
  <div class="top5-customerinformation-index">
    <div class="top5-customerinformation-index-title">
      <img src="@/assets/images/home/rectangle.svg" draggable="false" />
      <div class="top5-customerinformation-index-title-left">客户体检费用 Top5（万元）</div>
      <div class="top5-customerinformation-index-title-choosedate">
        <!-- <span :class="currentchoose == item.id ? 'active' : ''" v-for="item in dateList" :key="item.id" @click="choosedate(item.id)">{{ item.title }}</span> -->
      </div>
    </div>
    <div class="top5-customerinformation-index-content">
      <PublicEcharts ref="publicecharts" id="customerinformation"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import PublicEcharts from '../publicecharts/Index'
import BigNumber from 'bignumber.js'

export default {
  name: 'Top5CustomerinformationIndex',
  components: { PublicEcharts },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      // dateList: [
      //   { id: 2, title: '本月' },
      //   { id: 3, title: '本年' },
      // ],
      // currentchoose: 2,
      // statisticsType: 5,
      // chgDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM') + '-01',
      // chgDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
      seriesList: [],
      colorList: [],
    }
  },
  // 方法集合
  methods: {
    // choosedate(id) {
    //   this.currentchoose = id
    //   if (this.currentchoose == 2) {
    //     this.chgDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM') + '-01'
    //     this.chgDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
    //   } else {
    //     this.chgDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY') + '-01-01'
    //     this.chgDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
    //   }
    //   this.getWidgetBhkchgPeTypeCount()
    // },
    // 体检类型组件查询
    getWidgetBhkchgCrptCount() {
      // let params = { statisticsType: this.statisticsType, chgDateStart: this.chgDateStart, chgDateEnd: this.chgDateEnd }
      this.$msSystem.get(this.api + '/npe/getWidgetBhkchgCrptCount-1', {}, true, true, this.getWidgetBhkchgCrptCountSuccess, this.onError)
    },
    getWidgetBhkchgCrptCountSuccess(data) {
      if (data.type === '00') {
        data.crptCountList.forEach(obj => {
          this.seriesList.push({
            name: obj.crptName,
            type: 'bar',
            data: [obj.chgAmo],
            barWidth: 15,
            barGap: '80%',
            itemStyle: {
              normal: {
                //这里设置柱形图圆角 [左上角，右上角，右下角，左下角]
                barBorderRadius: [0, 10, 10, 0],
              },
            },
          })
        })
        this.showhistogram()
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    showhistogram() {
      this.option = {
        title: {
          text: '',
        },
        backgroundColor: 'white',
        tooltip: {
          // trigger: 'axis',
          // axisPointer: {
          //   type: 'shadow',
          // },
        },
        color: [
          {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: 'rgba(247, 203, 203, 1)' }, // 设置颜色渐变
              { offset: 1, color: 'rgba(245, 100, 120, 1)' },
            ],
          },
          {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: 'rgba(121, 237, 136, 0.97)' }, // 设置颜色渐变
              { offset: 1, color: 'rgba(121, 237, 136, 0.97)' },
            ],
          },
          {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: 'rgba(121, 162, 237, 1)' }, // 设置颜色渐变
              { offset: 1, color: 'rgba(42, 130, 228, 1)' },
            ],
          },
          {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: 'rgba(255, 195, 0, 1)' }, // 设置颜色渐变
              { offset: 1, color: 'rgba(255, 141, 26, 1)' },
            ],
          },
          {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: 'rgba(184, 161, 240, 1)' }, // 设置颜色渐变
              { offset: 1, color: 'rgba(150, 76, 224, 1)' },
            ],
          },
        ],
        legend: {
          formatter: function(name) {
            if (!name) return ''
            if (name.length > 4) {
              return (name = name.slice(0, 4) + '...')
            } else {
              return name
            }
          },
          right: '5%',
          icon: 'circle',
          itemWidth: 8,
          itemHeight: 8,
          lineHeight: 8,
          textStyle: {
            fontSize: '14',
            lineHeight: 14,
          },
          tooltip: {
            show: true,
          },
        },
        grid: {
          left: 30, //x 偏移量
          y: '10%', // y 偏移量
          width: '90%', // 宽度
          height: '70%', // 高度
        },
        xAxis: {
          type: 'value',
          boundaryGap: [0, 0.01],
          splitLine: {
            show: false,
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
        yAxis: {
          type: 'category',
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
          data: [''],
        },
        dataset: {
          dimensions: this.legendData,
          source: this.valueData,
        },
        series: this.seriesList,
      }

      this.$refs.publicecharts.getOption(this.option, 1)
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
    this.getWidgetBhkchgCrptCount()
  },
}
</script>

<style lang="less" scoped>
.top5-customerinformation-index {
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
    &-choosedate {
      span {
        font-size: 16px;
        font-weight: 400;
        line-height: 16px;
        color: rgba(79, 83, 115, 1);
        margin-left: 12px;
        padding: 4px 0px;
        cursor: pointer;
      }
      .active {
        color: rgba(94, 143, 240, 1);
        border-bottom: 2px solid rgba(94, 143, 240, 1);
      }
    }
  }
  &-content {
    flex: 1;
  }
}
</style>
