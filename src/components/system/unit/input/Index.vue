<template>
  <!-- 企业 -->
  <div class="unit-input-index" :style="dropdownStyle">
    <ms-select-business-input :ref="selectBusinessInputRef" @eventInputContentChange="eventInputContentChange" dataPyxNameFiled="pyxName" dataNameFiled="crptName" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled"></ms-select-business-input>
  </div>
</template>

<script>
export default {
  name: 'UnitInputIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
  },
  data() {
    return {
      api: this.$store.state.api,
      selectBusinessInputRef: 'selectBusinessInput_' + this.$msSystem.uuid(),
    }
  },
  created() {
    // 获取企业名称列表
    this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, this.crptListSuccess)
  },
  mounted() {},
  computed: {
    dropdownStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    childInnerWidth() {
      return this.innerWidth.toString().indexOf('%') === -1 ? this.innerWidth : '100%'
    },
  },
  methods: {
    // 获取企业名称列表成功
    crptListSuccess(data) {
      this.$nextTick(() => this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].setDataList(data.type === '00' ? data.crptList : []))
    },
    // 输入框内容改变事件
    eventInputContentChange() {
      this.$emit('eventInputContentChange')
    },
    // 设置input
    setInput(input) {
      this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].setInput(input)
    },
    // 获取input
    getInput() {
      return this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].getInput()
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
