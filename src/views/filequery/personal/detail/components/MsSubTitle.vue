<template>
  <div class="ms-sub-title">
    <div class="ms-sub-title-left">
      <span class="ms-sub-title-left-content">{{ title }}</span>
      <slot name="left"></slot>
    </div>
    <slot name="right"></slot>
    <div class="ms-sub-title-line">
      <div class="ms-sub-title-line-c"></div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'MsSubTitle',
  components: {},
  props: {
    title: {
      type: String,
      default: '',
    },
  },
  data() {
    return {}
  },
}
</script>

<style lang="less" scoped>
.ms-sub-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 54px;
  position: relative;
  &-left {
    height: 100%;
    display: flex;
    align-items: center;
    &-content {
      font-size: 16px;
      font-weight: 700;
      letter-spacing: 0px;
    }
  }
  &-line {
    position: absolute;
    width: 100%;
    height: 1px;
    background: rgba(204, 211, 235, 1);
    bottom: 0;
    &-c {
      width: 25px;
      height: 4px;
      position: absolute;
      background: rgba(85, 116, 223, 1);
      top: -2px;
    }
  }
}
</style>
