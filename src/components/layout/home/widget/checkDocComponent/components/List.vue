<template>
  <!-- 业务概况公用组件 -->
  <div class="public-businessoverview-index" v-show="showList && showList.length > 0">
    <div class="public-businessoverview-index-head">
      <img src="@/assets/images/home/rectangle.svg" draggable="false" />
      <span class="public-businessoverview-index-head-title">{{ titleName }}</span>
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
            <div style="padding-left:6px;">{{ item.title }}</div>
          </el-tooltip>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'InspectionDocInfoIndex',
  props: {
    titleName: {
      type: String,
      default: '业务概况'
    },
    statisticsType: {
      type: Number
    },
    assemblyType: {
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
      showList: [
        // { id: 1, imgUrl: require('@/assets/images/home/businessoverview/bg_02.svg'), bhkCount: 0, title: '职业体检', peType: 3 },
        // { id: 2, imgUrl: require('@/assets/images/home/businessoverview/bg_03.svg'), bhkCount: 0, title: '放射体检', peType: 4 },
        // { id: 3, imgUrl: require('@/assets/images/home/businessoverview/bg_04.svg'), bhkCount: 0, title: '福利体检', peType: 6 },
        // { id: 4, imgUrl: require('@/assets/images/home/businessoverview/bg_05.svg'), bhkCount: 0, title: '公卫体检', peType: 5 },
        // { id: 6, imgUrl: require('@/assets/images/home/businessoverview/bg_07.svg'), bhkCount: 0, title: '从业体检', peType: 1 },
        // { id: 9, imgUrl: require('@/assets/images/home/businessoverview/bg_08.svg'), bhkCount: 0, title: '招工体检', peType: 2 }
      ],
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
    getData() {
      const data = {
        statisticsType: this.statisticsType,
        assemblyType: this.assemblyType
      }
      this.$msSystem.get(this.api + '/npe/getInitBhkPeTypeCount-1', data, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        const peTypeCountList = res.peTypeCountList
        // console.log(peTypeCountList, 'peTypeCountList')
        this.showList = []
        if (this.assemblyType == 3 || this.assemblyType == 4) {
          this.peTypeList = [
            { id: 1, imgUrl: require('@/assets/images/home/businessoverview/bg_02.svg'), bhkCount: 0, title: '职业体检', peType: 3 },
            { id: 2, imgUrl: require('@/assets/images/home/businessoverview/bg_03.svg'), bhkCount: 0, title: '放射体检', peType: 4 },
            { id: 3, imgUrl: require('@/assets/images/home/businessoverview/bg_04.svg'), bhkCount: 0, title: '福利体检', peType: 6 }
          ]
        } else {
          this.peTypeList = [
            { id: 1, imgUrl: require('@/assets/images/home/businessoverview/bg_02.svg'), bhkCount: 0, title: '职业体检', peType: 3 },
            { id: 2, imgUrl: require('@/assets/images/home/businessoverview/bg_03.svg'), bhkCount: 0, title: '放射体检', peType: 4 },
            { id: 3, imgUrl: require('@/assets/images/home/businessoverview/bg_04.svg'), bhkCount: 0, title: '福利体检', peType: 6 },
            { id: 4, imgUrl: require('@/assets/images/home/businessoverview/bg_05.svg'), bhkCount: 0, title: '公卫体检', peType: 5 },
            { id: 6, imgUrl: require('@/assets/images/home/businessoverview/bg_07.svg'), bhkCount: 0, title: '从业体检', peType: 1 },
            { id: 9, imgUrl: require('@/assets/images/home/businessoverview/bg_08.svg'), bhkCount: 0, title: '招工体检', peType: 2 }
          ]
        }
        this.peTypeList.forEach(item1 => {
          peTypeCountList.forEach(item2 => {
            if (item1.peType === item2.peType) {
              item1.bhkCount = item2.bhkCount
              this.showList.push(item1)
            }
          })
        })
      })
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    this.getData()
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    // this.getData()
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
