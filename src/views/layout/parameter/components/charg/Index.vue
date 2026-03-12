<template>
  <!-- 收费项目 -->
  <div class="charg-index" :style="popoverSelectStyle">
    <ms-complex-table :ref="chargRef" @eventConfirm="eventConfirm" @eventWillClear="eventWillClear" dataPyxNameFiled="pyxName" dataNameFiled="chgitmName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="childInnerWidth" :placeholder="placeholder" :maxSelectCount="maxSelectCount" :clearable="clearable" :disabled="disabled" :ifClearNotice="ifClearNotice"></ms-complex-table>
  </div>
</template>

<script>
export default {
  name: 'ChargIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '526' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    ifClearNotice: { type: Boolean, required: false, default: false },
    maxSelectCount: { type: Number, required: false, default: 1 },
  },
  data() {
    return {
      chargRef: 'charg_' + this.$msSystem.uuid(),
      ifDataLoaded: false,
      matchText: '',
    }
  },
  created() {},
  mounted() {},
  computed: {
    popoverSelectStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    childInnerWidth() {
      return this.innerWidth.toString().indexOf('%') === -1 ? this.innerWidth : '100%'
    },
  },
  methods: {
    // 确认事件
    eventConfirm() {
      this.$emit('eventConfirm')
    },
    // 清除事件
    eventWillClear() {
      this.$emit('eventWillClear')
    },
    // 父组件调取，渲染组件列表
    setChgitmList(bhkitmList) {
      this.$nextTick(() => {
        this.$refs[this.chargRef] && this.$refs[this.chargRef].setLinearDataList(bhkitmList)
        this.ifDataLoaded = true
        if (this.matchText === '') return
        this.$refs[this.chargRef] && this.$refs[this.chargRef].setMatchText(this.matchText)
        this.matchText = ''
      })
    },
    // 设置集合编码回显
    setEchoCheckDataCodeList(echoCheckDataCodeList) {
      this.$refs[this.chargRef] && this.$refs[this.chargRef].setEchoCheckDataCodeList(echoCheckDataCodeList)
    },
    // 通过文本额外匹配勾选
    setMatchText(matchText) {
      this.matchText = matchText
      if (!this.ifDataLoaded) return
      this.$refs[this.chargRef] && this.$refs[this.chargRef].setMatchText(this.matchText)
      this.matchText = ''
    },
    // 获取选中的集合
    getCheckDataList() {
      return this.$refs[this.chargRef] && this.$refs[this.chargRef].getCheckDataList()
    },
    // 确认清除
    setClear() {
      this.$refs[this.chargRef] && this.$refs[this.chargRef].setClear()
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
