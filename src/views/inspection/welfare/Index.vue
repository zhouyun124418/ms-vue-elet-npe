<template>
  <div class="inspection-welfare-index">
    <!-- fastreport 导出pdf并上传-->
    <npe-fastreport :ref="msFastreport" @callback="callbackCommit" @connect="connect"></npe-fastreport>
    <!-- 操作栏 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" @chal="eventChaL" @wjck="wjck" @yl="yl" @bctj="eventQueryDetail" @jbpp="jbppAction" @cx="query" @tj="$msSystem.throttle(submit, 2000)" @chex="revoke" @bc="saveAction" @plhg="batchSubmit" @ls="historyBar(1)" @eventExit="eventExit" :layoutList="[0, 2]">
      <template slot="btn-right">
        <el-button style="  padding: 0 12px;background: none;border: none;" :disabled="picDisabled" @click="previewPic">
          <div style="display: flex;flex-direction: column;align-items: center;">
            <img src="~@/assets/ico/ic_yulan.png" style="height: 26px;" />
            <span style="height: 12px; margin-top: 4px; font-size: 12px; line-height: 12px; color: rgb(95, 99, 105);">本次图片</span>
          </div>
        </el-button>
      </template>
    </action-index>
    <dept-search-index-13 ref="deptSearchIndex" @eventIfPanelShow="eventIfPanelShow" @eventTableCurrent="eventTableCurrent" :deptSearchModule="13" @eventTableMultipleChoice="multipleChoice" :editing="editingMark" @changeLock="changeLock">
      <template slot="rightSlot">
        <NewWelfareContent :ifPanelShow="ifPanelShow" ref="welfareRef" @setMessageList="setMessageList" @changeButtonDisabled="changeButtonDisabled" @changeEditingMark="changeEditingMark" @changeBhkId="changeBhkId"></NewWelfareContent>
      </template>
    </dept-search-index-13>
    <!--批量合格进度弹出框-->
    <batch-progress-popup-index :progresspopup="batchSubmitDialog" @close="closeBatchSubmitDialog"></batch-progress-popup-index>
    <!-- 问诊、历史问诊弹出框-->
    <history-index :ref="historyWelfare" :isShowTabTwo="isShowTabTwo" :isShowTabOne="isShowTabOne"></history-index>
    <!-- 体检详情 -->
    <info-detail-index ref="infoDetailRef" :select-row="selectRow" :onlyInfo="true" GDIShowAll></info-detail-index>
    <!-- 主检撤销保留主检日期弹框提示 -->
    <revoke-index ref="revokWelfRef" @confirm="revokeConfirm"></revoke-index>
    <QuestionnaireDialog ref="qustionnaireRef" :selectRow="selectRow"></QuestionnaireDialog>
    <ChaDialog ref="chaDialogRef" :isShowState="false"></ChaDialog>
  </div>
</template>
<script>
import NewWelfareContent from '@/views/inspection/welfare/components/NewWelfareContent'
import BatchProgressPopupIndex from '@/views/inspection/components/progress/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import Tool from './js/tool'
import InfoDetailIndex from '@/views/statis/condition/components/InfoDetailIndex'
import RevokeIndex from '../components/revoke/Index'
import QuestionnaireDialog from '@/components/system/questionnaire/Index.vue'
import ChaDialog from '@/views/management/medical/components/ChaDialog.vue'

export default {
  name: 'InspectionWelfareIndex',
  components: {
    NewWelfareContent,
    BatchProgressPopupIndex,
    HistoryIndex,
    InfoDetailIndex,
    RevokeIndex,
    QuestionnaireDialog,
    ChaDialog
  },
  data() {
    return {
      scoureData: [],
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '3750ea7f686567ae',
      historyWelfare: 'historyWelfare' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'plhg', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'bctj', disabled: true },
        { name: 'jbpp', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'wjck', disabled: true },
        { name: 'chal', disabled: false }
      ],
      msFastreport: 'welfare' + this.$msSystem.uuid(),
      isShowTabOne: false,
      isShowTabTwo: true,
      codeEnum: CodeEnum,
      // 是否开启监听
      ifWatchMark: false,
      // 是否提示未保存
      editingMark: false,

      // 多选人员列表
      personList: [],

      // 选中疾病的index
      sickIndex: -1,

      selectSicknesForm: {
        visible: false,
        treeData: [],
        sicknesList: [],
        keyWords: '',
        defaultCheckedKeys: []
      },

      // 批量审核弹出框表单
      batchSubmitDialog: {
        visible: false,
        dialogType: 1,
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        dataSize: 0,
        failList: []
      },
      bhkId: '',
      ifConnect: false,
      ifBatch: false,
      exportPdfList: [],
      selectRow: {},
      ifPanelShow: true,
      parameterPrintList: [],
      isYl: false
    }
  },
  created() {
    this.getPrintModelList()
  },
  mounted() {
    const that = this
    // 主窗口tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
  },
  computed: {
    picDisabled() {
      return this.selectRow.rid == undefined
    },
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  watch: {
    'selectSicknesForm.keyWords': {
      handler(newV) {
        this.$refs['sicknesTree'] && this.$refs['sicknesTree'].filter(newV)
      },
      deep: true
    }
  },
  methods: {
    eventChaL() {
      this.$refs.chaDialogRef.dialogVisible = true
    },
    wjck() {
      this.$refs.qustionnaireRef && this.$refs.qustionnaireRef.setShow()
    },
    setMessageList(remindMessList) {
      this.$refs.actionIndex.setMessageList(remindMessList, false)
    },
    changeLock(dgnLock, comTag) {
      this.$nextTick(() => {
        setTimeout(() => {
          this.changeButtonDisabled(comTag, dgnLock)
        }, 2500)
      })
    },
    yl() {
      const arr = _.filter(this.parameterPrintList, ['peType', this.selectRow.peType]) ?? []
      if (arr.length == 0) {
        return this.$msSystem.message(`请配置模板`, 'error')
      }
      this.isYl = true
      const { rid, peType } = this.selectRow
      const welworkInfoList = this.$store.state.welworkInfoList[0] ?? {}
      const params = { printId: arr[0].rid, printTag: 2, peType, ifSeal: false, rid, workInfoId: welworkInfoList?.rid }
      this.$msSystem.postJson(this.api + '/npe/getBhkReportPrint-1', params, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        const { reportCode, reportFilePath, versionNumber } = data.report
        this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt1(reportCode, this.file + reportFilePath, versionNumber, data.rptDatas, data.RptDataRefs, '0')
      })
    },
    getPrintModelList() {
      this.$msSystem.get(this.api + '/npe/getParameterPrintList-1', {}, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        this.parameterPrintList = _.filter(data.parameterPrintList, o => o.ifDefault && o.ifPrint && o.peType)
      })
    },
    eventIfPanelShow(v) {
      this.ifPanelShow = v
    },

    //疾病匹配
    jbppAction() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDgnSickByBhkId-1',
        {
          bhkId: this.selectRow.rid,
          peType: CodeEnum.PE_WELFARE.key
        },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message('疾病匹配成功', 'success')
            this.$refs.welfareRef.jbpp(data.deptSickList || [], data.simpleCodeList || [])
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        }
      )
    },
    previewPic() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBhksubpicById-1',
        {
          bhkId: this.selectRow.rid
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            if (data.annexList.length == 0) return this.$msSystem.message(`本次体检无图片`, 'error')
            const arr = data.annexList.map(item => {
              if (item.split(',').length > 1) {
                return item
                  .split(',')
                  .map(it => `${process.env.VUE_APP_FILE}${it}`)
                  .join(',')
              }
              return `${process.env.VUE_APP_FILE}${item}`
            })
            this.$msSystem.windowTop()['imagePreview'](arr, 0)
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        }
      )
    },
    eventQueryDetail() {
      this.$refs.infoDetailRef.dialogVisible = true
    },
    changeBhkId(v) {
      this.bhkId = v
    },
    eventTableCurrent(row) {
      this.selectRow = { ...row }
      this.$refs.welfareRef.eventTableCurrent(row)
    },
    changeEditingMark(val) {
      this.editingMark = val
    },
    // 主检结束生成pdf上传
    async callbackCommit(operate, reportName, uploadUrl) {
      if (this.isYl) return
      Tool.uploadPdfFile(this, uploadUrl)
    },
    // 判断服务是否连接成功
    connect(connect) {
      if (this.isYl) return
      if (connect && !this.ifConnect && !this.ifBatch) return this.saveAction(true)
      if (connect && !this.ifConnect && this.ifBatch) return this.batchSubmitList()
    },

    /**
     * 人员多选事件
     */
    multipleChoice(rowList) {
      this.personList = rowList || []
      if (this.personList.length === 0) {
        this.layoutActionList.forEach(act => {
          if (act.name === 'chex' || act.name === 'plhg') {
            act.disabled = true
          }
        })
        return
      }
      const personInfo = this.personList.find(person => {
        return person.dgnComTag !== CodeEnum.DGN_DZJ.key && person.dgnComTag !== CodeEnum.DGN_ZJTH.key
      })
      this.layoutActionList.forEach(act => {
        if (personInfo) {
          if (act.name === 'chex') {
            act.disabled = false
          }
          if (act.name === 'plhg') {
            act.disabled = true
          }
        } else {
          if (act.name === 'plhg') {
            act.disabled = false
          }
        }
      })
    },

    // 排序
    compare(key1, key2) {
      return function(a, b) {
        let value1 = a[key1]
        let value2 = b[key1]
        if (value1 && value2 && value1 === value2) {
          value1 = a[key2]
          value2 = b[key2]
          const c = value1 > value2
          return c ? 1 : -1
        }
        const c = value1 > value2
        return c ? 1 : -1
      }
    },

    /**
     * 保存
     * ifSubmit 是否提交
     */
    saveAction(ifSubmit) {
      this.$store.commit('ROUTER_LOADING', true)
      this.ifBatch = false
      this.exportPdfList = []
      // 提交数据
      const data = this.$refs.welfareRef.dealWidthAction(this.$refs.welfareRef.inspectionWelfareForm)
      data.ifSubmit = ifSubmit || false
      if (data?.sicknesList.length > 0) {
        data.sicknesList = data.sicknesList.map((item, index) => {
          return {
            ...item,
            num: index
          }
        })
      }
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyDgnwelfare-1',
        data,
        true,
        true,
        data => {
          this.isYl = false
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            if (ifSubmit) {
              // const res = data.reportList && data.reportList[0]
              // this.ifConnect = true
              // this.exportPdfList.push(res)
              // // 调用fastreport插件生成pdf文件
              // Tools.exportFastreportPdf(this, this.msFastreport, res)
              this.editingMark = false
              this.$msSystem.message('提交成功', 'success')
              // this.query()
              //提交刷新列表
              this.$refs['deptSearchIndex'].refreshTable()
            } else {
              this.$msSystem.message('保存成功', 'success')
              this.changeButtonDisabled(data.comTag)
              // this.$nextTick(() => {
              //   this.$refs.inspectionWelfareForm.clearValidate()
              // })
              this.$refs.welfareRef.eventClearValidate()
              this.editingMark = false
            }
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },

    /**
     * 批量合格
     */
    batchSubmit() {
      this.ifBatch = true
      this.ifConnect = false
      this.batchSubmitList()
      // this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
    },

    // 批量合格提交
    batchSubmitList() {
      this.ifBatch = true
      this.exportPdfList = []
      this.batchSubmitDialog.visible = true
      this.batchSubmitDialog.dataSize = this.personList.length || 0
      this.batchSubmitDialog.finishSize = 0
      this.batchSubmitDialog.successSize = 0
      this.batchSubmitDialog.failList = []
      if (this.batchSubmitDialog.dataSize > 0) {
        // 批量合格提交
        this.saveBatchAction()
      }
    },

    /**
     * 保存批量数据
     */
    saveBatchAction() {
      const person = this.personList[this.batchSubmitDialog.finishSize]
      if (person) {
        const param = {
          dgnIdList: person.dgnId
        }
        this.$msSystem.post(
          this.api + '/npe/batchAddOrModifyDgnwelfare-1',
          param,
          true,
          true,
          data => {
            this.isYl = false
            if (data.type === '00') {
              // this.ifConnect = true
              // // 调用fastreport导出接口
              // this.exportPdfList.push(...data.reportList)
              // Tools.exportFastreportPdf(this, this.msFastreport, data.reportList[0])
              // 批量提交
              if (this.ifBatch) {
                this.batchSubmitDialog.finishSize++
                this.batchSubmitDialog.successSize++
                if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                  this.saveBatchAction()
                }
              }
            } else if (data.type === '99') {
              this.batchSubmitDialog.finishSize++
              this.batchSubmitDialog.failList.push({
                bhkCode: person.bhkCode,
                personName: person.personName,
                failureReason: data.mess
              })
              if (this.batchSubmitDialog.dataSize > 0) {
                // 批量合格提交
                this.saveBatchAction()
              }
            }
          },
          this.error
        )
      }
    },
    /**
     * 查询
     */
    query() {
      this.$refs['deptSearchIndex'].getListByTab()
    },

    /**
     * 提交
     */
    submit() {
      // 前端校验
      this.$refs.welfareRef.submit().then(() => {
        this.ifBatch = false
        this.ifConnect = false
        // this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
        this.saveAction(true)
      })
      // this.$refs['inspectionWelfareForm'].validate(valid => {
      //   if (valid) {
      //     this.ifBatch = false
      //     this.ifConnect = false
      //     this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
      //   } else {
      //     return false
      //   }
      // })
    },

    /**
     * 撤销
     */
    revoke() {
      this.$refs.revokWelfRef.setShow()
    },

    // 确认撤销(保留主检日期)
    revokeConfirm(type) {
      // 批量撤销
      if (this.personList.length > 0) {
        const that = this
        that.batchSubmitDialog.visible = true
        that.batchSubmitDialog.dataSize = this.personList.length || 0
        that.batchSubmitDialog.finishSize = 0
        that.batchSubmitDialog.successSize = 0
        that.batchSubmitDialog.failList = []
        this.revokeBatchFlData(type)
      } else {
        // 单个人员撤销
        this.revokeOneFlData(type)
      }
    },

    /**
     * 撤销
     */
    revokeOneFlData(type) {
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        dgnId: this.$refs.welfareRef.inspectionWelfareForm.dgnId,
        ifReserveJdgDat: type == 1 ? true : false
      }
      this.$msSystem.post(
        this.api + '/npe/revokeDgnwelfare-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$refs.welfareRef.cacheOldFormData()
            this.$refs['deptSearchIndex'].getListByTab()
            this.$msSystem.message(`${data.mess}`, 'success')
            this.$store.commit('ROUTER_LOADING', false)
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },
    cacheOldFormData() {
      this.$refs.welfareRef.cacheOldFormData()
    },
    /**
     * 批量撤销
     */
    revokeBatchFlData(type) {
      const that = this
      const person = that.personList[that.batchSubmitDialog.finishSize]
      if (person) {
        const data = {
          dgnId: person.dgnId,
          ifReserveJdgDat: type == 1 ? true : false
        }
        that.$msSystem.post(
          that.api + '/npe/revokeDgnwelfare-1',
          data,
          true,
          true,
          data => {
            that.batchSubmitDialog.finishSize++
            if (data.type === '00') {
              that.batchSubmitDialog.successSize++
            } else {
              that.batchSubmitDialog.failList.push({
                bhkCode: person.bhkCode,
                personName: person.personName,
                failureReason: data.mess
              })
            }
            if (that.batchSubmitDialog.finishSize <= that.batchSubmitDialog.dataSize) {
              that.revokeBatchFlData(type)
            }
          },
          that.error
        )
      }
    },

    // 改变工具栏按钮禁用状态
    changeButtonDisabled(comTag, dgnLock) {
      if (this.selectRow.rid) {
        this.layoutActionList.forEach(item => {
          if (item.name == 'bctj' || item.name === 'yl' || item.name === 'wjck') {
            item.disabled = false
          }
        })
      }

      this.layoutActionList.forEach(act => {
        if (act.name === 'ls') {
          act.disabled = false
        }
        if (comTag === CodeEnum.DGN_DZJ.key || comTag === CodeEnum.DGN_ZJTH.key) {
          this.$refs.welfareRef.inspectionWelfareForm.ifEdit = true
          if (act.name === 'tj' || act.name === 'bc' || act.name === 'jbpp') {
            act.disabled = false
          } else if (act.name === 'chex') {
            act.disabled = true
          }
        } else if (comTag === CodeEnum.DGN_HGDFH.key || comTag === CodeEnum.DGN_QTDFH.key || comTag === CodeEnum.DGN_QTZJWC.key) {
          this.$refs.welfareRef.inspectionWelfareForm.ifEdit = false
          if (act.name === 'tj' || act.name === 'bc' || act.name === 'jbpp') {
            act.disabled = true
          } else if (act.name === 'chex') {
            act.disabled = false
          }
        } else {
          this.$refs.welfareRef.inspectionWelfareForm.ifEdit = false
          if (act.name === 'tj') {
            act.disabled = true
          }
          // 不需要复核的可以直接撤销
          if (!this.$refs.welfareRef.inspectionWelfareForm.ifReview && (comTag === CodeEnum.DGN_HGZJWC.key || comTag === CodeEnum.DGN_QTZJWC.key)) {
            if (act.name === 'chex') {
              act.disabled = false
            }
          } else {
            if (act.name === 'chex') {
              if (this.personList.length > 0) {
                act.disabled = false
              } else {
                act.disabled = true
              }
            }
          }
          if (act.name === 'bc') {
            act.disabled = true
          }
        }
      })

      // 被锁定的 所有的按钮可以不能点击
      if (dgnLock !== undefined && dgnLock !== null && dgnLock) {
        this.$refs.welfareRef.inspectionWelfareForm.ifEdit = false
        this.layoutActionList.forEach(act => {
          if (act.name === 'cx' || act.name === 'ls' || act.name === 'bctj' || act.name === 'chal') {
            act.disabled = false
          } else {
            act.disabled = true
          }
        })
        return
      }
    },

    /**
     * 关闭批量合格弹出框
     */
    closeBatchSubmitDialog() {
      this.batchSubmitDialog.visible = false
      this.editingMark = false
      this.$refs['deptSearchIndex'].getListByTab()
    },

    /**
     * 顶部历史记录弹框
     */
    historyBar(tabType) {
      if (!this.$refs.welfareRef.inspectionWelfareForm.empId) return
      this.$refs[this.historyWelfare] && this.$refs[this.historyWelfare].setShow(tabType, this.$refs.welfareRef.inspectionWelfareForm.empId)
    },

    /**
     * 关闭当前页面回调
     */
    eventExit() {
      if (this.editingMark) {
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
  updated() {
    this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
  },
  beforeDestroy() {}
}
</script>
<style lang="less" scoped>
.inspection-welfare-index {
  height: 100%;
  background: var(--pageBackGroundColor);
}
.welfare-right-main {
  height: 100%;
  border-left: 1px solid #c6cfde;
}
.sicknes-dialog-container {
  height: 100% !important;
  background-color: #f2f7f9;
  /deep/ .el-aside {
    height: 100% !important;
    border-right: 1px solid #c6cfde;
    .sicknes-dialog-search-input {
      padding: 10px;
      border-bottom: 1px solid #c6cfde;
    }
  }
  /deep/ .el-main {
    padding: 0 !important;
  }
}
.ms-table-bottom-line {
  border-bottom: 1px #c6cfde solid;
}
/deep/ .el-tree {
  // 不可全选样式
  .el-tree-node {
    .is-leaf + .el-checkbox .el-checkbox__inner {
      display: inline-block;
    }
    .el-checkbox .el-checkbox__inner {
      display: none;
    }
  }
}
/deep/ .btn-group {
  align-items: center !important;
}
.is-disabled {
  opacity: 0.5;
}
</style>
<style></style>
