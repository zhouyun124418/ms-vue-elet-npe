<template>
  <!-- 业务概况公用组件 -->
  <div class="public-businessoverview-index">
    <div class="public-businessoverview-index-head">
      <img src="@/assets/images/home/rectangle.svg" draggable="false" />
      <span class="public-businessoverview-index-head-title">{{ titleName }}</span>
      <div class="public-businessoverview-index-head-choosedate" v-if="statisticsType < 6">
        <span :class="currentchoose == item.id ? 'active' : ''" v-for="item in dateList" :key="item.id" @click="choosedate(item.id)">{{ item.title }}</span>
      </div>
    </div>
    <div class="public-businessoverview-index-content">
      <div class="public-businessoverview-index-content-container" :style="{ backgroundImage: 'url(' + item.imgUrl + ')' }" :class="{ 'public-businessoverview-index-content-pointer': statisticsType > 5, 'public-businessoverview-index-content-other': item.id == 5 }" v-for="item in showList" :key="item.id" @click.stop="skipReview(item)">
        <!-- <img v-show="item.bhkCount !== undefined" :src="item.imgUrl" style="padding:0 6px 10px;" /> -->
        <div v-show="item.bhkCount !== undefined" :class="item.id !== 5 ? 'public-businessoverview-index-content-container-detail' : 'public-businessoverview-index-content-container-detailother'">
          <div>
            {{ item.bhkCount }}
            <span>人</span>
          </div>
          <el-tooltip :content="item.title" placement="top-start" :disabled="item.id == 5 || item.title.length < 6">
            <div style="padding-left:6px;">{{ item.id !== 5 ? showtitle(item.title) : item.title }}</div>
          </el-tooltip>
        </div>
        <el-progress v-if="item.id == 5 && item.bhkCount !== undefined && !isNaN(parseInt(percentage))" class="public-businessoverview-index-content-container-progress" :percentage="percentage" :format="format" :color="colors"></el-progress>
      </div>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'

export default {
  name: 'PublicBusinessoverview',
  props: {
    titleName: {
      type: String,
      default: '业务概况'
    },
    statisticsType: {
      type: Number
    },
    showCardList: {
      type: Array,
      default: () => []
    }
  },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      peTypeList: [],
      dateList: [
        { id: 1, title: '今日' },
        { id: 2, title: '本月' },
        { id: 3, title: '本年' }
      ],
      currentchoose: 1,
      sourceList: [
        { id: 0, imgUrl: require('@/assets/images/home/businessoverview/bg_01.svg'), bhkCount: 0, title: '' },
        { id: 1, imgUrl: require('@/assets/images/home/businessoverview/bg_02.svg'), bhkCount: 0, title: '职业体检' },
        { id: 2, imgUrl: require('@/assets/images/home/businessoverview/bg_03.svg'), bhkCount: 0, title: '放射体检' },
        { id: 3, imgUrl: require('@/assets/images/home/businessoverview/bg_04.svg'), bhkCount: 0, title: '福利体检' },
        { id: 4, imgUrl: require('@/assets/images/home/businessoverview/bg_05.svg'), bhkCount: 0, title: '公卫体检' },
        { id: 5, imgUrl: require('@/assets/images/home/businessoverview/bg_06.svg'), bhkCount: 0, title: '' },
        { id: 6, imgUrl: require('@/assets/images/home/businessoverview/bg_07.svg'), bhkCount: 0, title: '从业体检' },
        { id: 7, imgUrl: require('@/assets/images/home/businessoverview/bg_10.svg'), bhkCount: 0, title: '' },
        { id: 8, imgUrl: require('@/assets/images/home/businessoverview/bg_09.svg'), bhkCount: 0, title: '' },
        { id: 9, imgUrl: require('@/assets/images/home/businessoverview/bg_08.svg'), bhkCount: 0, title: '招工体检' }
      ],
      showList: [],
      colors: [
        { color: 'rgba(255, 193, 79, 1)', percentage: 50 },
        { color: 'rgba(250, 151, 30, 1)', percentage: 50 }
      ],
      percentage: 1,
      rcdDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
      rcdDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
    }
  },
  // 方法集合
  methods: {
    choosedate(id) {
      this.currentchoose = id
      if (this.currentchoose == 1) {
        this.rcdDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
        this.rcdDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      } else if (this.currentchoose == 2) {
        this.rcdDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY-MM') + '-01'
        this.rcdDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      } else {
        this.rcdDateStart = this.$msSystem.formatDate(Date.now(), 'YYYY') + '-01-01'
        this.rcdDateEnd = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      }
      this.getWidgetBhkPeTypeCount()
    },
    format(percentage) {
      return ''
    },
    // 体检类型组件查询
    getWidgetBhkPeTypeCount() {
      const params = { statisticsType: this.statisticsType, rcdDateStart: this.rcdDateStart, rcdDateEnd: this.rcdDateEnd }
      this.$msSystem.get(this.api + '/npe/getWidgetBhkPeTypeCount-1', params, true, true, this.getWidgetBhkPeTypeCountSuccess, this.onError)
    },
    getWidgetBhkPeTypeCountSuccess(data) {
      if (data.type === '00') {
        this.showList = []
        if (this.statisticsType == 1 || this.statisticsType == 2 || this.statisticsType == 5) {
          this.showCardList.forEach((obj, index) => {
            this.sourceList[obj.id].title = obj.title
            if (obj.id == 0) {
              if (this.statisticsType == 5) {
                this.sourceList[obj.id].bhkCount = data.otherData.completeBhkCount || 0
              } else {
                this.sourceList[obj.id].bhkCount = data.bhkCount || 0
              }
            } else if (obj.id == 5) {
              this.sourceList[obj.id].bhkCount = (data.otherData?.bebhkCheckCount || 0) + '/' + (data.otherData?.bebhkCount || 0)
              this.percentage = ((data.otherData?.bebhkCheckCount || 0) / (data.otherData?.bebhkCount || 1)) * 100
            } else if (obj.id == 7) {
              this.sourceList[obj.id].bhkCount = data.otherData?.reduceCount
            } else if (obj.id == 8) {
              this.sourceList[obj.id].bhkCount = data.otherData?.needPayCount
            } else {
              const arr = data.peTypeCountList?.filter(item => {
                return item.peType == obj.peType
              })
              this.sourceList[obj.id].bhkCount = arr[0]?.bhkCount
            }
            this.showList.push(this.sourceList[obj.id])
          })
        }
        if (this.statisticsType == 3) {
          // 检查人数
          const arr1 = []
          // 待检查人数
          const arr2 = []
          let sign = 1
          arr1.push({ title: '检查人数', bhkCount: data.otherData.examCount, imgUrl: require('@/assets/images/home/businessoverview/bg_01.svg') })
          arr2.push({ title: '待检查人数', bhkCount: data.otherData.noExamCount, imgUrl: require('@/assets/images/home/businessoverview/bg_01.svg') })
          data.deptCountList.forEach((obj, index) => {
            if (sign >= 5) {
              sign = 1
            }
            sign += 1
            arr1.push({ title: obj.deptName, bhkCount: obj.bhkCount, imgUrl: require(`@/assets/images/home/businessoverview/bg_0${sign}.svg`) })
            arr2.push({ title: obj.deptName, bhkCount: obj.bhkCount2, imgUrl: require(`@/assets/images/home/businessoverview/bg_0${sign}.svg`) })
          })
          this.showList = [...arr1, ...arr2]
        }
        if (this.statisticsType == 4) {
          // 检查人数
          const arr1 = []
          // 待检查人数
          const arr2 = []
          let sign = 1
          arr1.push({ title: '主检数量', bhkCount: data.otherData.dgnCount, imgUrl: require('@/assets/images/home/businessoverview/bg_01.svg') })
          arr2.push({ title: '待主检数量', bhkCount: data.otherData.noDgnCount, imgUrl: require('@/assets/images/home/businessoverview/bg_01.svg') })
          data.peTypeCountList.forEach((obj, index) => {
            switch (obj.peType) {
              case 1:
                sign = 7
                break
              case 2:
                sign = 8
                break
              case 3:
                sign = 2
                break
              case 4:
                sign = 3
                break
              case 5:
                sign = 5
                break
              case 6:
                sign = 4
                break
            }

            const peTypeObj = this.peTypeList.filter(item => {
              return item.key == obj.peType
            })
            if (peTypeObj.length > 0) {
              arr1.push({ title: peTypeObj[0].value, bhkCount: obj.bhkCount, imgUrl: require(`@/assets/images/home/businessoverview/bg_0${sign}.svg`) })
              arr2.push({ title: peTypeObj[0].value, bhkCount: obj.bhkCount2, imgUrl: require(`@/assets/images/home/businessoverview/bg_0${sign}.svg`) })
            }
          })
          this.showList = [...arr1, ...arr2]
        }
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 延期提醒
    getWidgetDelayPeTypeCount() {
      if (!this.users?.fkByUnitId?.uid) return
      this.$msSystem.get(this.api + '/npe/getBhkDelayCount-1', { insUnitUid: this.users?.fkByUnitId?.uid }, true, true, this.getWidgetDelayPeTypeCountSuccess, this.onError)
    },
    getWidgetDelayPeTypeCountSuccess(data) {
      if (data.type === '00') {
        this.showList = []
        this.showCardList.forEach(obj => {
          this.sourceList[obj.id].title = obj.title
          if (obj.id == 5) {
            this.sourceList[obj.id].bhkCount = (data.delayAllCount || 0) + '/' + (data.overTimeCount || 0)
            const percent = ((data.delayAllCount || 0) / (data.overTimeCount || 1)) * 100
            this.percentage = percent > 100 ? 100 : percent
            this.showList.push(this.sourceList[obj.id])
          } else {
            for (const [key, value] of Object.entries(data.peTypeMap)) {
              if (key == obj.peType) {
                this.sourceList[obj.id].bhkCount = value.delayCount + '/' + value.overTimePeTypeCount
              }
            }
          }
          const idx = this.peTypeList.findIndex(e => e.key == obj.peType && obj.id !== 5)
          if (idx !== -1) {
            this.showList.push(this.sourceList[obj.id])
          }
        })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 复检提醒
    getWidgetRecheckPeTypeCount() {
      if (!this.users?.fkByUnitId?.uid) return
      this.$msSystem.get(this.api + '/npe/getBhkRhkCount-1', { insUnitUid: this.users?.fkByUnitId?.uid }, true, true, this.getWidgetRecheckPeTypeCountSuccess, this.onError)
    },
    getWidgetRecheckPeTypeCountSuccess(data) {
      if (data.type === '00') {
        this.showList = []
        this.showCardList.forEach(obj => {
          this.sourceList[obj.id].title = obj.title
          if (obj.id == 5) {
            this.sourceList[obj.id].bhkCount = (data.rhkAllCount || 0) + '/' + (data.overTimeCount || 0)
            const percent = ((data.rhkAllCount || 0) / (data.overTimeCount || 1)) * 100
            this.percentage = percent > 100 ? 100 : percent
            this.showList.push(this.sourceList[obj.id])
          } else {
            for (const [key, value] of Object.entries(data.peTypeMap)) {
              if (key == obj.peType) {
                this.sourceList[obj.id].bhkCount = value.rhkCount + '/' + value.overTimePeTypeCount
              }
            }
          }
          const idx = this.peTypeList.findIndex(e => e.key == obj.peType && obj.id !== 5)
          if (idx !== -1) {
            this.showList.push(this.sourceList[obj.id])
          }
        })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 延期|复检提醒跳转到模块
    skipReview(item) {
      if (this.statisticsType < 6) return
      const menuCode = this.statisticsType === 6 ? 'a05d0fd3a8923c11' : '08c34729f6317841'
      this.$msSystem.windowTop()['menuOpen'](menuCode)
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    showtitle() {
      return title => {
        if (title.length > 6) {
          title = title.substring(0, 6) + '...'
        }
        return title
      }
    }
  },
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    Tools.peTypeList(this, data => {
      this.peTypeList = data
      if (this.statisticsType < 6) return this.getWidgetBhkPeTypeCount()
      // 延期提醒
      if (this.statisticsType === 6) return this.getWidgetDelayPeTypeCount()
      // 复检提醒
      if (this.statisticsType === 7) return this.getWidgetRecheckPeTypeCount()
    })
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
/deep/.el-progress-bar {
  min-width: 180px;
}
/deep/.el-progress-bar__inner {
  height: 8px !important;
}
.public-businessoverview-index {
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4);
  &-head {
    display: flex;
    align-items: center;
    padding: 20px;
    &-title {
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
    display: flex;
    padding: 0 0 12px 24px;
    overflow: auto;
    &-container {
      position: relative;
      box-sizing: border-box;
      display: flex;
      min-width: 140px;
      padding: 12px 12px 8px;
      margin-right: 12px;
      white-space: nowrap;
      background-repeat: no-repeat;
      background-size: cover;
      border-radius: 10px;
      &-detail {
        color: rgba(255, 255, 255, 1);
        div:nth-of-type(1) {
          font-size: 26px;
          font-weight: 700;
          line-height: 20px;
          span {
            font-size: 14px;
            font-weight: 400;
            line-height: 14px;
          }
        }
        div:nth-of-type(2) {
          padding-top: 8px;
          font-size: 14px;
          font-weight: 400;
          line-height: 14px;
        }
      }
      &-detailother {
        display: flex;
        color: rgba(255, 255, 255, 1);
        div:nth-of-type(1) {
          padding-bottom: 7px;
          font-size: 26px;
          font-weight: 700;
          line-height: 20px;
          span {
            font-size: 14px;
            font-weight: 400;
            line-height: 14px;
          }
        }
        div:nth-of-type(2) {
          padding-top: 8px;
          padding-left: 8px;
          font-size: 14px;
          font-weight: 400;
          line-height: 14px;
        }
      }
      &-progress {
        position: absolute;
        top: 40px;
        left: 12px;
        width: 100%;
      }
    }
    &-other {
      width: 100% !important;
      min-width: auto;
      max-width: 300px;
    }
    &-pointer {
      cursor: pointer;
    }
  }
}
</style>
