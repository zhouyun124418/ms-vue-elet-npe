<template>
  <!-- 体检登记人员各类体检人员占比 -->
  <div class="proportionof-variousphysicalexaminationpersonnel-index">
    <div class="proportionof-variousphysicalexaminationpersonnel-index-title">
      <img src="@/assets/images/home/rectangle.svg" draggable="false" />
      <div class="proportionof-variousphysicalexaminationpersonnel-index-title-left">各类体检人员占比（人）</div>
      <div class="proportionof-variousphysicalexaminationpersonnel-index-title-choosedate">
        <span :class="currentchoose == item.id ? 'active' : ''" v-for="item in dateList" :key="item.id" @click="choosedate(item.id)">{{ item.title }}</span>
      </div>
    </div>
    <div class="proportionof-variousphysicalexaminationpersonnel-index-content">
      <PublicEcharts ref="publicecharts" id="variousphysicalexaminationpersonnel"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import PublicEcharts from '../publicecharts/Index'
import BigNumber from 'bignumber.js'

export default {
  name: 'ProportionOfVariousphysicalexaminationpersonnel',
  components: { PublicEcharts },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      option: {},
      dateList: [
        { id: 2, title: '本月' },
        { id: 3, title: '本年' },
      ],
      currentchoose: 2,
      statisticsType: 1,
      rcdDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM') + '-01',
      rcdDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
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
        this.rcdDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM') + '-01'
        this.rcdDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      } else {
        this.rcdDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY') + '-01-01'
        this.rcdDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      }
      this.getWidgetBhkPeTypeCount()
    },
    // 体检类型组件查询
    getWidgetBhkPeTypeCount() {
      let params = { statisticsType: this.statisticsType, rcdDateStart: this.rcdDateStart, rcdDateEnd: this.rcdDateEnd }
      this.$msSystem.get(this.api + '/npe/getWidgetBhkPeTypeCount-1', params, true, true, this.getWidgetBhkPeTypeCountSuccess, this.onError)
    },
    getWidgetBhkPeTypeCountSuccess(data) {
      this.showdata = []
      this.colorList = []
      this.count = 0
      if (data.type === '00') {
        data.peTypeCountList.forEach(obj => {
          this.count += obj.bhkCount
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
          text: `{value|${this.count}}\n{name|体检人数}`,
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
              formatter: `{value|{c}}\n{name|体检人数}`,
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
    this.getWidgetBhkPeTypeCount()
  },
}
</script>

<style lang="less" scoped>
.proportionof-variousphysicalexaminationpersonnel-index {
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4);
  display: flex;
  flex-direction: column;
  &-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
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
