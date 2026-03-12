<template>
  <el-dialog custom-class="ms-dialog" title="发卡" width="680px" :visible.sync="visible" :close-on-click-modal="false" v-el-drag top="5vh">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-width="auto" label-position="right" :inline="true" :rules="msRules">
      <div>
        <el-form-item label="发卡对象：" prop="sendType">
          <el-radio-group v-model="msForm.sendType">
            <el-radio class="ms-radio" :label="1">个人</el-radio>
            <el-radio class="ms-radio" :label="2">企业</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="打印：" prop="billType">
          <el-radio-group v-model="msForm.billType">
            <el-radio class="ms-radio" :label="1">发票</el-radio>
            <el-radio class="ms-radio" :label="2">收据</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="发票号码：" prop="invoiceNo" v-if="msForm.billType === 1">
          <el-input class="ms-input" @input="$msValidate.number(msForm, 'invoiceNo')" v-model.trim="msForm.invoiceNo" :maxlength="18" placeholder="请输入" clearable></el-input>
        </el-form-item>
      </div>
      <div>
        <el-form-item label="缴费抬头：" prop="payUnit">
          <el-input class="ms-input" v-model="msForm.payUnit" :maxlength="50" placeholder="请输入" clearable v-if="msForm.sendType === 1"></el-input>
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.crptId" placeholder="请选择" filterable clearable @change="handlePayUnitChange" v-else>
            <el-option v-for="item in crptList" :key="item.rid" :label="item.payTitle" :value="item.rid"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="付款方式：" prop="chgType">
          <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.chgType" placeholder="请选择" clearable>
            <el-option v-for="item in chgTypeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
          </el-select>
        </el-form-item>
      </div>
      <div v-if="msForm.sendType === 2">
        <el-form-item label="税号：" prop="dutyParagraph">
          <el-input style="width: 520px !important;" class="ms-input" v-model="msForm.dutyParagraph" :maxlength="50" placeholder="请输入" clearable></el-input>
        </el-form-item>
      </div>
      <div>
        <el-form-item label="备注：" prop="rmk">
          <el-input style="width: 520px !important;" class="ms-input" v-model="msForm.rmk" :maxlength="300" placeholder="请输入" clearable></el-input>
        </el-form-item>
      </div>
      <div>
        <el-form-item label="数量合计：">
          <span style="font-size: 12px;">{{ (filterList && filterList.length) || 0 }}</span>
        </el-form-item>
        <el-form-item label="应收合计：">
          <span style="font-size: 12px;">{{ receivableTotal }}</span>
        </el-form-item>
      </div>
    </el-form>
    <el-table class="ms-table" ref="msTable" style="width: 100%;" max-height="400" row-key="rid" :data="cardList" border stripe>
      <template slot="empty">
        <empty-index style="margin:30px !important;" :type="2"></empty-index>
      </template>
      <el-table-column prop="cardAmount" label="卡面金额" header-align="center" align="center"></el-table-column>
      <el-table-column prop="buyAmount" label="购买金额" header-align="center" align="center"></el-table-column>
      <el-table-column prop="count" label="数量" header-align="center" align="center"></el-table-column>
      <el-table-column prop="receivable" label="应收合计" header-align="center" align="center"></el-table-column>
    </el-table>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
export default {
  name: 'DistributionIndex',
  props: { selectList: { type: Array, required: true } },
  data() {
    return {
      api: this.$store.state.api,
      visible: false,
      msForm: {
        sendType: 1,
        billType: 1,
        invoiceNo: null,
        crptId: null,
        payUnit: null,
        chgType: null,
        dutyParagraph: null,
        rmk: null
      },
      msRules: {
        sendType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择发卡对象')
            },
            trigger: ['change', 'blur']
          }
        ],
        billType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择打印发票或收据')
            },
            trigger: ['change', 'blur']
          }
        ],
        invoiceNo: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入发票号码')
            },
            trigger: ['change', 'blur']
          }
        ],
        payUnit: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入缴费抬头')
            },
            trigger: ['change', 'blur']
          }
        ],
        chgType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择付款方式')
            },
            trigger: ['change', 'blur']
          }
        ],
        dutyParagraph: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入税号')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      crptList: [],
      chgTypeList: []
    }
  },
  watch: {},
  computed: {
    filterList() {
      return this.selectList.filter(item => item.cardState === 1)
    },
    cardList() {
      const mergeKeys = ['cardAmount', 'buyAmount']
      const mergeSet = new Set()
      const mergeList = []
      this.filterList.forEach(item => {
        const mergeValue = mergeKeys.map(key => item[key]).join('_')
        if (!mergeSet.has(mergeValue)) {
          mergeSet.add(mergeValue)
          mergeList.push({
            ...item,
            mergeValue,
            count: 1
          })
        } else {
          const merge = mergeList.find(m => m.mergeValue === mergeValue)
          merge.count++
        }
      })
      mergeList.forEach(item => {
        const tempAmount = BigNumber(item.buyAmount)
        const tempCount = BigNumber(item.count)
        if (isNaN(tempAmount) || isNaN(tempCount)) {
          item.receivable = 0
        } else {
          item.receivable = tempAmount.times(tempCount).toFixed(2)
        }
      })
      return mergeList
    },
    receivableTotal() {
      return this.cardList
        .reduce((total, item) => {
          return total.plus(item.receivable)
        }, BigNumber(0))
        .toFixed(2)
    }
  },
  created() {
    this.getCrptList()
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PAY_TYPE.key, this.getChgTypeList)
  },
  mounted() {},
  methods: {
    // 获取最新发票号
    getMaxNo() {
      this.msForm.invoiceNo = ''
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getMaxNo-1', {}, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type === '00') {
          this.msForm.invoiceNo = res.maxInvoice || ''
        } else {
          this.$msSystem.message(`${res.mess}`, 'error')
        }
      })
    },
    // 获取企业列表
    getCrptList() {
      this.crptList = []
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getCrptListWithInvoice-1', {}, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type === '00') {
          this.crptList = (res.crptList || []).map(item => {
            item.payTitle = item.crptInvoice?.payTitle || item.crptName || ''
            return item
          })
        } else {
          this.$msSystem.message(`${res.mess}`, 'error')
        }
      })
    },
    // 获取付款方式列表
    getChgTypeList(data) {
      this.chgTypeList = data || []
    },
    // 父组件调用
    setShow() {
      this.visible = true
      this.msForm = {
        sendType: 1,
        billType: 1,
        invoiceNo: null,
        crptId: null,
        payUnit: null,
        chgType: null,
        dutyParagraph: null,
        rmk: null
      }
      this.getMaxNo()
      this.$nextTick(() => {
        this.$refs.msForm?.clearValidate()
      })
    },
    // 缴费抬头选择回调
    handlePayUnitChange() {
      const crpt = this.crptList.find(item => item.rid === this.msForm.crptId)
      this.msForm.payUnit = crpt.payTitle || ''
      this.msForm.dutyParagraph = crpt.crptInvoice?.dutyParagraph || ''
    },
    // 确认提交
    confirm() {
      if (!this.filterList?.length) return this.$msSystem.message('未检测到符合发卡条件的列表', 'warning')
      this.$refs.msForm.validate(val => {
        if (val) {
          const { sendType, billType, invoiceNo, crptId, payUnit, chgType, dutyParagraph, rmk } = this.msForm
          const cardIdList = this.filterList.map(item => item.rid)
          const data = {
            sendType,
            billType,
            payUnit,
            chgType,
            rmk,
            cardIdList,
            chgAmo: this.receivableTotal
          }
          if (sendType === 2) {
            data.crptId = crptId
            data.dutyParagraph = dutyParagraph
          }
          if (billType === 1) {
            data.invoiceNo = invoiceNo
          }
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/addExamCardSend-1',
            data,
            true,
            true,
            res => {
              this.$store.commit('ROUTER_LOADING', false)
              if (res.type === '00') {
                if (res.report) {
                  const dataInfo = {
                    RptDataRefs: res.RptDataRefs || [],
                    rptDatas: res.rptDatas || [],
                    reportCode: res.report?.reportCode,
                    reportFilePath: res.report?.reportFilePath,
                    versionNumber: res.report?.versionNumber || 1
                  }
                  let reportType = ''
                  switch (billType) {
                    case 1:
                      reportType = CodeEnum.REPORT_TYPE_53.key
                      break
                    case 2:
                      reportType = CodeEnum.REPORT_TYPE_54.key
                      break
                    default:
                      break
                  }
                  this.$emit('distributeSuccess', dataInfo, reportType)
                } else {
                  this.$emit('refresh')
                }
              } else {
                this.$msSystem.message(res.mess, 'error')
              }
              this.visible = false
            },
            this.error
          )
        }
      })
    },
    // 取消
    cancel() {
      this.visible = false
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.ms-form {
  padding: 10px;
}
</style>
