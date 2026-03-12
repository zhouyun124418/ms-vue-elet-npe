<template>
  <div class="table-block">
    <div class="table-block-tip">
      <i class="el-input__icon el-icon-arrow-down" :class="{ 'is-reverse': isOpen }" @click="isOpen = !isOpen"></i>
      <span>{{ title }}</span>
    </div>
    <div class="table-block-cont" v-show="isOpen">
      <slot></slot>
    </div>
    <div v-show="isOpen">
      <slot name="other"></slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TableBlock',
  components: {},
  props: {
    title: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      isOpen: false,
    }
  },
}
</script>

<style lang="less" scoped>
.table-block {
  border: 1px solid rgba(225, 229, 244, 1);
  &-tip {
    display: flex;
    align-items: center;
    height: 40px;
    padding-left: 30px;
    font-size: 14px;
    font-weight: 700;
    .el-input__icon {
      height: 50px;
      width: 25px;
      transform: rotate(90deg);
      transition: 250ms;
      cursor: pointer;
      &::before {
        content: '' !important;
        font-size: 15px !important;
        color: rgba(176, 191, 230, 1) !important;
      }
      &.is-reverse {
        transform: rotate(180deg);
      }
    }
  }
  &-cont {
    border-top: 1px solid rgba(225, 229, 244, 1);
  }
}
</style>
