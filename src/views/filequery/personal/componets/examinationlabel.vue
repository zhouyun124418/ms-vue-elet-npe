<template>
  <div class="examination-label-index">
    <div class="examination-label-index-background" :style="[setBackgroundColor, setDirection]"></div>
    <div class="examination-label-index-word" :style="[setPadding]">{{ examinationname }}</div>
  </div>
</template>

<script>
export default {
  name: 'ExaminationlabelIndex',
  // 定义属性
  data() {
    return {}
  },
  props: {
    // 颜色
    examinationcolor: {
      type: Number,
      default: 1,
    },
    // 名称
    examinationname: {
      type: String,
      default: '',
    },
    // 方向
    examinationdirection: {
      type: Number,
      default: 1, //右上:1,左上:2,左下:3,右下:4
    },
  },
  // 方法集合
  methods: {},
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    setBackgroundColor() {
      switch (this.examinationcolor) {
        case 1:
          return { background: 'rgba(255, 141, 26, 1)' }
        case 2:
          return { background: 'rgba(0, 186, 173, 1)' }
        case 3:
          return { background: 'rgba(42, 130, 228, 1)' }
        case 4:
          return { background: 'rgba(121, 72, 234, 1)' }
        case 5:
          return { background: 'rgba(172, 51, 193, 1)' }
        case 6:
          return { background: 'rgba(71, 187, 214, 1)' }
      }
      return ''
    },
    setDirection() {
      switch (this.examinationdirection) {
        case 1:
          return { transformOrigin: 'top  right', transform: 'perspective(8px) scale(1, 1.3) rotateX(-6deg)' }
        case 2:
          return { transformOrigin: 'top  left', transform: 'perspective(8px) scale(1, 1.3) rotateX(-6deg)' }
        case 3:
          return { transformOrigin: 'bottom  left', transform: 'perspective(8px) scale(1, 1.3) rotateX(6deg)' }
        case 4:
          return { transformOrigin: 'bottom  right', transform: 'perspective(8px) scale(1, 1.3) rotateX(6deg)' }
      }
      return ''
    },
    setPadding() {
      switch (this.examinationdirection) {
        case 1:
          return { paddingLeft: '22px' }
        case 2:
          return { paddingLeft: '8px' }
        case 3:
          return { paddingLeft: '8px' }
        case 4:
          return { paddingLeft: '22px' }
      }
      return ''
    },
  },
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
.examination-label-index {
  width: 100%;
  position: relative;
  &-background {
    width: 90px;
    height: 22px; /* 宽高 */
    border-radius: 3px; /* 设置圆角 */
  }
  &-word {
    height: 22px;
    line-height: 22px;
    font-size: 14px;
    font-weight: 400;
    color: rgba(255, 255, 255, 1);
    text-align: right;
    vertical-align: top;
    position: absolute;
    top: 0px;
  }
}
</style>
