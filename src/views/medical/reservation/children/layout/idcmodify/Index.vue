<template>
  <el-dialog custom-class="ms-dialog" title="证件号修改" width="320px" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" append-to-body>
    <div style="padding: 10px;">
      <el-form class="ms-form ms-register-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
        <div style="max-width: 634px" ref="basicInfo">
          <div class="edit-user-index-info">
            <el-form-item label-width="70px" label="证件类型" prop="cardType" :rules="rules.cardType">
              <ms-select-simple ref="cardType" :defaultCodeNo="msForm.cardType" @eventSimpleCodeChange="simpleCodeChangeCardType" codeTypeCode="1003" :innerWidth="211" :clearable="false"></ms-select-simple>
            </el-form-item>
            <el-form-item label-width="70px" label="证件号码" prop="idc" :rules="rules.idc">
              <el-input class="ms-input ms-input-append-button" style="width: 211px !important; text-transform: uppercase" ref="idc" v-model.trim="msForm.idc" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="70px" label="人员姓名" prop="personName" :rules="rules.personName">
              <el-input class="ms-input" style="width: 211px !important" v-model="msForm.personName" maxlength="50" clearable></el-input>
            </el-form-item>
          </div>
        </div>
      </el-form>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="closeDialog">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import Tool from '@/views/medical/edit/components/layout/user/js/tool'
export default {
  name: 'IdcModify',
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      dialogVisible: false,
      msForm: {
        bebhkId: '',
        cardType: '',
        idc: '',
        personName: ''
      },
      rules: {
        cardType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择证件类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        idc: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return Tool.validatorTypeIdc(rule, value, callback, this.msForm.cardType, this)
            },
            trigger: ['change', 'blur']
          }
        ],
        personName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入人员姓名')
            },
            trigger: ['change', 'blur']
          }
        ]
      }
    }
  },
  beforeCreate() {},
  mounted() {},
  methods: {
    closeDialog() {
      this.msForm = {
        bebhkId: '',
        cardType: '',
        idc: '',
        personName: ''
      }
      this.dialogVisible = false
    },
    setShow(data) {
      this.msForm.bebhkId = data.rid
      this.msForm.cardType = data.cardType || ''
      this.msForm.idc = data.idc ? this.$msSm.sm4JsDecrypt(data.idc) : ''
      this.msForm.personName = data.personName || ''
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.cardType.setEchoCodeNo(data.cardType)
      })
    },

    confirm() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/modifyBebhkIdcInfo-1',
            this.msForm,
            true,
            true,
            data => {
              this.$store.commit('ROUTER_LOADING', false)
              if (data.type == '00') {
                this.$msSystem.message('修改成功', 'success')
                this.$emit('refresh')
                this.closeDialog()
              } else {
                this.$msSystem.message(data.mess, 'error')
              }
            },
            () => {
              this.$store.commit('ROUTER_LOADING', false)
              this.$msSystem.message('修改失败', 'error')
            }
          )
        }
      })
      // this.closeDialog()
    },
    // 证件类型
    simpleCodeChangeCardType() {
      this.msForm.cardType = (this.$refs.cardType && this.$refs.cardType.getSimpleCode() && this.$refs.cardType.getSimpleCode().codeNo) || ''
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>
