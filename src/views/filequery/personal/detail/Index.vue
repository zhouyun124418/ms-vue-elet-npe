<template>
  <!-- 个人档案查询 -->
  <div class="personal-index-detail">
    <div class="personal-index-detail-left">
      <Left>
        <div style="width:100%">
          <ExaminationLabel :examinationcolor="6" :examinationdirection="3" :examinationname="'职业体检'"></ExaminationLabel>
        </div>
        <template slot="bottom">
          <div class="personal-index-detail-left-dash"></div>
          <div class="personal-index-detail-left-word">
            <span>体检编号：</span>
            <span>0542001130</span>
          </div>
          <div class="personal-index-detail-left-word">
            <span>体检日期：</span>
            <span>2022-12-12</span>
          </div>
          <div class="personal-index-detail-left-word">
            <span>身份证号：</span>
            <span>320923200001011234</span>
          </div>
          <div class="personal-index-detail-left-word">
            <span>部门：</span>
            <span>生产技术部</span>
          </div>
          <div class="personal-index-detail-left-word">
            <span>工号：</span>
            <span>00157</span>
          </div>
        </template>
      </Left>
    </div>
  </div>
</template>

<script>
import Left from '../componets/left.vue'
import ExaminationLabel from '../componets/examinationlabel.vue'

export default {
  name: 'PersonalDetailIndex',
  // 定义属性
  data() {
    return {}
  },
  // 方法集合
  methods: {},
  components: {
    Left,
    ExaminationLabel,
  },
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
.personal-index-detail {
  width: 100%;
  height: 100%;
  &-left {
    width: 260px;
    height: 100%;
    &-dash {
      width: 220px;
      height: 0;
      margin: 20px 20px 10px;
      border-top: 2px dashed rgba(218, 227, 237, 1);
    }
    &-word {
      width: 100%;
      font-size: 14px;
      padding-left: 20px;
      color: rgba(107, 107, 107, 1);
      span:nth-child(1) {
        display: inline-block;
        width: 70px;
        text-align: right;
        padding: 10px 0px;
      }
    }
  }
}
</style>
