<template>
  <!-- 流转单模板选择 -->
  <div class="transfer-order-index">
    <el-dialog custom-class="ms-dialog" title="选择打印模板" width="360px" :visible.sync="transferOrderVisible" :close-on-click-modal="false" v-el-drag top="5vh">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent style="max-width: 650px; padding: 20px 12px 8px;">
        <el-form-item label-width="65px" label="打印模板" prop="printModel">
          <select-order ref="selectOrder" @eventChange="eventChangeOrder"></select-order>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="transferOrderVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import SelectOrder from '../select0rder/Index.vue'
export default {
  name: 'TransferOrderIndex',
  components: { SelectOrder },
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      transferOrderVisible: false,
      msForm: {
        printModel: ''
      },
      rules: {
        printModel: [{ required: true, message: '选择打印模板', trigger: ['change', 'blur'] }]
      },
      modeList: []
    }
  },
  watch: {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 获取打印模板
    eventChangeOrder() {
      this.msForm.printModel = (this.$refs.selectOrder && this.$refs.selectOrder.getSelectModel()) || ''
    },

    // 确认提交
    confirmEdit() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          this.transferOrderVisible = false
          this.$emit('printTemplateOrder', this.msForm.printModel)
        }
      })
    },
    // 父组件调用，选中的体检信息rid赋值
    setShow() {
      this.transferOrderVisible = true
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
/deep/.model-select {
  width: 250px !important;
}
</style>

<style lang="less"></style>
