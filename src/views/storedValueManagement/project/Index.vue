<template>
  <div class="finance-charges-project-index">
    <div class="finance-charges-project-index-top">
      <el-form class="ms-form" key="msForm2" ref="msForm2" :model="msForm2" :rules="rules" label-position="right" @submit.native.prevent>
        <div>
          <el-form-item label-width="70px" label="打印">
            <el-radio-group class="ms-radio-group" v-model="msForm2.noType" @change="changeup">
              <el-radio class="ms-radio" label="1" border>发票</el-radio>
              <el-radio class="ms-radio" label="2" border>收据</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label-width="80px" label="操作类型">
            <el-radio class="ms-radio" v-model="msForm2.rechargeType" label="1">充值</el-radio>
            <el-radio class="ms-radio" v-model="msForm2.rechargeType" label="2">退费</el-radio>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="70px" label="发票号码" prop="invoiceNo" v-if="msForm2.noType === '1'">
            <el-input style="width: 150px !important" class="ms-input" maxlength="40" v-model="msForm2.invoiceNo" placeholder="" @input="onInput" clearable></el-input>
            <el-button class="ms-button ms-button-operation-32" @click="changeNoContent">重复校验</el-button>
          </el-form-item>
          <el-form-item :label-width="msForm2.noType === '1' ? '40px' : '70px'" label="收银" prop="chgAmo">
            <el-input class="ms-input ms-input-append-button" style="width: 180px !important" maxlength="10" v-model="msForm2.chgAmo" placeholder="请输入金额" @input="$msValidate.number(msForm2, 'chgAmo', undefined, 2, undefined, undefined)" clearable>
              <el-button slot="append">元</el-button>
            </el-input>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="70px" label="缴费单位" prop="chargeUnitName">
            <ms-select-business-input ref="selectBusinessInputRef" :innerWidth="368" :hideSearch="true" @eventInputContentChange="payCostUnitChange" dataNameFiled="crptName" clearable></ms-select-business-input>
          </el-form-item>
          <el-form-item label-width="70px" label="税号" prop="dutyParagraph">
            <el-input style="width: 180px !important" class="ms-input" v-model="msForm2.dutyParagraph" maxlength="32" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="70px" label="付款方式" prop="chgType">
            <el-select class="ms-select select-payType-select" popper-class="ms-select-popper select-payType-select-popper" @change="handleChange" v-model="msForm2.chgType" placeholder="">
              <el-option v-for="(item, index) in payTypeList" :key="index" :label="item.codeName" :value="item.codeNo">
                <span style="float: left">{{ item.codeName }}</span>
              </el-option>
            </el-select>
          </el-form-item>
        </div>
        <div style="padding-right: 10%">
          <el-form-item label-width="70px" label="备注" style="width: 100%">
            <el-input style="width: 100%" class="ms-textarea" type="textarea" :rows="2" resize="none" v-model="msForm2.rmk" placeholder="" maxlength="150" clearable></el-input>
          </el-form-item>
        </div>
      </el-form>
    </div>
    <div class="ms-assembly">
      <ms-subtitle title="待收费项目"></ms-subtitle>
    </div>
    <div class="finance-charges-project-index-table" :style="tableHeight">
      <el-table class="ms-table" row-key="rid" height="100%" :data="showChgsubList" border stripe>
        <template slot="empty">
          <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
        </template>
        <el-table-column prop="chgitmName" header-align="center" align="left" label="收费项目"></el-table-column>
        <el-table-column prop="cnum" width="100" header-align="center" align="center" label="数量"></el-table-column>
      </el-table>
    </div>
    <!-- 流转单 pdf预览，打印,导出组件-->
    <!-- <pdf-printer ref="printerChgRef" uid="" :showleft="true"></pdf-printer> -->
    <frprint ref="printerChgRef"></frprint>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
export default {
  name: 'FinanceChargesProjectIndex',
  props: {
    settMethod: { type: String, value: '' },
    chargeNames: {},
    ifShowSaveBtn: { type: Boolean, value: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      msForm2: {
        noType: '1',
        rechargeType: '1',
        fkByStoredaccountId: { rid: '' },
        invoiceNo: '',
        chargeUnitName: '',
        dutyParagraph: '',
        chgAmo: '',
        chgType: '',
        rmk: ''
      },
      payTypeList: [],
      ifDisableButton: false,
      payCostUnitList: [],
      showChgsubList: [],
      checkNoContentResult: true,
      rules: {
        invoiceNo: [{ validator: this.validateNoContent, trigger: ['blur', 'change'] }],
        chargeUnitName: [{ validator: this.validatePayTitle, trigger: ['blur', 'change'] }],
        chgType: [{ validator: this.validateChgType, trigger: ['blur', 'change'] }],
        chgAmo: [{ validator: this.validateChgAmo, trigger: ['blur', 'change'] }]
      },
      formHeight: 0,
      currentCompany: {}
    }
  },
  watch: {
    'msForm2.noType'(newV) {
      if (newV == 2) {
        this.msForm2.invoiceNo = ''
      } else {
        this.msForm2.invoiceNo = this.$msLocalStorage.getLocalStorage('storeValueInvoiceNo') || ''
      }
    }
  },
  computed: {
    tableHeight() {
      return `height: calc(100% - ${this.formHeight + 59}px);`
    }
  },
  async mounted() {
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('finance-charges-project-index-top'), (offsetWidth, offsetHeight) => (this.formHeight = offsetHeight))
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PAY_TYPE.key, this.initPayTypeList)
    const noType = await this.$msJsStore.getJsStore('noType')
    noType && this.$set(this.msForm2, 'noType', noType)
    this.getTjChgStoreAccount()
  },
  methods: {
    onInput() {
      this.msForm2.invoiceNo = this.msForm2.invoiceNo.replace(/[^0-9]/g, '')
    },
    // 改变状态
    async changeup() {
      await this.$msJsStore.addJsStore([{ key: 'noType', value: this.msForm2.noType }])
    },
    getTjChgStoreAccount() {
      this.$msSystem.get(
        this.api + '/npe/getTjChgStoreAccount-1',
        {},
        true,
        true,
        data => {
          data.tbTjChgitm.cnum = 1
          this.showChgsubList = [data.tbTjChgitm]
        },
        () => {}
      )
    },
    payCostUnitChange() {
      this.msForm2.chargeUnitName = this.$refs.selectBusinessInputRef.getInput()
      // this.setDutyParagraph()
    },
    // 初始化缴费单位
    initPersonPayCostUnit(company) {
      this.currentCompany = company

      const choooseList = []
      if (company) {
        this.msForm2.fkByStoredaccountId.rid = company.rid
        this.msForm2.chargeUnitName = company.fkByCrptId.crptName
        this.msForm2.dutyParagraph = company.dutyParagraph
        choooseList.push(company.fkByCrptId)
      }
      this.msForm2.msForm2 = '1'
      this.msForm2.rechargeType = '1'
      if (this.msForm2.noType == 1) {
        this.msForm2.invoiceNo = this.$msLocalStorage.getLocalStorage('storeValueInvoiceNo') || ''
      } else {
        this.msForm2.invoiceNo = ''
      }
      this.msForm2.rmk = ''
      this.msForm2.chgType = ''
      this.msForm2.chgAmo = ''
      this.$nextTick(() => {
        this.$refs.selectBusinessInputRef.setDataList(choooseList)
        this.$refs.selectBusinessInputRef.setInput(company.fkByCrptId.crptName)

        this.$refs.msForm2.clearValidate()
        //   msForm2: {
        //   noType: '1',
        //   rechargeType: '1',
        //   fkByStoredaccountId: { rid: '' },
        //   invoiceNo: '',
        //   chargeUnitName: '',
        //   dutyParagraph: '',
        //   chgAmo: '',
        //   chgType: '',
        //   rmk: ''
        // },
      })
    },

    handleChange(item) {
      this.$set(this.msForm2, 'chgType', item)
      this.$forceUpdate()
    },
    initPayTypeList(data) {
      this.payTypeList = data
    },
    // 验证值是否为空
    verifyIsBlank: function(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    },
    validateChgAmo: function(rules, value, callback) {
      if (this.verifyIsBlank(value)) {
        return callback(new Error('请输入金额'))
      }
      if (this.msForm2.rechargeType == 1 && Number(value) <= 0) {
        return callback(new Error('充值金额必须大于0'))
      }
      if (this.msForm2.rechargeType == 2 && Number(value) >= 0) {
        return callback(new Error('退费金额必须小于0'))
      }
      if (this.msForm2.rechargeType == 2 && Math.abs(Number(value)) > Number(this.currentCompany.accountBalance)) {
        return callback(new Error('退费金额不能大于余额'))
      }

      return callback()
    },
    validateNoContent: function(rules, value, callback) {
      if (this.verifyIsBlank(value)) {
        return callback(new Error('请输入发票号码'))
      }
      // if (!this.checkNoContentResult) {
      //   return callback(new Error('发票号码重复'))
      // }
      return callback()
    },
    validatePayTitle: function(rules, value, callback) {
      if (this.verifyIsBlank(value)) {
        return callback(new Error('请选择缴费单位'))
      }
      return callback()
    },
    validateChgType: function(rules, value, callback) {
      if (this.verifyIsBlank(value)) {
        return callback(new Error('请选择付款方式'))
      }
      return callback()
    },
    // 提交
    async submitForm(checked) {
      this.$refs['msForm2'].validate(valid => {
        if (valid) {
          if (this.msForm2.rechargeType == 2) {
            this.$msSystem
              .windowTop()
              .vm.$confirm('确认要退费吗', '信息提示', {
                customClass: 'ms-message-box',
                iconClass: 'iconfont icon_td-Reconfirm-F',
                confirmButtonClass: 'ms-button ms-button-primary-28',
                cancelButtonClass: 'ms-button ms-button-secondary-28',
                confirmButtonText: '确认',
                showCancelButton: true,
                cancelButtonText: '取消',
                closeOnClickModal: false,
                type: 'warning'
              })
              .then(() => {
                this.submitData(checked)
              })
              .catch(() => {})
          } else {
            this.submitData(checked)
          }
        }
      })
    },
    resetForm() {
      this.msForm2 = {
        noType: '1',
        rechargeType: '1',
        fkByStoredaccountId: { rid: '' },
        invoiceNo: '',
        chargeUnitName: '',
        dutyParagraph: '',
        chgAmo: '',
        chgType: '',
        rmk: ''
      }
      this.$nextTick(() => {
        this.$refs.selectBusinessInputRef.setDataList([])
        this.$refs.selectBusinessInputRef.setInput('')
        this.$refs.msForm2.clearValidate()
      })
    },
    // 提交方法
    submitData(checked) {
      this.$store.commit('ROUTER_LOADING', true)

      this.$msSystem.postJson(
        this.api + '/npe/addRechg-1',
        this.msForm2,
        true,
        true,
        async data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message(`${data.status}`, 'success')
            // 打印发票是 发票号+1
            if (this.msForm2.noType === '1') {
              this.$msLocalStorage.addLocalStorage('storeValueInvoiceNo', parseInt(this.msForm2.invoiceNo) + 1 + '')
            }
            this.resetForm()
            this.ifDisableButton = true

            this.$emit('refresh')

            if (data.report) {
              const dataInfo = {
                RptDataRefs: data.RptDataRefs || [],
                rptDatas: data.rptDatas || [],
                reportCode: data.report.reportCode,
                reportFilePath: data.report.reportFilePath,
                versionNumber: data.report.versionNumber || 1
              }
              //报告模板类型
              const reportType = this.msForm2.noType == '1' ? CodeEnum.REPORT_TYPE_48.key : CodeEnum.REPORT_TYPE_49.key
              // 先预览-打印
              if (checked) return this.$refs.printerChgRef.printFr(dataInfo, reportType)
              // 直接打印
              this.$refs.printerChgRef.printFr(dataInfo, reportType, 1)
            }
          } else if (data.type === '99') {
            this.$router.push({
              name: 'MsError',
              params: { mess: data.mess }
            })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 验证发票号码是否已存在
    changeNoContent() {
      if (!this.msForm2.invoiceNo) {
        return
      }
      const params = {
        invoiceNo: this.msForm2.invoiceNo
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/checkInvoiceNoRepeat-1', params, true, true, this.changeNoContentSuccess, this.error)
    },
    async changeNoContentSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        if (data.ifExist) {
          this.$msSystem.message(`发票号码重复`, 'warning')
          // this.ifDisableButton = false
        } else {
          // this.ifDisableButton = true
          this.$msSystem.message(`发票号码可以使用`, 'success')
          this.$msLocalStorage.addLocalStorage('storeValueInvoiceNo', this.msForm2.invoiceNo)
        }
        this.checkNoContentResult = !data.ifExist
        this.$refs.msForm2.validateField('invoiceNo')
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    compare(key1) {
      return function(a, b) {
        const value1 = a[key1]
        const value2 = b[key1]
        const c = value1 > value2
        return c ? 1 : -1
      }
    },
    amountFormat(val) {
      if (val) {
        return new BigNumber(val).toFormat(2)
      } else {
        return '0.00'
      }
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.finance-charges-project-index {
  position: relative;
  height: 100%;
  &-top {
    padding: 8px 0;
    border-bottom: 1px solid #c6cfde;
    &-fee {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 16px;
      font-weight: 500;
      line-height: 12px;
      color: #5068a1;
    }
    &-unit {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: 600;
      line-height: 12px;
      color: #22548c;
      text-align: left;
    }
    &-normal {
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      line-height: 12px;
      text-align: left;
    }
    .el-divider el-divider--vertical {
      margin: 0 12px;
    }
  }
  &-title {
    height: 30px;
    padding: 0 12px;
    font-size: 12px;
    line-height: 30px;
    background: #fff;
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1), 0 -1px 0 0 #d3dce6 inset;
    &-span {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-weight: 500;
      color: #3953b3;
    }
  }
  &-table {
    /deep/ .ms-table {
      // .el-table__body tr td {
      //   border-bottom: 1px solid #e3e7ed !important;
      // }
    }
    &-sum {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      height: 27px;
      padding-right: 16px;
      font-size: 12px;
      font-weight: 500;
      line-height: 27px;
      color: #22548c;
      text-align: center;
      text-align: right;
      background: #fff;
      box-shadow: 0 -2px 5px 0 rgba(0, 0, 0, 0.1);
      span {
        font-size: 14px;
        color: red;
      }
    }
  }
}
.select-crpt-select {
  width: 374px !important;
  &-popper {
    min-width: 340px !important;
    .select-crpt-select-list-no {
      font-weight: 400;
      line-height: 30px;
      color: #999;
      text-align: center !important;
      text-align: left;
      .el-icon-warning {
        color: #faad14;
      }
    }
    .el-select-dropdown__list .el-select-dropdown__item.hover {
      color: #3953b3 !important;
      background: #e9f3ff !important;
    }
  }
}
.select-payType-select {
  width: 123px !important;
  &-popper {
    min-width: 123px !important;
    .el-select-dropdown__list .el-select-dropdown__item.hover {
      color: #3953b3 !important;
      background: #e9f3ff !important;
    }
  }
}
.ms-textarea {
  width: 100% !important;
}
</style>

<style lang="less">
.el-input-group__append .el-button span {
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
  font-size: 12px;
  color: #202937;
}
.calculator-amount {
  width: 32px;
  height: 12px;
  font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
  font-size: 16px;
  font-weight: 500;
  line-height: 12px;
  color: #5068a1;
  text-align: right;
  vertical-align: middle;
}
.calculator-amount-specical {
  font-size: 18px;
  font-weight: 600;
  color: rgba(255, 64, 79, 1);
}
.el-divider--vertical {
  margin: 0 12px;
}
.ms-button-operation-32 {
  height: 28px !important;
  margin-left: 3px;
}
</style>
