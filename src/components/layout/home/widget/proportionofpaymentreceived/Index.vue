<template>
  <!-- 管理人员到款情况 -->
  <div class="proportionof-paymentreceived-index">
    <div class="proportionof-paymentreceived-index-title">
      <img src="@/assets/images/home/rectangle.svg" draggable="false" />
      <div class="proportionof-paymentreceived-index-title-left">后付费应收到到款情况（万元）</div>
      <div class="proportionof-paymentreceived-index-title-choosedate">
        <span :class="currentchoose == item.id ? 'active' : ''" v-for="item in dateList" :key="item.id" @click="choosedate(item.id)">{{ item.title }}</span>
      </div>
    </div>
    <div class="proportionof-paymentreceived-index-content">
      <PublicEcharts ref="publicecharts" id="paymentreceived"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import PublicEcharts from '../publicecharts/Index'
import BigNumber from 'bignumber.js'
export default {
  name: 'ProportionOfPaymentreceived',
  components: { PublicEcharts },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      dateList: [
        { id: 2, title: '本月' },
        { id: 3, title: '本年' },
      ],
      currentchoose: 2,
      statisticsType: 4,
      chgDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM') + '-01',
      chgDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
      showdata: [],
      colorList: [],
      count: 0,
    }
  },
  // 方法集合
  methods: {
    choosedate(id) {
      this.currentchoose = id
      if (this.currentchoose == 2) {
        this.chgDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM') + '-01'
        this.chgDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      } else {
        this.chgDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY') + '-01-01'
        this.chgDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      }
      this.getWidgetBhkchgPeTypeCount()
    },
    // 体检类型组件查询
    getWidgetBhkchgPeTypeCount() {
      let params = { statisticsType: this.statisticsType, chgDateStart: this.chgDateStart, chgDateEnd: this.chgDateEnd }
      this.$msSystem.get(this.api + '/npe/getWidgetBhkchgPeTypeCount-1', params, true, true, this.getWidgetBhkchgPeTypeCountSuccess, this.onError)
    },
    getWidgetBhkchgPeTypeCountSuccess(data) {
      this.showdata = []
      this.colorList = []
      this.count = 0
      if (data.type === '00') {
        this.setshowdata(data.noArrivalMoney, '未到款  ', 'rgba(150, 76, 224, 1)')
        this.setshowdata(data.arrivalMoney, '已到款  ', 'rgba(247, 104, 123, 1)')
        this.count = +data.noArrivalMoney + +data.arrivalMoney
        this.count = new BigNumber(this.count).toFormat(0)
        this.showhistogram()
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    setshowdata(value, nameStr, color) {
      this.showdata.push({
        value,
        name: nameStr + value,
      })
      this.colorList.push(color)
    },
    showhistogram() {
      this.option = {
        title: {
          text: [`{value|${new BigNumber(this.count).toFormat(2)}}\n{name|到款金额\n（万元）}`].join(''),
          x: 'center',
          y: 'center',
          left: '29.2%',
          textAlign: 'center',
          textStyle: {
            rich: {
              value: {
                fontSize: 22,
                fontWeight: 'bold',
                lineHeight: 50,
              },
              name: {
                fontSize: '12',
                color: 'rgba(102, 102, 102, 1)',
              },
            },
          },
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
            lineHeight: 14,
          },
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
                  fontWeight: 'bold',
                },
                name: {
                  fontSize: '12',
                  color: 'rgba(102, 102, 102, 1)',
                },
              },
              emphasis: {
                show: true,
                textStyle: {
                  fontSize: '20',
                  fontWeight: 'bold',
                },
              },
            },
            emphasis: {
              label: {
                show: false,
                fontSize: '40',
                fontWeight: 'bold',
              },
            },
            labelLine: {
              show: false,
            },
            data: this.showdata,
          },
        ],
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
    this.getWidgetBhkchgPeTypeCount()
  },
}
</script>

<style lang="less" scoped>
.proportionof-paymentreceived-index {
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
