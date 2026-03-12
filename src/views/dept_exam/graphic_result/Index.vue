<template>
  <!-- 图文结果录入 -->
  <div
    class="graphic-result-index"
    v-shortkey="sbkeys"
    @shortkey="
      $msSystem.throttle(() => {
        sbkeys.length > 0 ? submit() : ''
      }, 2000)
    "
  >
    <!-- 头部 -->
    <div class="control-bar-index">
      <!--部门下拉-->
      <action-index ref="actionindex" :layoutActionList="layoutActionList" @chal="chal" @wjck="wjck" @cx="cx" @bc="save" @tj="$msSystem.throttle(submit, 2000)" @chex="tipVisible = true" @lc="viewProcess" @zl="relatedData" @wz="historyWz(0)" @ls="historyWz(1)" @dy="pdfdc(1)" @pdfdc="pdfdc(2)" @mbpz="dyTempaltePz" @hq="getFileList(true)" @eventClear="eventClear" @resetPrinter="resetPrinter" @eventExit="eventExit" :layoutList="layoutList" @setInstrument="setInstrument">
        <dropdown-index :dropdown="dropdown" @ks="deptChanged"></dropdown-index>
        <template slot="btn-right">
          <!--仪器连接组件-->
          <instrument-connect-index :ref="instrumentConnectIndex" @change="getInstData" @changeInst="changeInst" @faceMatchSuccess="faceMatchSuccess"></instrument-connect-index>
          <!-- 获取仪器本地图片 -->
          <ms-ipc :ref="wsRptRef" @message="wsRpt"></ms-ipc>
        </template>
      </action-index>
      <dept-search-index-3 ref="deptSearchIndex" @eventTableCurrent="personSelected" :deptSearchModule="3" :deptId="dept.rid" :editing="ifEditing" @upperHeadFile="getHeadFile" :doctorList="doctorList">
        <template slot="rightSlot">
          <!-- 图文检查组件 -->
          <graphic-dept-index ref="graphicIndex" @changeGraphicData="changeGraphicData" @setHistoryData="setHistoryData"></graphic-dept-index>
        </template>
      </dept-search-index-3>
    </div>
    <!-- 流程弹框 -->
    <process-index :ref="processGraphic"></process-index>
    <!-- 资料弹框 -->
    <remind-bhk-index :ref="remindBhkGraphicRef"></remind-bhk-index>
    <!-- 问诊、历史问诊弹出框 -->
    <history-index :deptCheck="dept" :ref="historyGraphicRef" :isEdit="ifEdit" @setHistoryData="setHistoryData"></history-index>
    <!-- fastreport 打印、预览-->
    <frprint :ref="frprint"></frprint>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>

    <!-- 撤销弹窗 -->
    <el-dialog custom-class="ms-dialog" title="信息提示" width="420px" :append-to-body="false" :modal-append-to-body="false" :visible.sync="tipVisible" :close-on-click-modal="false" @close="tipClsoe">
      <div class="tip-box">
        <i class="iconfont icon_td-Reconfirm-F" style="margin-right:5px;font-size:40px"></i>
        撤销是否清空结果？
        <el-radio style="margin-left: 10px !important;" class="ms-radio" v-model="tipRes" :label="1">是</el-radio>
        <el-radio class="ms-radio" v-model="tipRes" :label="2">否</el-radio>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="tipVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="revoke">确认</el-button>
      </span>
    </el-dialog>
    <QuestionnaireDialog ref="qustionnaireRef" :selectRow="bhk"></QuestionnaireDialog>
    <DeptChaDialog ref="deptChaDialog" :deptCheck="dept"></DeptChaDialog>
  </div>
</template>

<script>
import DeptChaDialog from '@/views/dept_exam/components/department_chal/Index.vue'
import QuestionnaireDialog from '@/components/system/questionnaire/Index.vue'
import GraphicDeptIndex from './components/Index.vue'
import ProcessIndex from '../components/process/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import ToolsSelf from './js/tool.js'
import RemindBhkIndex from '../components/remind_bhk/Index.vue'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import sbkey from '@/mixins/sbkey.js'
import * as _ from 'lodash'
export default {
  name: 'GraphicResultIndex',
  mixins: [sbkey],
  components: {
    GraphicDeptIndex,
    ProcessIndex,
    RemindBhkIndex,
    HistoryIndex,
    QuestionnaireDialog,
    DeptChaDialog
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      toolSelf: ToolsSelf,
      processGraphic: 'processGraphic' + this.$msSystem.uuid(),
      instrumentConnectIndex: 'graphic' + this.$msSystem.uuid(),
      wsRptRef: 'wsRptRef' + this.$msSystem.uuid(),
      historyGraphicRef: 'historyGraphicRef' + this.$msSystem.uuid(),
      menuCode: 'd551a3b5b9a20242',
      msFastreport: 'fastreportGraphic' + this.$msSystem.uuid(),
      frprint: 'frprintGraphic' + this.$msSystem.uuid(),
      remindBhkGraphicRef: 'remindBhkGraphicRef' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'lc', disabled: true, istwinkle: false },
        { name: 'zl', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'dy', disabled: true },
        { name: 'pdfdc', disabled: true },
        { name: 'mbpz', disabled: true },
        { name: 'wjck', disabled: true },
        { name: 'chal', disabled: false }

        // { name: 'hq', disabled: true }
      ],
      layoutList: [2, 3, 4],
      dropdown: [
        {
          name: 'ks',
          reportName: '',
          ico: require('@/assets/ico/ic_tianjiakeshi.svg'),
          list: []
        }
      ],
      indexKey: 1, // 右侧结果描述刷新
      getIndex: null, // 右侧结果描述选中数据ID
      getIndexList: [], // 右侧结果描述选中数据集合
      deptList: [], // 部门下拉列表
      dept: { rid: '', deptName: '' }, // 部门下拉选中数据
      flwcnt: {}, // 体检流程
      bhk: { rid: '', bhkCode: '', fkByEmpId: { rid: '' }, ifSpecialPeType: false, ifFinishExmitmblas: false }, // 左侧人选选中数据
      specialButton: {},
      empId: '',
      ifEditing: false,
      disabledEdit: false,
      msForm: {
        rid: '',
        bhkitmName: '',
        mark: true,
        bhksubId: '',
        ifQualified: false,
        ifDelay: false,
        delayDate: '',
        ifMissItem: false,
        ifFollow: false,
        ifALevel: false,
        ifBLevel: false,
        rslt: '',
        proSummary: '',
        sicknessList: [],
        picList: [],
        picArrList: [],
        recordList: [],
        itmrsltempList: []
      },
      ifShowImg: true, //
      itemList: [], // 科室项目列表
      bhkitmPeTypeList: [], // 图文数据集合
      tab: '', // 选中的科室
      tipVisible: false,
      tipRes: 2,
      instrumentType: '', // 科室可选择的仪器类型
      instInfo: {},
      doctorList: [],
      ifEdit: true
    }
  },
  watch: {},
  created() {},
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    this.$msApiCache.parameterCacheValue(this, CodeEnum.GRAPHIC_INSTRUMENTS_TYPE.key, parameterValue => {
      // 判断仪器可以选择的类型
      this.instrumentType = parameterValue
      this.$nextTick(() => {
        // 设置科室 + 双目摄像头
        this.$refs[this.instrumentConnectIndex] && this.$refs[this.instrumentConnectIndex].initInstrumentList(this.menuCode, 5, this.instrumentType)
      })
    })

    // 科室
    ToolsSelf.initDeptOption(this)
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    skin() {
      return this.$store.state.skin
    },
    packIconSvg() {
      return require('@/assets/ico/ic_wenjianjia.svg')
    },
    followIconSvg() {
      return `background: url(${require('@/assets/ico/ic_warning.svg')}) center center no-repeat`
    },
    empytIconSvg() {
      return require('@/assets/ico/ic_wushuju.svg')
    }
  },
  methods: {
    chal() {
      this.$refs.deptChaDialog.dialogVisible = true
    },
    wjck() {
      this.$refs.qustionnaireRef && this.$refs.qustionnaireRef.setShow()
    },
    setHistoryData(arr) {
      arr.forEach(item => {
        const idx = this.itemList.findIndex(it => it.bhkitmId == item.fkByBhkitmId.rid)
        if (idx !== -1) {
          this.itemList[idx].ifDelay = item?.ifDelay
          this.itemList[idx].ifFollow = item?.ifFollow
          this.itemList[idx].ifALevel = item?.ifALevel
          this.itemList[idx].ifBLevel = item?.ifBLevel
          this.itemList[idx].ifMissItem = item?.ifMissItem
          this.itemList[idx].ifQualified = item?.ifQualified
          this.itemList[idx].rslt = item?.rslt
          this.itemList[idx].rsltHtml = item?.rsltHtml
          this.itemList[idx].proSummary = item?.proSummary
          this.itemList[idx].proSummaryHtml = item?.proSummaryHtml
        }
      })
      this.$nextTick(() => {
        this.$refs['graphicIndex'].tab = ''
        this.$refs['graphicIndex'].setGraphicData(this.itemList, this.bhk, this.dept, this.flwcnt)
        setTimeout(() => {
          this.save()
        }, 1000)
      })
    },
    // 图文报告打印模板配置
    dyTempaltePz() {
      const data = {
        api: '/npe/bhksubReport-1',
        params: { rid: this.bhk.rid, deptId: this.dept.rid, ifPrint: false, printTag: 1 }
      }
      Tools.setFsPrintContTemplate(this, this.msFastreport, data)
    },
    // 图文报告打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 启用工具栏按钮
    enableToolbar(enableButton) {
      // 流程完成添加显示打印按钮
      ToolsSelf.resetToolbar(this, enableButton)
    },
    // 切换表格人员
    personSelected(row) {
      // 弹框组件数据初始化
      this.$refs['graphicIndex'] && this.$refs['graphicIndex'].setInitData()
      this.bhk = { rid: '', bhkCode: '', fkByEmpId: { rid: '' }, ifSpecialPeType: false, ifFinishExmitmblas: false }
      if (row) {
        this.bhk = row
        // 获取图文详情
        ToolsSelf.getBhkitmList(this)
      }
    },
    // 科室变化
    deptChanged(index) {
      const deptCheck = this.dropdown[0].list[index]
      if (deptCheck.rid === this.dept.rid) return
      this.dept = deptCheck

      ToolsSelf.getDoctorList(this)
      // 按钮文本赋值
      this.$set(this.dropdown[0], 'reportName', this.dept.deptName)
      this.$refs['deptSearchIndex'].setdefaultSearch()
    },
    // 图文详情
    changeGraphicData(itemList, ifEditing) {
      this.itemList = itemList
      this.ifEditing = ifEditing
      this.$nextTick(() => this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef']))
      // 控制按钮显示
      if (!itemList.length) ToolsSelf.btnAllDisabled(this)
    },

    // 保存
    save() {
      ToolsSelf.commitBhksub(this, false)
    },
    // 提交
    submit() {
      // 验证当前数据
      ToolsSelf.submitValidate(this)
    },

    // 撤销
    cx() {
      // 左侧人员方法
      this.$refs['deptSearchIndex'].setSearch()
    },
    // 流程弹框
    viewProcess() {
      if (!this.bhk.rid) return this.$msSystem.message(`当前人员无流程信息`, 'error')
      this.$nextTick(() => {
        this.$refs[this.processGraphic] && this.$refs[this.processGraphic].setOpenProcessShow({ bhkId: this.bhk.rid, deptId: this.dept.rid })
      })
    },
    // 撤销
    revoke() {
      ToolsSelf.revoke(this)
    },

    tipClsoe() {
      this.tipRes = 2
    },
    //  问诊弹框
    historyWz(tabType) {
      if (!this.bhk.fkByEmpId.rid) return
      this.$refs[this.historyGraphicRef] && this.$refs[this.historyGraphicRef].setShow(tabType, this.bhk.fkByEmpId.rid)
    },
    // 预览打印
    pdfdc(type) {
      // 预览打印
      ToolsSelf.pdfPreview(this, type)
    },
    // 资料弹框
    relatedData() {
      this.bhkId = this.bhk.rid + ''
      if (!this.bhkId) return
      this.$refs[this.remindBhkGraphicRef] && this.$refs[this.remindBhkGraphicRef].setShow(this.bhkId)
    },
    // 清空页面
    eventClear() {
      // if (!this.ifEditing) return
      this.$msSystem
        .windowTop()
        .vm.$msgbox({ customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', title: '信息提示', message: '保存后将清空科室全部已录入项目，请确认是否清空？', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$refs['graphicIndex'] && this.$refs['graphicIndex'].setInitData(true)
        })
        .catch(() => {})
    },
    // 设置打印机
    resetPrinter() {
      this.$refs.actionindex.setreportTypeList([CodeEnum.REPORT_TYPE_27.key])
    },
    //设置仪器连接
    setInstrument() {
      this.$refs[this.instrumentConnectIndex].openInstSelectDialog()
    },
    // 获取当前选中人头像-设置到双目摄像头中
    getHeadFile(file) {
      this.$refs[this.instrumentConnectIndex] && this.$refs[this.instrumentConnectIndex].setCameraFile(file)
    },
    // 打开摄像头-开启人脸识别结果
    faceMatchSuccess(flag) {
      this.$refs['deptSearchIndex'] && this.$refs['deptSearchIndex'].setFaceSuccess(flag)
    },
    /**
     * 仪器数据回调
     */
    getInstData(data) {
      this.$nextTick(() => {
        this.$refs['graphicIndex'].setInstData(data)
      })
    },
    /**
     * 选择仪器数据回调(文件服务类型)
     */
    changeInst(a, inst, instList, b) {
      const arr = _.cloneDeep(this.layoutActionList)
      const idx = instList.findIndex(e => e.conType === 2)
      const index = arr.findIndex(e => e.name === 'hq')
      if (idx !== -1 && index === -1) {
        arr.push({ name: 'hq', disabled: false })
      } else if (idx === -1 && index !== -1) {
        arr.splice(index, 1)
      }
      this.layoutActionList = _.uniqBy(arr, 'name')
      if (inst.rid) {
        const params = {
          rid: inst?.rid
        }
        this.$msSystem.get(
          this.api + '/npe/getInst-1',
          params,
          true,
          true,
          data => {
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            this.instbhkitmList = data?.inst?.instbhkitmList
            this.inst = data?.inst
          },
          this.error
        )
      }
      this.getFileList()
    },
    /**
     * 获取图片-获取仪器本地图片
     */
    getFileList(flag) {
      if (!this.bhk?.bhkCode || this.bhk?.ifExve) return
      const instList = this.$refs[this.instrumentConnectIndex].getInstList()
      this.instInfo = (instList && instList.find(e => e.conType === 2)) || null
      // this.$msSystem.message('请配置仪器！', 'error')
      if (!this.instInfo && flag) return
      if (this.instInfo?.conType === 2) {
        // 根据所选仪器获取仪器配置的本地文件地址
        if (!this.instInfo?.folderPath) return this.getInstInfo()
        // 直接获取图片
        this.$store.commit('ROUTER_LOADING', true)
        this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'PIC', operate: 'open', folderPath: this.instInfo.folderPath, keyword: this.bhk?.bhkCode })
      }
    },
    /**
     * 获取仪器图片
     */
    wsRpt(message) {
      this.$store.commit('ROUTER_LOADING', false)
      const msg = !this.instInfo?.instName ? '' : `【${this.instInfo.instName}】`
      if (message.apuType != 'PIC' || message.operate != 'result' || (message.content && !message.content.length)) return this.$msSystem.message(`${msg}图片获取失败，失败原因：无本地文件！`, 'error')
      const fileList = message.content || []
      // 上传文件
      this.uploadLocalFileList(fileList)
    },
    /**
     * 根据所选仪器获取仪器配置的本地文件地址
     */
    getInstInfo() {
      if (!this.instInfo?.rid) return this.$msSystem.message(`请配置仪器！`, 'error')
      this.$store.commit('ROUTER_LOADING', true)
      const params = {
        rid: this.instInfo?.rid
      }
      this.$msSystem.get(
        this.api + '/npe/getInst-1',
        params,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.instbhkitmList = data?.inst?.instbhkitmList
          this.inst = data?.inst
          if (this.instInfo?.conType == 2) {
            this.instInfo.folderPath = data?.inst?.fileInfo?.filePath || null
            this.instInfo.createFilePath = data?.inst?.fileInfo?.createFilePath ?? ''
            if (!this.instInfo?.folderPath) return this.$msSystem.message('仪器没有配置本地文件地址！', 'error')
            this.$store.commit('ROUTER_LOADING', true)
            // 获取本地文件
            this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'PIC', operate: 'open', folderPath: this.instInfo.folderPath, keyword: this.bhk?.bhkCode })
          }
        },
        this.error
      )
    },
    /**
     * 本地文件获取上传
     */
    uploadLocalFileList(fileList) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/uploadPdfOrPicBase64Data-1',
        fileList,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          const fileList = data?.filePathList || []
          // 设置图片展示
          this.$nextTick(() => {
            this.$refs['graphicIndex'].setInitFileList(fileList)
          })
        },
        this.error
      )
    },
    // tab关闭
    eventExit() {
      if (this.bhk.ifExve || this.bhk.ifExve === undefined) return this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      if (this.ifEditing) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', {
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
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    }
  },
  beforeDestroy() {
    // 还原摄像头store状态
    this.$msLocalStorage.addLocalStorage([{ key: 'IF_CAMERA_OPEN', value: JSON.stringify(0) }])
  }
}
</script>

<style lang="less" scoped>
.graphic-result-index {
  height: 100%;
  background: var(--pageBackGroundColor);
  .control-bar-index {
    height: 100%;
  }
}
.el-form-item {
  width: 100%;
}
.ms-form .el-form-item {
  margin-bottom: 7px !important;
}
.iconfont {
  cursor: pointer !important;
}
</style>

<style lang="less">
.qualify-class {
  background: #ffebf0 !important;
}
.template_class {
  background: #ffd479 !important;
}
.el-table--striped .el-table__body tr.template_class td.el-table__cell {
  background: unset !important;
}
.el-checkbox__input.is-disabled.is-checked .el-checkbox__inner::after {
  border-color: #2683eb;
}
.el-tooltip__popper {
  max-width: 800px;
}
.tip-box {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
}
</style>
