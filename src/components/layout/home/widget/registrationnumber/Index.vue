<template>
  <!-- 登记数字 -->
  <div class="registration-number-index">
    <div class="registration-number-index-container">
      <span class="registration-number-index-container-title">预约数/预约登记数</span>
      <div class="registration-number-index-container-content">
        <img src="@/assets/images/home/appointments_number.svg" draggable="false" />
        <div class="registration-number-index-container-content-number">
          <span>{{ bebhkCount }}/{{ bebhkCheckCount }}</span>
          <span>人</span>
        </div>
      </div>
    </div>

    <div class="registration-number-index-container">
      <span class="registration-number-index-container-title">登记数</span>
      <div class="registration-number-index-container-content">
        <img src="@/assets/images/home/registrations_number.svg" draggable="false" />
        <div class="registration-number-index-container-content-number">
          <span>{{ bhkCount }}</span>
          <span>人</span>
        </div>
      </div>
    </div>

    <div class="registration-number-index-container">
      <span class="registration-number-index-container-title">完成体检数</span>
      <div class="registration-number-index-container-content">
        <img src="@/assets/images/home/completed_number.svg" draggable="false" />
        <div class="registration-number-index-container-content-number">
          <span>{{ bhkCompleteCount }}</span>
          <span>人</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RegistrationNumber',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      bebhkCount: null,
      bebhkCheckCount: null,
      bhkCount: null,
      bhkCompleteCount: null,
    }
  },
  // 方法集合
  methods: {
    getData() {
      let time = this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
      let obj = {
        rcdDateStart: time,
        rcdDateEnd: time,
      }
      this.$msSystem.get(this.api + '/npe/getWidgetBhkCount-1', obj, true, true, this.success, this.onError)
    },
    success(data) {
      if (data.type === '00') {
        let { bebhkCount, bebhkCheckCount, bhkCount, bhkCompleteCount } = data
        this.bebhkCount = bebhkCount
        this.bebhkCheckCount = bebhkCheckCount
        this.bhkCount = bhkCount
        this.bhkCompleteCount = bhkCompleteCount
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.getData()
  },
}
</script>

<style lang="less" scoped>
.registration-number-index {
  display: flex;
  justify-content: space-around;
  align-items: center;
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4);
  &-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    &-title {
      font-size: 16px;
      font-weight: 400;
      line-height: 16px;
      color: rgba(79, 83, 115, 1);
    }
    &-content {
      margin-top: 8px;
      display: flex;
      align-items: center;
      &-number {
        span:nth-of-type(1) {
          font-size: 22px;
          font-weight: 500;
          line-height: 22px;
          color: rgba(79, 83, 115, 1);
        }
        span:nth-of-type(2) {
          font-size: 14px;
          font-weight: 400;
          line-height: 14px;
          color: rgba(79, 83, 115, 1);
        }
      }
    }
  }
}
</style>
