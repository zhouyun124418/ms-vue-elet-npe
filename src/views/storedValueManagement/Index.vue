<template>
  <div class="stored-value-index">
    <div class="stored-value-box">
      <action-index ref="actionindex" :layoutActionList="layoutActionList" @xz="add" @xg="edit" @tj="addChg" @zf="zf" @bd="buda" @bkfp="bkfp" @eventClear="eventClear" @eventExit="eventExit" @mbpz="dyTempaltePz" @resetPrinter="resetPrinter">
        <div slot="btn-right">
          <el-checkbox class="ms-checkbox" style="margin: 15px 0 0 18px;" v-model="checked">打印前预览</el-checkbox>
        </div>
      </action-index>
      <div class="stored-value-box-content" ref="box">
        <div class="stored-value-box-content-left">
          <company-list-index ref="companyListRef" :boxTabHeight="boxTabHeight" @currentSelect="currentChangeRow"></company-list-index>
        </div>
        <div class="stored-value-box-content-right">
          <finance-charges-project-index ref="financeChargesProjectRef" :tabType="tab" :checklist="checkPersonalList" :settMethod="settMethod" :chargeNames="chargeNames" @clearData="clearData" @showbtn="showbtn" @refresh="refresh"></finance-charges-project-index>
        </div>
      </div>
    </div>
    <!-- fastreport 打印、预览-->
    <frprint :ref="frprint"></frprint>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <company-edit ref="companyEdit" @refresh="refresh"></company-edit>
    <Bdsj ref="bdsj" :checked="checked"></Bdsj>
    <Bkfp ref="bkfp" :checked="checked"></Bkfp>
    <Bdfp ref="bdfp" :checked="checked"></Bdfp>
    <Zffp ref="zffp" :checked="checked" @refresh="refresh"></Zffp>
  </div>
</template>

<script>
import CompanyListIndex from './company/Index.vue'
import CompanyEdit from './edit/Index.vue'
import Bdsj from './supplement/Bdsj.vue'
import Bkfp from './supplement/Bkfp.vue'
import Bdfp from './supplement/Bdfp.vue'
import Zffp from './nullify/Index.vue'
import FinanceChargesProjectIndex from './project/Index'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'StoredValueManagementIndex',
  components: {
    CompanyListIndex,
    CompanyEdit,
    FinanceChargesProjectIndex,
    Bdsj,
    Bkfp,
    Bdfp,
    Zffp
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '04bff199411df216',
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
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: true },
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
        { name: 'zf', disabled: false },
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
        }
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
        reportType: 'REPORT_TYPE_48',
        dataList: [{ uid: 1, name: '', chinesename: '', filepath: '' }]
      },
      // 收据打印模板
      printList1: {
        reportType: 'REPORT_TYPE_49',
        dataList: [{ uid: 1, name: '', chinesename: '', filepath: '' }]
      },
      boxTabHeight: 0,
      selectRow: null
    }
  },
  watch: {
    selectRow(val) {
      this.layoutActionList.forEach(item => {
        if (item.name == 'xg' && val) {
          item.disabled = false
        }
        if ((item.name == 'xg' || item.name == 'tj') && !val) {
          item.disabled = true
        }
        if (item.name == 'tj' && val && val.ifEnable) {
          item.disabled = false
        }
        if (item.name == 'tj' && val && !val.ifEnable) {
          item.disabled = true
        }
      })
    }
  },
  created() {
    this.getParameterListByParameterKeys()
  },
  async mounted() {
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('finance-charges-box-tab'), (offsetWidth, offsetHeight) => (this.boxTabHeight = offsetHeight))
    window['eventTabsWillRemove'] = this.eventExit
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
    zf() {
      this.$refs.zffp.dialogVisible = true
    },
    edit() {
      this.$refs.companyEdit.setEdit(this.selectRow)
    },
    add() {
      this.$refs.companyEdit.setShow()
    },
    refresh() {
      this.$refs.companyListRef.refresh()
    },
    // 发票、收据打印模板配置
    async dyTempaltePz(index) {
      const reportType = ~~index === 1 ? CodeEnum.REPORT_TYPE_49.key : CodeEnum.REPORT_TYPE_48.key
      Tools.setFsPrintTemplate2(this, reportType, this.msFastreport)
    },
    // 发票、收据打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    currentChangeRow(row) {
      this.selectRow = row
      this.$refs.financeChargesProjectRef.initPersonPayCostUnit(row)
    },
    // 打印机设置
    resetPrinter() {
      this.$refs.actionindex.setreportTypeList([CodeEnum.REPORT_TYPE_48.key, CodeEnum.REPORT_TYPE_49.key])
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

    addChg() {
      this.$refs.financeChargesProjectRef.submitForm(this.checked)
    },
    clearData(newVal) {
      if (newVal === '1') {
        this.$refs.financeChargesPersonalRef.clear()
      } else {
        this.$refs.financeChargesNoticeRef.clear()
      }
    },

    // 退出当前模块
    exit() {},
    // 补打
    buda(index) {
      if (index == 1) {
        this.$refs.bdsj.dialogVisible = true
      } else {
        this.$refs.bdfp.dialogVisible = true
      }
    },
    // 补开发票
    bkfp() {
      this.$refs.bkfp.dialogVisible = true
    },
    async showbtn() {
      const res = this.layoutActionList.find(e => e.name === 'bkfp')
      res.disabled = false
      this.noContent = await this.$msJsStore.getJsStore(CodeEnum.FINANCE_INVOICE_NO.key)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.stored-value-index {
  height: 100%;
  background: var(--pageBackGroundColor);
  .stored-value-box {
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
      height: calc(100% - 54px);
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
</style>

<style lang="less"></style>
