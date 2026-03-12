<template>
  <!-- 职业病选择 -->
  <div class="occudise-index" :style="selectStyle">
    <ms-select-business :ref="selectBusinessRef" @eventChange="eventChange" dataPyxNameFiled="pyxName" dataKeyField="occudiseName" dataLabelField="occudiseName" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled"></ms-select-business>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'OccudiseIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      selectBusinessRef: 'selectBusiness_' + this.$msSystem.uuid(),
      api: this.$store.state.api
    }
  },
  created() {
    // this.$msApiCache.currencyCacheValue(this, '/npe/getAllOccudiseList-0', false, CodeEnum.OCCUDISE.key, 'occudiseList', this.success)
    this.$msSystem.get(this.api + '/npe/getContraAndAimpatList-1', {}, true, true, ({ occudiseList }) => this.success(occudiseList))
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
    // 获取数据成功
    success(dataList) {
      this.$nextTick(() => this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setDataList(dataList))
    },
    // 选中对象发生改变事件
    eventChange() {
      this.$emit('eventChange')
    },
    // 设置回显
    setEcho(echo) {
      this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setEchoDataKey(echo)
    },
    // 获取选中的对象
    getData() {
      return this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].getData()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
