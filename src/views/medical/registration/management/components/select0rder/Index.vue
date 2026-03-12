<template>
  <el-select class="ms-select model-select" popper-class="ms-select-popper" v-model="printModel" placeholder="请选择" clearable>
    <el-option v-for="item in modeList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
  </el-select>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'SelectOrder',
  data() {
    return {
      api: this.$store.state.api,
      modeList: [],
      printModel: ''
    }
  },
  watch: {
    printModel() {
      this.$emit('eventChange')
    }
  },
  created() {
    // 获取打印模板
    Tools.getPrintModelList(this, Array.of(CodeEnum.REPORT_TYPE_18.key))
      .then(data => {
        this.modeList = [...data]
        this.$store.commit('ROUTER_LOADING', false)
        // 打印模板赋值默认值
        const defaultPrintModel = (this.modeList.find(e => e.ifDefault) && this.modeList.find(e => e.ifDefault).rid) || ''
        this.printModel = defaultPrintModel
      })
      .catch(err => {
        this.$msSystem.message(`${err.mess}`, 'error')
      })
  },
  methods: {
    // 获取打印对象
    getSelectModel() {
      return this.printModel
    }
  }
}
</script>

<style lang="less" scoped></style>
