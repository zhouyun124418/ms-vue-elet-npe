<template>
  <div class="review-branch-index">
    <action-index
      ref="actionIndex"
      :layoutActionList="layoutActionList"
      @chal="chal"
      @wjck="wjck"
      @cx="searchObj"
      @bc="save"
      @tg="
        $msSystem.throttle(() => {
          beforeReviewDgnComTag('1')
        }, 2000)
      "
      @th="openBackDialog"
      @chex="revoke"
      @lc="viewProcess"
      @zl="relatedData"
      @eventExit="eventExit"
      @wz="historyBar(0)"
      @ls="historyBar(1)"
      @pltg="openBatchSubmitDialog"
      @plcx="batchRevoke"
    >
      <dropdown-index :dropdown="dropdown" @ks="switchDept"></dropdown-index>
    </action-index>
    <dept-search-index-5 ref="deptSearchIndex" :editing="editingMark" @eventTableCurrent="deptSearchTableCurrent" :deptSearchModule="5" :deptSearchType="1" :deptId="deptCheck.rid" :isReview="true">
      <template slot="rightSlot">
        <el-container class="dept-exam-layout">
          <el-main>
            <div v-show="showFlag">
              <div class="back-reason-line" v-if="tdTjFlwcnt.backReason">
                <div class="back-reason-line-icon"></div>
                <div>{{ '退回原因：' + tdTjFlwcnt.backReason }}</div>
              </div>
              <div class="scrollbarRef" :style="tdTjFlwcnt.backReason ? 'height: calc(100% - 82px)' : 'height: calc(100% - 54px)'" style="width: 100%; overflow-x: hidden; overflow-y: auto;">
                <!--体检项目组件-->
                <single-branch-index @save="save('match')" @changeBhkitmCellclick="changeBhkitmCellclick" @changeEdit="getEditMark" ref="singleBranchIndex"></single-branch-index>
              </div>
            </div>
            <div v-show="!showFlag" style="height: 100%">
              <empty-index style="height: 100% !important;" :type="2"></empty-index>
            </div>
          </el-main>
          <!-- 右侧检查描述侧边栏弹框 -->
          <!-- <el-aside width="auto" style="height:100%">
            <bhkitm-desc-index ref="bhkitmDescIndex" :ifShow="rightCollapseShow" @change="changeBhkitmDesc" :isReview="true"></bhkitm-desc-index>
          </el-aside> -->
        </el-container>
      </template>
    </dept-search-index-5>
    <!--批量合格弹出框-->
    <batch-submit-index v-bind:visible.sync="batchSubmitDialogVisale" :deptId="deptCheck.rid" @close="closeBatchSubmitDialog"></batch-submit-index>
    <!-- 批量撤销弹框 -->
    <batch-revoke-index ref="batchRevokeRef" @close="closeBatchRevoke"></batch-revoke-index>
    <!-- 查看流程弹框 -->
    <process-index :ref="processBranch"></process-index>
    <!-- 提醒资料弹框 -->
    <remind-bhk-index :ref="remindBhkBranch"></remind-bhk-index>
    <!-- 问诊、历史问诊弹出框-->
    <history-index :deptCheck="deptCheck" :ref="historyBranch" :isReview="true"></history-index>
    <!-- 退回弹框 -->
    <el-dialog custom-class="ms-dialog" title="退回意见" width="600px" :visible.sync="backInspectionFrom.dialogVisible" :close-on-click-modal="false" @close="closeDialog" @open="reasondialogOpen">
      <el-form class="ms-form" key="backInspectionFrom" :rules="backInspectionFromRules" ref="backInspectionFrom" :model="backInspectionFrom" backInspectionFromlabel-position="right">
        <div class="ms-subtitle-exve-textarea">
          <el-form-item label-width="" label="" prop="exveRmk" :rules="backInspectionFromRules.exveRmk">
            <el-input class="ms-textarea" maxlength="500" style="width: 100%!important;" type="textarea" :rows="4" resize="none" v-model="backInspectionFrom.exveRmk" placeholder="请输入..." ref="backReasonRef"></el-input>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="backInspectionFrom.dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="beforeReviewDgnComTag('2')">确认</el-button>
      </span>
    </el-dialog>
    <QuestionnaireDialog ref="qustionnaireRef" :selectRow="selectRow"></QuestionnaireDialog>
    <DeptChaDialog ref="deptChaDialog" :deptCheck="deptCheck"></DeptChaDialog>
  </div>
</template>

<script>
import BatchSubmitIndex from '../components/batch_submit/Index.vue'
import BatchRevokeIndex from '../components/batch_revoke/Index'
import SingleBranchIndex from '@/views/dept_exam/components/single_branch/Index.vue'
import BhkitmDescIndex from '@/views/dept_exam/components/bhkitm_desc/Index.vue'
import Tools from '@/assets/js/tools.js'
import RemindBhkIndex from '../../dept_exam/components/remind_bhk/Index.vue'
import ProcessIndex from '../../dept_exam/components/process/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import { storeKeys } from '@/assets/js/disk_store'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import QuestionnaireDialog from '@/components/system/questionnaire/Index.vue'
import DeptChaDialog from '@/views/dept_exam/components/department_chal/Index.vue'

export default {
  name: 'ReviewBranchIndex',
  components: {
    BhkitmDescIndex,
    SingleBranchIndex,
    BatchSubmitIndex,
    BatchRevokeIndex,
    RemindBhkIndex,
    ProcessIndex,
    HistoryIndex,
    QuestionnaireDialog,
    DeptChaDialog
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '97bd8d436b5ec47e',
      processBranch: 'processBranch' + this.$msSystem.uuid(),
      remindBhkBranch: 'remindBhkBranch' + this.$msSystem.uuid(),
      historyBranch: 'historyBranch' + this.$msSystem.uuid(),
      // 科室列表
      deptList: [],
      // 当前所选科室是否为肺功能科室
      ifLungDept: false,
      // 选中的科室信息
      deptCheck: {},
      // 人员列表
      personList: [],
      // 是否空页面
      showFlag: false,
      // 右侧侧边栏是否展开
      rightCollapseShow: false,
      // 体检科室流程信息
      tdTjFlwcnt: {},
      dentitionArr: [],
      mark: false,
      // 监听表达是否启动标记
      watchMark: false,
      // 详情数据对象
      singleBhkData: {},
      // 批量合格弹框标记
      batchSubmitDialogVisale: false,
      // 根据项目id分组后的体检项目信息
      bhkInfoData: {},
      // 是否正在编辑标识
      editingMark: false,
      // 附件图片信息
      annexList: [],
      dentitionItems: [],
      // 历史记录弹框
      histooryMark: false,
      // 体检类型集合
      workInfoList: [],
      branchIsEnable: 1,
      // 按钮整合
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tg', disabled: true },
        { name: 'th', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'lc', disabled: true },
        { name: 'zl', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'pltg', disabled: false },
        { name: 'plcx', disabled: false },
        { name: 'wjck', disabled: true },
        { name: 'chal', disabled: false }
      ],
      dropdown: [
        {
          name: 'ks',
          reportName: '',
          ico: require('@/assets/ico/ic_keshi.svg'),
          list: []
        }
      ],
      // 退回弹出框
      backInspectionFrom: {
        dialogVisible: false,
        exveRmk: ''
      },
      backInspectionFromRules: {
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
      match: '',
      selectRow: {}
    }
  },
  watch: {},
  created() {
    Tools.deptIsDisabled(this, res => {
      this.branchIsEnable = ~~res?.branchIsEnable
      const index = this.layoutActionList.findIndex(e => e.name === 'bc')
      if (this.branchIsEnable === 1 && index === -1) {
        this.layoutActionList.splice(1, 0, { name: 'bc', disabled: true })
      }
    })
    // 获取齿列
    this.$msApiCache.parameterCacheValue(this, CodeEnum.DENTITION_ITEM.key, data => {
      if (data) {
        this.dentitionArr = JSON.parse(data)
      }
    })
    this.initDeptOption()
  },
  mounted() {
    // 主窗口tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
  },
  computed: {},
  beforeDestroy() {},
  methods: {
    chal() {
      this.$refs.deptChaDialog.dialogVisible = true
    },
    wjck() {
      this.$refs.qustionnaireRef && this.$refs.qustionnaireRef.setShow()
    },
    reasondialogOpen() {
      this.$nextTick(() => {
        this.$refs.backReasonRef.focus()
      })
    },
    /**
     * 按钮控制
     */
    btncontrol(mark, flag) {
      this.layoutActionList.map(e => {
        if (e.name === 'tg' || e.name === 'th' || e.name === 'bc') {
          e.disabled = mark
        } else if (e.name === 'chex') {
          e.disabled = !mark
        } else if (e.name === 'zl') {
          e.disabled = !flag
        } else {
          e.disabled = false
        }
      })
      this.crstalMark = mark ? 0 : 1
    },
    /**
     * 按钮全部禁用
     */
    btncontrolAllDisabled() {
      this.layoutActionList.map(e => {
        if (e.name !== 'cx' && e.name !== 'pltg' && e.name !== 'plcx' && e.name !== 'chal') {
          e.disabled = true
        } else {
          e.disabled = false
        }
      })
      this.crstalMark = 0
    },

    /**
     * 选中人员的详情
     */
    deptSearchTableCurrent(row) {
      this.selectRow = row || {}
      this.$store.commit('ROUTER_LOADING', true)
      this.showFlag = false
      if (!row) {
        this.$store.commit('ROUTER_LOADING', false)
        // 清空右侧历史数据，并且关闭
        this.changeBhkitmCellclick(null, false)
        this.btncontrolAllDisabled()
        return
      }
      this.isShowTabTwo = true
      this.isShowTabOne = true
      this.singleBhkData.rid = row?.rid
      this.$store.commit('ROUTER_LOADING', true)
      const param = { bhkId: row.rid, deptId: this.deptCheck.rid }
      this.$msSystem.get(this.api + '/npe/getBhkItmByDeptId-1', param, true, true, data => {
        if (data.type === '00') {
          this.one = data.bhkInfo
          // 人员档案信息ID
          this.singleBhkData.empId = data.bhkInfo.fkByEmpId.rid
          // 人员性别 | 年龄 | 婚姻状况
          this.singleBhkData.sex = data.bhkInfo?.sex
          this.singleBhkData.age = data.bhkInfo?.age
          this.singleBhkData.maritalStatus = data.bhkInfo?.maritalStatus
          // 体检项目集合
          this.singleBhkData.bhksubList = data.bhkInfo.bhksubList
          // 科室结论
          this.singleBhkData.flwcntConcDetailList = data.bhkInfo.flwcntConcDetailList
          // 科室已选疾病
          this.singleBhkData.bhksicknesList = data.bhkInfo.bhksicknesList
          // 体检项目涉及到的疾病
          this.singleBhkData.basicSicknesList = data.bhkInfo.basicSicknesList
          // 体检项目科室图片
          this.singleBhkData.fileList = data.bhkInfo.fileList
          // 科室流程
          this.singleBhkData.tdTjFlwcnt = data.tdTjFlwcnt
          this.tdTjFlwcnt = data.tdTjFlwcnt
          // 附件信息
          this.singleBhkData.annexList = data.bhkInfo.annexList
          // 齿列数据
          this.singleBhkData.cldataList = data.bhkInfo.cldataList
          // 特殊的项目结果（目前是：肺功能身高体重）
          this.singleBhkData.spebhkitmList = data.spebhkitmList
          // 历史数据
          this.singleBhkData.hisBhksubMap = data.bhkInfo.bhkitmHistoryMap
          // 前置科室的检查项目
          this.singleBhkData.frontsubList = data.bhkFrontsubList || []
          // 如果体检项目全部未结算，疾病选择和检查小结禁用
          const allNoSett = this.singleBhkData.bhksubList.every(item => !item.ifSett)
          // 是否可编辑 参数
          this.singleBhkData.ifEdit = this.branchIsEnable == 1 && !row.ifComplete && !allNoSett
          // 所选科室
          this.singleBhkData.deptInfo = this.deptCheck
          this.$nextTick(() => {
            this.$refs['singleBranchIndex'].setSingleBranchData(this.singleBhkData)
          })
          this.workInfoList = data.bhkInfo.workInfoList
          const flag = this.workInfoList.some(it => it.peType == CodeEnum.PE_PROFESSIONAL.key || it.peType == CodeEnum.PE_PROFESSIONAL.key)
          // 按钮权限控制
          this.btncontrol(row.ifComplete, flag)
          const enableButton = data.enableButton
          if (!enableButton.enableWZ) {
            this.layoutActionList.forEach(act => {
              if (act.name === 'wz') {
                act.disabled = true
                this.isShowTabOne = false
              }
            })
          }
          if (!enableButton.enableLS) {
            this.layoutActionList.forEach(act => {
              if (act.name === 'ls') {
                act.disabled = true
                this.isShowTabTwo = false
              }
            })
          }

          //流程闪烁
          this.layoutActionList.forEach(act => {
            if (act.name === 'lc') {
              act.istwinkle = data.ifFlash
            }
          })

          // 是否显示问诊TAP
          this.ifShowWzTab = enableButton.enableTable
          this.showFlag = true
          if (data.tipMess && !row.ifComplete) {
            this.$msSystem
              .windowTop()
              .vm.$msgbox({
                customClass: 'ms-message-box',
                iconClass: 'iconfont icon_td-Infotip-F',
                confirmButtonClass: 'ms-button ms-button-primary-28',
                title: '信息提示',
                message: data.tipMess,
                confirmButtonText: '确认',
                showCancelButton: false,
                closeOnClickModal: false,
                type: 'info'
              })
              .then(() => {})
              .catch(() => {})
          }
          this.$store.commit('ROUTER_LOADING', false)
        } else if (data.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          this.$store.commit('ROUTER_LOADING', false)
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
          this.$store.commit('ROUTER_LOADING', false)
        }
      })
    },
    /**
     * 初始化科室选项
     */
    initDeptOption() {
      this.$msSystem.get(
        this.api + '/npe/getSelectDeptList-1',
        { ifPower: true },
        true,
        true,
        async data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.deptList = data.deptList
            // 磁盘中读取用户历史选择的采集类型，没有默认选中码表第一个
            const deptUid = await this.$msJsStore.getJsStore(CodeEnum.USER_DEPT_CACHE.key)
            this.dropdown[0].list = []
            let deptCheckInfo
            data.deptList.forEach(item => {
              this.$set(item, 'menuname', item.deptName)
              this.dropdown[0].list.push(item)
              if (deptUid === item.uid) {
                deptCheckInfo = item
              }
            })
            if (this.deptList && this.deptList.length) {
              // 默认选中上一次选中的科室
              if (deptCheckInfo) {
                this.deptCheck = deptCheckInfo
                this.$set(this.dropdown[0], 'reportName', deptCheckInfo.menuname)
              } else {
                this.deptCheck = this.deptList[0]
                this.$set(this.dropdown[0], 'reportName', this.deptList[0].deptName)
              }
            } else {
              // 科室不存在则所有按钮禁用
              this.btncontrolAllDisabled()
            }
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },

    /**
     * 保存
     */
    save(match) {
      this.match = match
      if (this.singleBhkData.bhksubList.length === 0) return this.$msSystem.message('该人员当前科室下不存在体检项目信息，无法保存', 'error')
      if (match) {
        this.$refs['singleBranchIndex'].validateData(
          () => {
            this.uploadLensAnnex(true)
          },
          () => {}
        )
      } else {
        this.uploadLensAnnex(match)
        this.$nextTick(() => {
          this.$refs['singleBranchIndex'].clearValidate()
        })
      }
    },

    /**
     * 上传晶状体附件
     */
    uploadLensAnnex(flag) {
      this.$store.commit('ROUTER_LOADING', true)
      if (this.singleBhkData.annexList.length > 0) {
        const base64List = []
        this.singleBhkData.annexList.forEach(annex => {
          if ((annex.annexType === 4 || annex.annexType === 5) && annex.base64Data && annex.base64DataOther) {
            base64List.push(annex.base64Data)
            base64List.push(annex.base64DataOther)
          }
        })
        if (base64List.length > 0) {
          this.$msSystem.get(
            this.api + '/npe/generateUploadFileUid-1',
            { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_8.key },
            true,
            true,
            data => {
              if (data.type === '00') {
                this.uploadBase64Image(base64List, data.uid, flag)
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
        } else {
          this.saveResult(flag)
        }
      } else {
        this.saveResult(flag)
      }
    },

    /**
     * 图片上传
     */
    uploadBase64Image(list, uid, flag) {
      this.$msSystem.postJson(
        this.file + '/files/uploadBase64Image?uid=' + uid,
        list,
        false,
        false,
        data => {
          if (data.type === '00') {
            const imagePathList = data.imagePathList
            let count = 0
            this.singleBhkData.annexList.forEach(annex => {
              if ((annex.annexType === 4 || annex.annexType === 5) && annex.base64Data && annex.base64DataOther) {
                annex.annexPath = imagePathList[count]
                count++
                annex.annexOtherPath = imagePathList[count]
                count++
              }
            })
            this.saveResult(flag)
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
     * 保存或提交检查信息
     */
    saveResult(flag) {
      const _this = this
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        bhkId: this.singleBhkData.rid,
        deptId: this.singleBhkData.deptInfo.rid,
        notUpdateExamDoctor: true,
        ifSubmit: false,
        flwcntConcDetailList: this.singleBhkData.flwcntConcDetailList,
        bhksubList: this.singleBhkData.bhksubList,
        bhksicknesList: this.singleBhkData.bhksicknesList,
        fileList: this.singleBhkData.fileList,
        annexList: this.singleBhkData.annexList,
        cldataList: this.singleBhkData.cldataList
      }
      this.$msSystem.postJson(
        this.api + '/npe/submitBhksubByDeptId-1',
        param,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.editingMark = false
            if (!flag) {
              this.$msSystem.message(data.mess, 'success')
            }
            if (flag == true) {
              // 通过
              const param = {
                bhkId: this.singleBhkData.rid,
                deptId: this.deptCheck.rid,
                reviewResult: 1
              }
              this.saveFlwcntReviewInfo(param)
            }
            if (this.match == 'match') {
              this.$msSystem.get(
                this.api + '/npe/matchSickByBhkIdAndDeptId-1',
                {
                  bhkId: this.singleBhkData.rid,
                  deptId: this.singleBhkData.deptInfo.rid
                },
                true,
                true,
                res => {
                  _this.deptSearchTableCurrent(this.singleBhkData)
                },
                err => {}
              )
            }
            this.$store.commit('ROUTER_LOADING', false)
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
            this.$store.commit('ROUTER_LOADING', false)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.error
      )
    },

    /**
     * 体检项目行选中事件
     */
    changeBhkitmCellclick(data, ifShow) {
      if (!data) return
      data.rsltHtml = data?.rslt
      this.rightCollapseShow = ifShow
      if (data) {
        this.bhkitmRowData = data
      }
      this.$nextTick(() => {
        this.$refs['bhkitmDescIndex'] && this.$refs['bhkitmDescIndex'].setBhkitmDescData(data, ifShow)
      })
    },
    /**
     * 体检项目行选中事件
     */
    getEditMark(mark) {
      this.editingMark = mark
      this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
    },
    /**
     * 右侧边栏改变事件
     */
    changeBhkitmDesc(data, ifShow) {
      if (data) {
        this.$set(this.bhkitmRowData, 'rslt', data.rslt)
        this.$set(this.bhkitmRowData, 'rsltHtml', data.rsltHtml)
        this.$set(this.bhkitmRowData, 'ifQualified', data.ifQualified)
        this.$set(this.bhkitmRowData, 'ifMissItem', data.ifMissItem)
        this.$set(this.bhkitmRowData, 'ifDelay', data.ifDelay)
        this.$set(this.bhkitmRowData, 'ifFollow', data.ifFollow)
        const sicknessList = data.sicknesCodeList
        // 齿列（合格 清除齿列数据）
        if (this.dentitionArr.indexOf(data.bhkitm.bhkitmCode) !== -1 && data.ifQualified) {
          this.$nextTick(() => {
            this.$refs['singleBranchIndex'] && this.$refs['singleBranchIndex'].resetDentition()
          })
        }
        // 设置疾病
        if (sicknessList) {
          this.$refs['singleBranchIndex'].resetSickIndex(sicknessList)
        }
      }
      if (ifShow) {
        this.rightCollapseShow = ifShow
      }
    },

    /**
     * 查看体检流程
     */
    viewProcess() {
      if (!this.singleBhkData.rid) return this.$msSystem.message(`当前人员无流程信息`, 'error')
      this.$nextTick(() => {
        this.$refs[this.processBranch] && this.$refs[this.processBranch].setOpenProcessShow({ bhkId: this.singleBhkData.rid, deptId: this.deptCheck.rid })
      })
    },
    /**
     *  打开退回弹出框
     */
    openBackDialog() {
      this.backInspectionFrom.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.backInspectionFrom && this.$refs.backInspectionFrom.clearValidate()
      })
    },
    // 查询
    searchObj() {
      this.$refs['deptSearchIndex'].setSearch()
    },
    /**
     *  复核通过（1）、退回（2）
     */
    beforeReviewDgnComTag(index) {
      // 通过
      if (index == 1) return this.save(true)
      // 退回
      this.$refs.backInspectionFrom.validate(val => {
        if (val) {
          if (!this.singleBhkData.rid) return
          const param = {
            bhkId: this.singleBhkData.rid,
            deptId: this.deptCheck.rid,
            reviewResult: 2,
            backReason: this.backInspectionFrom.exveRmk
          }
          this.backInspectionFrom.dialogVisible = false
          this.backInspectionFrom.exveRmk = ''
          this.saveFlwcntReviewInfo(param)
        }
      })
    },
    // 通过|退回
    saveFlwcntReviewInfo(param) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.post(
        this.api + '/npe/saveFlwcntReviewInfo-1',
        param,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.editingMark = false
            this.$msSystem.message(`${data.mess}`, 'success')
            this.$refs['deptSearchIndex'].setSearch()
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 弹窗关闭事件
    closeDialog() {
      this.backInspectionFrom.exveRmk = ''
    },
    /**
     * 撤销
     */
    revoke() {
      const data = {
        bhkId: this.singleBhkData.rid,
        deptId: this.deptCheck.rid
      }
      this.$msSystem.post(
        this.api + '/npe/revokeFlwcntReviewInfo-1',
        data,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            this.$refs['deptSearchIndex'].setSearch()
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },

    /**
     * 提醒资料
     */
    relatedData() {
      if (!this.singleBhkData.rid) return
      this.$refs[this.remindBhkBranch] && this.$refs[this.remindBhkBranch].setShow(this.singleBhkData.rid)
    },
    /**
     * 顶部历史记录弹框
     */
    historyBar(data) {
      if (!this.singleBhkData.empId) return
      this.$refs[this.historyBranch] && this.$refs[this.historyBranch].setShow(data, this.singleBhkData.empId)
    },
    /**
     * 打开批量通过弹出框
     */
    openBatchSubmitDialog() {
      this.batchSubmitDialogVisale = true
    },

    /**
     * 批量撤销
     */
    batchRevoke() {
      this.$refs.batchRevokeRef.setShow(this.deptCheck.rid, 5)
    },
    /**
     * 关闭批量通过弹出框，需要重新调用查询
     */
    closeBatchSubmitDialog() {
      this.batchSubmitDialogVisale = false
      this.editingMark = false
      this.$refs['deptSearchIndex'].setSearch()
    },
    /**
     * 关闭批量撤销弹出框
     */
    closeBatchRevoke() {
      this.editingMark = false
      this.$refs['deptSearchIndex'].setSearch()
    },
    /**
     * 科室下拉选择
     */
    async switchDept(index) {
      // 判断用户是否已编辑当前页面，如果是弹框提醒，否则切换科室
      if (this.editingMark) {
        // 弹框提醒
        this.$msSystem
          .windowTop()
          .vm.$confirm('当前人员未提交，请确认是否重新选择', '信息提示', {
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
          .then(async () => {
            this.editingMark = false
            this.deptCheck = this.dropdown[0].list[index]
            // 按钮文本赋值
            this.$set(this.dropdown[0], 'reportName', this.deptCheck.deptName)
            // 将选中的采集类型存入磁盘
            await this.$msJsStore.addJsStore([{ key: CodeEnum.USER_DEPT_CACHE.key, value: this.deptCheck.uid }])
            this.$refs['deptSearchIndex'].setdefaultSearch()
          })
          .catch(() => {})
      } else {
        this.deptCheck = this.dropdown[0].list[index]
        // 按钮文本赋值
        this.$set(this.dropdown[0], 'reportName', this.deptCheck.deptName)
        // 将选中的采集类型存入磁盘
        await this.$msJsStore.addJsStore([{ key: CodeEnum.USER_DEPT_CACHE.key, value: this.deptCheck.uid }])
        this.$refs['deptSearchIndex'].setdefaultSearch()
      }
    },
    eventExit() {
      if (!this.branchIsEnable) return this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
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
    },

    unique(arr) {
      const res = new Map()
      return arr.filter(arr => !res.has(arr.peType) && res.set(arr.peType, 1))
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  }
}
</script>
<style lang="less" scoped>
.review-branch-index {
  height: 100%;
}
.dept-exam-layout {
  height: 100%;
  /deep/ .el-main {
    height: 100% !important;
    padding: 0;
    border-left: 1px #c6cfde solid;
  }
  /deep/ .el-aside {
    height: 100% !important;
  }
}
.back-reason-line {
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
    content: url('../../../assets/images/inspection/info.svg');
  }
}
.tip-box {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
}
.ms-subtitle-exve-textarea {
  padding: 13px 13px 5px;
  .el-form-item {
    width: 100%;
  }
}
</style>

<style lang="less"></style>
