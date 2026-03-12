<template>
  <div class="finance-charges-index">
    <div class="finance-charges-box">
      <action-index ref="actionindex" :layoutActionList="layoutActionList" @sffa="sffa" @cx="eventSearch" @tj="addChg" @bd="buda" @bkfp="bkfp" @eventClear="eventClear" @eventExit="eventExit" @mbpz="dyTempaltePz" @resetPrinter="resetPrinter">
        <div slot="btn-right">
          <el-checkbox class="ms-checkbox" style="margin: 15px 0 0 18px;" v-model="checked">打印前预览</el-checkbox>
        </div>
      </action-index>
      <div class="finance-charges-box-tab">
        <div class="finance-charges-box-tab-li" :class="{ active: tab == '1' }" @click="tabFul('1')">人员收费</div>
        <div class="finance-charges-box-tab-li" :class="{ active: tab == '2' }" @click="tabFul('2')">通知单收费</div>
        <div class="finance-charges-box-tab-li" :class="{ active: tab == '3' }" @click="tabFul('3')">通用收费</div>
      </div>
      <div class="finance-charges-box-content" ref="box" v-show="!isGeneralCharge">
        <div class="finance-charges-box-content-left">
          <finance-charges-personal-index ref="financeChargesPersonalRef" :boxTabHeight="boxTabHeight" @personalList="personalList" @getSettMethod="getSettMethod" v-show="tab === '1'" @currentSelect="currentChangeRow"></finance-charges-personal-index>
          <finance-charges-notice-index ref="financeChargesNoticeRef" :boxTabHeight="boxTabHeight" @noticeList="personalList" v-show="tab === '2'" @currentSelect="currentChangeRow"></finance-charges-notice-index>
        </div>
        <div class="finance-charges-box-content-right">
          <finance-charges-project-index ref="financeChargesProjectRef" :tabType="tab" :checklist="checkPersonalList" :settMethod="settMethod" :chargeNames="chargeNames" @clearData="clearData" @showbtn="showbtn" :ifShowSaveBtn="ifShowSaveBtn"></finance-charges-project-index>
        </div>
      </div>
      <div class="general-charges-box" v-show="isGeneralCharge">
        <general-charges-project-index ref="generalChargesProjectRef" @setSubmitBtn="setSubmitBtn" :tabType="tab" :checklist="checkPersonalList" :settMethod="settMethod" :chargeNames="chargeNames" @clearData="clearData" @showbtn="showbtn" :ifShowSaveBtn="true"></general-charges-project-index>
      </div>
    </div>
    <!-- 补打收据&发票、补开发票 -->
    <el-dialog class="dialog" custom-class="ms-dialog" :title="title == '补打' ? title + title2 : title + '发票 '" width="960px" :visible.sync="itemVisible" :close-on-click-modal="false" @close="closedialog" v-el-drag top="5vh">
      <el-container>
        <el-aside width="100%" style="border-right:1px solid #C6CFDE">
          <el-form class="ms-form" ref="dialogForm" label-width="64px" label-position="right" :model="dialogForm" :inline="true">
            <div style="margin-top:8px;">
              <!-- 发票/收据号码 -->
              <el-form-item :label="title2 + '号码'" :prop="numprop">
                <div class="instrument-management-search-box-item">
                  <el-input class="ms-input " v-model="num" placeholder="" @input="findChgByNo" clearable></el-input>
                </div>
              </el-form-item>
              <!-- 体检编号 -->
              <el-form-item label="体检编号" prop="bhkCode">
                <div class="instrument-management-search-box-item">
                  <el-input class="ms-input " v-model="dialogForm.bhkCode" placeholder="" @input="findChgByNo" clearable></el-input>
                </div>
              </el-form-item>
              <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="tableList" highlight-current-row @row-click="rowclick" border stripe>
                <template slot="empty">
                  <empty-index style="margin-top:40px !important;" :type="2"></empty-index>
                </template>
                <el-table-column prop="chgNo" :label="title2 + '号码'" header-align="center" align="center"></el-table-column>
                <el-table-column prop="payTitle" label="缴费单位" header-align="center" align="center"></el-table-column>
                <el-table-column prop="chgAmo" label="收费金额" header-align="center" align="center"></el-table-column>
              </el-table>
            </div>
          </el-form>
        </el-aside>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="bhkItmCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
      </span>
    </el-dialog>
    <!-- fastreport 打印、预览-->
    <frprint :ref="frprint"></frprint>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
  </div>
</template>

<script>
import FinanceChargesNoticeIndex from './notice/Index.vue'
import FinanceChargesPersonalIndex from './personal/Index.vue'
import FinanceChargesProjectIndex from './project/Index'
import GeneralChargesProjectIndex from './general/Index'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'FinanceChargesIndex',
  components: {
    FinanceChargesNoticeIndex,
    FinanceChargesPersonalIndex,
    FinanceChargesProjectIndex,
    GeneralChargesProjectIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '28a16c28f4048fa5',
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      frprint: 'frprint' + this.$msSystem.uuid(),
      tab: '1',
      checked: false,
      checkPersonalList: [],
      checkNoticeList: [],
      settMethod: '2',
      chg: {}, //个人缴费提交数据
      chargeNames: {},
      ifShowSaveBtn: true,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        {
          name: 'bd',
          ico: require('@/assets/ico/ic_bukaifapiao.png'),
          reportName: '补打',
          list: [
            { name: 'tj', menuname: '补打发票', ico: require('@/assets/ico/small/ic_bukaifapiao.png') },
            { name: 'tj', menuname: '补打收据', ico: require('@/assets/ico/small/ic_bukaifapiao.png') }
          ]
        },
        { name: 'bkfp', disabled: false },
        {
          ico: require('@/assets/ico/ic_peizhi.png'),
          reportName: '模板配置',
          name: 'mbpz',
          disabled: false,
          btncode: '85e24e5601c14b99',
          list: [
            {
              ico: require('@/assets/ico/ic_xinzengpeizhi.svg'),
              menuname: '发票'
            },
            {
              ico: require('@/assets/ico/ic_xinzengpeizhi.svg'),
              menuname: '收据'
            }
          ]
        },
        { name: 'sffa', disabled: true }
      ],

      itemVisible: false,
      title: '',
      title2: '',
      dialogForm: {
        printType: '',
        invoiceNo: '',
        receiptNo: '',
        bhkCode: ''
      },
      tableList: [],
      showleft: false,
      // 发票打印模板
      printList: {
        reportType: 'REPORT_TYPE_23',
        dataList: [{ uid: 1, name: '', chinesename: '', filepath: '' }]
      },
      // 收据打印模板
      printList1: {
        reportType: 'REPORT_TYPE_24',
        dataList: [{ uid: 1, name: '', chinesename: '', filepath: '' }]
      },
      boxTabHeight: 0,
      selectRow: null,
      isGeneralCharge: false
    }
  },
  watch: {},
  created() {
    this.getParameterListByParameterKeys()
  },
  async mounted() {
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('finance-charges-box-tab'), (offsetWidth, offsetHeight) => (this.boxTabHeight = offsetHeight))
    window['eventTabsWillRemove'] = this.eventExit
    //获取发票号码
    this.noContent = await this.$msJsStore.getJsStore(CodeEnum.FINANCE_INVOICE_NO.key)
    if (this.noContent) {
      const res = this.layoutActionList.find(e => e.name === 'bkfp')
      res.disabled = false
    }
  },
  computed: {
    submiIconSvg() {
      return `background: url(${require('@/assets/ico/ic_cz-submit.svg')}) center center no-repeat`
    },
    num: {
      get() {
        return this.title2 == '发票' ? this.dialogForm.invoiceNo : this.dialogForm.receiptNo
      },
      set(v) {
        if (this.title2 == '发票') {
          this.dialogForm.invoiceNo = v
        } else {
          this.dialogForm.receiptNo = v
        }
      }
    },
    numprop() {
      return this.title2 == '发票' ? 'invoiceNo' : 'receiptNo'
    }
  },
  methods: {
    sffa() {
      this.$refs.generalChargesProjectRef.openSffaDialog()
    },
    // 发票、收据打印模板配置
    async dyTempaltePz(index) {
      const reportType = ~~index === 1 ? CodeEnum.REPORT_TYPE_24.key : CodeEnum.REPORT_TYPE_23.key
      Tools.setFsPrintTemplate(this, reportType, this.msFastreport)
    },
    // 发票、收据打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    currentChangeRow(row) {
      this.selectRow = row
    },
    // 查询
    eventSearch() {
      // 人员查询
      if (this.tab === '1') return this.$refs.financeChargesPersonalRef && this.$refs.financeChargesPersonalRef.getChargesPerson()
      // 通知单查询
      if (this.tab === '2') return this.$refs.financeChargesNoticeRef && this.$refs.financeChargesNoticeRef.getChargesNotice()
    },
    // 打印机设置
    resetPrinter() {
      this.$refs.actionindex.setreportTypeList([CodeEnum.REPORT_TYPE_23.key, CodeEnum.REPORT_TYPE_24.key])
    },
    // tab关闭
    eventExit() {
      // 此处编写阻止菜单关闭方法
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 清除主体内容事件
    eventClear() {
      this.clearData(this.tab)
    },
    // 获取收费项目名称
    getParameterListByParameterKeys() {
      const data = {
        parameterKeys: 'CHARGING_PROJECTS_1,CHARGING_PROJECTS_2,CHARGING_PROJECTS_3,CHARGING_PROJECTS_4,CHARGING_PROJECTS_5,CHARGING_PROJECTS_6'
      }
      this.$msSystem.get(this.api + '/npe/getChgitmParameterList-1', data, true, true, this.getParameterListByParameterKeysSuccess, this.error)
    },
    getParameterListByParameterKeysSuccess(data) {
      if (data.type === '00') {
        const list = data.parameterList || []
        list.forEach(item => {
          this.chargeNames[item.parameterKey.split('CHARGING_PROJECTS_')[1]] = { chgitmName: item.parameterDescription, rid: item.parameterValue }
        })
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    personalList(newValue) {
      this.checkPersonalList = JSON.parse(JSON.stringify(newValue))
      const res = this.layoutActionList.find(e => e.name === 'tj')
      this.$set(res, 'disabled', this.checkPersonalList.length > 0 ? false : true)
      this.ifShowSaveBtn = this.checkPersonalList.length > 0 ? false : true
    },
    getSettMethod(newVal) {
      this.settMethod = newVal
    },
    addChg() {
      if (this.tab == 3) {
        this.$refs.generalChargesProjectRef.submitForm(this.checked)
      } else {
        this.$refs.financeChargesProjectRef.submitForm(this.checked)
      }
    },
    clearData(newVal) {
      if (newVal === '1') {
        this.$refs.financeChargesPersonalRef.clear()
      } else {
        this.$refs.financeChargesNoticeRef.clear()
      }
    },
    tabFul(val) {
      if (this.tab === val) {
        return
      }
      this.selectRow = null
      this.ifShowSaveBtn = true
      this.tab = val
      this.checkPersonalList = []
      const res = this.layoutActionList.find(e => e.name === 'tj')
      const res2 = this.layoutActionList.find(e => e.name === 'sffa')
      this.$set(res, 'disabled', true)
      if (this.tab == '1') {
        this.$set(res2, 'disabled', true)
        this.isGeneralCharge = false
        this.$refs.financeChargesPersonalRef.reloadGetInfo()
      } else if (this.tab == '2') {
        this.$set(res2, 'disabled', true)
        this.isGeneralCharge = false
        this.$refs.financeChargesNoticeRef.reloadGetInfo()
      } else {
        this.$set(res2, 'disabled', false)
        this.isGeneralCharge = true
        this.$refs.generalChargesProjectRef.setNoType()
        this.$refs.generalChargesProjectRef.setSubmitBtn()
      }
    },

    setSubmitBtn(flag) {
      const res = this.layoutActionList.find(e => e.name === 'tj')
      this.$set(res, 'disabled', flag)
    },
    // 退出当前模块
    exit() {},
    // 补打
    buda(index) {
      this.itemVisible = true
      this.$nextTick(() => {
        this.title = '补打'
        this.title2 = index == 0 ? '发票' : '收据'
        if (index == 0) {
          this.dialogForm.billType = '1'
        } else {
          this.dialogForm.billType = '2'
        }
        this.dialogForm.printType = '1'
      })
    },
    // 补开发票
    bkfp() {
      this.itemVisible = true
      this.$nextTick(() => {
        this.title = '补开'
        this.title2 = '收据'
        this.dialogForm.printType = '2'
        this.dialogForm.billType = '1'
      })
    },
    async showbtn() {
      const res = this.layoutActionList.find(e => e.name === 'bkfp')
      res.disabled = false
      this.noContent = await this.$msJsStore.getJsStore(CodeEnum.FINANCE_INVOICE_NO.key)
    },
    // 根据票据号码或体检编码查询收费信息列表
    findChgByNo() {
      // 发票号,体检编码,体检号只要一个有值就执行
      if (this.dialogForm.invoiceNo || this.dialogForm.bhkCode || this.dialogForm.receiptNo) {
        this.$msSystem.postJson(
          this.api + '/npe/findChgByNo-1',
          this.dialogForm,
          true,
          true,
          data => {
            if (data.type === '00') {
              this.tableList = data.chgList
            }
          },
          this.onError
        )
      } else {
        this.tableList = []
      }
    },
    rowclick(row) {
      this.rid = row.rid
      if (this.title2 == '发票') {
        this.printList.dataList[0].chinesename = row.chgNo
      }
      if (this.title2 == '收据') {
        this.printList.dataList[0].chinesename = row.chgNo
      }
    },
    // 取消
    bhkItmCancel() {
      this.itemVisible = false
    },
    // 确认
    async bhkItmConfirm() {
      if (this.rid) {
        // 补打发票/收据
        if (this.title == '补打') {
          this.reprintChgFastreport()
        }
        // 补开发票
        if (this.title == '补开') {
          this.reprintFastreportInvoice()
        }
      } else {
        this.$msSystem.message('请选择需要' + this.title + this.title2 + '的号码', 'error')
      }
    },

    // fastreport-收据/发票
    async reprintChgFastreport() {
      const keys = this.title2 == '收据' ? CodeEnum.REPORT_TYPE_24.key : CodeEnum.REPORT_TYPE_23.key
      const sheetPrintList = {
        reportType: keys,
        requestmode: 'get',
        api: '/npe/printChg-1',
        dataList: [{ params: { rid: this.rid } }]
      }
      await this.$refs[`${this.frprint}`].showpreview(sheetPrintList)
      this.itemVisible = false
    },
    // fastreport-补开发票
    async reprintFastreportInvoice() {
      const sheetPrintList = {
        reportType: CodeEnum.REPORT_TYPE_23.key,
        requestmode: 'get',
        api: '/npe/changeChgInvoiceNo-1',
        dataList: [{ params: { rid: this.rid, invoiceNo: this.noContent } }]
      }
      await this.$refs[`${this.frprint}`].showpreview(sheetPrintList)
      await this.$msJsStore.addJsStore([{ key: CodeEnum.FINANCE_INVOICE_NO.key, value: parseInt(this.noContent) + 1 + '' }])
      this.itemVisible = false
    },

    closedialog() {
      this.$refs['dialogForm'].resetFields()
      this.tableList = []
      this.rid = ''
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.finance-charges-index {
  height: 100%;
  background: var(--pageBackGroundColor);
  .finance-charges-box {
    height: 100%;
    &-top-btn-img {
      display: inline-block;
      width: 15.49px;
      height: 15.49px;
      margin-right: 8px;
      background-size: 100% 100% !important;
    }
    &-tab {
      display: flex;
      align-items: center;
      height: 30px;
      background: linear-gradient(180deg, #fff, #f2f7f9);
      box-shadow: 0 4px 13px -9px #c2d0df, 0 0 0 0 #c6cfde inset, 0 -1px 0 0 #c6cfde inset;
      &-li {
        width: 88px;
        height: 30px;
        font-size: 12px;
        line-height: 30px;
        text-align: center;
        cursor: pointer;
        background: #eef2f7;
        border-right: 1px solid #c6cfde;
        border-bottom: 1px solid #c6cfde;
      }
      .active {
        font-weight: 600;
        color: #3953b3;
        background: linear-gradient(180deg, #fff, #f2f7f9);
      }
    }
    &-content {
      display: flex;
      align-items: flex-start;
      justify-content: flex-start;
      height: calc(100% - 84px);
      &-left {
        position: relative;
        width: 348px;
        height: 100%;
        border-right: 4px solid #d1d6df;
      }
      &-right {
        width: calc(100% - 348px);
        height: 100%;
      }
    }
  }
  .dialog /deep/.el-table__body tr:last-of-type td {
    // border-bottom: 1px solid #e3e7ed !important;
  }
}
.general-charges-box {
  display: block;
  height: calc(100% - 84px);
}
</style>

<style lang="less"></style>
