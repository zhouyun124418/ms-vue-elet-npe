<template>
  <div class="inspection-welfare-index">
    <!-- fastreport 导出pdf并上传-->
    <npe-fastreport :ref="msFastreport" @callback="callbackCommit" @connect="connect"></npe-fastreport>
    <!-- 操作栏 -->
    <action-index
      ref="actionIndex"
      :layoutActionList="layoutActionList"
      @wjck="wjck"
      @jbpp="jbpp"
      @bctj="eventQueryDetail"
      @cx="query"
      @bc="beforeReviewDgnComTag('0')"
      @tg="
        $msSystem.throttle(() => {
          beforeReviewDgnComTag('1')
        }, 2000)
      "
      @th="openBackDialog"
      @chex="beforeReviewDgnComTag('3')"
      @ls="historyBar(1)"
      @yl="eventPreviewFs"
      @eventExit="eventExit"
      @chal="eventChaL"
      :layoutList="[0, 2]"
    >
      <template slot="btn-right">
        <el-button style="  padding: 0 12px;background: none;border: none;" :disabled="picDisabled" @click="previewPic">
          <div style="display: flex;flex-direction: column;align-items: center;">
            <img src="~@/assets/ico/ic_yulan.png" style="height: 26px;" />
            <span style="height: 12px; margin-top: 4px; font-size: 12px; line-height: 12px; color: rgb(95, 99, 105);">本次图片</span>
          </div>
        </el-button>
      </template>
    </action-index>
    <!-- 左侧人员 -->
    <dept-search-index-15 ref="deptSearchIndex" @eventTableCurrent="eventTableCurrent" :deptSearchModule="15" @eventTableMultipleChoice="multipleChoice" :editing="editingMark" @eventIfPanelShow="eventIfPanelShow">
      <template slot="rightSlot">
        <WelfareContent ref="welfareRef" @setMessageList="setMessageList" :ifPanelShow="ifPanelShow" @changeButtonDisabled="changeButtonDisabled" @changeEditingMark="changeEditingMark" :searchState="searchState" @changeBhkId="changeBhkId"></WelfareContent>
      </template>
    </dept-search-index-15>
    <!--退回意见弹出框-->
    <el-dialog custom-class="ms-dialog" title="退回意见" width="600px" :visible.sync="backInspectionWelfarForm.dialogVisible" :close-on-click-modal="false" @open="reasondialogOpen">
      <el-form class="ms-form" key="backInspectionWelfarForm" :rules="backInspectionWelfarFormRules" ref="backInspectionWelfarForm" :model="backInspectionWelfarForm" label-position="right">
        <div class="ms-subtitle-exve-textarea">
          <el-form-item label-width="" label="" prop="exveRmk" :rules="backInspectionWelfarFormRules.exveRmk">
            <el-input class="ms-textarea" maxlength="500" style="width: 100%!important;" type="textarea" :rows="4" resize="none" v-model="backInspectionWelfarForm.exveRmk" placeholder="请输入..." ref="backReasonRef"></el-input>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="backInspectionWelfarForm.dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="beforeReviewDgnComTag('2')">确认</el-button>
      </span>
    </el-dialog>
    <!--批量合格进度弹出框-->
    <batch-progress-popup-index :progresspopup="batchSubmitDialog" @close="closeBatchSubmitDialog"></batch-progress-popup-index>
    <!-- 问诊、历史问诊弹出框-->
    <history-index :ref="historyWelfare" :isShowTabTwo="isShowTabTwo" :isShowTabOne="isShowTabOne"></history-index>
    <!-- 体检详情 -->
    <info-detail-index ref="infoDetailRef" :select-row="selectRow" :onlyInfo="true"></info-detail-index>
    <!-- fs预览 -->
    <frprint :ref="frprint"></frprint>
    <QuestionnaireDialog ref="qustionnaireRef" :selectRow="selectRow"></QuestionnaireDialog>
    <ChaDialog ref="chaDialogRef" :isShowState="false"></ChaDialog>
  </div>
</template>
<script>
import WelfareContent from '@/views/inspection/welfare/components/NewWelfareContent.vue'
import BatchProgressPopupIndex from '@/views/inspection/components/progress/Index.vue'
import InfoDetailIndex from '@/views/statis/condition/components/InfoDetailIndex'
import { CodeEnum } from '@/assets/js/enum.js'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import Tools from '@/assets/js/tools.js'
import Tool from '@/views/inspection/welfare/js/tool.js'
import QuestionnaireDialog from '@/components/system/questionnaire/Index.vue'
import ChaDialog from '@/views/management/medical/components/ChaDialog.vue'

export default {
  name: 'InspectionWelfareReviewIndex',
  components: {
    BatchProgressPopupIndex,
    HistoryIndex,
    WelfareContent,
    InfoDetailIndex,
    QuestionnaireDialog,
    ChaDialog
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '4b5f3b8c65160feb',
      isShowTabOne: false,
      isShowTabTwo: true,
      historyWelfare: 'historyWelfare' + this.$msSystem.uuid(),
      frprint: 'welfareFrprint' + this.$msSystem.uuid(),
      // 是否开启监听
      ifWatchMark: false,
      // 是否提示未保存
      editingMark: false,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tg', disabled: true },
        { name: 'th', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'jbpp', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'bctj', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'wjck', disabled: true },
        { name: 'chal', disabled: false }
      ],
      msFastreport: 'welfare' + this.$msSystem.uuid(),
      codeEnum: CodeEnum,
      // 多选人员列表
      personList: [],
      // 选中的疾病信息
      sickInfo: {},
      // 选中疾病的index
      sickIndex: -1,
      inspectionWelfareForm: {
        empId: '',
        dgnId: '',
        comTag: '',
        ifEdit: true,
        mhkadv: '',
        healthAdvice: '',
        sicknesList: [],
        flwcntConcDetailList: [],
        deptSickList: [],
        searchSicknesInput: '',
        deptSickShowList: []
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
      // 退回弹出框
      backInspectionWelfarForm: {
        dialogVisible: false,
        exveRmk: ''
      },
      backInspectionWelfarFormRules: {
        exveRmk: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写退回意见')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      searchState: '',
      bhkId: '',
      ifConnect: false,
      ifBatch: false,
      exportPdfList: [],
      selectRow: {},
      flzjIsEnable: 1,
      defaultModelRid: '',
      ifPanelShow: true
    }
  },
  beforeCreate() {
    Tools.zyzjIsDisabled(this, res => {
      this.flzjIsEnable = ~~res.flzjIsEnable
      const index = this.layoutActionList.findIndex(e => e.name === 'bc')
      if (this.flzjIsEnable === 1 && index === -1) {
        this.layoutActionList.splice(1, 0, { name: 'bc', disabled: true })
      }
    })
  },
  created() {},
  mounted() {
    // 主窗口tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
    // 初始化fastreport组件
    this.$nextTick(() => {
      this.$refs[this.frprint] && this.$refs[this.frprint].initFastreport()
    })
    // 获取打印模板
    this.getPrintModelList()
  },
  computed: {
    picDisabled() {
      return this.selectRow && this.selectRow.rid == undefined
    },
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  watch: {},
  methods: {
    eventChaL() {
      this.$refs.chaDialogRef.dialogVisible = true
    },
    wjck() {
      this.$refs.qustionnaireRef && this.$refs.qustionnaireRef.setShow()
    },
    // 疾病匹配，匹配前先保存
    jbpp() {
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

    setMessageList(remindMessList) {
      this.$refs.actionIndex.setMessageList(remindMessList, false)
    },
    eventIfPanelShow(v) {
      this.ifPanelShow = v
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
    // 获取打印模板
    getPrintModelList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getParameterPrintList-1', {}, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        const defaultList = data.parameterPrintList.filter(e => e.peType === CodeEnum.PE_WELFARE.key && e.ifDefault && e.ifPrint)
        this.defaultModelRid = defaultList && defaultList.length ? defaultList[0].rid : ''
      })
    },
    eventQueryDetail() {
      this.$refs.infoDetailRef.dialogVisible = true
    },
    // 主检结束生成pdf上传
    async callbackCommit(operate, reportName, uploadUrl) {
      // Tool.uploadPdfFile(this, uploadUrl, true)
    },
    // 判断服务是否连接成功
    connect(connect) {
      // if (connect && !this.ifConnect && !this.ifBatch) return this.saveAction(true)
      // if (connect && !this.ifConnect && this.ifBatch) return this.batchSubmitList()
    },

    saveAction(ifSubmit) {
      this.$store.commit('ROUTER_LOADING', true)
      this.ifBatch = false
      this.exportPdfList = []
      // 提交数据
      const data = this.$refs.welfareRef.dealWidthAction(this.$refs.welfareRef.inspectionWelfareForm)
      data.ifReviewPage = true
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
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            if (ifSubmit) {
              this.cacheOldFormData()
              if (this.isWho) {
                this.reviewDgnWelfareComTagOne(1)
              } else {
                this.batchSubmit(1)
              }
            } else {
              this.cacheOldFormData()
              this.$msSystem.message('保存成功', 'success')
              this.$refs.welfareRef.eventClearValidate()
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

    changeEditingMark(val) {
      this.editingMark = val
    },
    reasondialogOpen() {
      this.$nextTick(() => {
        this.$refs.backReasonRef.focus()
      })
    },
    cacheOldFormData() {
      this.$refs.welfareRef.cacheOldFormData()
    },
    /**
     * 选中人员事件
     */
    eventTableCurrent(row, index, ifBhkCodeSearch) {
      this.selectRow = row
      this.$refs.welfareRef.eventTableCurrent(row)
    },
    changeBhkId(v) {
      this.bhkId = v
    },

    /**
     * 异常指标解读默认选中第一行
     */
    currentFirstRow() {
      this.$nextTick(() => {
        if (this.inspectionWelfareForm.sicknesList.length > 0) {
          this.tableRowClick(this.inspectionWelfareForm.sicknesList[0], {})
          this.$refs.welfareTable.setCurrentRow(this.inspectionWelfareForm.sicknesList[0])
        } else {
          this.sickInfo = {}
          this.sickIndex = -1
        }
      })
    },
    /**
     * 人员多选事件
     */
    multipleChoice(rowList, state) {
      this.personList = rowList
      this.searchState = state
    },

    /**
     * 疾病行选中事件
     */
    tableRowClick(row, column) {
      if (row) {
        this.sickInfo = row
        this.sickIndex = row.index
      } else {
        this.sickInfo = {}
        this.sickIndex = -1
      }
    },

    /**
     * 异常指标解读合并单元格
     */
    sicknesTableSpanMethod({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 0) {
        return [1, 3]
      } else if (columnIndex === 1 || columnIndex === 2) {
        return [0, 0]
      }
    },

    /**
     *  打开退回弹出框
     */
    openBackDialog() {
      this.backInspectionWelfarForm.exveRmk = ''
      this.backInspectionWelfarForm.dialogVisible = true
      this.$nextTick(function() {
        this.$refs.backInspectionWelfarForm.clearValidate()
      })
    },
    /**
     * 查询
     */
    query() {
      this.$refs['deptSearchIndex'].setSearch(1, true)
    },
    /**
     *  保存（0） 复核通过（1）、退回（2）、撤销（3）
     */
    beforeReviewDgnComTag(index) {
      if ('0' === index) {
        // 保存
        this.isWho = 0
        this.ifBatch = false
        this.ifConnect = false
        this.saveAction(false)
      }
      if ('1' === index || '3' === index) {
        if (this.personList && this.personList.length > 0) {
          this.batchSubmit(index)
        } else {
          this.reviewDgnWelfareComTag(index)
        }
      } else if ('2' === index) {
        this.$refs['backInspectionWelfarForm'].validate(valid => {
          if (valid) {
            this.backInspectionWelfarForm.dialogVisible = false
            if (this.personList && this.personList.length > 0) {
              this.batchSubmit(index)
            } else {
              this.reviewDgnWelfareComTag(index)
            }
          } else {
            return false
          }
        })
      }
    },

    /**
     * 批量合格
     */
    batchSubmit(index) {
      const idx = this.personList.findIndex(item => item.rid == this.selectRow.rid)
      if (index == 1 && this.editingMark && idx != -1) {
        this.isWho = 0
        this.submit()
      } else {
        this.batchSubmitDialog.visible = true
        this.batchSubmitDialog.dataSize = this.personList.length || 0
        this.batchSubmitDialog.finishSize = 0
        this.batchSubmitDialog.successSize = 0
        this.batchSubmitDialog.failList = []
        if (this.batchSubmitDialog.dataSize > 0) {
          // 批量合格提交
          this.saveBatchAction(index)
        }
      }
    },

    submit() {
      // 前端校验
      this.$refs.welfareRef.submit().then(() => {
        this.ifBatch = false
        this.ifConnect = false
        this.saveAction(true)
        // this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
      })
    },

    /**
     * 批量审核提交
     */
    saveBatchAction(index) {
      const that = this
      const person = that.personList[that.batchSubmitDialog.finishSize]
      if (person) {
        const data = {
          dgnId: person.dgnId,
          reviewTag: index,
          exveRmk: that.backInspectionWelfarForm.exveRmk
        }
        that.$msSystem.post(
          that.api + '/npe/reviewDgnwelfareComTag-1',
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
              that.batchSubmitDialog.errorMess = data.mess
            }
            if (that.batchSubmitDialog.finishSize <= that.batchSubmitDialog.dataSize) {
              that.saveBatchAction(index)
            }
          },
          that.error
        )
      }
    },
    /**
     * 关闭批量合格进度弹出框回调
     */
    closeBatchSubmitDialog() {
      this.batchSubmitDialog.visible = false
      this.$refs['deptSearchIndex'].setSearch(1, true)
    },

    /**
     * 更新主检信息
     */
    reviewDgnWelfareComTag(reviewTag) {
      if (reviewTag == '1' && this.editingMark) {
        this.isWho = 1
        this.submit()
      } else {
        this.reviewDgnWelfareComTagOne(reviewTag)
      }
    },
    reviewDgnWelfareComTagOne(reviewTag) {
      const that = this
      that.$store.commit('ROUTER_LOADING', true)
      const data = {
        dgnId: that.$refs.welfareRef.inspectionWelfareForm.dgnId,
        reviewTag: reviewTag,
        exveRmk: that.backInspectionWelfarForm.exveRmk
      }
      that.$msSystem.post(
        that.api + '/npe/reviewDgnwelfareComTag-1',
        data,
        true,
        true,
        data => {
          that.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            that.backInspectionWelfarForm.dialogVisible = false
            that.backInspectionWelfarForm.exveRmk = null
            this.editingMark = false
            that.$refs['deptSearchIndex'].setSearch(1, true)
            that.$msSystem.message(data.mess, 'success')
          } else if (data.type === '99') {
            that.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            that.$msSystem.message(data.mess, 'error')
          }
        },
        that.error
      )
    },
    // 改变工具栏按钮禁用状态
    changeButtonDisabled(comTag) {
      if (this.$refs.deptSearchIndex.deptSearchState == '6' || this.$refs.deptSearchIndex.deptSearchState == '10') {
        this.$refs.welfareRef.inspectionWelfareForm.ifEdit = false
      } else {
        if (this.flzjIsEnable == 0) {
          this.$refs.welfareRef.inspectionWelfareForm.ifEdit = false
        } else {
          this.$refs.welfareRef.inspectionWelfareForm.ifEdit = true
        }
      }
      this.layoutActionList.forEach(act => {
        if (comTag === CodeEnum.DGN_HGDFH.key || comTag === CodeEnum.DGN_QTDFH.key) {
          if (act.name === 'chex') {
            act.disabled = true
          } else {
            act.disabled = false
          }
        } else if (comTag === CodeEnum.DGN_HGZJWC.key || comTag === CodeEnum.DGN_QTZJWC.key || comTag === CodeEnum.DGN_ZJTH.key) {
          if (act.name === 'tg' || act.name === 'th' || act.name === 'bc' || act.name === 'jbpp') {
            act.disabled = true
          } else {
            act.disabled = false
          }
        } else {
          if (act.name === 'cx' || act.name === 'chal') {
            act.disabled = false
          } else {
            act.disabled = true
          }
        }
      })
      if (this.selectRow?.rid) {
        this.layoutActionList.forEach(item => {
          if (item.name == 'bctj') {
            item.disabled = false
          }
        })
      }
      if (this.flzjIsEnable == 0) {
        this.layoutActionList.forEach(act => {
          if (act.name === 'jbpp') {
            act.disabled = true
          }
        })
      }
    },

    /**
     * 常用语关键词搜索
     */
    searchWordsByKey() {
      const wordsShowList = []
      const wordsList = this.commonWordsDialog.wordsList
      if (wordsList) {
        wordsList.forEach(word => {
          if (word.mhkadv.indexOf(this.commonWordsDialog.searchInput) !== -1) {
            wordsShowList.push(word)
          }
        })
      }
      this.commonWordsDialog.wordsShowList = wordsShowList
    },
    /**
     * 常用语多选改变事件
     */
    commonWordsChange(val) {
      this.commonWordsDialog.multipleSelection = val
    },

    /**
     * 顶部历史记录弹框
     */
    historyBar(tabType) {
      if (!this.$refs.welfareRef.inspectionWelfareForm.empId) return
      this.$refs[this.historyWelfare] && this.$refs[this.historyWelfare].setShow(tabType, this.$refs.welfareRef.inspectionWelfareForm.empId)
    },
    /**
     * fs预览
     */
    eventPreviewFs() {
      const reviewObj = this.$refs.welfareRef.inspectionWelfareForm
      if (!this.defaultModelRid) return this.$msSystem.message('无福利体检类型的体检报告模板', 'warning')
      const params = {
        peType: CodeEnum.PE_WELFARE.key,
        rid: this.$refs.welfareRef.bhkId,
        workInfoId: this.selectRow?.workInfoId,
        printId: this.defaultModelRid,
        ifSeal: false,
        printTag: 2,
        uid: reviewObj?.rid
      }
      this.$msSystem.postJson(this.api + '/npe/getBhkReportPrint-1', params, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        const { reportCode, reportFilePath, versionNumber } = data.report
        this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt1(reportCode, this.file + reportFilePath, versionNumber, data.rptDatas, data.RptDataRefs, '0')
      })
    },
    /**
     * 关闭当前页面回调
     */
    eventExit() {
      if (!this.flzjIsEnable) return this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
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
.welfare-container {
  height: 100% !important;
  /deep/ .el-aside {
    height: 100% !important;
  }
  /deep/ .el-main {
    padding: 0 !important;
    border-right: 1px solid #c6cfde;
  }
}
/deep/ .ms-table-welfare .el-table__body tr td {
  padding: 0 !important;
  border-bottom: 1px solid #c6cfde !important;
}
/deep/ .ms-table-welfare .el-table__body tr td .cell {
  padding: 0 !important;
}
/deep/ .ms-table-welfare .el-table__body tr.current-row td {
  background-color: #ffd479 !important;
}
.welfare-table-column-sick {
  width: calc(100% - 219px - 120px);
  padding: 0 12px;
  border-right: 1px solid #c6cfde;
  border-bottom: 1px solid #c6cfde;
}
.welfare-table-column-dept {
  width: 219px;
  padding: 0 12px;
  text-align: center;
  border-right: 1px solid #c6cfde;
  border-bottom: 1px solid #c6cfde;
}
.welfare-table-column-focus {
  width: 120px;
  text-align: center;
  border-bottom: 1px solid #c6cfde;
}
.welfare-table-column-textarea {
  padding: 12px;
  white-space: pre-line;
}
.ms-anomaly-index {
  padding: 9px 11px;
  border-bottom: 1px solid #c6cfde;
  .ms-anomaly-title {
    width: 100%;
    margin-bottom: 7px;
    font-size: 12px;
    color: rgba(34, 84, 140, 1);
  }
  .ms-anomaly-text {
    width: 100%;
    margin-bottom: 7px;
    font-size: 12px;
    color: rgba(32, 41, 55, 1);
  }
}
.inspection-rmk-line {
  display: flex;
  padding: 5px;
  font-size: 12px;
  color: #004bc7;
  user-select: none;
  background: #f4f9ff;
  border-bottom: 1px #c6cfde solid;
  &-icon {
    width: 16px;
    height: 16px;
    margin-right: 6px;
    margin-left: 10px;
    content: url('../../../../assets/images/inspection/info.svg');
  }
}
.ms-subtitle-button {
  margin-left: 9px;
  .el-button {
    padding: 0;
    font-size: 12px;
    color: rgba(0, 0, 0, 1);
    i {
      float: left;
      width: 12px;
      height: 12px;
      margin-right: 4px;
    }
  }
  &-recovery {
    width: 14px;
    height: 10px;
    content: url('../../../../assets/images/inspection/recovery.svg');
  }
  &-qualified {
    content: url('../../../../assets/images/inspection/qualified.svg');
  }
  &-select {
    content: url('../../../../assets/images/inspection/select.svg');
  }
}
.ms-subtitle-textarea {
  padding: 13px 13px 5px;
  font-size: 12px;
  white-space: pre-line;
  background: white;
  border-bottom: 1px #c6cfde solid;
  /deep/ .el-textarea__inner {
    overflow: auto !important;
  }
  .el-form-item {
    width: 100%;
  }
}
.common-words-main {
  /deep/ tbody > tr:last-child > td {
    border-bottom: 1px #c6cfde solid !important;
  }
}
.common-words-bottom-line {
  height: 1px !important;
  background: #d8d8d8 !important;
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
.ms-subtitle-exve-textarea {
  padding: 13px 13px 5px;
  .el-form-item {
    width: 100%;
  }
}
.welfare-rhk-line {
  padding: 12px;
  border-bottom: 1px #c6cfde solid;
  > span {
    margin-right: 10px;
  }
}
/deep/ .btn-group {
  align-items: center !important;
}
.is-disabled {
  opacity: 0.5;
}
</style>
