<template>
  <!-- 症状 -->
  <div class="symptom-index" :style="popoverSelectStyle">
    <ms-complex :ref="complexRef" @eventConfirm="eventConfirm" @eventWillClear="eventWillClear" dataPyxNameFiled="pyxName" dataNameFiled="symptomName" dataCodeFiled="symptomCode" dataUpCodeFiled="upSymptomCode" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" :ifCanSelectAll="ifCanSelectAll" :ifStrictly="ifStrictly" :ifClearNotice="ifClearNotice"></ms-complex>
  </div>
</template>

<script>
export default {
  name: 'SymptomIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '526' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    ifClearNotice: { type: Boolean, required: false, default: false },
    ifCanSelectAll: { type: Boolean, required: false, default: false },
    ifStrictly: { type: Boolean, required: false, default: false },
  },
  data() {
    return {
      api: this.$store.state.api,
      complexRef: 'complex_' + this.$msSystem.uuid(),
      ifDataLoaded: false,
      matchText: '',
    }
  },
  created() {
    this.$msSystem.get(this.api + '/npe/findSymptomList-1', {}, true, true, this.sicknesListSuccess)
  },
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
    // 获取所有体检疾病列表成功
    sicknesListSuccess(res) {
      if (res.type !== '00') {
        return this.$msSystem.messsage(res.mess, 'error')
      }
      this.$nextTick(() => {
        this.$refs[this.complexRef] && this.$refs[this.complexRef].setLinearDataList(res.symptomList)
        this.ifDataLoaded = true
        if (this.matchText === '') return
        this.$refs[this.complexRef] && this.$refs[this.complexRef].setMatchText(this.matchText)
        this.matchText = ''
      })
    },
    // 确认事件
    eventConfirm() {
      this.$emit('eventConfirm')
    },
    // 清除事件
    eventWillClear() {
      this.$emit('eventWillClear')
    },
    // 设置过滤编码集合
    setExcludeCodeList(excludeCodeList) {
      this.$refs[this.complexRef] && this.$refs[this.complexRef].setExcludeCodeList(excludeCodeList)
    },
    // 设置集合编码回显
    setEchoCheckDataCodeList(echoCheckDataCodeList) {
      this.$refs[this.complexRef] && this.$refs[this.complexRef].setEchoCheckDataCodeList(echoCheckDataCodeList)
    },
    // 通过文本额外匹配勾选
    setMatchText(matchText) {
      this.matchText = matchText
      if (!this.ifDataLoaded) return
      this.$refs[this.complexRef] && this.$refs[this.complexRef].setMatchText(this.matchText)
      this.matchText = ''
    },
    // 获取选中的集合
    getCheckDataList() {
      return this.$refs[this.complexRef] && this.$refs[this.complexRef].getCheckDataList()
    },
    // 确认清除
    setClear() {
      this.$refs[this.complexRef] && this.$refs[this.complexRef].setClear()
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
