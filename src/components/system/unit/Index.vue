<template>
  <!-- 企业 -->
  <div class="unit-index" :style="selectStyle">
    <ms-select-business :ref="selectBusinessRef" @eventChange="eventChange" dataPyxNameFiled="pyxName" dataKeyField="rid" dataLabelField="crptName" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled"></ms-select-business>
  </div>
</template>

<script>
export default {
  name: 'UnitIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    paramRid: { type: String, required: false, default: '' },
    ifPrepared: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      selectBusinessRef: 'selectBusiness_' + this.$msSystem.uuid()
    }
  },
  watch: {
    paramRid: {
      handler(val) {
        this.$msSystem.get(this.api + '/npe/getCrptList-1', { rid: val, ifPrepared: this.ifPrepared ? this.ifPrepared : null }, true, true, this.crptListSuccess)
      },
      immediate: true
    }
  },
  created() {},
  mounted() {},
  computed: {
    selectStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    childInnerWidth() {
      return this.innerWidth.toString().indexOf('%') === -1 ? this.innerWidth : '100%'
    }
  },
  methods: {
    // 获取企业名称列表成功
    crptListSuccess(data) {
      if (data.type !== '00') return
      this.$nextTick(() => this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setDataList(data.crptList))
    },
    // 企业选中对象发生改变事件
    eventChange() {
      this.$emit('eventCrptChange')
    },
    // 设置企业回显
    setEchoCrptId(echoCrptId) {
      this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setEchoDataKey(echoCrptId)
    },
    // 获取选中的企业对象
    getCrpt() {
      return this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].getData()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
