<template>
  <div class="compre-work-type">
    <!-- 工种 -->
    <work-type-index :ref="workTypeRef" v-if="!ifActive" :innerWidth="innerWidth" :disabled="disabled" @eventSimpleCodeChange="simpleCodeChangeWorkType"></work-type-index>
    <!-- 主动监测工种 -->
    <initiative-work-type :ref="initiativeWorkTypeRef" v-if="ifActive" :innerWidth="innerWidth" :disabled="disabled" @eventSimpleCodeChange="simpleCodeChangeWorkType"></initiative-work-type>
  </div>
</template>

<script>
import InitiativeWorkType from '../initiativeWorkType/Index.vue'
export default {
  name: 'CompreWorkTypeIndex',
  components: { InitiativeWorkType },
  props: { innerWidth: { type: [String, Number], required: false, default: '160' }, disabled: { type: Boolean, required: false, default: false } },
  data() {
    return {
      api: this.$store.state.api,
      workTypeRef: 'workTypeRef' + this.$msSystem.uuid(),
      initiativeWorkTypeRef: 'initiativeWorkTypeRef' + this.$msSystem.uuid(),
      ifActive: false,
      crptRid: ''
    }
  },
  watch: {},
  computed: {
    commonRefName() {
      return this.ifActive ? this.initiativeWorkTypeRef : this.workTypeRef
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 设置显示主动监测工种 | 普通工种
    setActiveMonCodeList(ifActive, crptRid, workType, workOther) {
      this.ifActive = ifActive
      this.crptRid = crptRid
      if (this.ifActive) {
        this.$nextTick(() => {
          this.$refs[this.initiativeWorkTypeRef] && this.$refs[this.initiativeWorkTypeRef].setActiveMonCodeList(crptRid, workType, workOther)
        })
      }
    },
    // 工种
    simpleCodeChangeWorkType() {
      const res = this.$refs[this.commonRefName] && this.$refs[this.commonRefName].getSimpleCode()
      this.$emit('eventSimpleCodeChange', res)
    },
    // 设置回显
    setEchoCodeNo(echoCodeNo, otherValue) {
      this.$nextTick(() => {
        this.$refs[this.commonRefName] && this.$refs[this.commonRefName].setEchoCodeNo(echoCodeNo, otherValue)
      })
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
