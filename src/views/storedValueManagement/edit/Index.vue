<template>
  <el-dialog custom-class="ms-dialog" :title="type == 1 ? '新增储值账户' : '储值账户修改'" width="624px" :visible.sync="dialogVisible" :close-on-click-modal="false" append-to-body>
    <div style="padding: 10px;">
      <el-form class="ms-form" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
        <div style="padding:13px 13px 5px">
          <el-form-item label-width="80px" label="企业名称：" prop="fkByCrptId.rid" v-if="type == 1">
            <CompanyList ref="companySelect" :innerWidth="300" placeholder="请选择" @eventCrptChange="eventCompanySelect" :disabled="ifEdit"></CompanyList>
          </el-form-item>
          <el-form-item label-width="80px" label="企业名称：" v-if="type == 2">
            <div style="font-size: 12px;line-height: 33px;color: #000;">{{ name }}</div>
          </el-form-item>
          <el-form-item label-width="40px" label="状态：" label-position="right" style="margin-left: 40px !important;">
            <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="true">启用</el-radio>
            <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="false">停用</el-radio>
          </el-form-item>
        </div>
        <div style="padding:0 13px 5px">
          <el-form-item label-width="80px" label="允许欠费：">
            <el-radio class="ms-radio" v-model="msForm.ifAllowArrear" :label="true">是</el-radio>
            <el-radio class="ms-radio" v-model="msForm.ifAllowArrear" :label="false">否</el-radio>
          </el-form-item>
          <el-form-item label-width="80px" label="欠费额度：" prop="arrearQuota" v-if="msForm.ifAllowArrear" style="margin-left: 30px !important;">
            <el-input class="ms-input" style="width: 120px !important;" v-model="msForm.arrearQuota" placeholder="" clearable @input="$msValidate.number(msForm, 'arrearQuota', undefined, 2, 0.01, undefined)" maxlength="10"></el-input>
          </el-form-item>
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
import CompanyList from '../unit/Index.vue'
export default {
  name: 'EditCompany',
  components: {
    CompanyList
  },
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      msForm: {
        rid: '',
        accountType: 2,
        fkByCrptId: {
          rid: ''
        },
        ifEnable: true,
        ifAllowArrear: false,
        arrearQuota: ''
      },
      name: '',
      ifEdit: false,
      type: 1,
      rules: {
        'fkByCrptId.rid': [
          {
            required: true,
            validator: this.verifyCompany,
            trigger: ['change', 'blur']
          }
        ],
        arrearQuota: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写欠费额度')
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
    //企业选择
    eventCompanySelect() {
      const obj = this.$refs.companySelect.getCrpt()
      this.msForm.fkByCrptId.rid = obj ? obj.rid : ''
    },
    closeDialog() {
      // this.resetForm()
      // this.$refs.companySelect && this.$refs.companySelect.setEchoCrptId('')
      this.dialogVisible = false
    },
    setShow() {
      this.type = 1
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.companySelect && this.$refs.companySelect.setEchoCrptId('')
        this.resetForm()
      })
      this.ifEdit = false
    },
    setEdit(row) {
      this.type = 2
      this.msForm = {
        rid: row.rid,
        accountType: row.accountType,
        fkByCrptId: {
          rid: row.fkByCrptId.rid
        },
        ifEnable: row.ifEnable,
        ifAllowArrear: row.ifAllowArrear,
        arrearQuota: row.arrearQuota || ''
      }
      this.name = row.fkByCrptId.crptName
      // Object.assign(this.msForm, row)
      this.dialogVisible = true
      this.ifEdit = true
    },
    resetForm() {
      this.$refs.msForm && this.$refs.msForm.clearValidate()
      this.msForm = {
        rid: '',
        accountType: 2,
        fkByCrptId: {
          rid: ''
        },
        ifEnable: true,
        ifAllowArrear: false,
        arrearQuota: ''
      }
    },
    confirm() {
      this.$refs.msForm.validate(val => {
        if (val) {
          if (!this.msForm.ifAllowArrear) {
            this.msForm.arrearQuota = ''
          }
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/addOrModifyTjStoredaccount-1',
            this.msForm,
            true,
            true,
            data => {
              this.$store.commit('ROUTER_LOADING', false)
              if (data.type !== '00') {
                return this.$msSystem.message(data.mess, 'error')
              }
              this.$msSystem.message(data.mess, 'success')
              this.dialogVisible = false
              this.$emit('refresh')
            },
            () => {
              this.$store.commit('ROUTER_LOADING', false)
            }
          )
        }
      })
    },
    verifyCompany: function(rules, value, callback) {
      if (this.verifyIsBlank(this.msForm.fkByCrptId.rid)) {
        return callback(new Error('请选择企业'))
      }
      return callback()
    },
    verifyIsBlank: function(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped></style>
