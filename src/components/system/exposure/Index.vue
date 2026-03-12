<template>
  <!-- 职业照射种类 -->
  <div class="exposure-index" :style="popoverSelectStyle">
    <ms-complex :ref="complexRef" @eventConfirm="eventConfirm" @eventWillClear="eventWillClear" dataNameFiled="codeName" dataCodeFiled="codeNo" dataUpCodeFiled="upCodeNo" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" :ifCanSelectAll="false" :ifClearNotice="ifClearNotice"></ms-complex>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'ExposureIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '526' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    ifClearNotice: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      complexRef: 'complex_' + this.$msSystem.uuid(),
      ifDataLoaded: false,
      matchText: ''
    }
  },
  created() {
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_OCCU_EXPO.key, this.getCodeOccuExpoListSuccess)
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
    // 获取职业照射种类列表成功
    getCodeOccuExpoListSuccess(codeOccuExpoList) {
      for (let i = 0, length = codeOccuExpoList.length; i < length; i++) {
        const codeLevelNoList = codeOccuExpoList[i].codeLevelNo ? codeOccuExpoList[i].codeLevelNo.split('.') : []
        if (codeLevelNoList.length < 2 || codeOccuExpoList[i].codeLevelNo === codeOccuExpoList[i].codeNo) {
          codeOccuExpoList[i].upCodeNo = codeOccuExpoList[i].codeNo
        } else {
          codeOccuExpoList[i].upCodeNo = codeLevelNoList[codeLevelNoList.length - 2]
        }
      }
      this.$nextTick(() => {
        this.$refs[this.complexRef] && this.$refs[this.complexRef].setLinearDataList(codeOccuExpoList)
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
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
