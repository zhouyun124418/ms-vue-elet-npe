<template>
  <!-- 个人档案查询 -->
  <div class="personal-index">
    <div class="personal-index-left">
      <Left></Left>
    </div>
    <div class="personal-index-right">
      <MsSubTitle>
        <template slot="left">体检记录</template>
        <template slot="right">
          <div style="padding-right:30px;">
            <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="value" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
          </div>
        </template>
      </MsSubTitle>
      <div class="scroll">
        <div class="personal-index-right-container">
          <div class="personal-index-right-container-card">
            <ExaminationCard :cardtype="1" :isCompleted="true" :examinationcolor="1" :examinationname="'放射体检'"></ExaminationCard>
          </div>
          <div class="personal-index-right-container-card">
            <ExaminationCard :cardtype="1" :isCompleted="true" :examinationcolor="2" :examinationname="'职业体检'"></ExaminationCard>
          </div>
          <div class="personal-index-right-container-card">
            <ExaminationCard :cardtype="1" :isCompleted="true" :examinationcolor="3" :examinationname="'招工体检'"></ExaminationCard>
          </div>
          <div class="personal-index-right-container-card">
            <ExaminationCard :cardtype="2" :isCompleted="false" :examinationcolor="4" :examinationname="'福利体检'"></ExaminationCard>
          </div>
          <div class="personal-index-right-container-card">
            <ExaminationCard :cardtype="2" :isCompleted="false" :examinationcolor="5" :examinationname="'公卫体检'"></ExaminationCard>
          </div>
          <div class="personal-index-right-container-card"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Left from './componets/left.vue'
import MsSubTitle from '@/views/filequery/personal/detail/components/MsSubTitle'
import ExaminationCard from './componets/examinationcard.vue'

export default {
  name: 'PersonalIndex',
  // 定义属性
  data() {
    return {
      value: '',
    }
  },
  // 方法集合
  methods: {},
  components: {
    Left,
    MsSubTitle,
    ExaminationCard,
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
.personal-index {
  width: 100%;
  height: 100%;
  display: flex;
  background-color: rgba(255, 255, 255, 1);
  &-left {
    width: 260px;
    min-width: 260px;
    height: 100%;
  }
  &-right {
    flex: 1;
    height: 100%;
    padding-left: 30px;
    .scroll {
      width: calc(100vw - 300px);
      height: calc(100vh - 60px);
      overflow-y: auto;
      overflow-x: scroll;
    }
    &-container {
      min-width: 1100px;
      display: flex;
      justify-content: space-around;
      flex-wrap: wrap;
      &-card {
        width: 47%;
        min-width: 528px;
        margin-top: 30px;
      }
    }
  }
}
</style>
