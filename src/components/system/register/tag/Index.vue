<template>
  <!-- 标签类别（人员） -->
  <div class="hazard-index" :style="popoverSelectStyle">
    <ms-complex :ref="complexRef" @eventConfirm="eventConfirm" dataPyxNameFiled="pyxName" dataNameFiled="labelName" dataCodeFiled="labelCode" dataUpCodeFiled="upLabelCode" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" :ifCanSelectAll="false" :maxSelectCount="maxSelectCount"></ms-complex>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'TagIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '526' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    maxSelectCount: { type: Number, required: false, default: 0 }
  },
  data() {
    return {
      api: this.$store.state.api,
      complexRef: 'complex_' + this.$msSystem.uuid(),
      ifDataLoaded: false,
      matchText: ''
    }
  },
  created() {
    // 获取人员标签列表
    this.getPersonTagList()
  },
  mounted() {},
  computed: {
    popoverSelectStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    childInnerWidth() {
      return this.innerWidth.toString().indexOf('%') === -1 ? this.innerWidth : '100%'
    }
  },
  methods: {
    // 获取人员标签列表
    getPersonTagList() {
      this.$msApiCache.currencyCacheValue(this, '/npe/getAllLabelParameterList-1', true, CodeEnum.PARAMETER_TAG.key, 'labels', data => {
        const dataList = data
          .filter(e => e.labelType == CodeEnum.BASIC_TAG_TYPE.key)
          .map(e => {
            if (e.upLabelCode === '-1') {
              e.upLabelCode = e.labelCode
            }
            return e
          })
        this.$nextTick(() => {
          this.$refs[this.complexRef] && this.$refs[this.complexRef].setLinearDataList(dataList)
          this.ifDataLoaded = true
          if (this.matchText === '') return
          this.$refs[this.complexRef] && this.$refs[this.complexRef].setMatchText(this.matchText)
          this.matchText = ''
        })
      })
    },
    // 确认事件
    eventConfirm() {
      this.$emit('eventConfirm')
    },
    // 设置过滤编码集合
    setExcludeCodeList(excludeCodeList) {
      this.$refs[this.complexRef] && this.$refs[this.complexRef].setExcludeCodeList(excludeCodeList)
    },
    // 设置禁用集合（必须在「设置集合回显」之前调用）
    setDisabledDataCodeList(disabledDataCodeList) {
      this.$refs[this.complexRef] && this.$refs[this.complexRef].setDisabledDataCodeList(disabledDataCodeList)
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
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
