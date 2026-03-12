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

    <div class="finance-charges-project-index-table" style="flex:1;height:0">
      <div class="table-left">
        <div class="ms-assembly">
          <ms-subtitle title="选择项目"></ms-subtitle>
        </div>
        <div class="search-box" style="padding: 8px 12px;">
          <div class="ms-assembly">
            <el-input class="ms-input ms-input-append-button search-input" v-model.trim="searchForm.searchStr" placeholder="关键词检索" clearable @clear="fSearch" style="width: 100% !important;">
              <el-button slot="append" icon="el-icon-search" @click="fSearch"></el-button>
            </el-input>
          </div>
        </div>
        <div class="charge-list">
          <el-table class="ms-table" row-key="rid" height="100%" :data="chgitmList" border stripe @row-dblclick="addChgItem">
            <template slot="empty">
              <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
            </template>
            <el-table-column prop="fkByAdminDeptId.deptName" width="80" header-align="center" align="left" label="行政科室"></el-table-column>
            <el-table-column prop="chgitmName" header-align="center" align="center" label="收费项目"></el-table-column>
            <el-table-column prop="amouMoney" width="80" header-align="center" align="center" label="金额"></el-table-column>
          </el-table>
        </div>
        <div class="ms-assembly">
          <el-pagination class="ms-pagination ms-small-pagination" small @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="searchForm.pageSize" :current-page.sync="searchForm.currentPage" :total="chgitmTotal">
            <span>共 {{ chgitmTotal }} 条</span>
          </el-pagination>
        </div>
      </div>
      <div class="table-right">
        <div class="ms-assembly">
          <ms-subtitle title="待收费项目">
            <div>
              <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-document" style="transform: scale(0.85);" :disabled="msForm2.chgsubList.length == 0" @click="addSchemeDialogVisible = true">保存方案</el-button>
            </div>
          </ms-subtitle>
        </div>
        <div class="chg-list">
          <el-table class="ms-table" row-key="rid" height="100%" :data="msForm2.chgsubList" border stripe>
            <template slot="empty">
              <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
            </template>
            <el-table-column prop="chgitmName" header-align="center" align="left" label="收费项目"></el-table-column>
            <el-table-column prop="benchPrice" width="100" header-align="center" align="center" label="单价"></el-table-column>
            <el-table-column prop="cnum" width="160" header-align="center" align="center" label="数量">
              <template slot-scope="scope">
                <div style="padding: 5px 0;">
                  <el-input-number
                    v-model="scope.row.cnum"
                    :min="1"
                    :step="1"
                    step-strictly
                    @change="
                      (newV, oldV) => {
                        changeCnum(oldV, scope.row)
                      }
                    "
                  ></el-input-number>
                </div>
                <!-- <el-input class="ms-input" style="width: 80px !important" v-model="scope.row.cnum" placeholder=""></el-input> -->
              </template>
            </el-table-column>
            <el-table-column prop="agreeAmount" width="100" header-align="center" align="center" label="协议金额"></el-table-column>
            <el-table-column prop="reduAmount" width="100" header-align="center" align="center" label="减免金额"></el-table-column>
            <el-table-column prop="amoutReceivable" width="110" header-align="center" align="center" label="应收金额">
              <template slot-scope="scope">
                <div style="padding: 5px 0;" class="only-number">
                  <el-input-number v-model="scope.row.amoutReceivable" :disabled="scope.row.benchPrice == '0.00' || scope.row.benchPrice === '0' || scope.row.benchPrice === 0" :min="0" :precision="2" :controls="false" @change="changeAmoutReceivable(scope.row)"></el-input-number>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="amoutReceived" width="60" header-align="center" align="center" label="操作">
              <template slot-scope="scope">
                <i class="iconfont icon_op-Delete-L" style="font-size: 14px;cursor: pointer;" @click="deleteChgItmRow(scope.row)"></i>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="finance-charges-project-index-table-sum">
          合计金额：
          <span>{{ amountFormat(msForm2.chgAmo) }}</span>
        </div>
      </div>
    </div>

    <!-- 流转单 pdf预览，打印,导出组件-->
    <!-- <pdf-printer ref="printerChgRef" uid="" :showleft="true"></pdf-printer> -->
    <frprint ref="printerChgRef"></frprint>
    <!-- 添加方案 -->
    <el-dialog custom-class="ms-dialog" title="保存为收费方案" width="375px" :visible.sync="addSchemeDialogVisible" :close-on-click-modal="false" v-el-drag>
      <el-form class="ms-form" ref="schemeForm" :model="schemeForm" :rules="schemeFormRules">
        <div style="padding:13px 13px 5px">
          <el-form-item prop="schemeName" style="width:100%" label="方案名称" label-width="60px">
            <el-input style="width: 280px !important" class="ms-input" maxlength="32" clearable v-model="schemeForm.schemeName" placeholder=""></el-input>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="eventDialogCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventDialogSure(1)" v-show="!schemeForm.rid">确认</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventDialogSure(1)" v-show="schemeForm.rid">更新原方案</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventDialogSure(2)" v-show="schemeForm.rid">另存为新方案</el-button>
      </span>
    </el-dialog>
    <Scheme ref="schemeRef" @loadScheme="loadScheme"></Scheme>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
import Scheme from './Scheme.vue'
export default {
  name: 'GeneralChargesProjectIndex',
  components: {
    Scheme
  },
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
      formHeight: 0,
      accountBalance: '', // 储值账户余额
      searchForm: {
        searchStr: '',
        currentPage: 1,
        pageSize: 25
      },
      chgitmList: [],
      chgitmTotal: 0,
      addSchemeDialogVisible: false,
      schemeForm: {
        schemeName: '', //方案id
        rid: '' //方案名称
      },
      schemeFormRules: {
        schemeName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入方案名称')
            },
            trigger: ['change', 'blur']
          }
        ]
      }
    }
  },
  watch: {
    'msForm2.chgsubList': {
      handler(newVal) {
        const flag = newVal && newVal.length > 0 ? false : true
        this.$emit('setSubmitBtn', flag)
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
  computed: {},
  async mounted() {
    // 获取操作栏宽度
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PAY_TYPE.key, this.initPayTypeList)
    this.initLastScheme()
    this.setNoType()
    this.fSearch()
  },
  methods: {
    initLastScheme() {
      let lastScheme = this.$msLocalStorage.getLocalStorage('lastScheme')
      if (lastScheme) {
        lastScheme = JSON.parse(lastScheme)
        this.schemeForm.rid = lastScheme.rid
        this.schemeForm.schemeName = lastScheme.schemeName
        this.msForm2.chgsubList = lastScheme.chgsubList
        this.reComputed()
      }
    },
    loadScheme(row) {
      this.schemeForm.rid = row.rid
      this.schemeForm.schemeName = row.schemeName
      this.msForm2.chgsubList = row.chgitmExpList
      this.reComputed()
    },
    openSffaDialog() {
      this.$refs.schemeRef.itemVisible = true
      this.$refs.schemeRef.setSelectedRid(this.schemeForm.rid)
    },
    eventDialogCancel() {
      this.addSchemeDialogVisible = false
      this.$refs['schemeForm'].clearValidate()
    },
    eventDialogSure(type) {
      this.$refs['schemeForm'].validate(valid => {
        if (valid) {
          let data
          const list = JSON.parse(JSON.stringify(this.msForm2.chgsubList))
          const finalChgsubList = []
          list.forEach(chgsub => {
            if (!chgsub.chgitmId) {
              chgsub.chgitmId = chgsub.rid
              delete chgsub.rid
            }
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
          if (type == 1) {
            data = {
              rid: this.schemeForm.rid,
              schemeName: this.schemeForm.schemeName,
              chgitmExpList: finalChgsubList,
              amoutReceivable: this.amountFormat(this.msForm2.chgAmo)
            }
          } else {
            data = {
              schemeName: this.schemeForm.schemeName,
              chgitmExpList: finalChgsubList,
              amoutReceivable: this.amountFormat(this.msForm2.chgAmo)
            }
          }
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/addOrModifyTjChgScheme-1',
            data,
            true,
            true,
            data => {
              this.$store.commit('ROUTER_LOADING', false)
              if (data.type === '00') {
                this.$msSystem.message('保存成功', 'success')
                this.schemeForm.rid = data.tjChgScheme.rid
                this.schemeForm.schemeName = data.tjChgScheme.schemeName
                this.addSchemeDialogVisible = false
              } else {
                this.$msSystem.message(`${data.mess}`, 'error')
              }
            },
            this.error
          )
        }
      })
    },
    changeAmoutReceivable(row) {
      setTimeout(() => {
        if (row.amoutReceivable === '' || row.amoutReceivable === null || row.amoutReceivable === undefined) {
          this.$set(row, 'amoutReceivable', '0.00')
        }
        const reduAmount = new BigNumber(row.agreeAmount).minus(new BigNumber(row.amoutReceivable)).toFixed(2)
        this.$set(row, 'reduAmount', reduAmount)
        this.reComputed()
      }, 50)
    },
    changeCnum(oldV, row) {
      setTimeout(() => {
        if (!row.cnum) {
          this.$set(row, 'cnum', 1)
        }
        const agreeAmount = new BigNumber(row.benchPrice || 0).times(new BigNumber(row.cnum)).toFixed(2)
        const amoutReceivable = new BigNumber(row.amoutReceivable)
          .div(new BigNumber(oldV))
          .times(new BigNumber(row.cnum))
          .toFixed(2)
        const reduAmount = new BigNumber(agreeAmount).minus(new BigNumber(amoutReceivable)).toFixed(2)
        this.$set(row, 'agreeAmount', agreeAmount)
        this.$set(row, 'amoutReceivable', amoutReceivable)
        this.$set(row, 'reduAmount', reduAmount)
        this.reComputed()
      }, 100)
    },
    setSubmitBtn() {
      const flag = this.msForm2.chgsubList && this.msForm2.chgsubList.length > 0 ? false : true
      this.$emit('setSubmitBtn', flag)
    },
    async setNoType() {
      const noType = await this.$msJsStore.getJsStore('noType')
      noType && this.$set(this.msForm2, 'noType', noType)
      this.msForm2.noContent = await this.$msJsStore.getJsStore(CodeEnum.FINANCE_INVOICE_NO.key)
      if (!this.msForm2.noContent) this.ifDisableButton = false
    },
    deleteChgItmRow(item) {
      const index = this.msForm2.chgsubList.findIndex(chgsub => {
        return chgsub.chgitmId === item.chgitmId
      })
      this.msForm2.chgsubList.splice(index, 1)
      this.reComputed()
    },
    addChgItem(item) {
      const itemBak = JSON.parse(JSON.stringify(item))
      this.showChg([itemBak])
    },
    fSearch() {
      this.$msSystem.get(
        this.api + '/npe/getChgitmListPage-1',
        this.searchForm,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            data.chgitmList.forEach(item => {
              item.benchPrice = item.amouMoney
              item.agreeAmount = item.amouMoney
              item.reduAmount = '0.00'
              item.amoutReceivable = item.amouMoney
              item.cnum = 1
              item.chgitmId = item.rid
              delete item.rid
            })
            this.chgitmList = data.chgitmList
            this.chgitmTotal = data.chgitmCount
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    getCurrentPageData(val) {
      this.searchForm.currentPage = val
      this.fSearch()
    },

    // 改变状态
    async changeup() {
      await this.$msJsStore.addJsStore([{ key: 'noType', value: this.msForm2.noType }])
    },
    payCostUnitChange() {
      this.msForm2.payTitle = this.$refs.selectBusinessInputRef.getInput()
      this.setDutyParagraph()
    },
    getReduceCharge() {
      if (!this.msForm2.chgAmo || !this.calculator.amount) {
        this.calculator.reduceCharge = 0
        return
      }
      this.calculator.amount = this.calculator.amount.replace(/[^0-9.]/g, '')
      if (this.calculator.amount.indexOf('.') != -1 && this.calculator.amount.split('.')[1].length > 2) {
        this.calculator.amount = new BigNumber(this.calculator.amount).toFixed(2)
      }
      if (this.calculator.amount - this.msForm2.chgAmo < 0) {
        this.calculator.reduceCharge = 0
        return
      }
      this.calculator.reduceCharge = new BigNumber(this.calculator.amount).minus(new BigNumber(this.msForm2.chgAmo)).toFixed(2)
    },
    // 个人收费
    async showChg(chgList) {
      // 判断列表中是否有相同的收费项目
      const hasSameResult = this.msForm2.chgsubList.find(item => {
        return item.chgitmId === chgList[0].chgitmId
      })

      if (hasSameResult) {
        return
      }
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
      // this.msForm2.noContent = await this.$msJsStore.getJsStore(CodeEnum.FINANCE_INVOICE_NO.key)
      // if (!this.msForm2.noContent) this.ifDisableButton = false
      this.payCostUnitList = []
      this.$nextTick(() => {
        this.$refs.selectBusinessInputRef.setDataList(this.payCostUnitList)
        this.$refs.selectBusinessInputRef.setInput('')
      })
      // this.msForm2.bhkList = JSON.parse(JSON.stringify(chgList))
      // 个人收费取第一条数据按规程生成缴费单位
      // if (this.tabType === '1') {
      //   this.msForm2.bhkList.sort(this.compare('bhkCode'))
      //   this.initPersonPayCostUnit(this.msForm2.bhkList[0])
      // } else {
      //   this.msForm2.bhkList.sort(this.compare('chgdhxcod'))
      //   this.initNoticePayCostUnit(this.msForm2.bhkList)
      // }

      // let finalChgsubList = []
      // this.msForm2.bhkList.forEach(chg => {
      //   const chgsubList = chg
      //   finalChgsubList = finalChgsubList.concat(chgsubList)
      // })
      this.msForm2.chgsubList = this.msForm2.chgsubList.concat(chgList)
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
      // this.showSum()
    },

    reComputed() {
      this.msForm2.chgAmo = 0
      this.msForm2.cnum = 0
      this.msForm2.benchPrice = 0
      this.msForm2.reduAmount = 0
      this.msForm2.agreeAmount = 0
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
      // this.showSum()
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
            invoice: bhk.crpt.crptInvoice.dutyParagraph
          })
        } else {
          this.payCostUnitList.push({ crptName: bhk.crpt.crptName })
        }
        this.payCostUnitList.push({
          crptName: bhk.emp.personName + '(' + bhk.crpt.crptName + ')'
        })
        this.payCostUnitList.push({
          crptName: bhk.crpt.crptName + '(' + bhk.emp.personName + ')'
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
      if (crpt && crpt.invoice && !this.msForm2.dutyParagraph) {
        this.$set(this.msForm2, 'dutyParagraph', crpt.invoice)
      }
    },
    initNoticePayCostUnit(bhkList) {
      if (this.verifyIsBlank(bhkList)) {
        this.payCostUnitList = []
        return
      }
      bhkList.forEach(item => {
        const index = this.payCostUnitList.findIndex(unit => {
          return unit.crptName === item.payUnit
        })
        if (index < 0) {
          this.payCostUnitList.push({ crptName: item.payUnit })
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
      if (this.ifShowDetail) {
        const list = JSON.parse(JSON.stringify(this.msForm2.chgsubList))
        list.forEach(chgsub => {
          const index = finalChgsubList.findIndex(item => {
            return item.rid === chgsub.rid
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
      }
      this.showChgsubList = finalChgsubList
    },
    handleChange(item) {
      this.$set(this.msForm2, 'chgType', item)
      this.$forceUpdate()
      if (item !== CodeEnum.SAVINGS_ACCOUNT.key) return
      // 储值账户列表
      this.getStoredAccountList()
    },
    // 获取储值账户列表
    getStoredAccountList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getTjStoredaccountListAll-1',
        {
          ifNoEnable: true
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
      if (this.verifyIsBlank(value)) {
        return callback(new Error('请输入发票号码'))
      }
      if (!this.checkNoContentResult) {
        return callback(new Error('发票号码重复'))
      }
      return callback()
    },
    validatePayTitle: function(rules, value, callback) {
      if (this.verifyIsBlank(value)) {
        return callback(new Error('请选择缴费单位'))
      }
      if (value.length > 40) {
        this.msForm2.payUnit = value.slice(0, 40)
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
          const params = JSON.parse(JSON.stringify(this.msForm2))

          if (params.noType !== '1') {
            delete params.noContent
          }
          const list = JSON.parse(JSON.stringify(this.msForm2.chgsubList))
          const finalChgsubList = []
          list.forEach(chgsub => {
            if (!chgsub.chgitmId) {
              chgsub.chgitmId = chgsub.rid
              delete chgsub.rid
            }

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
          params.ifPrintDetail = true
          params.settMethod = '2'
          this.submitData(params, checked)
        }
      })
    },
    // 提交方法
    submitData(params, checked) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addCommonChg-1',
        params,
        true,
        true,
        async data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            this.ifDisableButton = true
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
              this.setNoType()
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
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },

  beforeDestroy() {
    // 组件销毁时保存最后一次选择的项目

    if (this.msForm2.chgsubList && this.msForm2.chgsubList.length > 0) {
      const data = {
        chgsubList: this.msForm2.chgsubList,
        schemeName: this.schemeForm.schemeName,
        rid: this.schemeForm.rid
      }

      this.$msLocalStorage.addLocalStorage('lastScheme', JSON.stringify(data))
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
    display: flex;
    flex: 1;
    height: 0;
    .table-left {
      display: flex;
      flex-direction: column;
      width: 344px;
      height: 100%;
      border-right: 4px solid #d1d6df;
      .charge-list {
        flex: 1;
        height: 0;
      }
    }
    .table-right {
      display: flex;
      flex-direction: column;
      width: calc(100% - 348px);
      height: 100%;
      .chg-list {
        flex: 1;
        height: 0;
      }
    }
    /deep/ .ms-table {
      // .el-table__body tr td {
      //   border-bottom: 1px solid #e3e7ed !important;
      // }
    }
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
.ms-table {
  /deep/ .el-input-number {
    width: 130px !important;
    line-height: 28px !important;
    .el-input-number__decrease,
    .el-input-number__increase {
      width: 30px !important;
    }
    .el-input__inner {
      height: 30px !important;
      line-height: 30px !important;
    }
  }
  /deep/ .only-number .el-input-number {
    width: 90px !important;
    line-height: 28px !important;
  }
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
