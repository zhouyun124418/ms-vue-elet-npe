<template>
  <div class="children-medical-info-index">
    <div class="children-medical-info-index-left">
      <div class="children-medical-info-index-unit">{{ reservationPerCrpt && reservationPerCrpt.crptName }}</div>
      <div class="children-medical-info-index-form">
        <span class="children-medical-info-index-form-label">体检类型：</span>
        <span class="children-medical-info-index-form-text">{{ peTypeName }}</span>
      </div>
      <div class="children-medical-info-index-form" style="margin-left:12px;">
        <span class="children-medical-info-index-form-label">体检人数：</span>
        <span class="children-medical-info-index-form-text">{{ examNum }}人</span>
      </div>
      <div class="children-medical-info-index-form" style="margin-left:12px;">
        <span class="children-medical-info-index-form-label">付费方式：</span>
        <span class="children-medical-info-index-form-text">{{ commonJs.settMethodeFormat(reservationSettMethod) }}</span>
      </div>
    </div>
    <div class="children-medical-info-index-right">
      <slot />
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import CommonJs from '@/views/medical/js/common'
export default {
  name: 'ChildrenMedicalInfoIndex',
  components: {},
  props: {
    examNum: {
      type: Number,
      value: 0
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      commonJs: CommonJs,
      peTypeList: []
    }
  },
  watch: {},
  computed: {
    peTypeName() {
      const names = []
      this.peTypeList.map(e => {
        const obj = this.reservationPeType && this.reservationPeType.find(item => e.key === item)
        if (obj) {
          names.push(e.value)
        }
      })
      return names.join('、')
    },
    // 获取vuex中的体检类型
    reservationPeType() {
      return this.$store.state.Reservation.reservationPeType
    },
    // 获取vuex中的企业信息
    reservationPerCrpt() {
      return this.$store.state.Reservation.reservationPerCrpt
    },
    // 获取vuex中套餐收费方式
    reservationSettMethod() {
      return this.$store.state.Reservation.reservationSettMethod
    }
  },
  created() {},
  mounted() {
    // 获取配置的体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
  },
  methods: {},
  beforeDestroy() {
    // 清空数组
    this.peTypeList && this.peTypeList.splice(0, this.peTypeList.length)
  }
}
</script>

<style lang="less" scoped>
.children-medical-info-index {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 13px 18px;
  border-bottom: 1px solid #c6cfde;
  &-left {
    display: flex;
  }
  &-unit {
    margin-right: 4px;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 14px;
    font-weight: 500;
    line-height: 14px;
    color: #202937;
    text-align: left;
  }
  &-form {
    margin-left: 14px;
    font-family: 'Harmony Medium', 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    font-weight: 500;
    line-height: 12px;
    &-label {
      color: #22548c;
    }
    &-text {
      color: #202937;
    }
  }
}
</style>

<style lang="less"></style>
