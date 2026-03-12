<template>
  <!-- 防护措施 -->
  <div class="fhcs-index" :style="dropdownStyle">
    <ms-select-business-input :ref="selectBusinessInputRef" @eventInputContentChange="eventInputContentChange" dataNameFiled="codeName" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" :maxLength="65535" multiple></ms-select-business-input>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'FhcsIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
  },
  data() {
    return {
      selectBusinessInputRef: 'selectBusinessInput_' + this.$msSystem.uuid(),
    }
  },
  created() {
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PRO_MEASURES.key, this.success)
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
    // 获取成功
    success(dataList) {
      this.$nextTick(() => this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].setDataList(dataList))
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
