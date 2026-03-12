<template>
  <el-dialog custom-class="ms-dialog" title="作废" width="400px" :visible.sync="visible" :close-on-click-modal="false" v-el-drag top="5vh">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-width="auto" label-position="right" :rules="msRules">
      <el-form-item label="退款方式" prop="refundType">
        <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.refundType" placeholder="请选择" clearable>
          <el-option v-for="item in chgTypeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="rmk">
        <el-input class="ms-textarea" type="textarea" v-model="msForm.rmk" :maxlength="500" placeholder="请输入"></el-input>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'RevokeIndex',
  props: { selectRow: { type: Object } },
  data() {
    return {
      api: this.$store.state.api,
      visible: false,
      msForm: {
        refundType: '',
        rmk: ''
      },
      msRules: {
        refundType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择退款方式')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      chgTypeList: []
    }
  },
  watch: {},
  computed: {},
  created() {
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PAY_TYPE.key, this.getChgTypeList)
  },
  mounted() {},
  methods: {
    // 获取付款方式列表
    getChgTypeList(data) {
      this.chgTypeList = data || []
    },
    // 父组件调用
    setShow() {
      this.visible = true
      this.msForm = {
        refundType: '',
        rmk: ''
      }
      this.$nextTick(() => {
        this.$refs.msForm?.clearValidate()
      })
    },
    // 确认提交
    confirm() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/invalidSendChg-1',
            {
              rid: this.selectRow.rid,
              ...this.msForm
            },
            true,
            true,
            res => {
              this.$store.commit('ROUTER_LOADING', false)
              if (res.type === '00') {
                this.$emit('refresh')
                this.visible = false
              } else {
                this.$msSystem.message(res.mess, 'error')
              }
            },
            this.error
          )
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
    width: 300px !important;
  }
  .ms-textarea {
    width: 300px !important;
    /deep/ .el-textarea__inner {
      overflow-y: auto !important;
    }
  }
}
</style>
