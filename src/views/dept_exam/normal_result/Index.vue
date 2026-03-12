<template>
  <!-- 单科结果录入 -->
  <div
    class="normal-result-index"
    v-shortkey="sbkeys"
    @shortkey="
      $msSystem.throttle(() => {
        sbkeys.length > 0 ? submit() : ''
      }, 2000)
    "
  >
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" @chal="chal" @wjck="wjck" @feits="feits" @feihq="feihq" @cx="query" @tj="$msSystem.throttle(submit, 2000)" @shengc="shengc" @sq="sqSave" @bc="save" @chex="tipVisible = true" @hf="recover" @yq="lacuna" @lc="viewProcess" @zl="relatedData" @wz="historyBar(0)" @ls="historyBar(1)" @plhg="openBatchSubmitDialog" @hq="getFileList(true)" @plhq="plhq" @ts="sendInfoFGC" @setInstrument="setInstrument" @eventExit="eventExit" :layoutList="[2, 4]" @tjxm="tjxm">
      <dropdown-index id="deptDropDown" :dropdown="dropdown" @ks="switchDept"></dropdown-index>
      <template slot="btn-right">
        <!--仪器连接组件-->
        <instrument-connect-index :ref="instrumentConnectIndex" @change="getInstData" @changeInst="changeInst" @faceMatchSuccess="faceMatchSuccess" @instState="getInstState"></instrument-connect-index>
        <!-- 获取仪器本地图片 -->
        <ms-ipc :ref="wsRptRef" @message="wsRpt"></ms-ipc>
      </template>
    </action-index>
    <dept-search-index-5 ref="deptSearchIndex" :editing="editingMark" @eventTableCurrent="deptSearchTableCurrent" :deptSearchModule="5" :deptId="deptCheck.rid" @upperHeadFile="getHeadFile">
      <template slot="rightSlot">
        <el-container class="dept-exam-layout">
          <el-main>
            <div v-if="showFlag">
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
            <bhkitm-desc-index ref="bhkitmDescIndex" @setHistoryData="setHistoryData" :ifShow="rightCollapseShow" @change="changeBhkitmDesc" :isEdit="ifEdit"></bhkitm-desc-index>
          </el-aside> -->
        </el-container>
      </template>
    </dept-search-index-5>
    <!--批量合格弹出框-->
    <batch-submit-index v-bind:visible.sync="batchSubmitDialogVisale" :deptId="deptCheck.rid" @close="closeBatchSubmitDialog"></batch-submit-index>
    <!-- 查看流程弹框 -->
    <process-index :ref="processResult"></process-index>
    <!-- 提醒资料弹框 -->
    <remind-bhk-index :ref="remindBhkResult"></remind-bhk-index>
    <!-- 批量修改项目组合 -->
    <layout-batch-comb-index ref="layoutBatchComb"></layout-batch-comb-index>
    <!-- 问诊、历史问诊弹出框 -->
    <history-index :ref="historyResult" @setHistoryData="setHistoryData" :deptCheck="deptCheck" :isShowTabOne.sync="isShowTabOne" :isShowTabTwo.sync="isShowTabTwo" :isEdit="ifEdit"></history-index>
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
    <!-- 批量获取 -->
    <el-dialog title="批量获取" top="35vh" v-if="dialogVisible" :destroy-on-close="true" custom-class="ms-dialog" :visible.sync="dialogVisible" :close-on-click-modal="false" width="630px" :before-close="handleClose" :close-on-press-escape="false" v-el-drag>
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent :inline="true">
        <div style=" display:flex;padding:20px 30px 10px;">
          <el-form-item label-width="52px" label="登记日期" style="flex:1">
            <ms-date-range ref="rcdDateRef"></ms-date-range>
          </el-form-item>
          <el-form-item label-width="52px" label="体检日期" style="flex:1">
            <ms-date-range ref="peDateRef"></ms-date-range>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer" style="display:flex;justify-content:space-between;padding:10px 20px">
        <div style="color: #F56C6C" :style="{ visibility: arraybhkList.length > 0 ? 'visible' : 'hidden' }">查询到{{ arraybhkList.length }}个人待获取结果。</div>
        <div>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmgetDeptSearchList" v-if="arraybhkList.length > 0">处理</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="getDeptSearchList">查询</el-button>
        </div>
      </span>
      <!--批量合格进度弹出框-->
      <batch-progress-popup-index :progresspopup="batchSubmitDialog" @close="closeBatchSubmitDialog1" @close1="close1"></batch-progress-popup-index>
    </el-dialog>
    <QuestionnaireDialog ref="qustionnaireRef" :selectRow="selectRow"></QuestionnaireDialog>
    <DeptChaDialog ref="deptChaDialog" :deptCheck="deptCheck"></DeptChaDialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import BatchSubmitIndex from '../components/batch_submit/Index.vue'
import RemindBhkIndex from '../components/remind_bhk/Index.vue'
import ProcessIndex from '../components/process/Index.vue'
import SingleBranchIndex from '../../dept_exam/components/single_branch/Index.vue'
import BhkitmDescIndex from '@/views/dept_exam/components/bhkitm_desc/Index.vue'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import * as _ from 'lodash'
import sbkey from '@/mixins/sbkey.js'
import BatchProgressPopupIndex from '@/views/inspection/components/progress/Index.vue'
import QuestionnaireDialog from '@/components/system/questionnaire/Index.vue'
import DeptChaDialog from '@/views/dept_exam/components/department_chal/Index.vue'
import LayoutBatchCombIndex from './components/comb/Index.vue'

export default {
  name: 'NormalResultIndex',
  mixins: [sbkey],
  components: {
    BatchSubmitIndex,
    RemindBhkIndex,
    ProcessIndex,
    SingleBranchIndex,
    BhkitmDescIndex,
    HistoryIndex,
    BatchProgressPopupIndex,
    QuestionnaireDialog,
    DeptChaDialog,
    LayoutBatchCombIndex
  },
  data() {
    return {
      picstate: false,
      as507state: false,
      inst: {}, //仪器信息
      arraybhkList: [],
      batchSubmitDialog: {
        visible: false,
        dialogType: 1,
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        dataSize: 0,
        failList: []
      },
      dialogVisible: false,
      msForm: {
        personNameLike: '',
        deptSearchState: 2,
        peType: null,
        drtctgs: ['0', '2'], //审核状态
        crptId: '', //企业id
        rcdDateStart: '', //登记开始时间
        rcdDateEnd: '' //登记结束时间
      },
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: 'ebb31bd29b422bdc',
      processResult: 'processResult' + this.$msSystem.uuid(),
      remindBhkResult: 'remindBhkResult' + this.$msSystem.uuid(),
      historyResult: 'historyResult' + this.$msSystem.uuid(),
      instrumentConnectIndex: 'instrumentConnectIndex' + this.$msSystem.uuid(),
      wsRptRef: 'wsRptRef' + this.$msSystem.uuid(),
      codeEnum: CodeEnum,
      // 体检编号
      bhkCode: '',
      // 选中设备仪器信息
      instInfo: null,
      // 科室列表
      deptList: [],
      // 选中的科室信息
      deptCheck: {},
      // 选中人员信息
      singleBhkData: {},
      // 是否空页面
      showFlag: false,
      // 监听表达是否启动标记
      watchMark: false,
      // 右侧侧边栏是否展开
      rightCollapseShow: false,
      //单个体检项目信息
      bhkitmRowData: {},
      // 是否正在编辑标识
      editingMark: false,
      // 历史记录弹框
      histooryMark: false,
      // 是否展示问诊二级页
      ifShowWzTab: false,
      batchSubmitDialogVisale: false,
      // 体检科室流程信息
      tdTjFlwcnt: {},
      // 按钮整合
      layoutActionList: [
        { name: 'cx', disabled: false }, //disabled为true表示需要禁用此按钮
        { name: 'tj', disabled: true }, //disabled为true表示需要禁用此按钮
        { name: 'bc', disabled: true },
        { name: 'chex', disabled: true },
        {
          name: 'yq',
          reportName: '缺项',
          ico: require('@/assets/ico/ic_quexiang.svg'),
          disabled: true,
          list: [
            { menuname: '缺项', disabled: false, ico: require('@/assets/images/graphic_result/img_quexiang.png') },
            { menuname: '延期', disabled: false, ico: require('@/assets/ico/small/ic_yanqi.png') }
          ]
        },
        { name: 'hf', disabled: true },
        { name: 'lc', disabled: true, istwinkle: false },
        { name: 'zl', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'plhg', disabled: true },
        { name: 'wjck', disabled: true },
        { name: 'chal', disabled: false },
        { name: 'tjxm', disabled: true }

        // { name: 'hq', disabled: true }
      ],
      dropdown: [
        {
          name: 'ks',
          reportName: '',
          ico: require('@/assets/ico/ic_keshi.svg'),
          list: []
        }
      ],
      // 仪器状态设置弹出框
      instVisable: false,
      // 仪器列表
      instrumentList: [],
      // 齿列
      dentitionArr: [],
      isShowTabOne: true,
      isShowTabTwo: true,
      one: {},
      fvc_fev: '',
      fvc: '',
      fev: '',
      gmd_tz: '',
      gmd_zz: '',
      instbhkitmList: [],
      match: '',
      tipVisible: false,
      tipRes: 2,
      isPLoperate: false,
      ifEdit: true,
      // 裂隙灯图片数
      slitLampCount: 0,
      // 裂隙灯临时图片
      tempSlitLamp: [],
      instState: 0,
      selectRow: {}
    }
  },
  watch: {},
  created() {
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
    window['eventTabsWillRemove'] = this.eventExit // 获取操作栏宽度

    //肺功能参数
    this.$msApiCache.parameterCacheValue(this, CodeEnum.PULMONARY_FVC_FEV_ITEM.key, parameterValue => {
      this.fvc_fev = parameterValue
    })
    this.$msApiCache.parameterCacheValue(this, CodeEnum.PULMONARY_FVC_ITEM.key, parameterValue => {
      this.fvc = parameterValue
    })
    this.$msApiCache.parameterCacheValue(this, CodeEnum.PULMONARY_FEV_ITEM.key, parameterValue => {
      this.fev = parameterValue
    })
    //骨密度参数
    this.$msApiCache.parameterCacheValue(this, CodeEnum.GMD_ZZ_ITEM.key, parameterValue => {
      this.gmd_zz = parameterValue
    })
    this.$msApiCache.parameterCacheValue(this, CodeEnum.GMD_TZ_ITEM.key, parameterValue => {
      this.gmd_tz = parameterValue
    })
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    tjxm() {
      this.$refs['layoutBatchComb'].setShow(0, [this.singleBhkData.rid], this.deptCheck.rid)
    },
    chal() {
      this.$refs.deptChaDialog.dialogVisible = true
    },
    wjck() {
      this.$refs.qustionnaireRef && this.$refs.qustionnaireRef.setShow()
    },
    // 获取仪器连接状态
    getInstState(state) {
      this.instState = state
    },
    // 肺功能 FGCA+ 推送信息
    sendInfoFGC() {
      if (!this.singleBhkData.spebhkitmList[0].rslt || !this.singleBhkData.spebhkitmList[1].rslt) return this.$msSystem.message('请先完成身高、体重项目', 'error')
      if (this.instState === 0) return this.$msSystem.message('请先连接仪器', 'error')
      const id = String(Date.now()).padStart(15, '0')
      const age = String(this.singleBhkData.age).padStart(4, '0')
      const sex = this.singleBhkData.sex === CodeEnum.CODE_SEX_MAN.key ? '1' : '0'
      const height = this.singleBhkData.spebhkitmList[0].rslt.padStart(4, '0')
      const weight = this.singleBhkData.spebhkitmList[1].rslt.padStart(4, '0')
      const str = `${id} ${age} ${sex} ${height} ${weight}`
      this.$refs[this.instrumentConnectIndex].setFGCDate(str)
    },
    setHistoryData(arr, flage = 0) {
      if (!flage) {
        this.$refs['singleBranchIndex'].setBhkSubInfo(arr)
      } else {
        this.$refs['singleBranchIndex'].setBhkSubInfoOne(arr)
      }
    },
    // 艾尔曦IVS-201B
    IVS201B() {
      const params = {
        instId: this.inst.rid,
        bhkId: this.one.rid,
        deptId: this.deptCheck.rid
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/eyePictureIvsGetData-1',
        params,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          const bhksubList = data.tdTjBhksubExp.bhksubList
          this.singleBhkData.bhksubList.forEach(item => {
            const rslt = bhksubList.find(el => el.bhkitm.bhkitmCode === item.bhkitm.bhkitmCode)?.rslt
            if (rslt === undefined) return
            item.rslt = rslt === '1' ? '合格' : '不合格'
            this.$set(item, 'ifQualified', rslt === '1')
          })
          this.singleBhkData.fileList = data.tdTjBhksubExp?.reportFileUrl.split(',') || []
          this.$nextTick(() => {
            this.$refs['singleBranchIndex'].setSingleBranchData(this.singleBhkData, null, true)
          })
        },
        this.error
      )
    },
    // 101
    convertPulmonaryHList(jsonStringList) {
      this.$msSystem.postJson(
        this.api + '/npe/convertPulmonaryHList-1',
        {
          jsonStringList,
          instId: this.inst.rid,
          fileList: this.singleBhkData.fileList,
          bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
          deptId: this.deptCheck.rid
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.isPLoperate = false
            this.batchSubmitDialog.successSize++
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submitOne()
            }
          } else {
            this.isPLoperate = false
            this.batchSubmitDialog.failList.push({
              bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
              personName: this.arraybhkList[this.batchSubmitDialog.finishSize].personName,
              failureReason: data.mess
            })
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submitOne()
            }
          }
          // _.map(this.singleBhkData.bhksubList, m => {
          //   const one = _.find(data?.bhksubList?.bhksubList, ['fkByBhkitmId.bhkitmCode', m.bhkitm.bhkitmCode])
          //   this.$set(m, 'rslt', one['rslt'] ?? m.rslt)
          // })
          // this.$nextTick(() => {
          //   this.$refs['singleBranchIndex'].setOrganSummary(data?.bhksubList?.proSummary)
          // })
        },
        this.error
      )
    },

    // 成都日升（旧）
    convertPulmonaryRsOldList(jsonStringList) {
      this.$msSystem.postJson(
        this.api + '/npe/convertPulmonaryRsOldList-1',
        {
          jsonString: jsonStringList[0]?.resultData || '',
          instId: this.inst.rid,
          bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
          deptId: this.deptCheck.rid
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.isPLoperate = false
            this.batchSubmitDialog.successSize++
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submitOne()
            }
          } else {
            this.isPLoperate = false
            this.batchSubmitDialog.failList.push({
              bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
              personName: this.arraybhkList[this.batchSubmitDialog.finishSize].personName,
              failureReason: data.mess
            })
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submitOne()
            }
          }
        },
        this.error
      )
    },
    // MSA99-文件
    convertPulmonaryMSA99List(jsonStringList) {
      this.$msSystem.postJson(
        this.api + '/npe/convertPulmonaryMsList-1',
        {
          jsonString: jsonStringList[0]?.resultData || '',
          instId: this.inst.rid,
          bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
          deptId: this.deptCheck.rid,
          fileList: this.singleBhkData.fileList
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.isPLoperate = false
            this.batchSubmitDialog.successSize++
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submitOne()
            }
          } else {
            this.isPLoperate = false
            this.batchSubmitDialog.failList.push({
              bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
              personName: this.arraybhkList[this.batchSubmitDialog.finishSize].personName,
              failureReason: data.mess
            })
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submitOne()
            }
          }
        },
        this.error
      )
    },
    feits() {
      if (this.instInfo?.instType !== CodeEnum.INSTRUMENT_LUNG.key) return
      let currentApi = ''
      switch (this.instInfo?.instModel) {
        case '瑞超心肺工作站':
          currentApi = '/npe/pulmonaryPushData-1'
          break
        case '美好LA103':
          currentApi = '/npe/pulmonaryMeHowPushData-1'
          break
        default:
          break
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + currentApi,
        { instId: this.instInfo.rid, bhkId: this.one.rid, deptId: this.deptCheck.rid },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type == '00') {
            this.$msSystem.message(res.mess, 'success')
          } else {
            this.$msSystem.message(res.mess, 'error')
          }
        },
        err => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message('接口调用失败', 'error')
        }
      )
    },
    feihq() {
      if (this.instInfo?.instType !== CodeEnum.INSTRUMENT_LUNG.key) return
      let currentApi = ''
      switch (this.instInfo?.instModel) {
        case '瑞超心肺工作站':
          currentApi = '/npe/pulmonaryGetData-1'
          break
        case '美好LA103':
          currentApi = '/npe/pulmonaryMeHowGetData-1'
          // 从备注本地图片地址 获取肺功能图片
          if (this.instInfo?.rmk) {
            this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'FILEOPTION', operate: 'read', instType: this.instInfo?.instType, instModel: this.instInfo?.instModel, folderPath: this.instInfo?.rmk, keyword: this.one.bhkCode })
          }
          break
        default:
          break
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + currentApi,
        { instId: this.instInfo.rid, bhkId: this.one.rid, deptId: this.deptCheck.rid },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type == '00') {
            this.$msSystem.message(res.mess, 'success')
            _.map(this.singleBhkData.bhksubList, m => {
              const one = _.find(res?.tdTjBhksubExp?.bhksubList, ['bhkitm.bhkitmCode', m.bhkitm.bhkitmCode])
              this.$set(m, 'rslt', one['rslt'] ?? m.rslt)
              this.$set(m, 'examDoctor', one['examDoctor'] ?? m.examDoctor)
              this.$set(m, 'examTime', one['examTime'] ?? m.examTime)
            })
            this.$nextTick(() => {
              this.$refs['singleBranchIndex'].setOrganSummary(res?.tdTjBhksubExp?.proSummary)
              if (this.instInfo?.instModel == '美好LA103') return
              this.singleBhkData.fileList = res?.tdTjBhksubExp?.fileList || []
              this.$refs['singleBranchIndex'].setInitFileList(res?.tdTjBhksubExp?.fileList || [])
            })
          } else {
            this.$msSystem.message(res.mess, 'error')
          }
        },
        err => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message('接口调用失败', 'error')
        }
      )
    },
    // 裂隙灯批量处理
    getSlitLamp(annexList) {
      this.$msSystem.postJson(
        this.api + '/npe/batchSaveLxdAnnexList-1',
        {
          bhkId: this.arraybhkList[this.batchSubmitDialog.finishSize].rid,
          annexList
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.isPLoperate = false
            this.batchSubmitDialog.successSize++
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submitOne()
            }
          } else {
            this.isPLoperate = false
            this.batchSubmitDialog.failList.push({
              bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
              personName: this.arraybhkList[this.batchSubmitDialog.finishSize].personName,
              failureReason: data.mess
            })
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submitOne()
            }
          }
        },
        this.error
      )
    },
    // 批量获取区域
    submitOne() {
      this.isPLoperate = true
      // 裂隙灯
      if (this.inst?.instType == CodeEnum.INSTRUMENT_SLIT_LAMP.key && this.inst?.instModel == '新视野') {
        const folderPath = this.inst.fileInfo.filePath + '\\' + this.$msSystem.formatDate(this.arraybhkList[this.batchSubmitDialog.finishSize].peDate, 'YYYYMMDD') + '_' + this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode
        this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'PIC', operate: 'open', folderPath, subPath: 'left,right', keyword: '*' })
        return
      }

      if (this.inst?.instModel == '成都日升（旧）' && this.inst?.conType == 2) return this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'FILEOPTION', operate: 'read', instType: this.inst?.instType, instModel: this.inst?.instModel, folderPath: this.inst?.fileInfo?.filePath, keyword: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode })
      this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'PIC', operate: 'open', folderPath: this.inst.rmk, keyword: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode })
    },
    submitIVS201B() {
      this.$msSystem.postJson(
        this.api + '/npe/eyePictureIvsGetDataBatch-1',
        {
          instId: this.inst.rid,
          bhkId: this.arraybhkList[this.batchSubmitDialog.finishSize].rid,
          deptId: this.deptCheck.rid
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.batchSubmitDialog.successSize++
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submitIVS201B()
            }
          } else {
            this.batchSubmitDialog.failList.push({
              bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
              personName: this.arraybhkList[this.batchSubmitDialog.finishSize].personName,
              failureReason: data.mess
            })
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submitIVS201B()
            }
          }
        }
      )
    },
    confirmgetDeptSearchList() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('您确定进行批量处理操作？', '提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.batchSubmitDialog.visible = true
          this.batchSubmitDialog.dataSize = this.arraybhkList.length
          this.batchSubmitDialog.finishSize = 0
          this.batchSubmitDialog.successSize = 0
          this.batchSubmitDialog.failList = []
          if (this.batchSubmitDialog.dataSize > 0) {
            if (this.inst.instType === CodeEnum.INSTRUMENT_SYY.key && this.inst.instModel == '艾尔曦IVS-201B') {
              this.submitIVS201B()
            } else {
              this.submitOne()
            }
          }
        })
        .catch(() => {})
    },
    getDeptSearchList() {
      const data = {
        deptSearchModule: 5,
        deptId: this.deptCheck.rid,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart(),
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd(),
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart(),
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd()
      }
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getDeptSearchList-1', data, true, true, res => {
        if (res.type == '00') {
          this.arraybhkList = res.bhkList
          this.$msSystem.message(res.mess, 'success')
        }
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    close1() {
      this.batchSubmitDialog.visible = false
    },
    closeBatchSubmitDialog1() {
      this.batchSubmitDialog.visible = false
      this.dialogVisible = false
      this.arraybhkList = []
      this.query()
    },
    handleClose(done) {
      this.arraybhkList = []
      done()
    },
    plhq() {
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
        this.$refs['peDateRef'] && this.$refs['peDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
      })
    },
    //507
    //保存图片
    sqSave() {
      const file = `${this.instInfo.createFilePath}\\p${this.one.bhkCode}N1.rep`
      const { age, personName, bhkCode, sexName, workCrpt = { crptName: '' }, rcdUser } = this.one
      // 体检编号、姓名、性别、年龄、所属部门、检查医生、申请医生、所在单位名称
      const saveInfo = {
        HospitalID: bhkCode,
        PatName: personName,
        PatSex: sexName,
        PatAge: age,
        Kebie: '导检组',
        RecordDoctor: rcdUser,
        ApplyDoctor: rcdUser,
        Patworkplace: workCrpt.crptName
      }
      if (this.instInfo.instModel == 'ECG-512A') {
        this.$refs[this.wsRptRef] &&
          this.$refs[this.wsRptRef].send({
            apuType: 'FILEOPTION',
            operate: 'save',
            file,
            instModel: this.instInfo.instModel,
            instType: this.instInfo.instType,
            saveInfo
          })
      }
    },
    shengc() {
      // if (!this.instInfo?.createFilePath) return
      const file = `${this.instInfo.createFilePath}\\Patient.ini`
      const { bhkCode, personName, sexName, age, idc, userNationName, birthday, familyAddr, mobileTel, workInfoList } = this.one
      const saveInfo = {
        CaseID: bhkCode, //病历号
        ScanID: this.$msSm.sm4JsDecrypt(idc), //身份证号
        NAME: personName, //姓名
        SEX: sexName, //性别
        Nation: userNationName, //民族
        BIRTHDAY: birthday.slice(0, 10), //出生年月
        Age: age, //年龄
        Height: '无', //身高
        Weight: '无', //体重
        WorkDepartment: workInfoList[0]?.orgName, //工作部门
        WorkType: workInfoList[0]?.workTypeName, //工种
        Address: familyAddr, //地址
        Tel: this.$msSm.sm4JsDecrypt(mobileTel), //电话
        PostCode: '无', //邮编
        Record: '无', //既往病史
        Danger: '无', //危险因素 2 / 6
        Drug: '无', //用药
        Remark: '无' //备注
      }
      this.$refs[this.wsRptRef] &&
        this.$refs[this.wsRptRef].send({
          apuType: 'FILEOPTION',
          operate: 'save',
          file,
          instModel: this.instInfo.instModel,
          instType: this.instInfo.instType,
          saveInfo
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
                await this.$msJsStore.addJsStore([{ key: CodeEnum.USER_DEPT_CACHE.key, value: this.deptCheck.uid }])
              } else {
                this.deptCheck = this.deptList[0]
                this.$set(this.dropdown[0], 'reportName', this.deptList[0].deptName)
                await this.$msJsStore.addJsStore([{ key: CodeEnum.USER_DEPT_CACHE.key, value: this.deptCheck.uid }])
              }
              this.$refs[this.instrumentConnectIndex].initInstrumentList(this.deptCheck.uid, 1)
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
        this.$refs['singleBranchIndex'].setInstData(data)
      })
    },
    /**
     * 选择仪器数据回调(文件服务类型)
     */
    changeInst(a, inst, instList, b) {
      const arr = _.cloneDeep(this.layoutActionList)
      if (b !== undefined) {
        this.layoutActionList = _.remove(arr, m => m.name == 'plhq' || m.name == 'feits' || m.name == 'feihq' || m.name == 'sq' || m.name == 'shengc' || m.name == 'hq' || m.name == 'ts')
      }
      _.map(instList, inst => {
        if (inst.instType === CodeEnum.INSTRUMENT_LUNG.key && (inst.instModel == 'AS507' || inst.instModel == '成都日升' || inst.instModel == '成都日升（旧）' || inst.instModel == 'HI101' || inst.instModel == 'MSA99-文件')) {
          arr.push({ name: 'plhq', disabled: false })
        } else if (inst.instType === CodeEnum.INSTRUMENT_LUNG.key && (inst.instModel == '瑞超心肺工作站' || inst.instModel == '美好LA103')) {
          arr.push({ name: 'feits', disabled: false })
          arr.push({ name: 'feihq', disabled: false })
        } else if (inst.instType === '10370017' && inst.instModel == 'KAS6800') {
          arr.push({ name: 'sq', disabled: false })
          arr.push({ name: 'shengc', disabled: false })
        } else if (inst.instType === CodeEnum.INSTRUMENT_SLIT_LAMP.key && inst.instModel == '新视野') {
          arr.push({ name: 'hq', disabled: false })
          arr.push({ name: 'plhq', disabled: false })
        } else if (inst.instType === '10370003' && inst.instModel == 'FGC-A+') {
          arr.push({ name: 'ts', disabled: false })
        } else if (inst.instType === CodeEnum.INSTRUMENT_SYY.key && inst.instModel == '艾尔曦IVS-201B') {
          arr.push({ name: 'plhq', disabled: false })
          arr.push({ name: 'hq', disabled: false })
        } else if (inst.conType === 2 && inst.instModel == 'pdf获取') {
          arr.push({ name: 'hq', disabled: false })
        } else if ((inst.conType === 2 || inst.conType === 3 || inst.conType === 4) && inst.instModel != '瑞超心肺工作站' && inst.instModel != '美好LA103' && inst.instModel != 'AS507' && inst.instModel != '成都日升' && inst.instModel != '成都日升（旧）' && inst.instModel != 'HI101' && inst.instModel !== 'MSA99-文件') {
          arr.push({ name: 'hq', disabled: false })
        }
      })
      this.layoutActionList = _.uniqBy(arr, 'name')

      // FGC-A+ 不走文件获取
      if (inst.instType === '10370003' && inst.instModel == 'FGC-A+') return
      if (inst.instModel == 'pdf获取') return

      if (inst.instType === CodeEnum.INSTRUMENT_SYY.key && inst.instModel == '艾尔曦IVS-201B') return

      this.getFileList()
    },
    dealKas6800() {
      const { folderPath } = this.instInfo
      const { idc } = this.one
      this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'FILEOPTION', operate: 'read', instType: '10370017', instModel: 'KAS6800', folderPath, keyword: this.$msSm.sm4JsDecrypt(idc) })
    },
    /**
     * 获取图片-获取仪器本地图片
     */
    getFileList(flag) {
      if (!this.bhkCode || !this.singleBhkData.ifEdit) return
      const instList = this.$refs[this.instrumentConnectIndex].getInstList()
      this.instInfo = (instList && instList.length && instList[0]) || null
      if (!this.instInfo && flag) return this.$msSystem.message('请配置仪器！', 'error')
      if (this.instInfo?.instType == '10370017' && this.instInfo?.instModel == 'KAS6800') return this.dealKas6800()
      //pdf获取
      if (this.instInfo?.instModel == 'pdf获取') {
        this.getInstInfo()
        return
      }
      //肺功能
      if (this.instInfo?.instType == CodeEnum.INSTRUMENT_LUNG.key && this.instInfo?.instModel != '成都日升（旧）') {
        this.getInstInfo()
        return
      }
      //骨密度
      if (this.instInfo?.instType == CodeEnum.INSTRUMENT_GMD.key) {
        // 根据所选仪器获取仪器配置的本地文件地址
        this.getInstInfo()
        return
      }
      // 裂隙灯
      if (this.instInfo?.instType == CodeEnum.INSTRUMENT_SLIT_LAMP.key && this.instInfo?.instModel == '新视野') {
        this.getInstInfo()
        return
      }
      // 艾尔曦IVS-201B
      if (this.instInfo?.instType === CodeEnum.INSTRUMENT_SYY.key && this.instInfo?.instModel == '艾尔曦IVS-201B') {
        this.IVS201B()
        return
      }
      if (this.instInfo?.conType && this.instInfo?.conType == 2) {
        // 根据所选仪器获取仪器配置的本地文件地址
        if (!this.instInfo?.folderPath) return this.getInstInfo()
        if (this.instInfo?.instModel == '成都日升（旧）' || this.instInfo?.instModel == 'MSA99-文件') return
        // 直接获取图片
        this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'PIC', operate: 'open', folderPath: this.instInfo.folderPath, keyword: this.bhkCode })
      }
    },
    /**
     * 获取仪器图片
     */
    wsRpt(message) {
      // 通用pdf获取转图片
      if (this.instInfo?.instModel == 'pdf获取') {
        this.isPLoperate = false
        if (message.content && message.content.dataList && message.content.dataList.length > 0) {
          const fileList = []
          message.content.dataList.map(e => {
            fileList.push({
              fileName: e.fileName,
              fileData: e.resultData
            })
          })
          this.uploadLocalFileList(fileList)
        } else {
          this.$msSystem.message(`pdf获取失败，失败原因：无本地文件！`, 'error')
        }
        return
      }
      // 裂隙灯
      if (this.instInfo?.instType == CodeEnum.INSTRUMENT_SLIT_LAMP.key && this.instInfo?.instModel == '新视野') {
        if (message.content === undefined || message.content.length === 0) {
          if (!this.isPLoperate) return
          const failureReason = message.content === undefined ? message.msg : '未获取到图片'
          this.batchSubmitDialog.failList.push({
            bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
            personName: this.arraybhkList[this.batchSubmitDialog.finishSize].personName,
            failureReason
          })
          this.batchSubmitDialog.finishSize++
          if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
            this.submitOne()
          }
          return
        }

        const leftFileList = []
        const rightFileList = []
        for (let i = 0, length = message.content.length; i < length; i++) {
          if (message.content[i].subPath === 'left') leftFileList.push({ ...message.content[i], ifReplace: 'false' })
          if (message.content[i].subPath === 'right') rightFileList.push({ ...message.content[i], ifReplace: 'false' })
        }

        if (this.isPLoperate) this.slitLampCount = leftFileList.length > 0 && rightFileList.length > 0 ? 2 : 1

        if (leftFileList.length > 0) this.uploadLocalFileList(leftFileList, 7)
        if (rightFileList.length > 0) this.uploadLocalFileList(rightFileList, 8)
        return
      }
      //成都日升
      if (this.instInfo?.instType == CodeEnum.INSTRUMENT_LUNG.key && this.instInfo?.instModel == '成都日升' && message.apuType == 'DATADOCKING' && message.operate == 'query') {
        this.$msSystem.postJson(
          this.api + '/npe/convertPulmonaryRsList-1',
          {
            jsonString: JSON.stringify(message.dataList[0] ?? ''),
            instId: this.inst.rid,
            fileList: this.singleBhkData.fileList,
            bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
            deptId: this.deptCheck.rid
          },
          true,
          true,
          data => {
            if (data.type == '00') {
              this.isPLoperate = false
              this.batchSubmitDialog.successSize++
              this.batchSubmitDialog.finishSize++
              if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                this.submitOne()
              }
            } else {
              this.isPLoperate = false
              this.batchSubmitDialog.failList.push({
                bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
                personName: this.arraybhkList[this.batchSubmitDialog.finishSize].personName,
                failureReason: data.mess
              })
              this.batchSubmitDialog.finishSize++
              if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                this.submitOne()
              }
            }
            // _.map(this.singleBhkData.bhksubList, m => {
            //   const one = _.find(data?.bhksubList?.bhksubList, ['fkByBhkitmId.bhkitmCode', m.bhkitm.bhkitmCode])
            //   this.$set(m, 'rslt', one['rslt'] ?? m.rslt)
            // })
            // this.$nextTick(() => {
            //   this.$refs['singleBranchIndex'].setOrganSummary(data?.bhksubList?.proSummary)
            // })
          },
          this.error
        )
        return
      }

      //肺功能AS507
      if (this.instInfo?.instType == CodeEnum.INSTRUMENT_LUNG.key && this.instInfo?.instModel == 'AS507' && message.apuType == 'DATADOCKING' && message.operate == 'query') {
        this.$msSystem.postJson(
          this.api + '/npe/convertPulmonaryOtherList-1',
          {
            jsonString: JSON.stringify(message.dataList[0] ?? ''),
            instId: this.inst.rid,
            fileList: this.singleBhkData.fileList,
            bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
            deptId: this.deptCheck.rid
          },
          true,
          true,
          data => {
            if (data.type == '00') {
              this.isPLoperate = false
              this.batchSubmitDialog.successSize++
              this.batchSubmitDialog.finishSize++
              if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                this.submitOne()
              }
            } else {
              this.isPLoperate = false
              this.batchSubmitDialog.failList.push({
                bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
                personName: this.arraybhkList[this.batchSubmitDialog.finishSize].personName,
                failureReason: data.mess
              })
              this.batchSubmitDialog.finishSize++
              if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                this.submitOne()
              }
            }
            // _.map(this.singleBhkData.bhksubList, m => {
            //   const one = _.find(data?.bhksubList?.bhksubList, ['fkByBhkitmId.bhkitmCode', m.bhkitm.bhkitmCode])
            //   this.$set(m, 'rslt', one['rslt'] ?? m.rslt)
            // })
            // this.$nextTick(() => {
            //   this.$refs['singleBranchIndex'].setOrganSummary(data?.bhksubList?.proSummary)
            // })
          },
          this.error
        )
        return
      }
      //肺功能MSA99
      if (this.instInfo?.instType == CodeEnum.INSTRUMENT_LUNG.key && this.instInfo?.instModel == 'MSA99') {
        const params = {
          instId: this.instInfo.rid,
          dataList: message.dataList
        }
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/convertPulmonaryList-1',
          params,
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            this.singleBhkData.bhksubList.forEach(item => {
              if (item.bhkitm.bhkitmCode == this.fvc_fev) {
                item.rslt = data?.result?.fevig
              }
              if (item.bhkitm.bhkitmCode == this.fvc) {
                item.rslt = data?.result?.fvc
              }
              if (item.bhkitm.bhkitmCode == this.fev) {
                item.rslt = data?.result?.fev
              }
            })
            this.$nextTick(() => {
              this.$refs['singleBranchIndex'].setSingleBranchData(this.singleBhkData)
            })
          },
          this.error
        )
        return
      }
      // 肺功能MSA99-文件
      if (this.instInfo?.instType == CodeEnum.INSTRUMENT_LUNG.key && this.instInfo?.instModel == 'MSA99-文件' && message.apuType == 'FILEOPTION' && message.operate == 'read') {
        this.convertPulmonaryMSA99List(message?.content?.dataList || [])
        return
      }
      //骨密度
      if (this.instInfo?.instType == CodeEnum.INSTRUMENT_GMD.key) {
        if (message.apuType == 'PIC') {
          if (message.content && message.content.length > 0) {
            const fileList = message.content || []
            if (!fileList.length) return
            // 上传文件
            fileList.forEach(item => {
              item.ifReplace = 'false'
            })
            this.uploadLocalFileList(fileList)
          } else {
            this.$msSystem.message(`${msg}图片获取失败，失败原因：无本地文件！`, 'error')
          }
        }

        if (message.apuType == 'DATADOCKING') {
          const dataList = message?.dataList?.dataList || []
          const obj = dataList.length > 0 ? dataList[0] : {}

          const params = {
            gmdBo: {
              ...obj
            }
          }
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/convertGmdList-1',
            params,
            true,
            true,
            data => {
              this.$store.commit('ROUTER_LOADING', false)
              if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
              this.singleBhkData.bhksubList.forEach(item => {
                if (item.bhkitm.bhkitmCode == this.gmd_tz) {
                  item.rslt = data?.result?.tResult
                }
                if (item.bhkitm.bhkitmCode == this.gmd_zz) {
                  item.rslt = data?.result?.zResult
                }
              })
              this.singleBhkData.deptInfo.resultDesc = data?.result?.rslt
              this.$nextTick(() => {
                this.$refs['singleBranchIndex'].setSingleBranchData(this.singleBhkData, null, true)
              })
            },
            this.error
          )
        }

        return
      }
      if (this.instInfo?.instType == '10370017' && this.instInfo?.instModel == 'KAS6800' && message.apuType == 'FILEOPTION' && message.operate == 'read') {
        // 上传文件
        const fileList = message.content?.picList ?? []
        const PATIENT = message.content?.dataList[0]?.resultData?.PATIENT ?? {}
        _.map(this.singleBhkData.bhksubList, m => {
          const contCode = _.find(this.instbhkitmList, ['fkByBhkitmId.bhkitmCode', m.bhkitm.bhkitmCode])?.contCode
          this.$set(m, 'rslt', PATIENT[contCode] ?? m.rslt)
        })
        this.$nextTick(() => {
          this.$refs['singleBranchIndex'].setOrganSummary(PATIENT['Dia_text'])
        })
        const msg = !this.instInfo?.instName ? '' : `【${this.instInfo.instName}】`
        if (!fileList.length) return this.$msSystem.message(`${msg}图片获取失败，失败原因：无本地文件！`, 'error')
        this.uploadLocalFileList(fileList)
        return
      }
      if (message.operate == 'save' && message.state == '0' && message.apuType == 'FILEOPTION') return this.$msSystem.message(`${message.msg}`, 'success')
      const msg = !this.instInfo?.instName ? '' : `【${this.instInfo.instName}】`
      if (message.operate !== 'result' || (message.content && !message.content.length)) {
        if (message.apuType == 'PIC') {
          this.$msSystem.message(`${msg}图片获取失败，失败原因：无本地文件！`, 'error')
        }
        if (this.isPLoperate && this.instInfo?.instModel == 'AS507') {
          //发送解析指令
          const dataBaseInfo = this.inst?.databaseInfo
          this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'DATADOCKING', operate: 'query', databaseType: dataBaseInfo.databaseType, databaseRoot: dataBaseInfo.databaseRoot, databasePwd: dataBaseInfo.databasePwd, databaseHost: dataBaseInfo.databaseHost, databaseQuery: dataBaseInfo.databaseQuery + "'" + this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode + "'" })
        } else if (this.isPLoperate && this.instInfo?.instModel == 'HI101') {
          this.convertPulmonaryHList(message?.content?.dataList)
        } else if (this.isPLoperate && this.instInfo?.instModel == '成都日升') {
          //发送解析指令
          const dataBaseInfo = this.inst?.databaseInfo
          this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'DATADOCKING', operate: 'query', databaseType: dataBaseInfo.databaseType, databaseRoot: dataBaseInfo.databaseRoot, databasePwd: dataBaseInfo.databasePwd, databaseHost: dataBaseInfo.databaseHost, databaseQuery: dataBaseInfo.databaseQuery + "'" + this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode + "'" })
        } else if (this.isPLoperate && this.instInfo?.instModel == '成都日升（旧）') {
          this.convertPulmonaryRsOldList(message?.content?.dataList || [])
        } else if (this.isPLoperate && this.instInfo?.instModel == 'MSA99-文件') {
          this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'FILEOPTION', operate: 'read', instType: this.inst?.instType, instModel: this.inst?.instModel, folderPath: this.inst?.fileInfo?.filePath, keyword: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode })
        } else if (this.instInfo?.instModel == '美好LA103') {
          // 上传pdf文件
          const fileList = []
          if (message?.content?.dataList && message?.content?.dataList.length) {
            message.content.dataList.map(e => {
              fileList.push({
                fileName: e.fileName,
                fileData: e.resultData
              })
            })
          }
          if (!fileList.length) return
          this.uploadLocalFileList(fileList || [])
        }
      } else {
        const fileList = message.content || []
        fileList.forEach(item => {
          item.ifReplace = 'false'
        })
        // 上传文件
        this.uploadLocalFileList(fileList)
      }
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
          //pdf获取，可能归类到任何仪器类型下，放第一位
          if (this.inst.instModel == 'pdf获取') {
            this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'FILEOPTION', operate: 'read', instType: '通用', instModel: 'pdf获取', folderPath: this.inst.fileInfo.filePath, keyword: this.bhkCode })
            return
          }
          //肺功能MSA99
          if (this.instInfo?.instType == CodeEnum.INSTRUMENT_LUNG.key && this.instInfo?.instModel == 'MSA99') {
            const dataBaseInfo = data?.inst?.databaseInfo
            this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'DATADOCKING', operate: 'query', databaseType: dataBaseInfo.databaseType, databaseRoot: dataBaseInfo.databaseRoot, databasePwd: dataBaseInfo.databasePwd, databaseHost: dataBaseInfo.databaseHost, databaseQuery: dataBaseInfo.databaseQuery + "'" + this.bhkCode + "'" })
            return
          }
          //骨密度
          if (this.instInfo?.instType == CodeEnum.INSTRUMENT_GMD.key) {
            if (!this.instInfo.rmk && !data?.inst?.rmk) {
              this.$msSystem.message('仪器没有配置本地文件地址！', 'error')
            } else {
              const rmk = this.instInfo.rmk ? this.instInfo.rmk : data?.inst?.rmk
              this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'PIC', operate: 'open', folderPath: rmk, keyword: this.bhkCode })
            }
            setTimeout(() => {
              const dataBaseInfo = data?.inst?.databaseInfo
              this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'DATADOCKING', operate: 'query', databaseType: dataBaseInfo.databaseType, databaseRoot: dataBaseInfo.databaseRoot, databasePwd: dataBaseInfo.databasePwd, databaseHost: dataBaseInfo.databaseHost, databaseQuery: dataBaseInfo.databaseQuery + "'" + this.bhkCode + "'" })
            }, 500)
            return
          }
          // 裂隙灯
          if (this.instInfo?.instType == CodeEnum.INSTRUMENT_SLIT_LAMP.key && this.instInfo?.instModel == '新视野') {
            const folderPath = data.inst.fileInfo.filePath + '\\' + this.$msSystem.formatDate(this.one.peDate, 'YYYYMMDD') + '_' + this.bhkCode
            this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'PIC', operate: 'open', folderPath, subPath: 'left,right', keyword: '*' })
            return
          }
          if (this.instInfo?.conType == 2) {
            this.instInfo.folderPath = data?.inst?.fileInfo?.filePath || null
            this.instInfo.createFilePath = data?.inst?.fileInfo?.createFilePath ?? ''
            if (!this.instInfo?.folderPath) return this.$msSystem.message('仪器没有配置本地文件地址！', 'error')
            if (this.instInfo?.instModel == '成都日升（旧）' || this.instInfo?.instModel == 'MSA99-文件') return
            // 获取本地文件
            this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'PIC', operate: 'open', folderPath: this.instInfo.folderPath, keyword: this.bhkCode })
          }
        },
        this.error
      )
    },
    /**
     * 本地文件获取上传
     */
    uploadLocalFileList(fileList, fileType) {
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

          // 处理裂隙灯图片上传
          if (this.instInfo?.instType == CodeEnum.INSTRUMENT_SLIT_LAMP.key && this.instInfo?.instModel == '新视野') {
            const annexList = []
            for (let i = 0, length = fileList.length; i < length; i++) {
              annexList.push({
                annexPath: fileList[i],
                annexType: fileType
              })
            }
            // 批量获取
            if (this.isPLoperate) {
              this.slitLampCount--
              this.tempSlitLamp = [...this.tempSlitLamp, ...annexList]
              if (this.slitLampCount === 0) {
                this.getSlitLamp(this.tempSlitLamp)
                this.tempSlitLamp = []
              }
              return
            }
            // 获取
            const annexFilterList = this.singleBhkData.annexList.filter(item => item.annexType !== fileType)
            this.singleBhkData.annexList = [...annexFilterList, ...annexList]
            this.$nextTick(() => {
              this.$refs['singleBranchIndex'].setAnnexList(this.singleBhkData.annexList, fileType)
            })
            return
          }

          this.singleBhkData.fileList = fileList
          if (!this.isPLoperate) {
            // 设置图片展示
            this.$nextTick(() => {
              this.$refs['singleBranchIndex'].setInitFileList(fileList)
            })
          } else {
            const dataBaseInfo = this.inst?.databaseInfo
            if (this.instInfo?.instModel == 'AS507') {
              this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'DATADOCKING', operate: 'query', databaseType: dataBaseInfo.databaseType, databaseRoot: dataBaseInfo.databaseRoot, databasePwd: dataBaseInfo.databasePwd, databaseHost: dataBaseInfo.databaseHost, databaseQuery: dataBaseInfo.databaseQuery + "'" + this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode + "'" })
            } else if (this.instInfo?.instModel == 'HI101') {
              this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'FILEOPTION', operate: 'read', instType: this.instInfo?.instType, instModel: this.instInfo?.instModel, folderPath: this.instInfo?.folderPath, keyword: '*' })
            } else if (this.instInfo?.instModel == '成都日升') {
              this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'DATADOCKING', operate: 'query', databaseType: dataBaseInfo.databaseType, databaseRoot: dataBaseInfo.databaseRoot, databasePwd: dataBaseInfo.databasePwd, databaseHost: dataBaseInfo.databaseHost, databaseQuery: dataBaseInfo.databaseQuery + "'" + this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode + "'" })
            } else if (this.inst?.instModel == 'MSA99-文件') {
              this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'FILEOPTION', operate: 'read', instType: this.inst?.instType, instModel: this.inst?.instModel, folderPath: this.inst?.fileInfo?.filePath, keyword: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode })
            }
          }
        },
        this.error
      )
    },
    /**
     * 按钮控制
     */
    btncontrol(mark, flag) {
      this.layoutActionList.forEach(act => {
        //mamu6
        if (act.name === 'cx' || act.name === 'lc' || act.name === 'wz' || act.name === 'ls' || act.name === 'plhg' || act.name === 'hq' || act.name === 'plhq' || act.name === 'sq' || act.name === 'shengc' || act.name === 'wjck' || act.name === 'chal') {
          act.disabled = false
        } else {
          if (act.name === 'tj' || act.name === 'bc' || act.name === 'yq' || act.name === 'hf' || act.name === 'tjxm') {
            act.disabled = mark
          } else if (act.name === 'chex') {
            act.disabled = !mark
          } else if (act.name === 'zl') {
            act.disabled = !flag
          }
        }
      })
      this.crstalMark = mark ? 0 : 1
    },
    /**
     * 按钮全部禁用
     */
    btncontrolAllDisabled() {
      this.layoutActionList.forEach(act => {
        if (act.name === 'cx' || act.name === 'chal') {
          act.disabled = false
        } else {
          act.disabled = true
        }
      })
    },

    /**
     * 选中人员的详情
     */
    deptSearchTableCurrent(row, indexx, ifBhkCodeSearch) {
      this.selectRow = row || {}
      this.bhkCode = row?.bhkCode || null
      this.showFlag = false
      if (!row) {
        // 清空右侧历史数据，并且关闭
        this.changeBhkitmCellclick(null, false)
        this.btncontrolAllDisabled()
        return
      }
      this.isShowTabTwo = true
      this.isShowTabOne = true
      this.singleBhkData.rid = row.rid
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
          if (!data.bhkInfo.flwcntConcDetailList || data.bhkInfo.flwcntConcDetailList.length == 0) {
            this.singleBhkData.flwcntConcDetailList = data.bhkInfo.flwcntConcDetailList
          } else {
            const content = data.bhkInfo.flwcntConcDetailList
            let str = ''
            content.forEach(item => {
              if (!item.organSummary) {
                item.organSummary = ''
              }
              str = str + item.organSummary
            })
            if (str == '') {
              this.singleBhkData.flwcntConcDetailList = []
            } else {
              this.singleBhkData.flwcntConcDetailList = data.bhkInfo.flwcntConcDetailList
            }
          }
          // this.singleBhkData.flwcntConcDetailList = data.bhkInfo.flwcntConcDetailList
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
          // 是否可编辑
          this.singleBhkData.ifEdit = !data.bhkInfo.ifVisits && !allNoSett
          this.ifEdit = this.singleBhkData.ifEdit
          // 所选科室
          this.singleBhkData.deptInfo = this.deptCheck
          this.$refs['deptSearchIndex'].setIfState(data.bhkInfo.ifVisits)
          this.workInfoList = data.bhkInfo.workInfoList
          const flag = this.workInfoList.some(it => it.peType == CodeEnum.PE_PROFESSIONAL.key || it.peType == CodeEnum.PE_PROFESSIONAL.key)
          // 按钮权限控制
          this.btncontrol(data.bhkInfo.ifVisits, flag)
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

          // 获取图片按钮禁用
          if (!this.singleBhkData.ifEdit) {
            const hqList = ['hq']
            hqList.forEach(item => {
              const res = this.layoutActionList.find(act => act.name === item)
              if (res) {
                res.disabled = true
              }
            })
          }
          // 是否显示问诊TAP
          this.ifShowWzTab = enableButton.enableTable
          this.showFlag = true
          if (data.tipMess && !data.bhkInfo.ifVisits) {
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
          this.$nextTick(() => {
            this.$refs['singleBranchIndex'].setSingleBranchData(this.singleBhkData, undefined, false, ifBhkCodeSearch)
            // 从仪器获取本地图片
            if (!this.singleBhkData.ifEdit) return
            const instList = this.$refs[this.instrumentConnectIndex].getInstList()
            this.instInfo = (instList && instList.length && instList[0]) || null
            if (this.instInfo?.conType != 2) return
            if (this.instInfo?.instModel == 'pdf获取') return
            this.getFileList()
          })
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
     * 体检项目行选中事件
     */
    changeBhkitmCellclick(data, ifShow) {
      // const data2 = JSON.parse(JSON.stringify(data))
      this.rightCollapseShow = ifShow
      if (data) {
        data.rsltHtml = data.rslt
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
        this.$set(this.bhkitmRowData, 'ifBLevel', data.ifBLevel)
        this.$set(this.bhkitmRowData, 'ifALevel', data.ifALevel)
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
        this.$refs[this.processResult] && this.$refs[this.processResult].setOpenProcessShow({ bhkId: this.singleBhkData.rid, deptId: this.deptCheck.rid })
      })
    },
    /**
     * 查询
     */
    query() {
      this.$refs['deptSearchIndex'].setSearch()
    },
    /**
     * 撤销
     */
    revoke() {
      const data = {
        bhkId: this.singleBhkData.rid,
        deptId: this.deptCheck.rid,
        revokeType: 2,
        ifClean: this.tipRes == 1 ? true : false
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/revokeUnified-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            this.tipVisible = false
            this.editingMark = false
            this.$refs['deptSearchIndex'].setSearch()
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

    tipClsoe() {
      this.tipRes = 2
    },

    /**
     * 缺项
     */
    lacuna(type) {
      const action = this.layoutActionList.find(act => {
        return act.name === 'yq'
      })
      // 修改文字显示
      type === 0 ? this.$set(action, 'reportName', '缺项') : this.$set(action, 'reportName', '延期')
      this.$refs['singleBranchIndex'].setDelayOrMiss(type)
      this.bhkitmRowData.rightCollapseEdit = false
      this.changeBhkitmCellclick(this.bhkitmRowData, false)
    },
    /**
     * 恢复
     */
    recover() {
      this.$refs['singleBranchIndex'].recover()
      this.rightCollapseShow = false
      this.bhkitmRowData.rightCollapseEdit = this.singleBhkData.ifEdit
      this.changeBhkitmCellclick(this.bhkitmRowData, false)
    },

    /**
     * 提醒
     */
    relatedData() {
      if (!this.singleBhkData.rid) return
      this.$refs[this.remindBhkResult] && this.$refs[this.remindBhkResult].setShow(this.singleBhkData.rid)
    },
    /**
     * 顶部历史记录弹框
     */
    historyBar(data) {
      if (!this.singleBhkData.empId) return
      this.$refs[this.historyResult] && this.$refs[this.historyResult].setShow(data, this.singleBhkData.empId)
    },
    /**
     * 打开批量合格弹出框
     */
    openBatchSubmitDialog() {
      this.batchSubmitDialogVisale = true
    },
    /**
     * 关闭批量合格弹出框，需要重新调用查询
     */
    closeBatchSubmitDialog() {
      this.batchSubmitDialogVisale = false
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
            // this.$refs['deptSearchIndex'].setSearch()
            this.$refs[this.instrumentConnectIndex].initInstrumentList(this.deptCheck.uid, 1)
            this.$refs['deptSearchIndex'].setdefaultSearch()
          })
          .catch(() => {})
      } else {
        //还原
        this.layoutActionList = _.remove(this.layoutActionList, m => !(m.name == 'plhq' || m.name == 'feits' || m.name == 'feihq' || m.name == 'sq' || m.name == 'shengc'))
        this.deptCheck = this.dropdown[0].list[index]
        // 按钮文本赋值
        this.$set(this.dropdown[0], 'reportName', this.deptCheck.deptName)
        // 将选中的采集类型存入磁盘
        await this.$msJsStore.addJsStore([{ key: CodeEnum.USER_DEPT_CACHE.key, value: this.deptCheck.uid }])
        // this.$refs['deptSearchIndex'].setSearch()
        this.$refs[this.instrumentConnectIndex].initInstrumentList(this.deptCheck.uid, 1)
        this.$refs['deptSearchIndex'].setdefaultSearch()
      }
    },
    /**
     * 保存
     */
    save(match) {
      this.match = match
      const that = this
      if (that.singleBhkData.bhksubList.length === 0) {
        that.$msSystem.message('该人员当前科室下不存在体检项目信息，无法保存', 'error')
        return
      }
      that.uploadLensAnnex(false)
      that.$nextTick(() => {
        that.$refs['singleBranchIndex'].clearValidate()
      })
    },
    /**
     * 提交，数据校验
     */
    submit() {
      const that = this
      if (that.singleBhkData.bhksubList.length === 0) {
        that.$msSystem.message('该人员当前科室下不存在体检项目信息，无法保存', 'error')
        return
      }
      // 是否存在未收费的
      const settMark = that.singleBhkData.bhksubList.find(item => {
        return !item.ifSett
      })
      if (settMark) {
        that.$msSystem.message('存在未付费的项目，无法提交', 'error')
        return
      }
      that.$refs['singleBranchIndex'].validateData(
        function() {
          that.uploadLensAnnex(true)
        },
        function() {}
      )
    },
    /**
     * 上传晶状体附件
     */
    uploadLensAnnex(ifSubmit) {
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
                this.uploadBase64Image(base64List, data.uid, ifSubmit)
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
          this.saveResult(ifSubmit)
        }
      } else {
        this.saveResult(ifSubmit)
      }
    },

    /**
     * 图片上传
     */
    uploadBase64Image(list, uid, ifSubmit) {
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
            this.saveResult(ifSubmit)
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
    saveResult(ifSubmit) {
      const _this = this
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        bhkId: this.singleBhkData.rid,
        deptId: this.singleBhkData.deptInfo.rid,
        ifSubmit: ifSubmit,
        flwcntConcDetailList: this.singleBhkData.flwcntConcDetailList,
        bhksubList: this.singleBhkData.bhksubList,
        // bhksicknesList: this.singleBhkData.bhksicknesList,
        bhksicknesList: [],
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
            this.$msSystem.message(data.mess, 'success')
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
            if (ifSubmit) {
              this.query()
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

    // tab关闭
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
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {
    // 还原摄像头store状态
    this.$msLocalStorage.addLocalStorage([{ key: 'IF_CAMERA_OPEN', value: JSON.stringify(0) }])
  }
}
</script>

<style lang="less" scoped>
.normal-result-index {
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
</style>

<style lang="less"></style>
