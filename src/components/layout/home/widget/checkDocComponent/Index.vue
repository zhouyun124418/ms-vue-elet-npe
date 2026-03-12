<template>
  <!-- 体检登记人员业务概况 -->
  <div class="inspection-doc-info-index">
    <div>
      <List titleName="待主检人数" :statisticsType="4" :assemblyType="1"></List>
    </div>
    <div>
      <List titleName="已主检人数" :statisticsType="4" :assemblyType="2"></List>
    </div>
    <div>
      <List titleName="待主检审核人数" :statisticsType="4" :assemblyType="3"></List>
    </div>
    <div>
      <List titleName="已主检审核人数" :statisticsType="4" :assemblyType="4"></List>
    </div>
  </div>
</template>

<script>
import List from './components/List.vue'
export default {
  name: 'Delaywarninfo',
  // 定义属性
  data() {
    return {}
  },
  components: {
    List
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
.inspection-doc-info-index {
  & > div {
    padding-bottom: 10px;
  }
}
</style>
