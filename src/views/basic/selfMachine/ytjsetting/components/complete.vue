<template>
  <div class="complete-home-index">
    <i class="iconfont icon_td-msgsuccess-F iconstyle"></i>
    <span class="complete">配置完成</span>
    <!-- <div class="btnlist">
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="toHome">跳转首页</el-button>
      <el-button class="ms-button ms-button-secondary-28" @click="reset">重新配置</el-button>
    </div>
    <p class="fontcontainer">
      稍后你也可点击
      <span>“基础配置”</span>
      前往后台系统，在
      <span>”首页门户基础配置”</span>
      中进行配置
    </p> -->
  </div>
</template>

<script>
export default {
  name: 'completeHomeIndex',
  // 定义属性
  data() {
    return {}
  },
  // 方法集合
  methods: {
    // 跳转到首页
    toHome() {
      this.$msSystem.windowTop()['backHome']('home')
    },
    // 重新配置
    reset() {
      this.$emit('resetconfigure')
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},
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
.complete-home-index {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  .iconstyle {
    font-size: 90px;
    color: rgba(105, 171, 71, 1);
  }
  .complete {
    padding: 12px 0 30px;
    font-size: 18px;
    font-weight: 700;
    color: rgba(112, 112, 112, 1);
  }
  .btnlist {
    display: flex;
    justify-content: center;
  }
  .fontcontainer {
    padding-top: 30px;
    font-size: 14px;
    font-weight: 400;
    color: rgba(119, 127, 137, 1);
    span {
      color: rgba(85, 116, 223, 1);
      // cursor: pointer;
    }
  }
}
</style>
