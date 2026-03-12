<template>
  <!-- 科室检查医生业务概况 -->
  <div class="department-businessoverview-index">
    <PublicBusinessoverview :statisticsType="3" :showCardList="showCardList"></PublicBusinessoverview>
  </div>
</template>

<script>
import PublicBusinessoverview from '../publicbusinessoverview/Index'

export default {
  name: 'DepartmentBusinessoverview',
  components: { PublicBusinessoverview },
  // 定义属性
  data() {
    return {
      showCardList: [
        // { id: 0, title: '检查人数' },
        // { id: 1, title: '负责科室检查人数' },
        // { id: 2, title: '待检查人数' },
        // { id: 3, title: '各科室待检查人数' },
      ],
    }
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
  activated() {}, // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.department-businessoverview-index {
  width: 100%;
  height: 100%;
  background: white;
  box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4);
}
</style>
