<template>
  <!-- 检查单模板选择 -->
  <div class="transfer-order-index">
    <el-dialog custom-class="ms-dialog" title="选择打印模板" width="360px" :visible.sync="transferOrderVisible" :close-on-click-modal="false" v-el-drag top="5vh">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent style="max-width: 650px; padding: 20px 12px 8px;">
        <el-form-item label-width="65px" label="打印模板" prop="printModel">
          <el-select class="ms-select model-select" popper-class="ms-select-popper" v-model="msForm.printModel" placeholder="请选择" clearable>
            <el-option v-for="item in modeList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
          </el-select>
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
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'CheckOrderIndex',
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
  created() {
    // 获取打印模板
    Tools.getPrintModelList(this, Array.of(CodeEnum.REPORT_TYPE_42.key))
      .then(data => {
        this.modeList = [...data]
        this.$store.commit('ROUTER_LOADING', false)
        // 打印模板赋值默认值
        const defaultPrintModel = (this.modeList.find(e => e.ifDefault) && this.modeList.find(e => e.ifDefault).rid) || ''
        this.msForm.printModel = defaultPrintModel
      })
      .catch(err => {
        this.$msSystem.message(`${err.mess}`, 'error')
      })
  },
  mounted() {},
  methods: {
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
