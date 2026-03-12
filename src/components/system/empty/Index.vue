<template>
  <!-- 空状态 -->
  <div class="empty-index">
    <div :class="type === 1 ? 'empty-index-img-1' : 'empty-index-img-2'" :style="type === 1 ? tableSvg : searchSvg" draggable="false" />
    <div class="empty-index-text">{{ type === 1 ? '暂无检索结果' : '暂无数据' }}</div>
  </div>
</template>

<script>
export default {
  name: 'EmptyIndex',
  props: {
    type: { type: Number, required: false, default: 1 },
  },
  data() {
    return {}
  },
  created() {},
  watch: {},
  mounted() {},
  computed: {
    tableSvg() {
      return `background: url(${require('@/assets/ico/ic_wujiansuojieguo.svg')}) center center no-repeat`
    },
    searchSvg() {
      return `background: url(${require('@/assets/ico/ic_wushuju.svg')}) center center no-repeat`
    },
  },
  methods: {},
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.empty-index {
  width: 100% !important;
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  align-items: center !important;
  user-select: none !important;
  &-img-1 {
    width: 130px !important;
    height: 108px !important;
  }
  &-img-2 {
    width: 100px !important;
    height: 105px !important;
  }
  &-text {
    line-height: 18px !important;
    font-size: 12px !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-weight: 400 !important;
    margin-top: 8px !important;
    text-align: center !important;
    color: #5e7793 !important;
  }
}
</style>

<style lang="less"></style>
