<template>
  <div class="calendar-index">
    <el-calendar :first-day-of-week="7" v-model="date">
      <template slot="dateCell" slot-scope="{ date, data }">
        <el-tooltip :content="isShowDot(data.day) && isShowDot(data.day).bebhkCount" placement="top" :disabled="isShowDot(data.day) && !isShowDot(data.day).isshow">
          <div slot="content">{{ isShowDot(data.day) && isShowDot(data.day).bebhkCount }}</div>
          <p class="datestyle" :class="{ 'is-selected': data.isSelected }">
            <span>
              {{ currentday(data.day) }}
            </span>
            <span class="circle" :class="{ dot: isShowDot(data.day) && isShowDot(data.day).isshow }"></span>
          </p>
        </el-tooltip>
      </template>
    </el-calendar>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'

export default {
  name: 'Calendar',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      date: new Date(),
      // month: '',
      bebhkDateCountList: [],
      peTypeList: [],
    }
  },
  // 方法集合
  methods: {
    isShowDot(day) {
      let arr = this.bebhkDateCountList?.filter(obj => {
        return obj.appoPeDate.indexOf(day) !== -1
      })

      if (arr[0]?.bebhkCount > 0) {
        let str = '预约数量:' + (arr[0].bebhkCount || 0) + '\n'
        this.peTypeList.forEach(obj => {
          if (obj.key == 1) {
            str += obj.value + ':' + (arr[0].bebhkCount1 || 0) + '\n'
          }
          if (obj.key == 2) {
            str += obj.value + ':' + (arr[0].bebhkCount2 || 0) + '\n'
          }
          if (obj.key == 3) {
            str += obj.value + ':' + (arr[0].bebhkCount3 || 0) + '\n'
          }
          if (obj.key == 4) {
            str += obj.value + ':' + (arr[0].bebhkCount4 || 0) + '\n'
          }
          if (obj.key == 5) {
            str += obj.value + ':' + (arr[0].bebhkCount5 || 0) + '\n'
          }
          if (obj.key == 6) {
            str += obj.value + ':' + (arr[0].bebhkCount6 || 0)
          }
        })
        return { isshow: true, bebhkCount: str }
      } else {
        return { isshow: false }
      }
    },
    // 预约日历组件查询
    getWidgetBebhkDateCount() {
      let params = {
        appoPeDateStart: this.dateList[0],
        appoPeDateEnd: this.dateList[this.dateList.length - 1],
      }
      this.$msSystem.get(this.api + '/npe/getWidgetBebhkDateCount-1', params, true, true, this.getWidgetBebhkDateCountSuccess, this.onError)
    },
    getWidgetBebhkDateCountSuccess(data) {
      if (data.type === '00') {
        this.bebhkDateCountList = data.bebhkDateCountList
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    currentday() {
      return day => {
        this.dateList.push(day)
        return day
          .split('-')
          .slice(2)
          .join('')
          .replace(/\b(0+)/gi, '')
      }
    },
  },
  // 监控data中的数据变化
  watch: {
    date: {
      handler(val) {
        let dateArr = this.$msSystem.formatDate(val, 'YYYY-MM-DD HH:mm:ss').split('-')
        let str = `${dateArr[0]} ${dateArr[1]} <span style="display:inline-block;height:12px;line-height:12px;font-family:'Harmony Regular';font-size:12px;color:rgba(61, 61, 61, 1);font-weight:400;">月</span>`
        let node = document.getElementsByClassName('el-calendar__title')[0]
        if (node) {
          node.innerHTML = str
        }
        // this.month = dateArr[1]
        this.dateList = []
        this.$nextTick(() => {
          if (this.dateList?.length > 0) {
            this.getWidgetBebhkDateCount()
          }
        })
      },
      immediate: true,
    },
    month: {
      // handler(newV) {
      //   this.dateList = []
      // },
      // immediate: true,
    },
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    // this.getWidgetBebhkDateCount()
    let dateArr = this.$msSystem.formatDate(this.date, 'YYYY-MM-DD HH:mm:ss').split('-')
    let str = `${dateArr[0]} ${dateArr[1]} <span style="display:inline-block;height:12px;line-height:12px;font-family:'Harmony Regular';font-size:12px;color:rgba(61, 61, 61, 1);font-weight:400;">月</span>`
    let node = document.getElementsByClassName('el-calendar__title')[0]
    if (node) {
      node.innerHTML = str
    }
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
.calendar-index {
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4);
  .datestyle {
    // display: flex;
    // flex-direction: column;
    height: 30px;
    width: 30px;
    text-align: center;
    font-size: 16px;
    font-weight: 400;
    line-height: 30px;
    color: rgba(79, 83, 115, 1);
  }
  .is-selected {
    color: white;
    background-color: rgba(81, 143, 247, 1);
    border-radius: 5px;
  }
  .circle {
    float: left;
    position: relative;
    left: 12px;
    top: 23px;
    width: 6px;
    height: 6px;
    border-radius: 3px;
  }
  .dot {
    background: rgba(255, 195, 0, 1);
  }
  span {
    position: relative;
    left: -3px;
  }
}
/deep/div.el-calendar__title {
  font-size: 22px;
  font-weight: 400;
  line-height: 22px;
  color: rgba(61, 61, 61, 1);
}
// /deep/.el-calendar__button-group:before {
//   content: 'aaaaaaaaaaaa';
// }
/deep/.el-calendar-table:not(.is-range) td.next,
.el-calendar-table:not(.is-range) td.prev {
  .datestyle {
    color: rgba(164, 168, 185, 1) !important;
  }
}
/deep/.el-calendar__header {
  border-bottom: none !important;
}
/deep/.el-calendar-table .el-calendar-day {
  height: 30px;
  width: 30px;
  margin: 0 auto;
  padding: 0px !important;
}
/deep/.el-calendar-table thead th {
  padding-top: 0px;
  padding-bottom: 6px;
}
/deep/.el-calendar__body {
  padding: 0px !important;
}
/deep/.el-calendar-table td {
  border: none !important;
}
/deep/.el-calendar-table td.is-selected {
  background: white !important;
}
// /deep/.el-button-group::after,
// .el-button-group::before {
//   content: unset;
// }
/deep/.el-button-group > .el-button:first-child span,
/deep/.el-button-group > .el-button:last-child span {
  display: none;
}
/deep/.el-button-group > .el-button:not(:first-child):not(:last-child) {
  display: none;
}
/deep/.el-button-group > .el-button:first-child:before {
  font-family: 'iconfont';
  content: '\e620';
  color: rgba(57, 83, 179, 1);
  font-weight: 700;
}
/deep/.el-button-group > .el-button:last-child:before {
  font-family: 'iconfont';
  content: '\e621';
  color: rgba(57, 83, 179, 1);
  font-weight: 700;
}
/deep/.el-button {
  border: none !important;
}
/deep/button.el-button.el-button--plain.el-button--mini {
  width: 22px !important;
  height: 22px !important;
  padding: 0 !important;
  &:nth-of-type(1) {
    margin-right: 20px !important;
  }
}
</style>

<style lang="less">
// .el-tooltip__popper {
//   max-width: 140px !important;
// }
</style>
