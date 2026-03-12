<template>
  <!-- 监测类型 -->
  <div class="monitor-index" :style="selectStyle">
    <el-select class="ms-select" style="width: 100% !important;" popper-class="ms-select-popper" v-model="key" @change="monitorChange" :placeholder="placeholder" :clearable="clearable" :disabled="disabled">
      <el-option v-for="item in monitorList" :key="item.key" :label="item.value" :value="item.key"></el-option>
    </el-select>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'MonitorIndex',
  props: {
    innerWidth: { type: [String, Number], required: false, default: '160' },
    placeholder: { type: String, required: false, default: '' },
    clearable: { type: Boolean, required: false, default: true },
    disabled: { type: Boolean, required: false, default: false },
    defaultKey: { type: String, required: false, default: '' }
  },
  data() {
    return {
      monitorList: [
        { key: CodeEnum.MON_CONVENTIONAL.key, value: CodeEnum.MON_CONVENTIONAL.value },
        { key: CodeEnum.MON_INITIATIVE.key, value: CodeEnum.MON_INITIATIVE.value },
        { key: CodeEnum.MON_OTHER.key, value: CodeEnum.MON_OTHER.value }
      ],
      key: this.defaultKey
    }
  },
  created() {},
  mounted() {},
  computed: {
    selectStyle() {
      return `width: ${this.innerWidth}${this.innerWidth.toString().indexOf('%') === -1 ? 'px' : ''} !important;`
    }
  },
  methods: {
    // 监测类型选中对象发生改变事件
    monitorChange() {
      this.$emit('eventMonitorChange')
    },
    // 父组件调用，给监测类型赋值key值
    setKey(key) {
      if (key === undefined || key === null || key === '') return (this.key = '')
      for (let i = 0, length = this.monitorList.length; i < length; i++) {
        if (this.monitorList[i].key === key.toString()) return (this.key = key.toString())
      }
    },
    // 父组件调用，获取监测类型的key值
    getKey() {
      return this.key ? this.key : null
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>

<style lang="less"></style>
