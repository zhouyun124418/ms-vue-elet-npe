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
        </div>
        <div>
          <el-form-item label-width="70px" label="发票号码" prop="noContent" v-if="msForm2.noType === '1'">
            <el-input style="width: 150px !important" class="ms-input" v-model="msForm2.noContent" placeholder="" :disabled="ifDisableButton" @input="$msValidate.number(msForm2, 'noContent')" clearable></el-input>
            <el-button class="ms-button ms-button-operation-32" @click="changeNoContent" :disabled="ifShowSaveBtn">{{ ifDisableButton ? '修改' : '保存' }}</el-button>
          </el-form-item>
          <el-form-item :label-width="msForm2.noType === '1' ? '40px' : '70px'" label="收银">
            <el-input class="ms-input ms-input-append-button" style="width: 125px !important" maxlength="8" v-model="calculator.amount" placeholder="请输入金额" @input="$msValidate.number(calculator, 'amount')" clearable>
              <el-button slot="append">元</el-button>
            </el-input>
          </el-form-item>
          <el-form-item label-width="50px" label="找零：">
            <span class="calculator-amount">¥ {{ amountFormat(calculator.reduceCharge) }}</span>
          </el-form-item>
          <el-divider direction="vertical"></el-divider>
          <el-form-item label-width="65px" label="应收合计：">
            <span class="calculator-amount calculator-amount-specical">¥ {{ amountFormat(msForm2.chgAmo) }}</span>
          </el-form-item>
          <template v-if="ifUsePecard && tabType == '1' && settMethod == '2'">
            <el-divider direction="vertical"></el-divider>
            <el-form-item label-width="90px" label="体检卡金额：">
              <span class="calculator-amount">¥ {{ totalCardAmount }}</span>
            </el-form-item>
            <el-divider direction="vertical"></el-divider>
            <el-form-item label-width="90px" label="还需缴费金额：">
              <span class="calculator-amount">¥ {{ otherPayAmount }}</span>
            </el-form-item>
          </template>
        </div>
        <div>
          <el-form-item label-width="70px" label="缴费单位" prop="payTitle">
            <ms-select-business-input ref="selectBusinessInputRef" :innerWidth="368" :hideSearch="true" @eventInputContentChange="payCostUnitChange" dataNameFiled="crptName" clearable></ms-select-business-input>
          </el-form-item>
          <el-form-item label-width="70px" label="税号" prop="dutyParagraph">
            <el-input style="width: 180px !important" class="ms-input" v-model="msForm2.dutyParagraph" maxlength="32" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="70px" label="付款方式" prop="chgType">
            <el-select class="ms-select select-payType-select" popper-class="ms-select-popper select-payType-select-popper" @change="handleChange" v-model="msForm2.chgType" placeholder="">
              <el-option v-for="(item, index) in getPayType()" :key="index" :label="item.codeName" :value="item.codeNo">
                <span style="float: left">{{ item.codeName }}</span>
              </el-option>
            </el-select>
          </el-form-item>
          <!-- 储值账户-企业 单选-->
          <el-form-item v-if="msForm2.chgType === codeEnum.SAVINGS_ACCOUNT.key" label-width="70px" label="储值账户" prop="accountId">
            <ms-select-business ref="selectAccountRef" dataPyxNameFiled="pyxName" dataKeyField="rid" dataLabelField="crptName" :innerWidth="368" @eventChange="eventAccoutChange"></ms-select-business>
          </el-form-item>
          <!-- 账户余额 -->
          <el-form-item v-if="msForm2.chgType === codeEnum.SAVINGS_ACCOUNT.key && msForm2.accountId" label-width="70px" label="账户余额">
            <span class="calculator-amount">：¥ {{ accountBalance }}</span>
          </el-form-item>
        </div>
        <div style="padding-right: 10%">
          <el-form-item label-width="70px" label="备注" style="width: 100%">
            <el-input style="width: 100%" class="ms-textarea" type="textarea" :rows="2" resize="none" v-model="msForm2.rmk" placeholder="" maxlength="150" clearable></el-input>
          </el-form-item>
        </div>
      </el-form>
    </div>
    <div class="project-main">
      <div class="project-main-left">
        <div class="ms-assembly">
          <ms-subtitle title="待收费项目">
            <div>
              <el-checkbox class="ms-checkbox" label="1" v-model="ifShowDetail" @change="showSum" v-if="tabType === '1'">是否打印明细</el-checkbox>
            </div>
          </ms-subtitle>
        </div>
        <div class="finance-charges-project-index-table">
          <el-table class="ms-table" row-key="rid" :height="tableHeight" :max-height="tableHeight" :data="showChgsubList" border stripe>
            <template slot="empty">
              <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
            </template>
            <el-table-column prop="chgitmName" header-align="center" align="left" label="收费项目"></el-table-column>
            <el-table-column prop="benchPrice" width="100" header-align="center" align="center" label="单价"></el-table-column>
            <el-table-column prop="cnum" width="100" header-align="center" align="center" label="数量"></el-table-column>
            <el-table-column prop="agreeAmount" width="100" header-align="center" align="center" label="协议金额"></el-table-column>
            <el-table-column prop="reduAmount" width="100" header-align="center" align="center" label="减免金额"></el-table-column>
            <el-table-column prop="amoutReceivable" width="100" header-align="center" align="center" label="应收金额"></el-table-column>
          </el-table>
          <div class="finance-charges-project-index-table-sum">
            合计金额：
            <span>{{ amountFormat(msForm2.chgAmo) }}</span>
          </div>
        </div>
      </div>
      <!-- 体检卡 -->
      <PecardIndex ref="PecardIndexRef" v-if="ifUsePecard && tabType == '1' && settMethod == '2'" @showPecardAdd="showPecardAdd" @pecardChange="pecardChange"></PecardIndex>
    </div>
    <!-- 流转单 pdf预览，打印,导出组件-->
    <!-- <pdf-printer ref="printerChgRef" uid="" :showleft="true"></pdf-printer> -->
    <frprint ref="printerChgRef"></frprint>
    <!-- 添加体检卡 -->
    <PecardAddIndex ref="PecardAddIndexRef" v-if="ifUsePecard && tabType == '1' && settMethod == '2'" @addPecard="addPecard"></PecardAddIndex>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
import PecardIndex from '@/views/medical/register/components/layout/pecard/Index.vue'
import PecardAddIndex from '@/views/medical/register/components/layout/pecardadd/Index.vue'
export default {
  name: 'FinanceChargesProjectIndex',
  components: { PecardIndex, PecardAddIndex },
  props: {
    checklist: { type: Array, defaul: () => [] },
    tabType: { type: String, value: '' },
    settMethod: { type: String, value: '' },
    chargeNames: {},
    ifShowSaveBtn: { type: Boolean, value: true }
  },
  data() {
    return {
      api: this.$store.state.api,
      codeEnum: CodeEnum,
      msForm2: {
        bhkList: [],
        noType: '1',
        noContent: '',
        payTitle: '',
        dutyParagraph: '',
        chgAmo: 0,
        chgType: '',
        rmk: '',
        cnum: 0,
        benchPrice: 0,
        agreeAmount: 0,
        reduAmount: 0,
        chgsubList: [],
        accountId: ''
      },
      payTypeList: [],
      calculator: {
        amount: '',
        reduceCharge: 0 // 找零
      },
      ifDisableButton: true,
      ifShowDetail: true,
      payCostUnitList: [],
      showChgsubList: [],
      checkNoContentResult: true,
      rules: {
        noContent: [{ validator: this.validateNoContent, trigger: ['blur', 'change'] }],
        payTitle: [{ validator: this.validatePayTitle, trigger: ['blur', 'change'] }],
        chgType: [{ validator: this.validateChgType, trigger: ['blur', 'change'] }],
        accountId: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择储值账户')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      indexTableHeight: 0,
      accountBalance: '', // 储值账户余额
      ifUsePecard: false,
      totalCardAmount: '0.00'
    }
  },
  watch: {
    checklist: {
      handler(newVal) {
        this.showChg(newVal)
      },
      deep: true
    },
    'calculator.amount'(newVal) {
      this.getReduceCharge()
    },
    'msForm2.chgAmo'(newVal) {
      this.getReduceCharge()
    },
    'msForm2.chgType'(newVal) {
      this.accountBalance = ''
      this.msForm2.accountId = ''
      if (newVal != CodeEnum.SAVINGS_ACCOUNT.key) return
      this.msForm2.noType = '2'
    },
    ifShowDetail(newVal) {
      this.$msLocalStorage.addLocalStorage('ifShowDetail', newVal)
    }
  },
  computed: {
    tableHeight() {
      return this.indexTableHeight - 30
    },
    otherPayAmount() {
      const chgAmount = new BigNumber(this.msForm2.chgAmo)
      const totalCardAmount = new BigNumber(this.totalCardAmount)
      if (chgAmount.gt(totalCardAmount)) {
        return chgAmount.minus(totalCardAmount).toFixed(2)
      }
      return '0.00'
    }
  },
  created() {},
  async mounted() {
    this.ifShowDetail = eval(this.$msLocalStorage.getLocalStorage('ifShowDetail') ?? true)
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('finance-charges-project-index-table'), (offsetWidth, offsetHeight) => (this.indexTableHeight = offsetHeight))
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PAY_TYPE.key, this.initPayTypeList)
    const noType = await this.$msJsStore.getJsStore('noType')
    noType && this.$set(this.msForm2, 'noType', noType)
    // 是否是用体检卡
    this.$msApiCache.parameterCacheValue(this, 'IF_NEED_USE_TJK', data => {
      this.ifUsePecard = data == '1'
    })
  },
  methods: {
    // 改变状态
    async changeup() {
      await this.$msJsStore.addJsStore([{ key: 'noType', value: this.msForm2.noType }])
    },
    payCostUnitChange() {
      this.msForm2.payTitle = this.$refs.selectBusinessInputRef.getInput()
      this.setDutyParagraph()
    },
    getReduceCharge() {
      let chgAmount = 0
      if (this.ifUsePecard && this.tabType === '1' && this.settMethod == '2') {
        chgAmount = this.otherPayAmount
      } else {
        chgAmount = this.msForm2.chgAmo
      }
      if (!chgAmount || !this.calculator.amount) {
        this.calculator.reduceCharge = 0
        return
      }
      this.calculator.amount = this.calculator.amount.replace(/[^0-9.]/g, '')
      if (this.calculator.amount.indexOf('.') != -1 && this.calculator.amount.split('.')[1].length > 2) {
        this.calculator.amount = new BigNumber(this.calculator.amount).toFixed(2)
      }
      if (this.calculator.amount - chgAmount < 0) {
        this.calculator.reduceCharge = 0
        return
      }
      this.calculator.reduceCharge = new BigNumber(this.calculator.amount).minus(new BigNumber(chgAmount)).toFixed(2)
    },
    // 个人收费
    async showChg(chgList) {
      this.msForm2.dutyParagraph = ''
      this.msForm2.payTitle = ''
      this.msForm2.chgType = ''
      this.msForm2.chgAmo = 0
      this.msForm2.cnum = 0
      this.msForm2.benchPrice = 0
      this.msForm2.reduAmount = 0
      this.msForm2.agreeAmount = 0
      this.msForm2.rmk = ''
      this.$nextTick(() => {
        this.$refs.msForm2.clearValidate(['dutyParagraph', 'chgType'])
      })
      this.msForm2.noContent = await this.$msJsStore.getJsStore(CodeEnum.FINANCE_INVOICE_NO.key)
      if (!this.msForm2.noContent) this.ifDisableButton = false
      this.payCostUnitList = []
      this.$nextTick(() => {
        this.$refs.selectBusinessInputRef.setDataList(this.payCostUnitList)
        this.$refs.selectBusinessInputRef.setInput('')
      })
      this.msForm2.bhkList = JSON.parse(JSON.stringify(chgList))
      // 个人收费取第一条数据按规程生成缴费单位
      if (this.tabType === '1') {
        this.msForm2.bhkList.sort(this.compare('bhkCode'))
        this.initPersonPayCostUnit(this.msForm2.bhkList[0])
      } else {
        this.msForm2.bhkList.sort(this.compare('chgdhxcod'))
        this.initNoticePayCostUnit(this.msForm2.bhkList)
      }
      let finalChgsubList = []
      this.msForm2.bhkList.forEach(chg => {
        const chgsubList = chg.chgsubList
        finalChgsubList = finalChgsubList.concat(chgsubList)
      })
      this.msForm2.chgsubList = finalChgsubList
      if (!this.verifyIsBlank(this.msForm2.chgsubList)) {
        this.msForm2.chgsubList.forEach(chgsub => {
          this.msForm2.chgAmo = new BigNumber(this.msForm2.chgAmo).plus(new BigNumber(chgsub.amoutReceivable)).toFixed(2)
          this.msForm2.cnum = new BigNumber(this.msForm2.cnum).plus(new BigNumber(chgsub.cnum)).toFixed(2)
          this.msForm2.benchPrice = new BigNumber(this.msForm2.benchPrice).plus(new BigNumber(chgsub.benchPrice)).toFixed(2)
          this.msForm2.reduAmount = new BigNumber(this.msForm2.reduAmount).plus(new BigNumber(chgsub.reduAmount)).toFixed(2)
          const oneAgreeAmount = new BigNumber(chgsub.agreeAmount || 0).multipliedBy(chgsub.cnum)
          this.msForm2.agreeAmount = new BigNumber(this.msForm2.agreeAmount).plus(oneAgreeAmount).toFixed(2)
        })
      }
      this.showSum()
      if (this.ifUsePecard && this.tabType === '1' && this.settMethod == '2') {
        const pecardList = []
        chgList.forEach(item => {
          pecardList.push(...item.examCardExpList)
        })
        this.$refs.PecardIndexRef?.setPecardList(pecardList)
      }
    },
    // 初始化缴费单位
    initPersonPayCostUnit(bhk) {
      if (this.verifyIsBlank(bhk)) {
        this.payCostUnitList = []
        return
      }
      this.payCostUnitList.push({
        crptName: bhk.emp.personName
      })
      if (!this.verifyIsBlank(bhk.crpt)) {
        if (bhk.crpt.crptInvoice) {
          this.payCostUnitList.push({
            crptName: bhk.crpt.crptName,
            // invoice: bhk.crpt.crptInvoice.dutyParagraph
            invoice: bhk.crpt.dutyParagraph
          })
        } else {
          this.payCostUnitList.push({ crptName: bhk.crpt.crptName })
        }
        this.payCostUnitList.push({
          crptName: bhk.emp.personName + '(' + bhk.crpt.crptName + ')'
        })
        this.payCostUnitList.push({
          crptName: bhk.crpt.crptName + '(' + bhk.emp.personName + ')',
          invoice: bhk.crpt.dutyParagraph
        })
      }
      this.msForm2.payTitle = bhk.emp.personName
      this.$nextTick(() => {
        this.$refs.selectBusinessInputRef.setDataList(this.payCostUnitList)
        this.$refs.selectBusinessInputRef.setInput(bhk.emp.personName)
      })
    },
    setDutyParagraph() {
      const crpt = this.payCostUnitList.find(item => {
        return item.crptName === this.msForm2.payTitle
      })
      if (crpt && crpt.invoice) {
        this.$set(this.msForm2, 'dutyParagraph', crpt.invoice)
      } else {
        this.$set(this.msForm2, 'dutyParagraph', '')
      }
    },
    initNoticePayCostUnit(bhkList) {
      if (this.verifyIsBlank(bhkList)) {
        this.payCostUnitList = []
        return
      }
      bhkList.forEach(item => {
        if (item.payTitleList?.length) {
          const newArr = item.payTitleList.filter(payTitle => {
            return !this.payCostUnitList.find(unit => unit.crptName === payTitle)
          })
          this.payCostUnitList.push(
            ...newArr.map(crptName => {
              return { crptName }
            })
          )
        }
      })
      this.msForm2.payTitle = this.payCostUnitList[0].crptName
      this.$nextTick(() => {
        this.$refs.selectBusinessInputRef.setDataList(this.payCostUnitList)
        this.$refs.selectBusinessInputRef.setInput(this.payCostUnitList[0].crptName)
      })
    },
    // 是否打印详情
    showSum() {
      this.showChgsubList = []
      const finalChgsubList = []
      if (this.ifShowDetail || this.tabType == 2) {
        const list = JSON.parse(JSON.stringify(this.msForm2.chgsubList))
        list.forEach(chgsub => {
          const index = finalChgsubList.findIndex(item => {
            return item.chgitmId === chgsub.chgitmId
          })
          if (index < 0) {
            const oneAgreeAmount = new BigNumber(chgsub.agreeAmount || 0)
            chgsub.agreeAmount = oneAgreeAmount.toFixed(2)
            finalChgsubList.push(chgsub)
          } else {
            finalChgsubList[index].cnum = parseInt(finalChgsubList[index].cnum) + parseInt(chgsub.cnum)
            finalChgsubList[index].amoutReceivable = new BigNumber(finalChgsubList[index].amoutReceivable).plus(new BigNumber(chgsub.amoutReceivable)).toFixed(2)
            finalChgsubList[index].reduAmount = new BigNumber(finalChgsubList[index].reduAmount).plus(new BigNumber(chgsub.reduAmount)).toFixed(2)
            const oneAgreeAmount = new BigNumber(chgsub.agreeAmount || 0)
            finalChgsubList[index].agreeAmount = new BigNumber(finalChgsubList[index].agreeAmount).plus(oneAgreeAmount).toFixed(2)
          }
        })
      } else {
        const showCheckBhkchg = {}
        const list = JSON.parse(JSON.stringify(this.msForm2.chgsubList))
        list.forEach(item => {
          const peType = item.peType
          const arr = showCheckBhkchg[peType] ? showCheckBhkchg[peType] : []
          arr.push(item)
          showCheckBhkchg[peType] = arr
        })
        for (const key in showCheckBhkchg) {
          const list = showCheckBhkchg[key]
          const bhkckg = {
            chgitmName: this.chargeNames[key]?.chgitmName || '',
            cnum: 1,
            benchPrice: 0,
            agreeAmount: 0,
            amoutReceivable: 0,
            reduAmount: 0
          }
          list.forEach(item => {
            const benchPrice = new BigNumber(item.benchPrice || 0).multipliedBy(item.cnum)
            bhkckg.benchPrice = new BigNumber(bhkckg.benchPrice).plus(benchPrice).toFixed(2)
            const agreeAmount = new BigNumber(item.agreeAmount || 0)
            bhkckg.agreeAmount = new BigNumber(bhkckg.agreeAmount).plus(agreeAmount).toFixed(2)
            bhkckg.amoutReceivable = new BigNumber(bhkckg.amoutReceivable).plus(new BigNumber(item.amoutReceivable)).toFixed(2)
            bhkckg.reduAmount = new BigNumber(bhkckg.reduAmount).plus(new BigNumber(item.reduAmount)).toFixed(2)
          })
          finalChgsubList.push(bhkckg)
        }
      }
      this.showChgsubList = finalChgsubList
    },
    handleChange(item) {
      this.$set(this.msForm2, 'chgType', item)
      this.$forceUpdate()
      if (item !== CodeEnum.SAVINGS_ACCOUNT.key || !this.checklist.length) return
      // 储值账户列表
      this.getStoredAccountList()
    },
    // 获取储值账户列表
    getStoredAccountList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/findStoredAccountList-1',
        {
          bhkIdList: this.tabType == '1' ? this.checklist.map(e => e.rid) : [], // 体检信息rid
          chgdhxIdList: this.tabType == '2' ? this.checklist.map(e => e.rid) : [] // 通知单rid
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            // 设置组件显示
            this.$nextTick(() => {
              this.$refs.selectAccountRef && this.$refs.selectAccountRef.setDataList(data.tjStoredaccountList || [])
            })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 选择储值账户rid
    eventAccoutChange() {
      const res = this.$refs.selectAccountRef && this.$refs.selectAccountRef.getData()
      this.msForm2.accountId = res?.rid || ''
      this.accountBalance = res?.accountBalance || '0.00'
    },
    initPayTypeList(data) {
      this.payTypeList = data
    },
    // 付款方式
    getPayType() {
      const payTypeList = []
      if (!this.verifyIsBlank(this.payTypeList)) {
        this.payTypeList.forEach(item => {
          if (item.codeNo === item.codeLevelNo) {
            return
          }
          // 预付费及时到账
          if (this.settMethod === '2' && this.tabType === '1') {
            if (item.codeLevelNo.startsWith(CodeEnum.TIMELY_ARRIVAL.key)) {
              payTypeList.push(item)
            }
          } else {
            payTypeList.push(item)
          }
        })
      }
      if (!this.msForm2.chgType) {
        const index = payTypeList.findIndex(item => {
          return item.codeNo === CodeEnum.DEFAULT_PAYTYPE.key
        })
        if (index >= 0) {
          this.$set(this.msForm2, 'chgType', payTypeList[index].codeNo)
        }
      }
      return payTypeList
    },
    // 验证值是否为空
    verifyIsBlank: function(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    },
    validateNoContent: function(rules, value, callback) {
      if (this.msForm2.bhkList.length > 0 && this.verifyIsBlank(value)) {
        return callback(new Error('请输入发票号码'))
      }
      if (!this.checkNoContentResult) {
        return callback(new Error('发票号码重复'))
      }
      return callback()
    },
    validatePayTitle: function(rules, value, callback) {
      if (this.msForm2.bhkList.length > 0 && this.verifyIsBlank(value)) {
        return callback(new Error('请选择缴费单位'))
      }
      if (value.length > 40) {
        this.msForm2.payUnit = value.slice(0, 40)
      }
      return callback()
    },
    validateChgType: function(rules, value, callback) {
      if (this.msForm2.bhkList.length > 0 && this.verifyIsBlank(value)) {
        return callback(new Error('请选择付款方式'))
      }
      return callback()
    },
    // 提交
    async submitForm(checked) {
      this.$refs['msForm2'].validate(valid => {
        if (valid) {
          if (this.msForm2.bhkList.length === 0) return this.$msSystem.message(`请选择提交的数据`, 'warning')
          const params = JSON.parse(JSON.stringify(this.msForm2))

          if (params.noType !== '1') {
            delete params.noContent
          }
          const bhkList = []
          params.bhkList.forEach(item => {
            bhkList.push({ rid: item.rid })
          })
          if (this.tabType === '1') {
            params.bhkList = bhkList
            params.settMethod = this.settMethod
          } else {
            params.chgdhxList = bhkList
          }
          const list = JSON.parse(JSON.stringify(this.msForm2.chgsubList))
          const finalChgsubList = []
          list.forEach(chgsub => {
            const index = finalChgsubList.findIndex(item => {
              return item.chgitmId === chgsub.chgitmId
            })
            if (index < 0) {
              if (chgsub.bhkchgId) {
                const arr = []
                arr.push(chgsub.bhkchgId)
                chgsub.bhkchgIdList = arr
              }
              finalChgsubList.push(chgsub)
            } else {
              const arr = finalChgsubList[index].bhkchgIdList || []
              if (chgsub.bhkchgId && arr.indexOf(chgsub.bhkchgId) < 0) {
                arr.push(chgsub.bhkchgId)
              }
              finalChgsubList[index].bhkchgIdList = arr
              finalChgsubList[index].cnum = parseInt(finalChgsubList[index].cnum) + parseInt(chgsub.cnum)
              finalChgsubList[index].amoutReceivable = new BigNumber(finalChgsubList[index].amoutReceivable).plus(new BigNumber(chgsub.amoutReceivable)).toFixed(2)
              finalChgsubList[index].reduAmount = new BigNumber(finalChgsubList[index].reduAmount).plus(new BigNumber(chgsub.reduAmount)).toFixed(2)
              finalChgsubList[index].agreeAmount = new BigNumber(finalChgsubList[index].agreeAmount).plus(new BigNumber(chgsub.agreeAmount)).toFixed(2)
            }
          })
          finalChgsubList.forEach(item => {
            const num = new BigNumber(new BigNumber(item.agreeAmount).minus(item.reduAmount)).div(item.agreeAmount).toFixed(2)
            item.reduDiscnt = isNaN(num) ? '0.00' : num
          })
          params.chgsubList = finalChgsubList
          params.ifPrintDetail = this.ifShowDetail && this.tabType == 1 ? this.ifShowDetail : false
          if (this.ifUsePecard && this.tabType === '1' && this.settMethod == '2') {
            params.examCardExpList = this.$refs.PecardIndexRef?.getPecardList()
            params.ifUseCard = Boolean(params.examCardExpList?.length)
            if (new BigNumber(this.otherPayAmount).gt(0)) {
              params.deductAmo = this.totalCardAmount
            } else {
              params.deductAmo = this.amountFormat(this.msForm2.chgAmo)
            }
          }
          this.submitData(params, checked)
        }
      })
    },
    // 提交方法
    submitData(params, checked) {
      if (params.noType != '2' && params.chgType == CodeEnum.SAVINGS_ACCOUNT.key) return this.$msSystem.message(`储值账户不能开具发票`, 'error')
      this.$store.commit('ROUTER_LOADING', true)
      const url = this.tabType === '1' ? '/npe/addChg-1' : '/npe/addChgCharge-1'
      this.$msSystem.postJson(
        this.api + url,
        params,
        true,
        true,
        async data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            this.ifDisableButton = true
            this.calculator.amount = ''
            this.calculator.reduceCharge = 0
            // 清空左侧筛选条件
            this.$emit('clearData', this.tabType)
            // 打印发票是 发票号+1
            if (this.msForm2.noType === '1') {
              await this.$msJsStore.addJsStore([
                {
                  key: CodeEnum.FINANCE_INVOICE_NO.key,
                  value: parseInt(this.msForm2.noContent) + 1 + ''
                }
              ])
              // 更新页面补开发票按钮
              this.$emit('showbtn')
            }
            if (data.report) {
              const dataInfo = {
                RptDataRefs: data.RptDataRefs || [],
                rptDatas: data.rptDatas || [],
                reportCode: data.report.reportCode,
                reportFilePath: data.report.reportFilePath,
                versionNumber: data.report.versionNumber || 1
              }
              //报告模板类型
              const reportType = this.msForm2.noType === '1' ? CodeEnum.REPORT_TYPE_23.key : CodeEnum.REPORT_TYPE_24.key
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
      if (!this.msForm2.noContent) {
        this.ifDisableButton = false
        return
      }
      if (this.ifDisableButton) {
        this.ifDisableButton = false
        return
      }
      const params = {
        noType: this.msForm2.noType,
        noContent: this.msForm2.noContent
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.post(this.api + '/npe/checkNoRepeat-1', params, true, true, this.changeNoContentSuccess, this.error)
    },
    async changeNoContentSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        if (data.ifRepeat) {
          this.$msSystem.message(`发票号码重复`, 'warning')
          this.ifDisableButton = false
        } else {
          this.ifDisableButton = true
          await this.$msJsStore.addJsStore([
            {
              key: CodeEnum.FINANCE_INVOICE_NO.key,
              value: this.msForm2.noContent
            }
          ])
        }
        this.checkNoContentResult = !data.ifRepeat
        this.$refs.msForm2.validateField('noContent')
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
    // 打开添加体检卡弹框
    showPecardAdd() {
      this.$refs.PecardAddIndexRef?.setShow()
    },
    // 添加体检卡
    addPecard(pecard) {
      this.$refs.PecardIndexRef?.addPecard(pecard)
    },
    // 体检卡变更回调
    pecardChange() {
      this.totalCardAmount = this.calculateCardAmount()
      this.getReduceCharge()
    },
    // 计算卡面金额合计
    calculateCardAmount() {
      let amount = new BigNumber(0)
      const pecardList = this.$refs.PecardIndexRef?.getPecardList()
      pecardList.forEach(item => {
        amount = amount.plus(new BigNumber(item.remainAmount))
      })
      return amount.toFixed(2)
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
  display: flex;
  flex-direction: column;
  height: 100%;
  &-top {
    padding: 8px 0;
    background: var(--pageBackGroundColor);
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
    height: calc(100% - 30px);
    &-sum {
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
  .project-main {
    display: flex;
    flex: 1;
    min-height: 100px;
    &-left {
      flex: 1;
      min-width: 250px;
      height: 100%;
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
