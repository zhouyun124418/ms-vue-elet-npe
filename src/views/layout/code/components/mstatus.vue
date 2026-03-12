<template>
  <div class="status">
    <div class="circle" :style="{ background: color }"></div>
    <div class="value">
      {{ value }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'Msstatus',
  // 定义属性
  props: {
    color: {},
    value: {},
  },
  data() {
    return {}
  },
  // 方法集合
  methods: {},
  components: {},
}
</script>

<style lang="less" scoped>
.status {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  .circle {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .value {
    padding: 0 5px;
  }
}
</style>
