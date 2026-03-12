<template>
  <!-- 体检登记人员业务概况 -->
  <div class="recheck-warn-info-index">
    <PublicBusinessoverview titleName="复检提醒" :statisticsType="7" :showCardList="showCardList"></PublicBusinessoverview>
  </div>
</template>

<script>
import PublicBusinessoverview from '../publicbusinessoverview/Index'
export default {
  name: 'Recheckwarninfo',
  // 定义属性
  data() {
    return {
      showCardList: [
        { id: 1, title: '职业体检', peType: 3 },
        { id: 2, title: '放射体检', peType: 4 },
        { id: 3, title: '福利体检', peType: 6 },
        { id: 4, title: '公卫体检', peType: 5 },
        { id: 6, title: '从业体检', peType: 1 },
        { id: 9, title: '招工体检', peType: 2 },
        { id: 5, title: '复检数/复检超期数' }
      ]
    }
  },
  components: {
    PublicBusinessoverview
  },
  // 方法集合
  methods: {},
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
.physicalexamination-businessoverview-index {
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0 1px 8px 0 rgba(182, 182, 182, 0.4);
}
</style>
