<template>
  <!-- 财务人员各类体检收费占比 -->
  <div class="proportionof-variousmedicalexaminationfees-index">
    <div class="proportionof-variousmedicalexaminationfees-index-title">
      <img src="@/assets/images/home/rectangle.svg" draggable="false" />
      <div class="proportionof-variousmedicalexaminationfees-index-title-left">收费统计（万元）</div>
      <div class="proportionof-variousmedicalexaminationfees-index-title-choosedate">
        <span :class="currentchoose == item.id ? 'active' : ''" v-for="item in dateList" :key="item.id" @click="choosedate(item.id)">{{ item.title }}</span>
      </div>
    </div>
    <div class="proportionof-variousmedicalexaminationfees-index-content">
      <PublicEcharts ref="publicecharts" id="variousmedicalexaminationfees"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import PublicEcharts from '../publicecharts/Index'
import BigNumber from 'bignumber.js'
export default {
  name: 'FinancialStaffCharge',
  components: { PublicEcharts },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      dateList: [
        { id: 2, title: '今日' },
        { id: 3, title: '本月' }
      ],
      currentchoose: 2,
      statisticsType: 2,
      rcdDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
      rcdDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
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
    choosedate(id) {
      this.currentchoose = id
      if (this.currentchoose == 2) {
        this.rcdDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
        this.rcdDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      } else {
        this.rcdDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM') + '-01'
        this.rcdDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
        // this.rcdDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY') + '-01-01'
        // this.rcdDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      }
      this.getWidgetBhkchgPeTypeCount()
    },
    // 体检类型组件查询
    getWidgetBhkchgPeTypeCount() {
      const params = { statisticsType: this.statisticsType, rcdDateStart: this.rcdDateStart, rcdDateEnd: this.rcdDateEnd, assemblyType: 5 }
      this.$msSystem.get(this.api + '/npe/getInitBhkPeTypeCount-1', params, true, true, this.getWidgetBhkchgPeTypeCountSuccess, this.onError)
    },
    getWidgetBhkchgPeTypeCountSuccess(data) {
      this.showdata = []
      this.colorList = []
      this.count = 0
      if (data.type === '00') {
        data.peTypeCountList.forEach(obj => {
          // this.count += +obj.bhkCount
          switch (obj.peType) {
            case 1:
              this.setshowdata(obj.bhkCount, '从业体检  ', 'rgba(100, 148, 236, 1)')
              break
            case 2:
              this.setshowdata(obj.bhkCount, '招工体检  ', 'rgba(165, 214, 63, 1)')
              break
            case 3:
              this.setshowdata(obj.bhkCount, '职业体检  ', 'rgba(40, 212, 180, 1)')
              break
            case 4:
              this.setshowdata(obj.bhkCount, '放射体检  ', 'rgba(150, 76, 224, 1)')
              break
            case 5:
              this.setshowdata(obj.bhkCount, '公卫体检  ', 'rgba(255, 197, 61, 1)')
              break
            case 6:
              this.setshowdata(obj.bhkCount, '福利体检  ', 'rgba(247, 104, 123, 1)')
              break
          }
        })
        this.count = new BigNumber(data.allChgPrice).toFormat(2)
        this.showhistogram()
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    setshowdata(value, nameStr, color) {
      this.showdata.push({
        value,
        name: nameStr + value
      })
      this.colorList.push(color)
    },
    showhistogram() {
      this.option = {
        title: {
          text: [`{value|${new BigNumber(this.count).toFormat(2)}}\n{name|总收费\n（万元）}`].join(''),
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
        color: this.colorList,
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
            data: this.showdata
          }
        ]
      }

      this.$refs.publicecharts.getOption(this.option, 1)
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
    this.getWidgetBhkchgPeTypeCount()
    // this.getWidgetBhkchgPeTypeCount2()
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
