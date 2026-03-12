<template>
  <!-- 在岗状态 -->
  <div class="wrksta-index" :style="selectStyle">
    <ms-select-business :ref="selectBusinessRef" @eventChange="eventChange" dataPyxNameFiled="pyxName" dataKeyField="wrkstaCode" dataLabelField="wrksta" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled"></ms-select-business>
  </div>
</template>

<script>
export default {
  name: 'WrkstaIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      selectBusinessRef: 'selectBusiness_' + this.$msSystem.uuid()
    }
  },
  created() {
    this.$msSystem.get(this.api + '/npe/getAllWrkstaList-1', {}, true, true, this.allWrkstaListSuccess)
  },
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
    // 获取所有体检在岗状态列表成功
    allWrkstaListSuccess(data) {
      if (data.type !== '00') return
      const list = data.wrkstaList || []
      this.$nextTick(() => this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setDataList(list || []))
    },
    // 在岗状态选中对象发生改变事件
    eventChange() {
      this.$emit('eventWrkstaChange')
    },
    // 设置过滤在岗状态编码集合
    setExcludeWrkstaCodeList(excludeWrkstaCodeList) {
      this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setExcludeKeyList(excludeWrkstaCodeList)
    },
    // 设置在岗状态回显
    setEchoWrkstaCode(echoWrkstaCode) {
      this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setEchoDataKey(echoWrkstaCode)
    },
    // 获取选中的在岗状态对象
    getWrksta() {
      return this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].getData()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
