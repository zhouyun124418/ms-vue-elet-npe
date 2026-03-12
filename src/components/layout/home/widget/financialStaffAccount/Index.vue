<template>
  <!-- 财务人员各类体检收费占比 -->
  <div class="proportionof-variousmedicalexaminationfees-index">
    <div class="proportionof-variousmedicalexaminationfees-index-title">
      <img src="@/assets/images/home/rectangle.svg" draggable="false" />
      <div class="proportionof-variousmedicalexaminationfees-index-title-left">到款统计（万元）</div>
    </div>
    <div class="proportionof-variousmedicalexaminationfees-index-content">
      <PublicEcharts ref="publicecharts2" id="variousmedicalexaminationfees2"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import PublicEcharts from '../publicecharts/Index'
import BigNumber from 'bignumber.js'
export default {
  name: 'ProportionOfVariousmedicalexaminationfees',
  components: { PublicEcharts },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      dateList: [
        { id: 2, title: '本月' },
        { id: 3, title: '本年' }
      ],
      currentchoose: 2,
      statisticsType: 2,
      chgDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM') + '-01',
      chgDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
      showdata: [],
      colorList: [],
      count: 0,
      option: '',
      showdata2: [],
      colorList2: [],
      option2: '',
      count2: 0
    }
  },
  // 方法集合
  methods: {
    //到款统计
    getWidgetBhkchgPeTypeCount2() {
      const params = { statisticsType: this.statisticsType, assemblyType: 6 }
      this.$msSystem.get(this.api + '/npe/getInitBhkPeTypeCount-1', params, true, true, this.getWidgetBhkchgPeTypeCountSuccess2, this.onError)
    },
    getWidgetBhkchgPeTypeCountSuccess2(data) {
      if (data.type === '00') {
        data.peTypeCountList.forEach(obj => {
          // this.count2 += +obj.bhkCount
          switch (obj.peType) {
            case 1:
              this.setshowdata2(obj.bhkCount, '已到款  ', 'rgba(100, 148, 236, 1)')
              break
            case 0:
              this.setshowdata2(obj.bhkCount, '未到款  ', 'rgba(165, 214, 63, 1)')
              break
          }
        })
        this.count2 = new BigNumber(data.allChgPrice).toFormat(2)
        this.showhistogram2()
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    setshowdata2(value, nameStr, color) {
      this.showdata2.push({
        value,
        name: nameStr + value
      })
      this.colorList2.push(color)
    },
    showhistogram2() {
      this.option2 = {
        title: {
          text: [`{value|${new BigNumber(this.count2).toFormat(2)}}\n{name|总账\n（万元）}`].join(''),
          x: 'center',
          y: 'center',
          left: '29.2%',
          textAlign: 'center',
          textStyle: {
            rich: {
              value: {
                fontSize: 22,
                fontWeight: 'bold',
                lineHeight: 50
              },
              name: {
                fontSize: '12',
                color: 'rgba(102, 102, 102, 1)'
              }
            }
          }
        },
        color: this.colorList2,
        legend: {
          orient: 'vertical',
          top: 'center',
          left: '60%',
          itemGap: 16,
          icon: 'circle',
          itemWidth: 8,
          itemHeight: 8,
          lineHeight: 8,
          textStyle: {
            fontSize: '14',
            lineHeight: 14
          }
        },
        series: [
          {
            name: '',
            type: 'pie',
            radius: ['50%', '80%'],
            center: ['30%', '50%'],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: 'center',
              formatter: `{value|{c}}\n{name|总收费\n（万元）}`,
              rich: {
                value: {
                  lineHeight: 50,
                  fontSize: '22',
                  fontWeight: 'bold'
                },
                name: {
                  fontSize: '12',
                  color: 'rgba(102, 102, 102, 1)'
                }
              },
              emphasis: {
                show: true,
                textStyle: {
                  fontSize: '20',
                  fontWeight: 'bold'
                }
              }
            },
            emphasis: {
              label: {
                show: false,
                fontSize: '40',
                fontWeight: 'bold'
              }
            },
            labelLine: {
              show: false
            },
            data: this.showdata2
          }
        ]
      }

      this.$refs.publicecharts2.getOption(this.option2, 1)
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
    // this.getWidgetBhkchgPeTypeCount()
    this.getWidgetBhkchgPeTypeCount2()
  }
}
</script>

<style lang="less" scoped>
.proportionof-variousmedicalexaminationfees-index {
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
    &-choosedate {
      span {
        padding: 4px 0;
        margin-left: 12px;
        font-size: 16px;
        font-weight: 400;
        line-height: 16px;
        color: rgba(79, 83, 115, 1);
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
