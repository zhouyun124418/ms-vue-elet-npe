<template>
  <!-- 危害因素类别 -->
  <div class="hazard-index" :style="popoverSelectStyle">
    <ms-complex :ref="complexRef" @eventConfirm="eventConfirm" @eventWillClear="eventWillClear" @eventConfirmCustom="eventConfirmCustom" dataPyxNameFiled="pyxName" dataNameFiled="badrsnName" dataCodeFiled="badrsnCode" dataUpCodeFiled="upBadrsnCode" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" :disabledHide="disabledHide" :ifCanSelectAll="ifCanSelectAll" :ifClearNotice="ifClearNotice" :maxSelectCount="maxSelectCount" :needConfirmCustom="needConfirmCustom" :ifStrictly="ifStrictly"></ms-complex>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'HazardIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '526' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    ifClearNotice: { type: Boolean, required: false, default: false },
    maxSelectCount: { type: Number, required: false, default: 0 },
    needConfirmCustom: { type: Boolean, required: false, default: false },
    ifCanSelectAll: { type: Boolean, required: false, default: false },
    ifStrictly: { type: Boolean, required: false, default: true },
    disabledHide: { type: Boolean, required: false, default: true }
  },
  data() {
    return {
      complexRef: 'complex_' + this.$msSystem.uuid(),
      ifDataLoaded: false,
      matchText: ''
    }
  },
  created() {
    this.$msApiCache.currencyCacheValue(this, '/npe/getBadrsnList-0', false, CodeEnum.HAZARD_FACTORS_TYPE.key, 'badrsnList', this.badrsnListSuccess)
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
    // 获取所有体检危害因素列表成功
    badrsnListSuccess(badrsnList) {
      badrsnList?.map(e => {
        if (e.upBadrsnCode && !e.ifStd) {
          e.color = '#2683eb'
        }
        return e
      })
      this.$nextTick(() => {
        if (this.disabledHide) {
          const disabledTree = []
          badrsnList.map(e => {
            if (!e.upBadrsnCode) {
              disabledTree.push(e.badrsnCode)
            }
          })
          this.$refs[this.complexRef] && this.$refs[this.complexRef].setDisabledDataCodeList(disabledTree)
        }
        this.$refs[this.complexRef] && this.$refs[this.complexRef].setLinearDataList(badrsnList)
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
    // 清除事件
    eventConfirmCustom(checkDataList, input) {
      this.$emit('eventConfirmCustom', checkDataList, input)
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
    },
    // 确认
    finalConfirm() {
      this.$refs[this.complexRef] && this.$refs[this.complexRef].finalConfirm()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
