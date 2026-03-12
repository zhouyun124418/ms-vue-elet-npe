<template>
  <!-- 财务人员收费减免情况 -->
  <div class="proportionof-chargereduction-index">
    <div class="proportionof-chargereduction-index-title">
      <img src="@/assets/images/home/rectangle.svg" draggable="false" />
      <div class="proportionof-chargereduction-index-title-left">收费减免情况（万元）</div>
      <div class="proportionof-chargereduction-index-title-choosedate">
        <span :class="currentchoose == item.id ? 'active' : ''" v-for="item in dateList" :key="item.id" @click="choosedate(item.id)">{{ item.title }}</span>
      </div>
    </div>
    <div class="proportionof-chargereduction-index-content">
      <PublicEcharts ref="publicecharts" id="chargereduction"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import PublicEcharts from '../publicecharts/Index'
import BigNumber from 'bignumber.js'
export default {
  name: 'ProportionOfChargereduction',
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
      statisticsType: 2,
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
        data.peTypeCountList.forEach(obj => {
          this.count += +obj.chgAmo
          switch (obj.peType) {
            case 1:
              this.setshowdata(obj.chgAmo, '从业体检  ', 'rgba(100, 148, 236, 1)')
              break
            case 2:
              this.setshowdata(obj.chgAmo, '招工体检  ', 'rgba(165, 214, 63, 1)')
              break
            case 3:
              this.setshowdata(obj.chgAmo, '职业体检  ', 'rgba(40, 212, 180, 1)')
              break
            case 4:
              this.setshowdata(obj.chgAmo, '放射体检  ', 'rgba(150, 76, 224, 1)')
              break
            case 5:
              this.setshowdata(obj.chgAmo, '公卫体检  ', 'rgba(255, 197, 61, 1)')
              break
            case 6:
              this.setshowdata(obj.chgAmo, '福利体检  ', 'rgba(247, 104, 123, 1)')
              break
          }
        })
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
          text: [`{value|${new BigNumber(this.count).toFormat(2)}}\n{name|减免金额}`].join(''),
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
        backgroundColor: 'white',
        color: this.colorList,
        legend: {
          orient: 'vertical',
          top: '10%',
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
              formatter: `{value|{c}}\n{name|减免金额}`,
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
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {}, // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.proportionof-chargereduction-index {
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
