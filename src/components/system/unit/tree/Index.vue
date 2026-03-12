<template>
  <!-- 企业名称 -->
  <div class="enterprise-index" :style="popoverSelectStyle">
    <ms-complex :ref="complexRef" @eventConfirm="eventConfirm" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" :ifCanSelectAll="ifCanSelectAll" :ifStrictly="ifStrictly" :ifClearNotice="ifClearNotice" :maxSelectCount="maxSelectCount" @visible-change="visibleChange"></ms-complex>
  </div>
</template>

<script>
export default {
  name: 'UnitTreeIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    ifClearNotice: { type: Boolean, required: false, default: false },
    ifCanSelectAll: { type: Boolean, required: false, default: true },
    ifStrictly: { type: Boolean, required: false, default: true },
    maxSelectCount: { type: Number, required: false, default: 1 },
    paramRid: { type: String, required: false, default: '' },
    ifPrepared: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      complexRef: 'complex_' + this.$msSystem.uuid(),
      empId: '',
      flag: false,
      crptList: [],
      echoCheckDataCodeList: []
    }
  },
  created() {},
  watch: {
    paramRid: {
      handler() {
        this.getCrptList()
      },
      immediate: true
    }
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
    // 获取企业数据
    getCrptList() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', { rid: this.paramRid, ifPrepared: this.ifPrepared ? this.ifPrepared : null }, true, true, this.allCrptListSuccess)
    },
    visibleChange(visible) {
      if (!visible) return
      this.flag = true
      this.getCrptList()
    },

    // 获取企业
    allCrptListSuccess(data) {
      if (data.type !== '00') return
      this.crptList = data.crptList.map(e => {
        e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
        return e
      })
      this.$nextTick(() => {
        this.$refs[this.complexRef] && this.$refs[this.complexRef].setLinearDataList(this.crptList)
        // 触发回显显示
        if (!this.flag) {
          this.$refs[this.complexRef] && this.$refs[this.complexRef].setEchoCheckDataCodeList(this.echoCheckDataCodeList)
        }
      })
    },
    // 确认事件
    eventConfirm() {
      this.$emit('eventCrptChange')
    },
    // 设置集合编码回显
    setEchoCrptId(echoCrptId) {
      this.echoCheckDataCodeList = []
      if (echoCrptId !== '' && echoCrptId !== undefined && echoCrptId !== null) this.echoCheckDataCodeList.push(echoCrptId)
      if (this.echoCheckDataCodeList.length > 0) {
        const res = this.crptList.find(e => e.rid == this.echoCheckDataCodeList[0])
        if (!res) {
          this.flag = false
          this.getCrptList()
          return
        }
      }
      this.$refs[this.complexRef] && this.$refs[this.complexRef].setEchoCheckDataCodeList(this.echoCheckDataCodeList)
    },
    // 获取选中的集合
    getCrpt() {
      return this.$refs[this.complexRef] && this.$refs[this.complexRef].getCheckDataList()[0]
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
