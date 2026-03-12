<template>
  <!-- 流转单模板选择 -->
  <div class="transfer-order-index">
    <el-dialog custom-class="ms-dialog" title="选择打印模板" width="360px" :visible.sync="visible" :close-on-click-modal="false" v-el-drag top="5vh">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent style="max-width: 650px; padding: 20px 12px 8px;">
        <el-form-item label-width="65px" label="打印模板" prop="printModel">
          <el-select class="ms-select model-select" popper-class="ms-select-popper" v-model="msForm.printModel" placeholder="请选择" clearable>
            <el-option v-for="item in modeList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="visible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
export default {
  name: 'TemplateSelect',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      visible: false,
      modeList: [],
      msForm: {
        printModel: ''
      },
      rules: {
        printModel: [{ required: true, message: '选择打印模板', trigger: ['change', 'blur'] }]
      },
      type: 0 // 0 模板设计， 1 打印，2 预览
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
    // 确认提交
    confirmEdit() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          this.visible = false
          this.$emit('confirm', this.msForm.printModel, this.type)
        }
      })
    },
    // 父组件调用，选中的体检信息rid赋值
    setShow(printList, type) {
      this.type = type || 0
      // 获取打印模板
      Tools.getPrintModelList(this, printList)
        .then(data => {
          this.visible = true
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
    setShowOne(list) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getParameterPrintList-1', {}, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        this.visible = true
        this.modeList = data.parameterPrintList.filter(item => item.ifPrint && list.includes(item.rid))
        const defaultPrintModel = (this.modeList.find(e => e.ifDefault) && this.modeList.find(e => e.ifDefault).rid) || ''
        this.msForm.printModel = defaultPrintModel
      })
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
