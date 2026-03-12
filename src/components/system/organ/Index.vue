<template>
  <!-- 部门 -->
  <div class="organ-index" :style="dropdownStyle">
    <ms-select-business-input :ref="selectBusinessInputRef" @eventInputContentChange="eventInputContentChange" dataNameFiled="deptName" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" :maxLength="50"></ms-select-business-input>
  </div>
</template>

<script>
export default {
  name: 'OrganIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      selectBusinessInputRef: 'selectBusinessInput_' + this.$msSystem.uuid()
    }
  },
  created() {},
  mounted() {},
  computed: {
    dropdownStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    },
    childInnerWidth() {
      return this.innerWidth.toString().indexOf('%') === -1 ? this.innerWidth : '100%'
    }
  },
  methods: {
    // 获取部门列表
    basicDeptList(crptId) {
      this.$msSystem.get(this.api + '/npe/getBasicDeptList-1', { crptID: crptId }, true, true, this.basicDeptListSuccess)
    },
    // 获取部门列表成功
    basicDeptListSuccess(data) {
      this.$nextTick(() => this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].setDataList(data.type === '00' ? data.deptList : []))
    },
    // 输入框内容改变事件
    eventInputContentChange() {
      this.$emit('eventInputContentChange')
    },
    // 设置单位ID
    setCrptId(crptId) {
      // 对象参数错误
      if (crptId === undefined || crptId === null || crptId === '') return this.$nextTick(() => this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].setDataList([]))
      // 获取部门列表
      this.basicDeptList(crptId)
    },
    // 设置input
    setInput(input) {
      this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].setInput(input)
    },
    // 获取input
    getInput() {
      return this.$refs[this.selectBusinessInputRef] && this.$refs[this.selectBusinessInputRef].getInput()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
