<template>
  <el-dialog custom-class="ms-dialog" title="复检一览表配置" width="250px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" append-to-body>
    <div style="padding: 10px;">
      <el-select class="ms-select" popper-class="ms-select-popper" v-model="reInspectionValue" placeholder="请选择" style="width: 100% !important;">
        <el-option v-for="item in ruleList" :key="item.value" :label="item.name" :value="item.value"></el-option>
      </el-select>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="closeDialog">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'ReInspectionSetting',
  data() {
    return {
      dialogVisible: false,
      reInspectionValue: '2',
      ruleList: [
        {
          name: '全部复查记录',
          value: 1
        },
        {
          name: '仍需复查人员',
          value: 2
        },
        {
          name: '初检复查人员',
          value: 3
        }
      ]
    }
  },
  beforeCreate() {},
  mounted() {},
  methods: {
    closeDialog() {
      this.dialogVisible = false
    },
    setShow(val) {
      if (val) {
        this.reInspectionValue = val
      } else {
        this.reInspectionValue = 2
      }
      this.dialogVisible = true
    },

    confirm() {
      this.$emit('getData', this.reInspectionValue)
      this.closeDialog()
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>
