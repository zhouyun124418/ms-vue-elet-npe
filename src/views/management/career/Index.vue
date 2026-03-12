<template>
  <div class="management-medical-index">
    <action-index
      ref="actionIndexRef"
      :layoutActionList="layoutActionList"
      @cx="cx"
      @dk="dk"
      @mbpz="dyTempaltePz"
      @dy="
        $msSystem.debounce(() => {
          eventBtnClick(1)
        })
      "
      @yl="eventBtnClick(2)"
      @pdfdc="eventBtnClick(3)"
      @qddc="eventBtnClick(4)"
      @chex="eventRevoke"
      @eventExit="eventExit"
      @resetPrinter="resetPrinter"
    ></action-index>
    <!-- 身份证自动读卡 -->
    <ms-ipc style="height:170px!important" :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
    <div class="management-medical-index-content">
      <!-- 左侧信息 -->
      <div class="management-medical-index-content-left">
        <div v-show="ifPanelShow" class="conditions-box">
          <ms-headline title="检索条件" class="ms-headline">
            <div class="dept-search-index-left-btnbox" style="cursor: pointer;" @click="ifPanelShow = false">
              <i :class="ifShowIcon" />
            </div>
          </ms-headline>
          <medical-searchconditions-index ref="medicalSearchconditionsIndex" @eventSearch="eventSearch" :selectTypeList="selectTypeList"></medical-searchconditions-index>
          <ms-headline title="待打印" class="ms-headline"></ms-headline>
          <medical-waitprint-index ref="waitPrintIndexRef" :selectTypeList="selectTypeList"></medical-waitprint-index>
        </div>
        <div class="conditions-box-lefthide" v-show="!ifPanelShow">
          <div class="conditions-box-btnbox" @click="ifPanelShow = true">
            <i :class="ifShowIcon" />
          </div>
          <div class="conditions-box-textbox">
            展开查询条件
          </div>
        </div>
      </div>
      <!-- 右侧信息 -->
      <div style=" display: flex;flex:1;width:0;height:100%">
        <div class="management-medical-index-content-rightone">
          <ms-headline title="其他列表" class="ms-headline" slotLayout="right">
            <div class="print-setting">
              <el-checkbox class="ms-checkbox" style="margin-left:10px" v-model="selectcurrentpage" @change="selectcurrentpageChange">全选当前页</el-checkbox>
              <div>
                <span style="margin-left:10px">打印模板</span>
                <el-select class="ms-select model-select" popper-class="ms-select-popper" :disabled="isDisabled" v-model="printModel" placeholder="请选择" clearable>
                  <el-option v-for="item in selectModeList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
                </el-select>
              </div>
            </div>
          </ms-headline>
          <medical-searchresult-index ref="medicalSearchresultIndex" @eventChecked="eventChecked" @changeRow="cunrentChangeRow"></medical-searchresult-index>
        </div>
        <div class="management-medical-index-content-righttwo">
          <ms-headline title="复检列表" class="ms-headline" slotLayout="right">
            <div class="print-setting">
              <div>
                <el-checkbox class="ms-checkbox" style="margin-left:10px" v-model="selectcurrentTwopage" @change="selectcurrentTwopageChange">全选当前页</el-checkbox>
                <!-- <el-divider direction="vertical"></el-divider> -->
                <!-- <el-radio-group class="ms-radio-group" v-model="reviewState">
                  <el-radio class="ms-radio" :label="0">全部</el-radio>
                  <el-radio class="ms-radio" :label="1">复检完成</el-radio>
                  <el-radio class="ms-radio" :label="2">复检未完成</el-radio>
                </el-radio-group> -->
              </div>
              <div>
                <span style="margin-left:10px">打印模板</span>
                <el-select class="ms-select model-select" popper-class="ms-select-popper" :disabled="isTwoDisabled" v-model="printTwoModel" placeholder="请选择" clearable>
                  <el-option v-for="item in selectModeList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
                </el-select>
              </div>
            </div>
          </ms-headline>
          <medical-searchresult-two-index ref="medicalSearchresultIndexone" @eventChecked="eventTwoChecked" @changeRow="cunrentTwoChangeRow"></medical-searchresult-two-index>
        </div>
      </div>
    </div>
    <FailDialog ref="failDialogRef" @refresh="refresh"></FailDialog>
    <!-- fastreport流转单、模板设计 -->
    <frprint :ref="frprint" @returnPrintType="btnCallback"></frprint>
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 模板设计-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
  </div>
</template>

<script>
import tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import FailDialog from '@/views/management/medical/components/FailDialog'
import MedicalSearchconditionsIndex from './components/searchconditions/index'
import MedicalWaitprintIndex from './components/waitprint/index'
import MedicalSearchresultIndex from './components/searchresult/index'
import MedicalSearchresultTwoIndex from './components/searchresult/twoIndex'
export default {
  name: 'ManagementCareerIndex',
  components: {
    MedicalSearchconditionsIndex,
    MedicalWaitprintIndex,
    MedicalSearchresultIndex,
    MedicalSearchresultTwoIndex,
    FailDialog
  },
  data() {
    return {
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '5b81b7bafd3a532e',
      setSearchData: {},
      printModel: '',
      printTwoModel: '',
      modeList: [],
      selectModeList: [],
      checkList: [],
      selectRow: null,
      checkOneList: [],
      checkTwoList: [],
      selectTwoRow: null,
      isDisabled: false,
      isTwoDisabled: false,
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      frprint: 'frprint' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      templateData: {},
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dk', disabled: false },
        { name: 'dy', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'pdfdc', disabled: true },
        { name: 'qddc', disabled: true, btncode: '587c6875080b8521' },
        { name: 'chex', disabled: true },
        { name: 'mbpz', disabled: true }
      ],
      ifPrint: 'false', //用于判断是否是已打印状态
      selectTypeList: [],
      idc: '',
      selectcurrentpage: false,
      selectcurrentTwopage: false,
      ifPanelShow: true,
      reviewState: 0,
      tableIndex: 0
    }
  },
  created() {},
  watch: {
    checkList: {
      handler(newList) {
        if (newList.length === 0) {
          this.layoutActionList.forEach(el => {
            if (el.name !== 'cx' && el.name !== 'mbpz' && el.name !== 'dk') {
              this.$set(el, 'disabled', true)
            }
          })
          this.printModel = ''
          this.isDisabled = true
          this.printTwoModel = ''
          this.isTwoDisabled = true
          return
        }
        this.layoutActionList.forEach(el => {
          this.$set(el, 'disabled', false)
        })
        const flag = newList.some(it => it.ifPrint == true)
        const index = this.layoutActionList.findIndex(e => e.name === 'chex')
        if (!flag) {
          this.layoutActionList[index].disabled = true
        } else {
          this.layoutActionList[index].disabled = false
        }

        let peTypeArr = newList.map(e => e.peType)
        peTypeArr = [...new Set(peTypeArr)]
        if (peTypeArr.length === 1) {
          this.selectModeList = this.modeList.filter(item => {
            if (peTypeArr[0] === item.peType) {
              return item
            }
          })
          const recheckArr = newList.map(e => e.ifRecheck)
          //判断选中数据是否全部是复检或者非复检
          const res = recheckArr.every(item => recheckArr.every(it => (it == item ? true : false)))
          if (res) {
            this.selectModeList = this.selectModeList.filter(item => {
              return item.ifRecheck === undefined || item.ifRecheck === newList[0].ifRecheck || item.peType == CodeEnum.PE_WELFARE.key
            })
            if (this.tableIndex) {
              this.isTwoDisabled = false
              if (!this.printTwoModel || this.printTwoModel === '默认模板') {
                this.printTwoModel = this.selectModeList.find(item => {
                  return item.ifDefault
                })?.rid
              }
            } else {
              this.isDisabled = false
              if (!this.printModel || this.printModel === '默认模板') {
                this.printModel = this.selectModeList.find(item => {
                  return item.ifDefault
                })?.rid
              }
            }
          } else {
            this.selectModeList = this.modeList
            newList.forEach(item => {
              const obj = this.selectModeList.find(it => {
                if (item.peType === it.peType && it.ifDefault && ((item.peType != CodeEnum.PE_WELFARE.key && it.ifRecheck === item.ifRecheck) || item.peType == CodeEnum.PE_WELFARE.key)) {
                  return it
                }
              })
              item.default = obj ? obj.rid : ''
            })
            if (this.tableIndex) {
              this.printTwoModel = '默认模板'
              this.isTwoDisabled = true
            } else {
              this.printModel = '默认模板'
              this.isDisabled = true
            }
          }
        } else {
          this.selectModeList = this.modeList
          newList.forEach(item => {
            const obj = this.selectModeList.find(it => {
              if (item.peType === it.peType && it.ifDefault && ((item.peType != CodeEnum.PE_WELFARE.key && it.ifRecheck === item.ifRecheck) || item.peType == CodeEnum.PE_WELFARE.key)) {
                return it
              }
            })
            item.default = obj ? obj.rid : ''
          })
          if (this.tableIndex) {
            this.printTwoModel = '默认模板'
            this.isTwoDisabled = true
          } else {
            this.printModel = '默认模板'
            this.isDisabled = true
          }
        }
      },
      deep: true,
      immediate: true
    },
    selectRow: {
      handler(v) {
        const index = this.layoutActionList.findIndex(e => e.name === 'mbpz')
        if (!v) {
          // 工具栏模板设计按钮修改控制
          this.layoutActionList[index].disabled = true
        } else {
          // 工具栏模板设计按钮修改控制
          this.layoutActionList[index].disabled = false
        }
      },
      immediate: true
    },
    selectTwoRow: {
      handler(v) {
        const index = this.layoutActionList.findIndex(e => e.name === 'mbpz')
        if (!v) {
          // 工具栏模板设计按钮修改控制
          this.layoutActionList[index].disabled = true
        } else {
          // 工具栏模板设计按钮修改控制
          this.layoutActionList[index].disabled = false
        }
      },
      immediate: true
    }
    // reviewState(val) {
    //   this.eventSearch([3, 4], true)
    // }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    ifShowIcon() {
      return this.ifPanelShow ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    // 获取体检类型
    tools.peTypeList(this, data => {
      this.selectTypeList = data
    })
    this.getPrintModelList()
    this.eventSearch()
    // 初始化fastreport组件
    this.$nextTick(() => {
      this.$refs[this.frprint] && this.$refs[this.frprint].initFastreport()
    })
  },
  methods: {
    selectcurrentpageChange() {
      this.selectcurrentTwopage = false
      this.$refs.medicalSearchresultIndex.setCurrentPage(this.selectcurrentpage)
    },
    selectcurrentTwopageChange() {
      this.selectcurrentpage = false
      this.$refs.medicalSearchresultIndexone.setCurrentPage(this.selectcurrentTwopage)
    },
    dk() {
      this.$refs[`${this.wsAutoDllIdcRef}`] &&
        this.$refs[`${this.wsAutoDllIdcRef}`].send({
          apuType: 'IDC',
          operate: 'readIDC',
          port: '1001'
        })
    },

    idcReadInfo(result) {
      if (result['state'] !== undefined || result['content'] === undefined) return
      const data = result['content']
      if (data.success != '1') return
      this.idc = data.IDCard
      this.$refs.medicalSearchconditionsIndex.searchObj.idc = this.idc
      this.cx()
    },
    // 获取体检报告打印模板
    getMedicalTemplate(peType, ifRecheck) {
      const template = [
        { key: CodeEnum.REPORT_TYPE_1.key, peTypes: CodeEnum.PE_EMPLOYED.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_2.key, peTypes: CodeEnum.PE_HIRE.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_3.key, peTypes: CodeEnum.PE_PROFESSIONAL.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_4.key, peTypes: CodeEnum.PE_RADIATION.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_5.key, peTypes: CodeEnum.PE_PUBLIC.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_6.key, peTypes: CodeEnum.PE_WELFARE.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_37.key, peTypes: CodeEnum.PE_PROFESSIONAL.key, ifRecheck: true },
        { key: CodeEnum.REPORT_TYPE_38.key, peTypes: CodeEnum.PE_RADIATION.key, ifRecheck: true }
      ]
      const arr = template.filter(e => e.peTypes == peType).filter(e => (peType != CodeEnum.PE_WELFARE.key && e.ifRecheck === ifRecheck) || peType == CodeEnum.PE_WELFARE.key)
      return arr.map(e => e.key)
    },
    // 体检报告打印模板配置
    dyTempaltePz() {
      const selectObj = this.tableIndex ? { ...this.selectTwoRow } : { ...this.selectRow }
      this.templateData = {
        requestmode: 'postJson',
        api: '/npe/getBhkReportPrint-1',
        params: { rid: selectObj.fkByPeId.rid, workInfoId: selectObj.fkByWorkInfoId.rid, ifSeal: false, printTag: 2, uid: selectObj.rid, peType: selectObj.peType }
      }
      // 判断打印模板弹框是否打开
      const { ifRecheck, peType } = selectObj
      const keys = this.getMedicalTemplate(peType, ifRecheck)
      tools
        .getPrintModelList(this, keys)
        .then(data => {
          if (data.length === 1) {
            this.templateData.params.printId = data[0].rid
            tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
            return
          }
          // 选择打印模板模板（弹框）
          this.$refs[this.templateSelectRef].setShow(keys)
        })
        .catch(err => {
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },
    // 获取打印模板rid
    confirmOrder(printModel) {
      this.templateData.params.printId = printModel
      tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
    },
    // 体检报告打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    //撤销
    eventRevoke() {
      const arr = this.checkList.filter(it => it.ifPrint)
      this.$msSystem.postJson(
        this.api + '/npe/revokeBhkrptIfPrint-1',
        {
          ridList: arr.map(it => it.rid)
        },
        true,
        true,
        res => {
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          if (res.failList.length > 0) {
            this.$refs.failDialogRef.setShow(res.failList)
          } else {
            this.$msSystem.message(res.mess, 'success')
            this.eventSearch()
            this.$refs.waitPrintIndexRef.getPrintcount()
          }
        }
      )
    },
    refresh() {
      this.eventSearch()
      this.$refs.waitPrintIndexRef.getPrintcount()
    },
    cx() {
      this.selectcurrentpage = false
      this.$refs.medicalSearchconditionsIndex.gotoSearch()
    },

    async eventBtnClick(type) {
      if (this.checkList.length === 0) return this.$msSystem.message('至少选择一项!', 'warning')

      const printModelV = this.tableIndex ? this.printTwoModel : this.printModel
      const isDisableds = this.tableIndex ? this.isTwoDisabled : this.isDisabled
      if (!printModelV) {
        return this.$msSystem.message(
          '无' +
            this.selectTypeList.find(item => {
              return item.key == this.checkList[0].peType
            })?.value +
            '类型的体检报告模板',
          'warning'
        )
      }
      let printList = null,
        dataList = []
      if (!isDisableds) {
        // 清单导出
        if (type === 4) return this.export(this.checkList)
        dataList = this.dealWithParams(this.checkList, type, printModelV)
        printList = {
          reportType: CodeEnum.REPORT_TYPE_444.key,
          requestmode: 'postJson',
          api: '/npe/getBhkReportPrint-1',
          dataList: dataList.map(item => {
            return { ...item, fileName: item.fileName, params: item.params }
          })
        }
      } else {
        // 默认模板
        const arr = this.checkList.filter(item => {
          if (item.default ?? '' !== '') {
            return item
          }
        })
        if (arr.length == 0) return this.$msSystem.message('所选体检类型没有默认模板', 'warning')
        // 清单导出
        if (type === 4) return this.export(arr)
        // 从业、招工报告-预览（相同模板），复检报告-职业、放射（相同模板的合成一条数据）
        dataList = this.dealWithParams(arr, type)
        printList = {
          reportType: CodeEnum.REPORT_TYPE_444.key,
          requestmode: 'postJson',
          api: '/npe/getBhkReportPrint-1',
          dataList: dataList.map(item => {
            return { ...item, filepath: '', fileName: item.fileName, crptName: item.crptName, params: item.params }
          })
        }
      }
      if (~~type !== 1) return this.printReportFastreport(printList, type)
      // 打印
      this.$msApiCache.parameterCacheValue(this, CodeEnum.IF_RECHECK_REPORT.key, data => {
        // 正常流程打印
        if (~~data === 0) return this.printReportFastreport(printList, type)
        // 初检、复检报告一起生成
        const paramsList = []
        dataList.forEach(e1 => {
          paramsList.push({
            rid: e1.params?.rid,
            uid: e1.params?.uid,
            peType: e1.params?.peType,
            workInfoId: e1.params?.workInfoId,
            printId: e1.params?.printId,
            printTag: e1.params?.printTag
          })
        })
        this.$msSystem.postJson(this.api + '/npe/getBhkRecheckReport-1', { bhkExpList: paramsList }, true, true, data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
          if (data.errorMess) this.$msSystem.message(`${data.errorMess}`, 'error')
          const bhkExpList = data.bhkExpList || []
          bhkExpList.map(e => {
            e.ifSeal = true
          })
          printList = {
            reportType: CodeEnum.REPORT_TYPE_444.key,
            requestmode: 'postJson',
            api: '/npe/getBhkReportPrint-1',
            dataList: bhkExpList.map(item => {
              return { filepath: '', fileName: '', params: item }
            })
          }
          this.printReportFastreport(printList, type)
        })
      })
    },

    // 打印、预览、导出fastreport
    printReportFastreport(printList, type) {
      switch (type) {
        case 1:
          this.$refs[this.frprint].noshowpreview(printList)
          break
        case 2:
          this.$refs[this.frprint].showpreview(printList)
          break
        case 3:
          this.$refs[this.frprint].exportpdf(printList)
          break
        default:
          break
      }
    },

    // 处理同类型的参数
    dealWithParams(arr, type, printModel) {
      if (!arr.length) return arr
      return this.dealwithPrint(arr, type, printModel)
      // 2024/1/29 预览需求修改
      // 打印、导出
      if (type !== 2) return this.dealwithPrint(arr, type, printModel)
      // 预览
      const dataList = []
      // 从业、招工
      const filterPetypeArr = arr.filter(e => e.peType === CodeEnum.PE_EMPLOYED.key || e.peType === CodeEnum.PE_HIRE.key)
      const peTypes = [...new Set(filterPetypeArr.map(e => e.peType))]
      const temp = []
      peTypes.forEach(e => {
        temp.push(arr.filter(e1 => e1.peType === e))
      })
      // 复检：职业、放射
      const filterRecheckArr = arr.filter(e => e.ifRecheck)
      const res1 = filterRecheckArr.filter(e => e.peType === CodeEnum.PE_PROFESSIONAL.key)
      if (res1.length) {
        temp.push(res1)
      }
      const res2 = filterRecheckArr.filter(e => e.peType === CodeEnum.PE_RADIATION.key)
      if (res2.length) {
        temp.push(res2)
      }
      // 从业、招工、复检：职业、放射处理成特殊数组
      temp.map(e => {
        const bhkReportList = []
        const params = {}
        e.map(e1 => {
          params.peType = e1.peType
          params.ifSeal = type === 1 ? true : false
          params.printTag = type
          params.printId = printModel ? printModel : e1.default
          bhkReportList.push({
            rid: e1.fkByPeId.rid,
            workInfoId: e1.fkByWorkInfoId.rid,
            uid: e1.rid
          })
        })
        params.bhkReportList = bhkReportList
        dataList.push({ fileName: '', params })
      })

      // 获取从业、招工、复检：职业、放射之外的数据
      const outArr = arr
        .filter(e => e.peType !== CodeEnum.PE_EMPLOYED.key)
        .filter(e => e.peType !== CodeEnum.PE_HIRE.key)
        .filter(e => !e.ifRecheck)
      outArr.map(e => {
        dataList.push({
          fileName: '',
          params: {
            peType: e.peType,
            rid: e.fkByPeId.rid,
            workInfoId: e.fkByWorkInfoId.rid,
            printId: printModel ? printModel : e.default,
            ifSeal: type === 1 ? true : false,
            printTag: type,
            uid: e.rid
          }
        })
      })
      return dataList
    },

    // 打印、导出数据处理
    dealwithPrint(arr, type, printModel) {
      const dataList = []
      arr.map(e => {
        //体检编号+人名+体检类型+在岗状态，18998_王二_职业_上岗前
        const commonFileName = `${e.bhkCode}_${e.personName}_${tools.peTypeFormatter(e.peType).substring(0, 2)}`
        dataList.push({
          fileName: !e.workStateName ? commonFileName : `${commonFileName}_${e.workStateName}`,
          crptName: e.crptName ?? '',
          params: {
            peType: e.peType,
            rid: e.fkByPeId.rid,
            workInfoId: e.fkByWorkInfoId.rid,
            printId: printModel ? printModel : e.default,
            ifSeal: type === 1 ? true : false,
            printTag: type,
            uid: e.rid
          }
        })
      })
      return dataList
    },
    setClearTime() {
      if (this.time) {
        clearTimeout(this.time)
        this.time = null
      }
    },
    eventSearch(arr, flag = false) {
      this.selectcurrentpage = false
      this.selectcurrentTwopage = false
      this.checkList = []
      this.setSearchData = this.$refs.medicalSearchconditionsIndex.getSearchData()
      this.setSearchData = {
        ...this.setSearchData,
        reviewState: this.reviewState
      }
      this.setdata(arr, flag)
    },
    setdata(arr, flag) {
      if (flag) {
        this.$refs.medicalSearchresultIndexone.setSearchData(this.setSearchData, arr)
      } else {
        this.$refs.medicalSearchresultIndex.setSearchData(this.setSearchData, arr)
        this.$refs.medicalSearchresultIndexone.setSearchData(this.setSearchData, arr)
      }
    },
    getPrintModelList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getParameterPrintList-1', {}, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        this.modeList = data.parameterPrintList.map(item => {
          if (item.ifPrint) {
            return item
          }
        })
        this.selectModeList = [...this.modeList]
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    resetPrinter() {
      this.$refs.actionIndexRef.setreportTypeList([CodeEnum.REPORT_TYPE_444.key])
    },
    // 获取选中的数据
    eventChecked(data) {
      this.tableIndex = 0
      this.selectcurrentTwopage = false
      this.checkOneList = data
      this.checkList = [...this.checkOneList]
      if (this.checkTwoList.length > 0) {
        this.$refs.medicalSearchresultIndexone.setOffSelect()
        this.checkTwoList = []
      }
    },
    // 复检获取选中的数据
    eventTwoChecked(data) {
      this.tableIndex = 1
      this.checkTwoList = data
      this.selectcurrentpage = false
      this.checkList = [...this.checkTwoList]
      if (this.checkOneList.length > 0) {
        this.$refs.medicalSearchresultIndex.setOffSelect()
        this.checkOneList = []
      }
    },
    // 获取当前行选中-设计模板
    cunrentChangeRow(row) {
      this.tableIndex = 0
      this.selectRow = row
    },
    // 复检获取当前行选中-设计模板
    cunrentTwoChangeRow(row) {
      this.tableIndex = 1
      this.selectTwoRow = row
    },
    // 体检报告清单导出
    export(list) {
      const arr = list.map(it => it.rid)
      this.$msSystem.postJson(this.api + '/npe/getBhkrptListExoprtUid-1', { ridList: arr }, true, true, data => {
        if (data.type == '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
          this.$msSystem.downloadUrlFile(`体检报告清单${time}.xls`, this.api + '/npe/getBhkrptListExoprt-0?uid=' + data.uid)
        }
      })
    },
    //打印回调(更新已打印、已导出状态)
    btnCallback(val) {
      const param = {}
      param.printTag = val.type === 1 || val.type === 2 ? 1 : 3
      const bhkExpList = []
      if (val.list) {
        val.list.forEach(item => {
          if (item && item.params && !item.params.bhkReportList) {
            item.params.filePath = item.filepath || ''
            bhkExpList.push(item.params)
          }
          if (item && item.params && item.params.bhkReportList && item.params.bhkReportList.length) {
            item.params.bhkReportList.map(e => {
              const obj = {
                rid: e.rid,
                uid: e.uid,
                workInfoId: e.workInfoId,
                filePath: item.filepath || ''
              }
              bhkExpList.push(obj)
            })
          }
        })
      }
      if (bhkExpList.length > 0) {
        param.bhkExpList = bhkExpList
        this.$msSystem.postJson(this.api + '/npe/updateBhkReportPrint-1', param, true, true, data => {
          this.$nextTick(() => {
            this.eventSearch()
            this.$refs.waitPrintIndexRef.getPrintcount()
          })
        })
      }
    }
  },
  beforeDestroy() {
    this.setClearTime()
  }
}
</script>

<style lang="less" scoped>
.management-medical-index {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--pageBackGroundColor);
  &-content {
    display: flex;
    flex: 1;
    width: 100%;
    height: 100%;
    height: 0;
    &-left {
      position: relative;
      height: 100%;
      border-right: 4px solid #d1d6df;
      .conditions-box {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        width: 346px !important;
        height: 100%;
        padding-bottom: 20px;
      }
      .conditions-box-lefthide {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 100%;
      }
      .conditions-box-btnbox {
        display: flex !important;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 30px;
        cursor: pointer;
      }
      .conditions-box-textbox {
        display: flex !important;
        flex: 1 !important;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 0 !important;
        padding-left: 3px !important;
        font-size: 12px !important;
        color: #22548c !important;
        text-align: center;
      }
    }
    &-rightone {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      width: 50%;
      height: 100%;
      border-right: 1px solid #d1d6df;
      .print-setting {
        display: flex;
        justify-content: space-between;
        width: 100%;
        span {
          margin-right: 9px !important;
          font-size: 12px !important;
          color: rgba(20, 40, 93, 1) !important;
        }
        .ms-select {
          width: 160px !important;
        }
      }
    }
    &-righttwo {
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      width: 50%;
      height: 100%;
      .print-setting {
        display: flex;
        justify-content: space-between;
        width: 100%;
        span {
          margin-right: 9px !important;
          font-size: 12px !important;
          color: rgba(20, 40, 93, 1) !important;
        }
        .ms-select {
          width: 160px !important;
        }
      }
    }
  }
  /deep/ .model-select {
    input {
      height: 24px !important;
      margin-bottom: 2px !important;
    }
  }
}
</style>

<style lang="less"></style>
