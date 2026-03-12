<template>
  <!-- 电测听 -->
  <div class="sampling-index" v-shortkey="sbkeys" @shortkey="sbkeys.length > 0 ? submit() : ''">
    <!-- 头部 -->
    <div class="control-bar-index">
      <action-index ref="actionIndex" :layoutActionList="layoutActionList" @chal="chal" @plhq="plhq" @cx="query" @tj="$msSystem.throttle(submit, 2000)" @chex="tipVisible = true" @yq="beforeQx" @hf="hf" @lc="viewProcess" @zl="zl" @wz="wzOrls(0)" @ls="wzOrls(1)" @dy="pdfdc(1)" @pdfdc="pdfdc(2)" @mbpz="dyTempaltePz" @eventExit="eventExit" @resetPrinter="resetPrinter" :layoutList="[2, 3, 4]" @setInstrument="setInstrument">
        <template slot="btn-right">
          <!--仪器连接组件-->
          <instrument-connect-index :ref="instrumentConnectIndex" @changeInst="changeInst" @faceMatchSuccess="faceMatchSuccess" @closeConnect="closeConnect" @change="getInstData" @getAd229Data="getResult"></instrument-connect-index>
          <!-- 获取仪器本地图片 -->
          <ms-ipc :ref="wsRptRef" @message="wsRpt"></ms-ipc>
        </template>
      </action-index>
    </div>
    <dept-search-index-2 ref="deptSearchIndex" @eventTableCurrent="deptSearchTableCurrent" :deptSearchModule="2" :deptSpecFunc="CodeEnum.ELECTROAUDIOMETRY.key" :editing="editingMark" @upperHeadFile="getHeadFile">
      <template slot="rightSlot">
        <el-container class="dept-exam-layout">
          <el-main>
            <div v-if="showFlag" style="height:100%;">
              <div class="back-reason-line" v-if="electricData.tdTjFlwcnt.backReason">
                <div class="back-reason-line-icon"></div>
                <div>{{ '退回原因：' + electricData.tdTjFlwcnt.backReason }}</div>
              </div>
              <!-- <ms-scrollbar-y ref="scrollbarRef" :style="electricData.tdTjFlwcnt.backReason ? 'height: calc(100vh - 82px)' : 'height: calc(100vh - 54px)'"> -->
              <div class="scrollbarRef" :style="electricData.tdTjFlwcnt.backReason ? 'height: calc(100% - 32px)' : 'height: 100%;'" style="width:100%;overflow-x: hidden; overflow-y: auto;">
                <!--电测听组件-->
                <electric-listen-index :is-default="true" @changeFrequency="changeFrequency" @resetInstment="resetInstment" ref="electricListenIndex" :ifExchange="ifExchange" :ifCorrect="ifCorrect" :ifNegativeNum="ifNegativeNum" @edit="edit"></electric-listen-index>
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
    <el-dialog custom-class="ms-dialog" title="请选择" width="300px" append-to-body :visible.sync="missItemFrom.visable" :close-on-click-modal="false" top="35vh">
      <el-form class="ms-form " ref="missItemFrom" label-position="right" label-width="110px" :model="missItemFrom" style="margin:10px 0 5px">
        <el-form-item label="延期日期：" label-width="100px" prop="delayDate">
          <el-date-picker class="ms-date-picker" style="width: 160px!important;" popper-class="ms-date-picker-popper" v-model="missItemFrom.delayDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" :picker-options="startDatePicker" placement="bottom-start" placeholder="" clearable></el-date-picker>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="missItemFrom.visable = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmDelayDate">确认</el-button>
      </span>
    </el-dialog>
    <!-- 查看图片组件 -->
    <compare-index ref="compareIndex"></compare-index>
    <!-- 查看流程弹框 :bhkId="electricData.bhkId" :deptId="null"-->
    <process-index :ref="processElectro"></process-index>
    <!-- 提醒资料弹框 -->
    <remind-bhk-index :ref="remindBhkElectric"></remind-bhk-index>
    <!-- 问诊、历史问诊弹出框-->
    <history-index :ref="historyElectric" :deptCheck="dept" @setHistoryData="setHistoryData" :isEdit="ifEdit"></history-index>
    <!-- fastreport 打印、预览-->
    <frprint :ref="frprint"></frprint>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 批量获取 -->
    <el-dialog title="批量获取" top="35vh" v-if="dialogVisible" :destroy-on-close="true" custom-class="ms-dialog" :visible.sync="dialogVisible" :close-on-click-modal="false" width="50%" :before-close="handleClose" :close-on-press-escape="false" v-el-drag>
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
      <electric-listen-index2 :is-default="true" @changeFrequency="changeFrequency" @changeElectroData="changeElectroData" @resetInstment="resetInstment" ref="electricListenIndex2" :ifExchange="ifExchange" :ifCorrect="ifCorrect" :ifNegativeNum="ifNegativeNum"></electric-listen-index2>
      <!--批量合格进度弹出框-->
      <batch-progress-popup-index :progresspopup="batchSubmitDialog" @close="closeBatchSubmitDialog" @close1="close1"></batch-progress-popup-index>
    </el-dialog>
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
    <DeptChaDialog ref="deptChaDialog" :deptCheck="dept"></DeptChaDialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import bus from './js/tool.js'
import CompareIndex from '@/components/layout/compare/index.vue'
import RemindBhkIndex from '../components/remind_bhk/Index.vue'
import ProcessIndex from '../components/process/Index.vue'
import ElectricListenIndex from '../../dept_exam/components/electric_listen/Index.vue'
import ElectricListenIndex2 from '../../dept_exam/components/electric_listen/Index2.vue'

import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import sbkey from '@/mixins/sbkey.js'
import * as _ from 'lodash'
import BatchProgressPopupIndex from '@/views/inspection/components/progress/Index.vue'
import DeptChaDialog from '@/views/dept_exam/components/department_chal/Index.vue'

export default {
  name: 'SamplingIndex',
  mixins: [sbkey],
  components: {
    CompareIndex,
    RemindBhkIndex,
    ProcessIndex,
    ElectricListenIndex,
    ElectricListenIndex2,
    HistoryIndex,
    BatchProgressPopupIndex,
    DeptChaDialog
  },
  data() {
    return {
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
      msForm: {
        personNameLike: '',
        deptSearchState: 2,
        peType: null,
        drtctgs: ['0', '2'], //审核状态
        crptId: '', //企业id
        rcdDateStart: '', //登记开始时间
        rcdDateEnd: '' //登记结束时间
      },
      dialogVisible: false,
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: 'e394f35853187f47',
      processElectro: 'processElectro' + this.$msSystem.uuid(),
      remindBhkElectric: 'remindBhkElectric' + this.$msSystem.uuid(),
      historyElectric: 'historyElectric' + this.$msSystem.uuid(),
      msFastreport: 'fastreportElecltro' + this.$msSystem.uuid(),
      frprint: 'frprintElecltro' + this.$msSystem.uuid(),
      instrumentConnectIndex: 'electro' + this.$msSystem.uuid(),
      CodeEnum: CodeEnum,
      // 选中人员信息
      electricData: {},
      // 选中人员信息
      electricDataBak: {},
      // 流程信息
      tdTjFlwcnt: {},
      showFlag: false,
      // 提交标记，为true表示提交，false表示保存
      ifCommit: false,
      // 监听是否启动标记，第一次调用或保存撤销后需关闭，不关闭会导致用户保存的数据无法显示
      watchMark: false,
      // 是否展示问诊二级页
      ifShowWzTab: false,
      // 按钮整合
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'chex', disabled: true },
        {
          name: 'yq',
          reportName: '缺项',
          ico: require('@/assets/ico/ic_quexiang.svg'),
          disabled: true,
          list: [
            { menuname: '缺项', disabled: false, ico: require('@/assets/images/graphic_result/img_quexiang.png') },
            { menuname: '延期', disabled: false, ico: require('@/assets/images/graphic_result/img_yanqi.png') }
          ]
        },
        { name: 'hf', disabled: true },
        { name: 'lc', disabled: true, istwinkle: false },
        { name: 'zl', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'dy', disabled: true },
        { name: 'pdfdc', disabled: true },
        { name: 'mbpz', disabled: false },
        { name: 'chal', disabled: false }
      ],
      // 缺项弹出框表单
      missItemFrom: {
        visable: false,
        delayDate: ''
      },
      startDatePicker: {
        disabledDate: time => {
          return new Date().getTime() > time.getTime()
        }
      },
      // 页面数据是改变
      editingMark: false,
      // 仪器选择缓存用的key
      instUuid: 'd08d986176a311ed90b2000c290b000c',
      ifCorrect: false,
      ifExchange: false,
      ifNegativeNum: false,
      wsRptRef: 'wsRptRef' + this.$msSystem.uuid(),
      // 选中设备仪器信息
      instInfo: null,
      tipVisible: false,
      dept: {},
      tipRes: 2,
      ifEdit: true
    }
  },
  watch: {},
  created() {},
  mounted() {
    // 主窗口tabs将要移除事件
    this.openOnMessge()
    window['eventTabsWillRemove'] = this.eventExit
    // this.$refs['deptSearchIndex'].setSearch()
    this.$refs[this.instrumentConnectIndex].initInstrumentList(this.instUuid, 2)
  },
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
    edit(val) {
      this.ifEdit = val
    },
    setHistoryData(arr) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getOnlyDctdataList-1',
        {
          bhkId: arr[0].bhkId
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type == '00') {
            const dctDataList = res.dctDataList
            this.$nextTick(() => {
              this.$refs['electricListenIndex'].setDctData(dctDataList)
            })
          }
        }
      )
    },
    // <!-- 批量获取 -->
    submitOne() {
      this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'FILEOPTION', operate: 'read', instType: this.instInfo.instType, instModel: this.instInfo.instModel, folderPath: this.instInfo.fileInfo.filePath, keyword: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode })
    },

    submit255() {
      const dataBaseInfo = this.instInfo.databaseInfo
      this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'DATADOCKING', operate: 'query', databaseType: dataBaseInfo.databaseType, databaseRoot: dataBaseInfo.databaseRoot, databasePwd: dataBaseInfo.databasePwd, databaseHost: dataBaseInfo.databaseHost, databaseQuery: dataBaseInfo.databaseQuery + "'" + this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode + "'" })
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
            if (this.instInfo.instType === '10370004' && (this.instInfo.instModel == 'xeta工作站' || this.instInfo.instModel == 'AA222')) {
              this.submitOne()
            }
            //Lk-225仪器工作站
            if (this.instInfo.instType === '10370004' && this.instInfo.instModel == 'Linkind Lk-225工作站') {
              this.submit255()
            }
          }
        })
        .catch(() => {})
    },
    getDeptSearchList() {
      const data = {
        deptSearchModule: 2,
        deptSpecFunc: CodeEnum.ELECTROAUDIOMETRY.key,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart(),
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd(),
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart(),
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd()
      }
      this.$msSystem.get(this.api + '/npe/getDeptSearchList-1', data, true, true, res => {
        if (res.type == '00') {
          this.arraybhkList = res.bhkList
          this.$msSystem.message(res.mess, 'success')
        }
      })
    },
    close1() {
      this.batchSubmitDialog.visible = false
    },
    closeBatchSubmitDialog() {
      this.batchSubmitDialog.visible = false
      this.dialogVisible = false
      this.arraybhkList = []
      this.query()
    },
    handleClose(done) {
      this.arraybhkList = []
      done()
      // this.$confirm('确认关闭？')
      //   .then(_ => {
      //     done()
      //   })
      //   .catch(_ => {})
    },
    getInstInfo(rid) {
      this.$msSystem.get(this.api + '/npe/getInst-1', { rid }, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        this.instInfo = data?.inst
      })
    },
    wsRpt(message) {
      if (this.instInfo.instType === '10370004' && this.instInfo.instModel == 'xeta工作站') {
        this.getMessageXeta(message)
      }
      if (this.instInfo.instType === '10370004' && this.instInfo.instModel == 'Linkind Lk-225工作站') {
        this.getMessage255(message)
      }
      if (this.instInfo.instType === '10370004' && this.instInfo.instModel == 'AA222') {
        this.getMessageAA222(message)
      }
    },

    getMessage255(message) {
      //这是套娃。
      this.$msSystem.postJson(
        this.api + '/npe/parseDctLk225-1',
        {
          testResultsEnableflag: message?.dataList?.dataList?.length > 0 ? 1 : 0,
          bhkId: this.arraybhkList[this.batchSubmitDialog.finishSize].rid,
          ...message?.dataList?.dataList[0]
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            //借用格式
            this.electricData.ifContainGd = data.dctdata.ifContainGd
            this.electricData.rightCheckMark = data.dctdata.rightCheckMark
            this.electricData.leftCheckMark = data.dctdata.leftCheckMark
            this.electricData.dctdataList = data.dctdata.dctdataList
            this.electricData.ifCorrect = data.dctdata.ifCorrect
            this.$nextTick(() => {
              this.$refs['electricListenIndex2'].setElectricListenData(this.electricData)
              setTimeout(() => {
                const base64List = []
                _.map(this.electricData.annexList, annex => {
                  base64List.push(annex.base64Data)
                  base64List.push(annex.base64Data2)
                })
                if (base64List.length > 0) {
                  this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_8.key }, true, true, data => {
                    if (data.type === '00') {
                      this.uploadBase64Image2(base64List, data.uid)
                    }
                  })
                }
              }, 1000)
            })
          } else {
            this.batchSubmitDialog.failList.push({
              bhkCode: this.arraybhkList[this.batchSubmitDialog.finishSize].bhkCode,
              personName: this.arraybhkList[this.batchSubmitDialog.finishSize].personName,
              failureReason: data.mess
            })
            this.batchSubmitDialog.finishSize++
            if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
              this.submit255()
            }
          }
        }
      )
    },
    getMessageXeta(message) {
      //这是套娃。
      this.$msSystem.postJson(
        this.api + '/npe/parseDctGnd-1',
        {
          fileData: message.content.dataList[0]?.resultData,
          bhkId: this.arraybhkList[this.batchSubmitDialog.finishSize].rid
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            //借用格式
            this.electricData.ifContainGd = data.dctdata.ifContainGd
            this.electricData.rightCheckMark = data.dctdata.rightCheckMark
            this.electricData.leftCheckMark = data.dctdata.leftCheckMark
            this.electricData.dctdataList = data.dctdata.dctdataList
            this.electricData.ifCorrect = data.dctdata.ifCorrect
            this.$nextTick(() => {
              this.$refs['electricListenIndex2'].setElectricListenData(this.electricData)
              setTimeout(() => {
                const base64List = []
                _.map(this.electricData.annexList, annex => {
                  base64List.push(annex.base64Data)
                  base64List.push(annex.base64Data2)
                })
                if (base64List.length > 0) {
                  this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_8.key }, true, true, data => {
                    if (data.type === '00') {
                      this.uploadBase64Image2(base64List, data.uid)
                    }
                  })
                }
              }, 10)
            })
          } else {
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
        }
      )
    },

    getMessageAA222(message) {
      this.$msSystem.postJson(
        this.api + '/npe/parseDctAa222-1',
        {
          fileData: message.content.dataList[0]?.resultData,
          bhkId: this.arraybhkList[this.batchSubmitDialog.finishSize].rid
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            //借用格式
            this.electricData.ifContainGd = data.dctdata.ifContainGd
            this.electricData.rightCheckMark = data.dctdata.rightCheckMark
            this.electricData.leftCheckMark = data.dctdata.leftCheckMark
            this.electricData.dctdataList = data.dctdata.dctdataList
            this.electricData.ifCorrect = data.dctdata.ifCorrect
            this.$nextTick(() => {
              this.$refs['electricListenIndex2'].setElectricListenData(this.electricData)
              setTimeout(() => {
                const base64List = []
                _.map(this.electricData.annexList, annex => {
                  base64List.push(annex.base64Data)
                  base64List.push(annex.base64Data2)
                })
                if (base64List.length > 0) {
                  this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_8.key }, true, true, data => {
                    if (data.type === '00') {
                      this.uploadBase64Image2(base64List, data.uid)
                    }
                  })
                }
              }, 10)
            })
          } else {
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
        }
      )
    },
    uploadBase64Image2(list, uid) {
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
                count = count + 2
              }
            })
            this.updateDctAnnexData(deptList)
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
    updateDctAnnexData(deptList) {
      this.$msSystem.postJson(
        this.api + '/npe/updateDctAnnexData-1',
        {
          annexList: deptList,
          bhkId: this.arraybhkList[this.batchSubmitDialog.finishSize].rid
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.batchSubmitDialog.successSize++
          }
          this.batchSubmitDialog.finishSize++
          if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
            if (this.instInfo.instType === '10370004' && (this.instInfo.instModel == 'xeta工作站' || this.instInfo.instModel == 'AA222')) {
              this.submitOne()
            }
            //Lk-225仪器工作站
            if (this.instInfo.instType === '10370004' && this.instInfo.instModel == 'Linkind Lk-225工作站') {
              this.submit255()
            }
          }
        }
      )
    },
    plhq() {
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
        this.$refs['peDateRef'] && this.$refs['peDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
      })
      // this.$refs[this.wsRptRef] && this.$refs[this.wsRptRef].send({ apuType: 'FILEOPTION', operate: 'read', instType: this.instInfo.instType, instModel: this.instInfo.instModel, folderPath: this.instInfo.fileInfo.filePath, keyword: this.electricData.bhkCode })
    },
    changeInst(a, inst) {
      const arr = _.cloneDeep(this.layoutActionList)
      this.layoutActionList = _.remove(arr, m => !(m.name == 'plhq'))
      if (inst.instType === '10370004' && (inst.instModel == 'xeta工作站' || inst.instModel == 'Linkind Lk-225工作站' || inst.instModel == 'AA222')) {
        this.layoutActionList.push({ name: 'plhq', disabled: false })
      } else {
        this.layoutActionList = _.remove(this.layoutActionList, m => m.name !== 'plhq')
      }
      if (inst?.rid !== 'rid00') {
        this.getInstInfo(inst.rid)
      }
    },
    // <!-- 批量获取 -->
    //开启监听
    openOnMessge() {
      bus.$on('receiveDctResult', this.handleAd229Data)
    },

    //拿到229的数据返回给后台解析
    handleAd229Data(data) {
      if (data.errorMessage) {
        return this.$msSystem.message(data.errorMessage, 'error')
      }
      if (data.xmlData) {
        this.$msSystem.postJson(
          this.api + '/npe/parseDctXml-0',
          {
            xmlData: data.xmlData,
            bhkId: this.electricData.bhkId
          },
          false,
          false,
          data => {
            if (data.type === '00') {
              this.electricData.dctdataList = data.dctdata.dctdataList
              this.$nextTick(() => {
                this.$refs['electricListenIndex'].setElectricListenData(this.electricData)
                setTimeout(() => {
                  this.$refs['electricListenIndex'].calculationRules()
                }, 100)
              })
              this.$msSystem.message(`获取成功`, 'success')
              //成功后仪器删除记录
              bus.$emit('sendInstruction', { type: 2 })
            } else {
              this.$msSystem.message(`获取失败`, 'error')
            }
          },
          this.error
        )
      } else {
        this.$msSystem.message(`暂无数据`, 'error')
      }
    },

    //拿取结果，给组件发送消息
    getResult() {
      bus.$emit('sendInstruction', { type: 1 })
    },

    // 电测听报告打印模板配置
    dyTempaltePz() {
      const printList = {
        api: '/npe/getDctReport-1',
        params: { bhkId: this.electricData.bhkId }
      }
      Tools.setFsPrintContTemplate(this, this.msFastreport, printList)
    },
    // 电测听报告打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    /**
     * 按钮控制
     */
    btncontrol(mark) {
      this.layoutActionList.forEach(act => {
        if (act.name === 'cx' || act.name === 'lc' || act.name === 'ls' || act.name === 'mbpz' || act.name === 'chal') {
          act.disabled = false
        } else {
          if (act.name === 'tj' || act.name === 'yq' || act.name === 'hf') {
            act.disabled = mark
          } else if (act.name === 'chex' || act.name === 'dy' || act.name === 'pdfdc') {
            act.disabled = !mark
          }
        }
      })
    },
    /**
     * 所有按钮禁用
     */
    btnAllDisabled() {
      this.layoutActionList.forEach(act => {
        if (act.name === 'cx' || act.name === 'chal') {
          act.disabled = false
        } else {
          act.disabled = true
        }
      })
    },
    /**
     * 电测听配置
     */
    changeFrequency(frequency) {
      const obj = { '125': '00', '250': '01', '500': '02', '750': '03', '1000': '04', '1500': '05', '2000': '06', '3000': '07', '4000': '08', '6000': '09', '8000': '0A' }
      const frequencyList = []
      Object.keys(obj).map(key => {
        const newObj = {}
        newObj[key] = ''
        if (frequency.indexOf(~~key) != -1) {
          newObj[key] = obj[key]
          frequencyList.push(newObj)
        }
      })
      this.$nextTick(() => {
        this.$refs[this.instrumentConnectIndex] && this.$refs[this.instrumentConnectIndex].setFrequencyList(frequencyList)
      })
    },
    /**
     * 电测听数据改变事件
     */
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
    /**
     * 获取左侧人员列表信息
     */
    deptSearchTableCurrent(row) {
      this.missItemFrom.delayDate = ''
      if (!row) {
        this.showFlag = false
        this.btnAllDisabled()
        return
      }
      this.getElectricData(row)
    },
    /**
     * 获取电测听数据
     */
    getElectricData(row) {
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

          //判断撤销后的骨导是否有数据
          let flag = false
          dctdata.dctdataList.forEach(item => {
            if (item.testtype == 1 && item.yl) {
              flag = true
            }
          })
          // 体检类型
          this.electricData.peTypeList = dctdata.peTypeList || []
          // 科室结论信息
          this.electricData.flwcntConcDetailList = dctdata.flwcntConcDetailList || []
          // 是否存在右耳骨导信息
          this.electricData.rightCheckMark = dctdata.rightCheckMark || false
          // 是否存在左耳骨导信息
          this.electricData.leftCheckMark = dctdata.leftCheckMark || false

          if (flag) {
            this.electricData.rightCheckMark = true
            this.electricData.leftCheckMark = true
          }
          // 电测听配置信息
          this.electricData.parameterDctList = data.parameterDctList || []
          // 历史信息
          this.electricData.historyDataList = data.historyDataList || []
          // 登记是否包含骨导项目
          this.electricData.ifContainGd = dctdata.ifContainGd
          // this.electricData.tdTjFlwcnt = dctdata.flwcnt
          this.$set(this.electricData, 'tdTjFlwcnt', dctdata.flwcnt)

          this.dept.rid = dctdata?.flwcnt?.fkByDeptId?.rid
          this.showFlag = true
          this.$nextTick(() => {
            this.$refs['electricListenIndex'].setElectricListenData(this.electricData, row.rid)
          })
          // 设置左侧栏状态
          this.$refs['deptSearchIndex'].setIfState(this.electricData.tdTjFlwcnt.ifExve)
          this.btncontrol(this.electricData.tdTjFlwcnt.ifExve)
          const enableButton = data.enableButton
          if (!enableButton.enableWZ) {
            this.layoutActionList.forEach(act => {
              if (act.name === 'wz') {
                act.disabled = true
              }
            })
          } else {
            this.layoutActionList.forEach(act => {
              if (act.name === 'wz') {
                act.disabled = false
              }
            })
          }

          if (!enableButton.enableZL) {
            this.layoutActionList.forEach(act => {
              if (act.name === 'zl') {
                act.disabled = true
              }
            })
          } else {
            this.layoutActionList.forEach(act => {
              if (act.name === 'zl') {
                act.disabled = false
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
    /**
     * 查询
     */
    query() {
      this.$refs['deptSearchIndex'].setSearch()
    },
    /**
     * 提交
     */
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
    /**
     * 提交特殊修改数据
     */
    submitData() {
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        bhkId: this.electricData.bhkId,
        deptId: this.electricData.tdTjFlwcnt.fkByDeptId.rid,
        ifSubmit: true,
        flwcntConcDetailList: this.electricData.flwcntConcDetailList,
        bhksubList: this.electricData.bhksubList,
        dctdataList: this.electricData.dctdataList,
        annexList: this.electricData.annexList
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
            this.query()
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
     * 撤销
     */
    revoke() {
      this.$store.commit('ROUTER_LOADING', true)
      this.ifCommit = false
      this.watchMark = false
      this.$msSystem.postJson(
        this.api + '/npe/revokeUnified-1',
        {
          bhkId: this.electricData.bhkId,
          revokeType: 4,
          ifClean: this.tipRes == 1 ? true : false
        },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            this.tipVisible = false
            this.editingMark = false
            this.$refs['deptSearchIndex'].setSearch()
          } else if (data.type == '99') {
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
    tipClsoe() {
      this.tipRes = 2
    },

    /**
     * 缺项前的操作
     */
    beforeQx(data) {
      if (data !== 0) {
        this.missItemFrom.visable = true
        if (!this.missItemFrom.delayDate) {
          this.missItemFrom.delayDate = new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000)
        }
        this.$nextTick(() => {
          this.$refs['missItemFrom'].clearValidate(['delayDate'])
        })
      } else {
        this.missItemFrom.delayDate = ''
        this.qx(data)
      }
    },
    /**
     * 缺项
     */
    qx(type) {
      const action = this.layoutActionList.find(act => {
        return act.name === 'yq'
      })
      type === 0 ? this.$set(action, 'reportName', '缺项') : this.$set(action, 'reportName', '延期')
      this.$refs['electricListenIndex'].setDelayOrMiss(type, this.missItemFrom.delayDate)
    },

    // 确认缺项日期
    confirmDelayDate() {
      this.$refs['missItemFrom'].validate(valid => {
        if (valid) {
          this.qx(1)
          this.missItemFrom.visable = false
        }
      })
    },

    /**
     * 恢复
     */
    hf() {
      // this.electricData = JSON.parse(JSON.stringify(this.electricDataBak))
      // this.$nextTick(() => {
      //       this.$refs['electricListenIndex'].setElectricListenData(this.electricData)
      //     })
      this.$refs['electricListenIndex'].recovery()
      this.resetInstment()
    },
    /**
     * 查看体检流程
     */
    viewProcess() {
      if (!this.electricData.bhkId) return this.$msSystem.message(`当前人员无流程信息`, 'error')
      this.$refs[this.processElectro] && this.$refs[this.processElectro].setOpenProcessShow({ bhkId: this.electricData.bhkId })
    },
    /**
     * 资料
     */
    zl() {
      if (!this.electricData.bhkId) return
      this.$refs[this.remindBhkElectric] && this.$refs[this.remindBhkElectric].setShow(this.electricData.bhkId)
    },
    /**
     * 问诊或资料
     */
    wzOrls(data) {
      if (!this.electricData.empId) return
      this.$refs[this.historyElectric] && this.$refs[this.historyElectric].setShow(data, this.electricData.empId)
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    },
    // 预览打印
    pdfdc(type) {
      // 判断电测听项目是否全为缺项 | 延期
      const res = (this.electricData && this.electricData.tdTjFlwcnt) || null
      if (res && (res.ifMissItem || res.ifDelay)) return this.$msSystem.message(type === 1 ? '无可打印数据' : `无可导出数据`, 'error')
      const dataList = []
      dataList.push({
        filepath: '',
        fileName: `${this.electricData.bhkCode}_${this.electricData.personName}_${this.electricData.deptName}`,
        params: { bhkId: this.electricData.bhkId }
      })
      const printList = {
        reportType: CodeEnum.REPORT_TYPE_29.key,
        api: '/npe/getDctReport-1',
        dataList: dataList
      }
      if (type === 1) {
        this.$refs[this.frprint] && this.$refs[this.frprint].showpreview(printList)
      } else {
        this.$refs[this.frprint] && this.$refs[this.frprint].exportpdf(printList)
      }
    },
    // 切换人员重新连接仪器
    resetInstment() {
      this.$nextTick(() => {
        this.$refs[this.instrumentConnectIndex].customSerial()
      })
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
    // 仪器数据回调
    getInstData(data) {
      this.$nextTick(() => {
        this.$refs['electricListenIndex'].setInstData(data)
      })
    },
    // 仪器关闭连接
    closeConnect() {
      this.$refs['electricListenIndex'].closeInstConnect()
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
    // 重新设置打印机
    resetPrinter() {
      this.$refs.actionIndex.setreportTypeList([CodeEnum.REPORT_TYPE_29.key])
    }
  },
  beforeDestroy() {
    // 还原摄像头store状态
    this.$msLocalStorage.addLocalStorage([{ key: 'IF_CAMERA_OPEN', value: JSON.stringify(0) }])
    bus.$off('receiveDctResult', this.handleAd229Data)
  }
}
</script>

<style lang="less" scoped>
.sampling-index {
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
