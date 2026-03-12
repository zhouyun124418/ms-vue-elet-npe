<template>
  <div class="review-electric-index">
    <!-- 头部 -->
    <div class="control-bar-index">
      <action-index ref="actionIndex" :layoutActionList="layoutActionList" @chal="chal" @cx="searchObj" @tg="$msSystem.throttle(submit, 2000)" @th="openBackDialog" @chex="revoke" @lc="viewProcess" @zl="zl" @wz="wzOrls(0)" @ls="wzOrls(1)" @eventExit="eventExit" @plcx="batchRevoke"></action-index>
    </div>
    <dept-search-index-2 ref="deptSearchIndex" @eventTableCurrent="deptSearchTableCurrent" :deptId="deptCheck.rid" :deptSearchModule="2" :deptSearchType="1" :deptSpecFunc="CodeEnum.ELECTROAUDIOMETRY.key" :isReview="true">
      <template slot="rightSlot">
        <el-container class="dept-exam-layout">
          <el-main>
            <div v-if="showFlag" style="height:100%;">
              <!-- <ms-scrollbar-y ref="scrollbarRef" :style="electricData.tdTjFlwcnt.backReason ? 'height: calc(100vh - 82px)' : 'height: calc(100vh - 54px)'"> -->
              <div class="scrollbarRef" style="width:100%;height: 100%;overflow-x: hidden; overflow-y: auto;">
                <!--电测听组件-->
                <electric-listen-index :is-default="true" ref="electricListenIndex" :ifExchange="ifExchange" :ifCorrect="ifCorrect" :ifNegativeNum="ifNegativeNum" :isReview="true" :ifReviewCanModify="ifReviewCanModify"></electric-listen-index>
              </div>
              <!-- </ms-scrollbar-y> -->
            </div>
            <div v-else style="height: 100%">
              <empty-index style="height: 100% !important;" :type="2"></empty-index>
            </div>
          </el-main>
        </el-container>
      </template>
    </dept-search-index-2>
    <!-- 查看图片组件 -->
    <compare-index ref="compareIndex"></compare-index>
    <!-- 查看流程弹框 -->
    <process-index :ref="processElectric"></process-index>
    <!-- 提醒资料弹框 -->
    <remind-bhk-index :ref="remindBhkElectric"></remind-bhk-index>
    <!-- 问诊、历史问诊弹出框-->
    <history-index :ref="historyElectric" :isReview="true"></history-index>
    <!-- 批量撤销弹框 -->
    <batch-revoke-index ref="batchRevokeRef" @close="closeBatchRevoke"></batch-revoke-index>
    <!-- 退回弹框 -->
    <el-dialog custom-class="ms-dialog" title="退回意见" width="600px" :visible.sync="backInspectionFrom.dialogVisible" :close-on-click-modal="false" @close="closeDialog" v-el-drag @open="reasondialogOpen">
      <el-form class="ms-form" key="backInspectionFrom" :rules="backInspectionFromRules" ref="backInspectionFrom" :model="backInspectionFrom" backInspectionFromlabel-position="right">
        <div class="ms-subtitle-exve-textarea" style="padding:13px 13px 5px">
          <el-form-item label-width="" label="" prop="exveRmk" :rules="backInspectionFromRules.exveRmk" style="width:100%">
            <el-input class="ms-textarea" maxlength="500" style="width: 100%!important;" type="textarea" :rows="4" resize="none" v-model="backInspectionFrom.exveRmk" placeholder="请填写..." ref="backReasonRef"></el-input>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="backInspectionFrom.dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="beforeReviewDgnComTag('2')">确认</el-button>
      </span>
    </el-dialog>
    <DeptChaDialog ref="deptChaDialog" :deptCheck="deptCheck"></DeptChaDialog>
  </div>
</template>

<script>
import BatchRevokeIndex from '../components/batch_revoke/Index'
import CompareIndex from '@/components/layout/compare/index.vue'
import RemindBhkIndex from '../../dept_exam/components/remind_bhk/Index.vue'
import ProcessIndex from '../../dept_exam/components/process/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import ElectricListenIndex from '@/views/dept_exam/components/electric_listen/Index.vue'
import DeptChaDialog from '@/views/dept_exam/components/department_chal/Index.vue'

export default {
  name: 'ReviewElectricIndex',
  components: {
    BatchRevokeIndex,
    CompareIndex,
    RemindBhkIndex,
    ProcessIndex,
    HistoryIndex,
    ElectricListenIndex,
    DeptChaDialog
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: 'cfd3b746fe37b7d6',
      processElectric: 'processElectric' + this.$msSystem.uuid(),
      remindBhkElectric: 'remindBhkElectric' + this.$msSystem.uuid(),
      historyElectric: 'historyElectric' + this.$msSystem.uuid(),
      CodeEnum: CodeEnum,
      showFlag: false,
      ifEnlarge: false,
      // 历史折叠面板标记
      ifHisCollapse: true,
      tabType: 0,
      frequencyList: [],
      // 电测听表单
      electricListenForm: {
        // 体检信息Id
        bhkId: '',
        // 体检人员Id
        empId: '',
        // 右耳骨导勾选
        rightCheckMark: false,
        // 左耳骨导勾选
        leftCheckMark: false,
        // 右骨导初始数据
        rightBoneGuideList: [],
        // 右耳
        rightEarData: {
          airConductionList: [],
          boneGuideList: []
        },
        // 左耳骨导初始数据
        leftBoneGuideList: [],
        // 左耳
        leftEarData: {
          airConductionList: [],
          boneGuideList: []
        },
        // 检查值
        checkValue: {},
        // 检查值配置信息
        parameterDctList: [],
        // 依照项目编码进行分组
        parameterDctInfo: {},
        // 体检类型
        peTypeList: [],
        // 科室结论
        organSummary: '',
        // 体检结论明细
        flwcntConcDetailList: [],
        dctdataList: [],
        annexList: [],
        // 体检项目信息
        bhksubList: [],
        // 科室信息
        deptInfo: {},
        tdTjFlwcnt: {},
        ifContainGd: false
      },
      // 选中人员信息
      electricData: {},
      // 选中人员信息
      electricDataBak: {},
      // 历史记录接口
      historyDataList: [],
      // 历史弹框
      histooryMark: false,
      // 是否完成问诊
      ifFinishExmitmblas: true,
      // 是否展示问诊二级页
      ifShowWzTab: false,
      // 按钮整合
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tg', disabled: false },
        { name: 'th', disabled: false },
        { name: 'chex', disabled: false },
        { name: 'lc', disabled: false },
        { name: 'zl', disabled: false },
        { name: 'wz', disabled: false },
        { name: 'ls', disabled: false },
        { name: 'plcx', disabled: false },
        { name: 'chal', disabled: false }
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
      // 电测听科室
      deptCheck: {},
      selectedPerson: {},
      ifCorrect: false,
      ifExchange: false,
      ifNegativeNum: false,
      ifReviewCanModify: false
    }
  },
  watch: {},
  created() {
    this.$msApiCache.parameterCacheValue(this, 'IF_DCT_RECHECK_MODIFY', parameterValue => {
      this.ifReviewCanModify = parameterValue == '1' ? true : false
    })
  },
  mounted() {
    // tabs将要移除事件
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    this.initDeptOption()
  },
  beforeDestroy() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    chal() {
      this.$refs.deptChaDialog.dialogVisible = true
    },
    submit() {
      const that = this
      that.$refs['electricListenIndex'].validateData(function() {
        // 获取电测听数据
        const { editMark, data } = that.$refs['electricListenIndex'].getElectroaudioData()
        that.editingMark = editMark
        that.electricData.dctdataList = data.dctdataList
        that.electricData.bhksubList = data.bhksubList
        that.electricData.annexList = data.annexList
        that.electricData.leftCheckMark = data.leftCheckMark
        that.electricData.rightCheckMark = data.rightCheckMark
        that.electricData.flwcntConcDetailList = data.flwcntConcDetailList || []
        //先提交附件信息
        that.$store.commit('ROUTER_LOADING', true)
        const base64List = []
        if (that.electricData && that.electricData.annexList && that.electricData.annexList.length > 0) {
          that.electricData.annexList.forEach(annex => {
            if ((annex.annexType === 2 || annex.annexType === 3) && annex.base64Data) {
              base64List.push(annex.base64Data)
              if (that.ifCorrect) {
                base64List.push(annex.base64Data2)
              }
            }
          })
        }
        if (base64List.length > 0) {
          that.$msSystem.get(
            that.api + '/npe/generateUploadFileUid-1',
            { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_8.key },
            true,
            true,
            data => {
              if (data.type === '00') {
                that.uploadBase64Image(base64List, data.uid)
              } else if (data.type === '99') {
                that.$store.commit('ROUTER_LOADING', false)
                that.$router.push({ name: 'MsError', params: { mess: data.mess } })
              } else {
                that.$store.commit('ROUTER_LOADING', false)
                that.$msSystem.message(`${data.mess}`, 'error')
              }
            },
            that.error
          )
        } else {
          that.submitData()
        }
      })
    },

    /**
     * 图片上传
     */
    uploadBase64Image(list, uid) {
      const deptList = this.electricData.annexList
      this.$msSystem.postJson(
        this.file + '/files/uploadBase64Image?uid=' + uid,
        list,
        false,
        false,
        data => {
          if (data.type === '00') {
            const imagePathList = data.imagePathList
            let count = 0
            deptList.forEach(annex => {
              if ((annex.annexType === 2 || annex.annexType === 3) && annex.base64Data) {
                annex.annexPath = imagePathList[count]
                if (this.ifCorrect) {
                  annex.annexOtherPath = imagePathList[count + 1]
                } else {
                  annex.annexOtherPath = ''
                }
                if (this.ifCorrect) {
                  count = count + 2
                } else {
                  count = count + 1
                }
              }
            })
            this.submitData()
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

    submitData() {
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        bhkId: this.electricData.bhkId,
        deptId: this.electricData.tdTjFlwcnt.fkByDeptId.rid,
        ifSubmit: false,
        flwcntConcDetailList: this.electricData.flwcntConcDetailList,
        bhksubList: this.electricData.bhksubList,
        dctdataList: this.electricData.dctdataList,
        annexList: this.electricData.annexList,
        notUpdateExamDoctor: true
      }
      this.$msSystem.postJson(
        this.api + '/npe/submitBhksubByDeptId-1',
        param,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.editingMark = false
            // this.$msSystem.message(data.mess, 'success')
            // this.query()
            this.$store.commit('ROUTER_LOADING', false)
            this.beforeReviewDgnComTag('1')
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

    changeElectroData(editMark, data) {
      this.editingMark = editMark
      this.electricData.dctdataList = data.dctdataList
      this.electricData.bhksubList = data.bhksubList
      this.electricData.annexList = data.annexList
      this.electricData.leftCheckMark = data.leftCheckMark
      this.electricData.rightCheckMark = data.rightCheckMark
      this.electricData.flwcntConcDetailList = data.flwcntConcDetailList || []
      this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
    },
    reasondialogOpen() {
      this.$nextTick(() => {
        this.$refs.backReasonRef.focus()
      })
    },
    /**
     * 初始化科室选项
     */
    initDeptOption() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getNeedReviewDeptList-1',
        { reviewType: 3 },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            if (data.deptList.length == 0) {
              this.layoutActionList = [
                { name: 'cx', disabled: false },
                { name: 'tg', disabled: true },
                { name: 'th', disabled: true },
                { name: 'chex', disabled: true },
                { name: 'lc', disabled: true },
                { name: 'zl', disabled: true },
                { name: 'wz', disabled: true },
                { name: 'ls', disabled: true },
                { name: 'chal', disabled: false }
              ]
            }
            this.deptCheck = data.deptList[0] || {}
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
     * 按钮控制
     */
    btncontrol(mark) {
      this.layoutActionList[1].disabled = mark
      this.layoutActionList[2].disabled = mark
      this.layoutActionList[3].disabled = !mark
    },
    /**
     * 获取左侧人员列表信息
     */
    deptSearchTableCurrent(row) {
      this.showFlag = false
      if (!row) {
        this.layoutActionList = [
          { name: 'cx', disabled: false },
          { name: 'tg', disabled: true },
          { name: 'th', disabled: true },
          { name: 'chex', disabled: true },
          { name: 'lc', disabled: true },
          { name: 'zl', disabled: true },
          { name: 'wz', disabled: true },
          { name: 'ls', disabled: true },
          { name: 'chal', disabled: false }
        ]
        return
      }
      this.getElectricDataNew(row)
    },
    /**
     * 获取电测听数据
     */
    getElectricData(row) {
      this.$store.commit('ROUTER_LOADING', true)
      const param = { bhkId: row.rid }
      this.$msSystem.get(this.api + '/npe/getDctdata-1', param, true, true, data => {
        if (data.type === '00') {
          const dctdata = data.dctdata
          // 体检记录id
          this.electricListenForm.bhkId = dctdata.bhkId
          // 体检人员id
          this.electricListenForm.empId = dctdata.bhk.fkByEmpId.rid
          // 附件信息
          this.electricListenForm.annexList = dctdata.bhk.annexList || []
          // 电测听结果信息
          this.electricListenForm.dctdataList = dctdata.dctdataList || []
          // 体检类型
          this.electricListenForm.peTypeList = dctdata.peTypeList || []
          // 科室结论信息
          this.electricListenForm.flwcntConcDetailList = dctdata.flwcntConcDetailList || []
          // 是否存在右耳骨导信息
          this.electricListenForm.rightCheckMark = dctdata.rightCheckMark || false
          // 是否存在左耳骨导信息
          this.electricListenForm.leftCheckMark = dctdata.leftCheckMark || false
          // 电测听配置信息
          this.electricListenForm.parameterDctList = data.parameterDctList || []
          // 历史信息
          this.electricListenForm.historyDataList = data.historyDataList || []
          // 登记是否包含骨导项目
          this.electricListenForm.ifContainGd = dctdata.ifContainGd
          this.electricListenForm.tdTjFlwcnt = dctdata.flwcnt
          this.btncontrol(this.electricListenForm.tdTjFlwcnt.ifComplete)
          const enableButton = data.enableButton
          if (!enableButton.enableWZ) {
            this.layoutActionList[6].disabled = true
          }
          // 是否显示问诊TAP
          this.ifShowWzTab = enableButton.enableTable
          // 初始化表格数据
          //this.initDctData()
          // 初始化检查值
          this.initCheckValue()
          this.initOrganSummary()
          this.$store.commit('ROUTER_LOADING', false)
          this.showFlag = true
        } else if (data.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          this.$store.commit('ROUTER_LOADING', false)
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
          this.$store.commit('ROUTER_LOADING', false)
        }
      })
    },
    fillData(data) {
      const dctdata = data.dctdata
      // 体检记录id
      this.electricListenForm.bhkId = dctdata.bhkId
      // 体检人员id
      this.electricListenForm.empId = dctdata.bhk.fkByEmpId.rid
      // 附件信息
      this.electricListenForm.annexList = dctdata.bhk.annexList || []
      // 电测听结果信息
      this.electricListenForm.dctdataList = dctdata.dctdataList || []
      // 体检类型
      this.electricListenForm.peTypeList = dctdata.peTypeList || []
      // 科室结论信息
      this.electricListenForm.flwcntConcDetailList = dctdata.flwcntConcDetailList || []
      // 是否存在右耳骨导信息
      this.electricListenForm.rightCheckMark = dctdata.rightCheckMark || false
      // 是否存在左耳骨导信息
      this.electricListenForm.leftCheckMark = dctdata.leftCheckMark || false
      // 电测听配置信息
      this.electricListenForm.parameterDctList = data.parameterDctList || []
      // 历史信息
      this.electricListenForm.historyDataList = data.historyDataList || []
      // 登记是否包含骨导项目
      this.electricListenForm.ifContainGd = dctdata.ifContainGd
      this.electricListenForm.tdTjFlwcnt = dctdata.flwcnt
    },
    getElectricDataNew(row) {
      this.$store.commit('ROUTER_LOADING', true)
      const param = { bhkId: row.rid }
      this.$msSystem.get(this.api + '/npe/getDctdata-1', param, true, true, data => {
        if (data.type === '00') {
          if (!data.ifSett) {
            this.$msSystem.message('该人员未缴费，请完成缴费后录入', 'error')
          }
          const dctdata = data.dctdata
          //idonta
          this.ifExchange = dctdata.ifExchange
          this.ifCorrect = dctdata.ifCorrect
          this.ifNegativeNum = dctdata.ifNegativeNum
          // 体检科室
          this.electricData.deptName = row.deptName
          // 体检记录id
          this.electricData.bhkId = dctdata.bhkId
          this.electricData.bhkCode = dctdata.bhk.bhkCode
          // 体检人员id
          this.electricData.empId = dctdata.bhk.fkByEmpId.rid
          this.electricData.personName = row.personName
          // 附件信息
          this.electricData.annexList = dctdata.bhk.annexList || []
          // 电测听结果信息
          this.electricData.dctdataList = dctdata.dctdataList || []
          // 体检类型
          this.electricData.peTypeList = dctdata.peTypeList || []
          // 科室结论信息
          this.electricData.flwcntConcDetailList = dctdata.flwcntConcDetailList || []
          // 是否存在右耳骨导信息
          this.electricData.rightCheckMark = dctdata.rightCheckMark || false
          // 是否存在左耳骨导信息
          this.electricData.leftCheckMark = dctdata.leftCheckMark || false
          // 电测听配置信息
          this.electricData.parameterDctList = data.parameterDctList || []
          // 历史信息
          this.electricData.historyDataList = data.historyDataList || []
          // 登记是否包含骨导项目
          this.electricData.ifContainGd = dctdata.ifContainGd
          this.electricData.tdTjFlwcnt = dctdata.flwcnt
          this.showFlag = true
          this.fillData(JSON.parse(JSON.stringify(data)))
          this.$nextTick(() => {
            this.$refs['electricListenIndex'].setElectricListenData(this.electricData, row.rid)
          })
          // 设置左侧栏状态
          // this.$refs['deptSearchIndex'].setIfState(this.electricData.tdTjFlwcnt.ifExve)
          this.btncontrol(this.electricData.tdTjFlwcnt.ifComplete)
          const enableButton = data.enableButton
          if (!enableButton.enableWZ) {
            this.layoutActionList[6].disabled = true
          }
          // 是否显示问诊TAP
          this.ifShowWzTab = enableButton.enableTable

          //流程闪烁
          this.layoutActionList.forEach(act => {
            if (act.name === 'lc') {
              act.istwinkle = data.ifFlash
            }
          })
          // 是否显示问诊TAP
          this.ifShowWzTab = enableButton.enableTable
          this.showFlag = true
          this.$store.commit('ROUTER_LOADING', false)
          // this.electricDataBak = JSON.parse(JSON.stringify(this.electricData))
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
     * 初始化表格数据
     * isDefault:是否改为默认值
     */
    initDctData() {
      // 左耳气导
      const leftAirConductionList = []
      // 左耳骨导
      const leftBoneGuideList = []
      // 右耳气导
      const rightAirConductionList = []
      // 右耳骨导
      const rightBoneGuideList = []
      // 右耳骨导初始数据
      const rightBoneGuideInitList = []
      // 左耳骨导初始数据
      const leftBoneGuideInitList = []
      this.electricListenForm.dctdataList.forEach(item => {
        // 0、左耳，1、右耳
        if (item.ear === 0) {
          // 0、气导，1、骨导
          if (item.testtype === 0) {
            // 默认值
            const defaultValue = item.bhkitm.defaultValue
            // 根据参数判断空值是否需要默认值
            if (!item.yl && item.yl !== 0 && this.isDefault) {
              this.$set(item, 'yl', defaultValue)
              this.updateXzyl(item, item.yl)
            }
            leftAirConductionList.push({
              rid: item.rid,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: item.yl,
              xzyl: item.xzyl,
              xzxs: item.xzxs,
              ifQualified: item.ifQualified,
              shield: item.ifPb || false,
              noReaction: item.ifNone || false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          } else {
            const defaultValue = item.bhkitm.defaultValue
            // 如果骨导勾选且没有音量值则查询默认值
            if (this.electricListenForm.leftCheckMark) {
              if (!item.yl && item.yl !== 0 && this.isDefault) {
                this.$set(item, 'yl', defaultValue)
                this.updateXzyl(item, item.yl)
              }
              leftBoneGuideList.push({
                rid: item.rid,
                bhkitm: item.bhkitm,
                frequency: item.pl,
                decibel: item.yl,
                xzyl: item.xzyl,
                xzxs: item.xzxs,
                ifQualified: item.ifQualified,
                shield: item.ifPb || false,
                noReaction: item.ifNone || false,
                maxValue: item.bhkitm.maxValue,
                minValue: item.bhkitm.minValue
              })
            }
            leftBoneGuideInitList.push({
              rid: item.rid || null,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: '',
              xzyl: '',
              xzxs: item.xzxs,
              ifQualified: true,
              shield: false,
              noReaction: false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          }
        } else {
          // 0、气导，1、骨导
          if (item.testtype === 0) {
            // 判断非空音量是否为空如果为空赋检测项目的默认值
            if (!item.yl && item.yl !== 0 && this.isDefault) {
              this.$set(item, 'yl', item.bhkitm.defaultValue)
              this.updateXzyl(item, item.yl)
            }
            rightAirConductionList.push({
              rid: item.rid,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: item.yl,
              xzyl: item.xzyl,
              xzxs: item.xzxs,
              ifQualified: item.ifQualified,
              shield: item.ifPb || false,
              noReaction: item.ifNone || false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          } else {
            const defaultValue = item.bhkitm.defaultValue
            // 如果骨导勾选且没有音量值则查询默认值
            if (this.electricListenForm.rightCheckMark) {
              if (!item.yl && item.yl !== 0 && this.isDefault) {
                this.$set(item, 'yl', defaultValue)
                this.updateXzyl(item, item.yl)
              }
              rightBoneGuideList.push({
                rid: item.rid || null,
                bhkitm: item.bhkitm,
                frequency: item.pl,
                decibel: item.yl,
                xzyl: item.xzyl,
                xzxs: item.xzxs,
                ifQualified: item.ifQualified,
                shield: item.ifPb || false,
                noReaction: item.ifNone || false,
                maxValue: item.bhkitm.maxValue,
                minValue: item.bhkitm.minValue
              })
            }
            rightBoneGuideInitList.push({
              rid: item.rid || null,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: '',
              xzyl: '',
              xzxs: item.xzxs,
              ifQualified: true,
              shield: false,
              noReaction: false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          }
        }
      })
      // 电测听默认配置
      this.frequencyList = leftAirConductionList.map(e => e.frequency)
      this.electricListenForm.leftEarData.airConductionList = leftAirConductionList
      this.electricListenForm.leftEarData.boneGuideList = leftBoneGuideList
      this.electricListenForm.rightEarData.airConductionList = rightAirConductionList
      this.electricListenForm.rightEarData.boneGuideList = rightBoneGuideList
      this.electricListenForm.rightBoneGuideList = rightBoneGuideInitList
      this.electricListenForm.leftBoneGuideList = leftBoneGuideInitList
    },
    /**
     * 初始化检查值
     */
    initCheckValue() {
      // 计算项目分组
      const dctMap = Object.fromEntries(this.electricListenForm.parameterDctList.map(item => [item.contType + ',' + item.testtype, item]))
      //左耳气导语频
      const item17Air = dctMap[CodeEnum.CONT_TYPE_28.key + ',0']
      if (item17Air) {
        this.$set(this.electricListenForm.checkValue, 'leftYuPing', item17Air.value)
        this.$set(this.electricListenForm.checkValue, 'leftYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftYuPingYc', !item17Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftYuPingShow', false)
      }
      //左耳骨导语频
      const item17Bone = dctMap[CodeEnum.CONT_TYPE_28.key + ',1']
      if (item17Bone) {
        this.$set(this.electricListenForm.checkValue, 'leftGdYuPing', item17Bone.value)
        this.$set(this.electricListenForm.checkValue, 'leftGdYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftGdYuPingYc', !item17Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftGdYuPingShow', false)
      }

      //右耳气导语频
      const item18Air = dctMap[CodeEnum.CONT_TYPE_29.key + ',0']
      if (item18Air) {
        this.$set(this.electricListenForm.checkValue, 'rightYuPing', item18Air.value)
        this.$set(this.electricListenForm.checkValue, 'rightYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightYuPingYc', !item18Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightYuPingShow', false)
      }
      //右耳骨导语频
      const item18Bone = dctMap[CodeEnum.CONT_TYPE_29.key + ',1']
      if (item18Bone) {
        this.$set(this.electricListenForm.checkValue, 'rightGdYuPing', item18Bone.value)
        this.$set(this.electricListenForm.checkValue, 'rightGdYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightGdYuPingYc', !item18Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightGdYuPingShow', false)
      }

      //双耳气导高频
      const item19Air = dctMap[CodeEnum.CONT_TYPE_30.key + ',0']
      if (item19Air) {
        this.$set(this.electricListenForm.checkValue, 'binauralGaoPing', item19Air.value)
        this.$set(this.electricListenForm.checkValue, 'binauralGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralGaoPingYc', !item19Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightYuPingShow', false)
      }
      //双耳骨导高频
      const item19Bone = dctMap[CodeEnum.CONT_TYPE_30.key + ',1']
      if (item19Bone) {
        this.$set(this.electricListenForm.checkValue, 'binauralGdGaoPing', item19Bone.value)
        this.$set(this.electricListenForm.checkValue, 'binauralGdGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralGdGaoPingYc', !item19Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'binauralGdGaoPingShow', false)
      }

      //双耳气导语频
      const item20Air = dctMap[CodeEnum.CONT_TYPE_31.key + ',0']
      if (item20Air) {
        this.$set(this.electricListenForm.checkValue, 'binauralYuPing', item20Air.value)
        this.$set(this.electricListenForm.checkValue, 'binauralYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralYuPingYc', !item20Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'binauralYuPingShow', false)
      }
      //双耳骨导语频
      const item20Bone = dctMap[CodeEnum.CONT_TYPE_31.key + ',1']
      if (item20Bone) {
        this.$set(this.electricListenForm.checkValue, 'binauralGdYuPing', item20Bone.value)
        this.$set(this.electricListenForm.checkValue, 'binauralGdYuPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralGdYuPingYc', !item20Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'binauralGdYuPingShow', false)
      }

      //左耳气导加权
      const item21Air = dctMap[CodeEnum.CONT_TYPE_21.key + ',0']
      if (item21Air) {
        this.$set(this.electricListenForm.checkValue, 'leftJiaQuan', item21Air.value)
        this.$set(this.electricListenForm.checkValue, 'leftJiaQuanShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftJiaQuanYc', !item21Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftJiaQuanShow', false)
      }
      //左耳骨导加权
      const item21Bone = dctMap[CodeEnum.CONT_TYPE_21.key + ',1']
      if (item21Bone) {
        this.$set(this.electricListenForm.checkValue, 'leftGdJiaQuan', item21Bone.value)
        this.$set(this.electricListenForm.checkValue, 'leftGdJiaQuanShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftGdJiaQuanYc', !item21Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftGdJiaQuanShow', false)
      }

      //右耳气导加权
      const item22Air = dctMap[CodeEnum.CONT_TYPE_22.key + ',0']
      if (item22Air) {
        this.$set(this.electricListenForm.checkValue, 'rightJiaQuan', item22Air.value)
        this.$set(this.electricListenForm.checkValue, 'rightJiaQuanShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightJiaQuanYc', !item22Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightJiaQuanShow', false)
      }
      //右耳骨导加权
      const item22Bone = dctMap[CodeEnum.CONT_TYPE_22.key + ',1']
      if (item22Bone) {
        this.$set(this.electricListenForm.checkValue, 'rightGdJiaQuan', item21Bone.value)
        this.$set(this.electricListenForm.checkValue, 'rightGdJiaQuanShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightGdJiaQuanYc', !item21Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightGdJiaQuanShow', false)
      }

      //左耳气导平均
      const item23Air = dctMap[CodeEnum.CONT_TYPE_23.key + ',0']
      if (item23Air) {
        this.$set(this.electricListenForm.checkValue, 'leftPingJun', item23Air.value)
        this.$set(this.electricListenForm.checkValue, 'leftPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftPingJunYc', !item23Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftPingJunShow', false)
      }
      //左耳骨导平均
      const item23Bone = dctMap[CodeEnum.CONT_TYPE_23.key + ',1']
      if (item23Bone) {
        this.$set(this.electricListenForm.checkValue, 'leftGdPingJun', item23Bone.value)
        this.$set(this.electricListenForm.checkValue, 'leftGdPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftGdPingJunYc', !item23Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftGdPingJunShow', false)
      }

      //右耳气导平均
      const item24Air = dctMap[CodeEnum.CONT_TYPE_24.key + ',0']
      if (item24Air) {
        this.$set(this.electricListenForm.checkValue, 'rightPingJun', item24Air.value)
        this.$set(this.electricListenForm.checkValue, 'rightPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightPingJunYc', !item24Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightPingJunShow', false)
      }
      //右耳骨导平均
      const item24Bone = dctMap[CodeEnum.CONT_TYPE_24.key + ',1']
      if (item24Bone) {
        this.$set(this.electricListenForm.checkValue, 'rightGdPingJun', item24Bone.value)
        this.$set(this.electricListenForm.checkValue, 'rightGdPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightGdPingJunYc', !item24Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightGdPingJunShow', false)
      }

      //双耳气导平均
      const item25Air = dctMap[CodeEnum.CONT_TYPE_25.key + ',0']
      if (item25Air) {
        this.$set(this.electricListenForm.checkValue, 'binauralPingJun', item25Air.value)
        this.$set(this.electricListenForm.checkValue, 'binauralPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralPingJunYc', !item25Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'binauralPingJunShow', false)
      }
      //双耳骨导平均
      const item25Bone = dctMap[CodeEnum.CONT_TYPE_25.key + ',1']
      if (item25Bone) {
        this.$set(this.electricListenForm.checkValue, 'binauralGdPingJun', item25Bone.value)
        this.$set(this.electricListenForm.checkValue, 'binauralGdPingJunShow', true)
        this.$set(this.electricListenForm.checkValue, 'binauralGdPingJunYc', !item25Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'binauralGdPingJunShow', false)
      }

      //左耳气导高频
      const item26Air = dctMap[CodeEnum.CONT_TYPE_26.key + ',0']
      if (item26Air) {
        this.$set(this.electricListenForm.checkValue, 'leftGaoPing', item26Air.value)
        this.$set(this.electricListenForm.checkValue, 'leftGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftGaoPingYc', !item26Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftGaoPingShow', false)
      }
      //左耳骨导高频
      const item26Bone = dctMap[CodeEnum.CONT_TYPE_26.key + ',1']
      if (item26Bone) {
        this.$set(this.electricListenForm.checkValue, 'leftGdGaoPing', item26Bone.value)
        this.$set(this.electricListenForm.checkValue, 'leftGdGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'leftGdGaoPingYc', !item26Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'leftGdGaoPingShow', false)
      }

      //右耳气导高频
      const item27Air = dctMap[CodeEnum.CONT_TYPE_27.key + ',0']
      if (item27Air) {
        this.$set(this.electricListenForm.checkValue, 'rightGaoPing', item27Air.value)
        this.$set(this.electricListenForm.checkValue, 'rightGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightGaoPingYc', !item27Air.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightGaoPingShow', false)
      }
      //右耳骨导高频
      const item27Bone = dctMap[CodeEnum.CONT_TYPE_27.key + ',1']
      if (item27Bone) {
        this.$set(this.electricListenForm.checkValue, 'rightGdGaoPing', item27Bone.value)
        this.$set(this.electricListenForm.checkValue, 'rightGdGaoPingShow', true)
        this.$set(this.electricListenForm.checkValue, 'rightGdGaoPingYc', !item27Bone.ifQualified)
      } else {
        this.$set(this.electricListenForm.checkValue, 'rightGdGaoPingShow', false)
      }
    },

    /**
     * 初始化科室结论
     */
    initOrganSummary() {
      // 电测听所有的体检类型存的结论都相同
      const flwcntConcDetailList = this.electricListenForm.flwcntConcDetailList
      this.electricListenForm.organSummary = flwcntConcDetailList.length > 0 ? flwcntConcDetailList[0].organSummary : ''
    },
    // 图片预览
    getImgList(annexList) {
      if (!annexList || !annexList.length) {
        return
      }
      const compareImgList = annexList.map(item => {
        return { url: item.annexPath }
      })
      this.$refs['compareIndex'].setData(compareImgList)
    },

    // 弹窗关闭事件
    closeDialog() {
      this.backInspectionFrom.exveRmk = ''
    },
    // 查询
    searchObj() {
      this.$refs['deptSearchIndex'].setSearch()
    },
    /**
     *  复核通过（1）、退回（2）
     */
    beforeReviewDgnComTag(index) {
      if (this.routerLoading) return
      let param = {}
      if (index == 1) {
        this.$store.commit('ROUTER_LOADING', true)
        param = {
          bhkId: this.electricListenForm.bhkId,
          deptId: this.deptCheck.rid,
          reviewResult: 1
        }
        this.$msSystem.post(
          this.api + '/npe/saveFlwcntReviewInfo-1',
          param,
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
      } else if (index == 2) {
        this.$refs.backInspectionFrom.validate(val => {
          if (val) {
            this.$store.commit('ROUTER_LOADING', true)
            param = {
              bhkId: this.electricListenForm.bhkId,
              deptId: this.deptCheck.rid,
              reviewResult: 2,
              backReason: this.backInspectionFrom.exveRmk
            }
            this.backInspectionFrom.dialogVisible = false
            this.$msSystem.post(
              this.api + '/npe/saveFlwcntReviewInfo-1',
              param,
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
          }
        })
      }
    },
    /**
     *  打开退回弹出框
     */
    openBackDialog() {
      this.backInspectionFrom.dialogVisible = true
      this.$nextTick(function() {
        this.$refs.backInspectionFrom.clearValidate()
      })
    },
    /**
     * 撤销
     */
    revoke() {
      this.ifCommit = false
      this.watchMark = false
      this.$msSystem.post(
        this.api + '/npe/revokeFlwcntReviewInfo-1',
        {
          bhkId: this.electricListenForm.bhkId,
          deptId: this.deptCheck.rid
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            this.$refs['deptSearchIndex'].setSearch()
          } else if (data.type == '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    /**
     * 查看体检流程
     */
    viewProcess() {
      if (!this.electricListenForm.bhkId) return this.$msSystem.message(`当前人员无流程信息`, 'error')
      this.$nextTick(() => {
        this.$refs[this.processElectric] && this.$refs[this.processElectric].setOpenProcessShow({ bhkId: this.electricListenForm.bhkId })
      })
    },
    /**
     * 资料
     */
    zl() {
      if (!this.electricListenForm.bhkId) return
      this.$refs[this.remindBhkElectric] && this.$refs[this.remindBhkElectric].setShow(this.electricListenForm.bhkId)
    },
    /**
     * 问诊或资料
     */
    wzOrls(data) {
      if (!this.electricListenForm.empId) return
      this.$refs[this.historyElectric] && this.$refs[this.historyElectric].setShow(data, this.electricListenForm.empId)
    },
    /**
     * 批量撤销
     */
    batchRevoke() {
      this.$refs.batchRevokeRef.setShow(this.deptCheck.rid, 2, CodeEnum.ELECTROAUDIOMETRY.key)
    },
    /**
     * 关闭批量撤销弹出框
     */
    closeBatchRevoke() {
      this.$refs['deptSearchIndex'].setSearch()
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.review-electric-index {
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
.electric-listen-tip {
  position: absolute;
  top: 1px;
  left: 80px;
  font-size: 12px;
}
.electric-listen-icon {
  position: absolute;
  top: 10px;
  right: 30px;
  font-size: 16px;
}
/deep/ .ms-header-check {
  height: 26px !important;
  line-height: 26px !important;
}
/deep/ .electro-table table > thead > tr > th .cell {
  padding: 0 !important;
}
/deep/ .electro-table table > tbody > tr {
  height: 36px !important;
}
/deep/ .electro-table table > tbody > tr > td {
  padding: 0 3px !important;
}
/deep/ .electro-table table > tbody > tr > td .cell {
  padding: 0 !important;
  line-height: 28px !important;
}
/deep/ .electro-table table > thead > tr:last-child > th:nth-child(5) {
  border-right: unset !important;
}
/deep/ .ms-input.table-input {
  width: auto !important;
}
/deep/ .ms-input.table-input .el-input__inner {
  padding: 0 0 0 3px !important;
}
/deep/ .input-error-text .el-input__inner {
  color: red !important;
}
/deep/ .electro-table .el-form-item__error {
  text-align: left !important;
}
.ear-value-main {
  display: flex;
  padding: 10px;
  line-height: 18px;
  &-title {
    width: 40px;
    height: 18px;
    font-size: 12px;
    line-height: 18px;
    color: #fff;
    text-align: center;
    background: linear-gradient(275deg, #64c7a6 3%, #38ab84 97%);
    border-radius: 4px;
  }
  &-line {
    width: 100%;
    > div {
      display: inline-block;
    }
  }
}
/deep/ .ear-content {
  width: 24px;
  height: 12px;
  margin-left: 5px;
  font-size: 12px;
  font-weight: 500;
  line-height: 12px;
  color: #22548c;
  text-align: center;
}
/deep/ .specific {
  width: 39px;
  height: 12px;
  margin: 5px;
  font-size: 12px;
  font-weight: 400;
  line-height: 12px;
  color: #202937;
  text-align: left;
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 500px;
}
</style>
