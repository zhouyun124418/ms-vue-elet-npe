<template>
  <!-- 个人档案查询 -->
  <div class="personal-index">
    <div class="personal-index-left">
      <slot></slot>
      <div class="personal-index-left-img">
        <img src="@/assets/images/basic/ic_edit_plus.svg" draggable="false" />
      </div>
      <div class="personal-index-left-name">
        <span>袁山水</span>
        <div class="personal-index-left-name-icon">
          <i :class="sexClass"></i>
        </div>
        <span>32岁</span>
      </div>
      <div class="personal-index-left-company">
        南京中卫信软件科技股份有限公司
      </div>
      <slot name="bottom"></slot>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'PersonalIndex',
  // 定义属性
  data() {
    return {
      sex: CodeEnum.CODE_SEX_MAN.key,
    }
  },
  // 方法集合
  methods: {},
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    sexClass() {
      if (this.sex === undefined || this.sex === null || this.sex === '') return ''
      if (this.sex === CodeEnum.CODE_SEX_WOMAN.key) return 'iconfont icon_td-Woman-L woman-color'
      if (this.sex === CodeEnum.CODE_SEX_MAN.key) return 'iconfont icon_td-Man-L man-color'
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
.personal-index {
  width: 100%;
  height: 100%;
  font-size: 18px;
  font-weight: 500;
  &-left {
    width: 100%;
    height: 100%;
    background: rgba(255, 255, 255, 1);
    box-shadow: 2px 0px 4px 0px rgba(173, 173, 173, 0.2);
    display: flex;
    flex-direction: column;
    align-items: center;
    &-img {
      width: 100px;
      height: 100px;
      margin-top: 35px;
      margin-bottom: 24px;
      border-radius: 50px 50px 50px 50px;
      background-color: red;
      img {
        width: 100%;
        height: 100%;
      }
    }
    &-name {
      width: 100%;
      display: flex;
      align-items: center;
      padding-left: 20px;
      margin-bottom: 14px;
      &-icon {
        width: 16px;
        height: 16px;
        line-height: 16px;
        margin: 0px 14px 0px 6px;
        background-color: rgba(43, 151, 208, 1);
        .man-color {
          color: #fff !important;
        }
        .woman-color {
          color: #ff3ec9 !important;
        }
      }
    }
    &-company {
      width: 100%;
      font-size: 14px;
      padding-left: 20px;
    }
  }
}
</style>
