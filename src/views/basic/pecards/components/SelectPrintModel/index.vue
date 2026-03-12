<template>
  <el-dialog custom-class="ms-dialog" title="选择设计模板" width="300px" :visible.sync="visible" :close-on-click-modal="false" v-el-drag top="5vh">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-width="auto" label-position="right" :rules="msRules">
      <el-form-item label="设计模板" prop="printModelId">
        <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.printModelId" placeholder="请选择" clearable>
          <el-option v-for="item in printModelList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'SelectPrintModelIndex',
  props: {
    printModelList: { type: Array, default: () => [] }
  },
  data() {
    return {
      visible: false,
      msForm: {
        printModelId: ''
      },
      msRules: {
        printModelId: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择设计模板')
            },
            trigger: ['change', 'blur']
          }
        ]
      }
    }
  },
  watch: {},
  computed: {},
  created() {},
  mounted() {},
  methods: {
    // 父组件调用
    setShow() {
      this.visible = true
      const printModel = this.printModelList.find(item => item.ifDefault)
      this.msForm.printModelId = printModel?.rid || ''
    },
    // 确认提交
    confirm() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$emit('confirm', this.msForm.printModelId)
          this.visible = false
        }
      })
    },
    // 取消
    cancel() {
      this.visible = false
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.ms-form {
  padding: 10px;
  .ms-select {
    width: 200px !important;
  }
}
</style>
