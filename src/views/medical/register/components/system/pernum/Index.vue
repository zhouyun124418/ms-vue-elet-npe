<template>
  <!-- 登记人数 -->
  <div class="register-pernum-index-flex">
    <!-- 共登记人数 -->
    <div class="register-pernum-index-box">
      <span class="register-pernum-index-today">【今日】</span>
      共登记：
      <span class="register-pernum-index-remark">{{ msForm.allCount }}人</span>
    </div>
    <!-- 本机登记人数 -->
    <div class="register-pernum-index-box">
      本机登记：
      <span class="register-pernum-index-remark">{{ msForm.localCount }}人</span>
    </div>
    <el-divider class="register-pernum-index-divider" direction="vertical"></el-divider>
    <!-- 预约人数 -->
    <div class="register-pernum-index-box">
      预约：
      <span class="register-pernum-index-remark">{{ msForm.subscribeCount }}人</span>
    </div>
    <!-- 预约未登记人数 -->
    <div class="register-pernum-index-box">
      预约未登记：
      <span class="register-pernum-index-remark">{{ msForm.subsNotRegisCount }}人</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RegisterPernumIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      msForm: {
        allCount: 0,
        localCount: 0,
        subscribeCount: 0,
        subsNotRegisCount: 0
      }
    }
  },
  created() {},
  mounted() {
    this.getTodayWorkLoad()
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  methods: {
    // 获取登记人数
    getTodayWorkLoad() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getTodayWorkLoad-1', {}, true, true, this.getTodayWorkLoadSuccess, this.error)
    },
    // 获取登记人数成功
    getTodayWorkLoadSuccess(data) {
      if (data.type === '00') {
        this.msForm.allCount = data.allCount
        this.msForm.localCount = data.localCount
        // 预约人数、预约登记人数、预约未登记人数
        this.msForm.subscribeCount = data.subscribeCount || 0
        this.msForm.subsAndRegisCount = data.subsAndRegisCount || 0
        this.msForm.subsNotRegisCount = Number(this.msForm.subscribeCount) - Number(this.msForm.subsAndRegisCount)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 父组件调用，刷新
    setRefresh() {
      // 获取登记人数
      this.getTodayWorkLoad()
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.register-pernum-index {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-left: 12px;
  font-size: 12px;
  color: #202937;
  &-flex {
    display: -webkit-box;
  }
  &-box {
    margin-right: 12px;
    &:nth-of-type(2) {
      margin-right: 0;
    }
    &:last-of-type {
      margin-right: 0;
    }
  }
  &-today {
    font-weight: bold;
  }
  &-divider {
    width: 2px !important;
    margin: 0 12px !important;
    background: #c6cfde !important;
  }
  &-remark {
    font-size: 12px;
    font-weight: bold;
    color: #22548c;
  }
}
</style>

<style lang="less"></style>
