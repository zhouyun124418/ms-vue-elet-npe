<template>
  <div class="inspection-hire-index">
    <!-- fastreport 导出pdf并上传-->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit" @connect="connect"></ms-fastreport>
    <div class="inspection-hire-index-tool">
      <action-index
        ref="actionIndex"
        :layoutActionList="layoutActionList"
        @bctj="eventQueryDetail"
        @chal="eventChaL"
        :layoutList="[0, 2]"
        @eventExit="eventExit"
        @bc="eventSave(0)"
        @tj="
          $msSystem.throttle(() => {
            eventSave(1)
          }, 2000)
        "
        @chex="eventBack"
        @plhg="eventQualified"
        @ls="historyBar"
        @cx="eventSearch"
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
    </div>
    <div class="inspection-hire-index-main">
      <div class="inspection-hire-index-main-aside">
        <dept-search-index-10 ref="deptSearchIndex" @eventTableCurrent="eventSelectRow" :deptSearchModule="10" @eventTableMultipleChoice="multipleChoice" :editing="editingMark" @changeLock="changeLock"></dept-search-index-10>
      </div>
      <div class="inspection-hire-index-main-section" @click="$refs.deptSearchIndex.ifTermShow = false">
        <div v-show="selectRow.rid" style="width:100%;height:100%">
          <!-- <ms-scrollbar-y style="height:100%" ref="scrollbarRef"> -->
          <div class="scrollbarRef" style="width:100%;height:100%;overflow-x: hidden;overflow-y: auto;">
            <div class="back-reason-line" v-if="exveRmk">
              <div class="back-reason-line-icon"></div>
              <div>{{ '退回原因：' + exveRmk }}</div>
            </div>
            <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
              <ms-headline class="tool-bar" title="检查结果" slotLayout="left">
                <div class="btn-box" v-show="!isEdit">
                  <div class="btn" @click="recoveryResult">
                    <div class="icon recover"></div>
                    恢复
                  </div>
                  <div class="split-line"></div>
                  <div class="btn" @click="qualifiedResult">
                    <div class="icon qualified"></div>
                    合格
                  </div>
                </div>
              </ms-headline>
              <div class="check-result">
                <el-form-item style="width:100% !important" prop="chkcsion">
                  <el-input class="ms-textarea" style="width:100% !important" maxlength="500" type="textarea" v-model="msForm.chkcsion" placeholder="" :autosize="checkResultSize" :disabled="isEdit"></el-input>
                </el-form-item>
              </div>
              <div class="select-box">
                <el-checkbox-group v-model="msForm.mhkadvType">
                  <el-checkbox class="ms-checkbox" label="1" :disabled="isEdit" border @click.native.prevent="mhkadvTypeClickEvent('1')">合格</el-checkbox>
                  <el-checkbox class="ms-checkbox" label="2" :disabled="isEdit" border @click.native.prevent="mhkadvTypeClickEvent('2')">不合格</el-checkbox>
                  <el-checkbox class="ms-checkbox" label="3" :disabled="isEdit" border @click.native.prevent="mhkadvTypeClickEvent('3')">复检</el-checkbox>
                </el-checkbox-group>
                <el-form-item prop="rhkDate" style="width:220px;margin-left:5px" label="复检日期" v-if="msForm.mhkadvType[0] == 3">
                  <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.rhkDate" format="yyyy-MM-dd" :disabled="isEdit" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noSmallDate($data, 'date')"></el-date-picker>
                </el-form-item>
                <div class="portfolio" style="flex:1;width:0;margin-left:8px;">
                  <el-form-item style="width:100% !important;margin-bottom:0 !important" prop="bhkitmcombiIdList" v-if="msForm.mhkadvType[0] == 3">
                    <ms-complex :innerWidth="exposureWidth" ref="rhkitemcomplexRef" class="ms-complex select-complex-change-style" dataPyxNameFiled="pyxName" dataNameFiled="bhkitmcombiName" placeholder="请选择复检项目" :ifCanSelectAll="false" dataCodeFiled="bhkitmcombiCode" dataUpCodeFiled="upBhkitmcombiCode" @eventConfirm="changeRhkItems" :disabled="isEdit"></ms-complex>
                  </el-form-item>
                </div>
              </div>
              <ms-headline class="tool-bar" title="主检结论" slotLayout="left">
                <div class="btn-box">
                  <div class="btn" @click="eventSelectMhkadv" v-show="!isEdit">
                    <div class="icon select"></div>
                    选择
                  </div>
                </div>
              </ms-headline>
              <div class="check-result">
                <el-form-item style="width:100% !important" prop="mhkadv">
                  <el-input class="ms-textarea" style="width:100% !important" maxlength="500" type="textarea" :disabled="isEdit" v-model="msForm.mhkadv" placeholder="" :autosize="checkResultSize"></el-input>
                </el-form-item>
              </div>
            </el-form>
            <ms-headline class="tool-bar" title="科室结论"></ms-headline>
            <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe :cell-style="cellStyle">
              <template slot="empty">
                <empty-index :type="2"></empty-index>
              </template>
              <el-table-column prop="deptName" width="300" label="体检科室" header-align="center" align="left" show-overflow-tooltip></el-table-column>
              <el-table-column prop="organSummary" label="科室结论" header-align="center" align="left">
                <template slot-scope="scope">
                  <span v-if="scope.row.ifQualified !== undefined && !scope.row.ifQualified" style="color: #ff404f">{{ scope.row.organSummary }}</span>
                  <span v-else>{{ scope.row.organSummary }}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <!-- </ms-scrollbar-y> -->
        </div>
        <div v-show="!selectRow.rid" style="width:100%;height:100%">
          <empty-index style="height: 100% !important;" :type="2"></empty-index>
        </div>
        <!-- <el-dialog custom-class="ms-dialog" title="选择主检结论" width="480px" :visible.sync="visible" :close-on-click-modal="false">
          <div class="common-words-main">
            <el-input class="ms-input ms-input-append-button" @keyup.enter.native="searchWordsByKey" style="width: 449px!important;margin: 11px 12px" v-model.trim="searchInput" placeholder="关键词检索" clearable>
              <el-button slot="append" icon="el-icon-search" @click="searchWordsByKey"></el-button>
            </el-input>
            <el-table ref="multipleTable" class="ms-table" style="width: 100%;" row-key="rid" height="300px" :data="wordsShowList" border stripe @selection-change="commonWordsChange">
              <el-table-column type="selection" width="50" :reserve-selection="true"></el-table-column>
              <el-table-column prop="mhkadv" label="主检结论" header-align="center" :resizable="false" align="left"></el-table-column>
              <template slot="empty">
                <empty-index v-if="wordsShowList.length === 0" style="height: 200px !important;" :type="2"></empty-index>
              </template>
            </el-table>
          </div>
          <span slot="footer" class="dialog-footer">
            <el-button class="ms-button ms-button-secondary-28" @click="visible = false">取消</el-button>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="comfirmWords">确认</el-button>
          </span>
        </el-dialog> -->
        <!-- 批量处理弹窗 -->
        <el-dialog class="dialog" custom-class="ms-dialog" title="批量合格" width="530px" :visible.sync="itemVisible" :close-on-click-modal="false" @close="itemVisibleClose" v-el-drag>
          <div class="batch-submit-waiting">
            <div>
              <img v-if="progressType == 0" src="@/assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
              <img v-if="progressType == 1" src="@/assets/images/dept_exam/img_finish.svg" width="50" height="50" />
            </div>
            <div v-if="progressType == 0">处理中 ({{ progressIndex }}/{{ checkDataSize }}) …</div>
            <div v-if="progressType == 1">批量合格处理成功 ({{ progressSuccessNum }}/{{ checkDataSize }})</div>
            <div>
              <el-progress :percentage="percentage" :stroke-width="10" :show-text="false"></el-progress>
              <el-button v-if="progressType == 1" class="ms-button ms-button-secondary-28" @click="closeBatchSubmitDialog">关闭</el-button>
            </div>
          </div>
        </el-dialog>
        <!-- 问诊、历史问诊弹出框-->
        <history-index :ref="historyHire" :isShowTabTwo="isShowTabTwo" :isShowTabOne="isShowTabOne"></history-index>
      </div>
    </div>
    <delete-fail :selectRowList="checkedArr" ref="deleteFailRef"></delete-fail>
    <!--选择处理建议常用语弹出框-->
    <proposal-index ref="proposalIndex" title="主检结论" @comfirmWords="comfirmWords"></proposal-index>
    <!-- 体检详情 -->
    <info-detail-index ref="infoDetailRef" :select-row="selectRow" :onlyInfo="true"></info-detail-index>
    <!-- 主检撤销保留主检日期弹框提示 -->
    <revoke-index ref="revokHireRef" @confirm="revokeConfirm"></revoke-index>
    <ChaDialog ref="chaDialogRef" :isShowState="false"></ChaDialog>
  </div>
</template>

<script>
import DeleteFail from './components/DeleteFail.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import Tool from './js/tool'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import ProposalIndex from '../components/proposal/Index.vue'
import InfoDetailIndex from '@/views/statis/condition/components/InfoDetailIndex'
import RevokeIndex from '../components/revoke/Index'
import ChaDialog from '@/views/management/medical/components/ChaDialog.vue'

export default {
  name: 'InspectionHireIndex',
  components: { DeleteFail, HistoryIndex, ProposalIndex, InfoDetailIndex, RevokeIndex, ChaDialog },
  data() {
    return {
      menuCode: 'f75559e66277c831',
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'plhg', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'bctj', disabled: true },
        { name: 'chal', disabled: false }
      ],
      api: this.$store.state.api,
      file: this.$store.state.file,
      msFastreport: 'hire' + this.$msSystem.uuid(),
      historyHire: 'historyHire' + this.$msSystem.uuid(),
      isEdit: false, //false为可输入
      exposureWidth: 0,
      selectRow: {},
      isShowTabTwo: true,
      isShowTabOne: false,
      msForm: {
        rid: '', //主键id
        chkcsion: '', //科室结果
        mhkadvType: ['1'], //主检结论
        mhkadv: '', //主检结论描述
        bhkitmcombiIdList: [], //复检币选
        rhkDate: '' //必传
      },
      flwcntConcDetailList: [],
      rules: {
        chkcsion: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ],
        mhkadv: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ],
        bhkitmcombiIdList: [
          {
            type: 'array',
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择')
            },
            trigger: ['change', 'blur']
          }
        ],
        rhkDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      checkResultSize: {
        minRows: 4
      },
      dataList: [],
      zgList: [], //招工模板
      cyList: [], //从业模板
      flList: [], //福利模板
      normalList: [], //通用模板
      visible: false,
      searchInput: '',
      wordsShowList: [], //显示得主检结论列表
      wordsList: [],
      multipleSelection: [], //选择得主检结论列表
      itemVisible: false,
      percentage: 0,
      progressType: 0,
      checkDataSize: 0,
      checkedArr: [],
      progressIndex: 0,
      progressSuccessNum: 0,
      // 判断前端人员主检查数据是否发生改变标记
      editingMark: false,
      // 是否开启监听标记
      ifWatchMark: false,
      // 旧数据
      oldDataText: '',
      date: new Date(),
      oldData: null,
      exveRmk: '',
      ifConnect: false,
      ifBatch: false,
      exportPdfList: [],
      dgnrecprarhkBadList: [],
      remindMessList: [],
      cyQualDescription: '',
      zgQualDescription: ''
    }
  },
  created() {
    // 获取从业、招工 主检结论描述 合格
    this.$msApiCache.parameterCacheValue(this, CodeEnum.CY_QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
      this.cyQualDescription = parameterValue
    })
    this.$msApiCache.parameterCacheValue(this, CodeEnum.ZG_QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
      this.zgQualDescription = parameterValue
    })
  },
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName('portfolio'), this.portfolioWidth)
    this.getDgnrecpraList()
    window['eventTabsWillRemove'] = this.eventExit
  },
  computed: {
    picDisabled() {
      return this.selectRow?.rid == undefined
    }
  },
  watch: {
    msForm: {
      handler(newV) {
        if (this.ifWatchMark) {
          this.editingMark = this.$msSm.md5(JSON.stringify(newV)) !== this.oldDataText
        }
        this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
      },
      deep: true
    },
    layoutActionList: {
      handler(newV) {
        this.layoutActionList.map((item, index) => {
          if (item.name == 'chal') {
            item.disabled = false
          }
        })
      },
      deep: true
    }
  },
  methods: {
    eventChaL() {
      this.$refs.chaDialogRef.dialogVisible = true
    },
    changeLock(dgnLock, comTag) {
      // 被锁定的 所有的按钮可以不能点击
      Tool.actionButtonDisabled(this, comTag, dgnLock)
      // if (!val.rid) {
      //   this.setLayoutActionList({ tj: true, bc: true, chex: true, plhg: true, ls: true })
      //   return
      // }

      // if (val.dgnComTag === CodeEnum.DGN_DZJ.key) {
      //   this.setLayoutActionList({ tj: false, bc: false, chex: true, ls: false })
      //   this.isEdit = false
      // } else {
      //   this.setLayoutActionList({ tj: true, bc: true, ls: false })
      //   this.isEdit = true
      // }
      // if (val.dgnLock !== undefined && val.dgnLock !== null && val.dgnLock) {
      //   this.setLayoutActionList({ tj: true, bc: true, chex: true, ls: true })
      //   this.isEdit = true
      // }
      //this.changeButtonDisabled(comTag, dgnLock)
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
    // 主检结束生成pdf上传
    async callbackCommit(operate, reportName, uploadUrl) {
      Tool.uploadPdfFile(this, uploadUrl)
    },
    // 判断服务是否连接成功
    connect(connect) {
      if (connect && !this.ifConnect && !this.ifBatch) return this.submit(1)
      if (connect && !this.ifConnect && this.ifBatch) return this.batchSubmit()
    },
    eventSearch() {
      setTimeout(() => {
        this.$refs.deptSearchIndex && this.$refs.deptSearchIndex.getListByTab()
      })
    },
    // setLayoutActionList(obj) {
    //   console.log(obj, '---', this.selectRow?.rid)
    //   Object.keys(obj).forEach(it => {
    //     this.layoutActionList.find(item => item.name == it).disabled = obj[it]
    //   })
    //   if (this.selectRow?.rid) {
    //     this.layoutActionList.forEach(item => {
    //       if (item.name == 'bctj') {
    //         item.disabled = false
    //       }
    //     })
    //   }
    // },
    multipleChoice(rowList) {
      // if (!rowList || rowList.length === 0) {
      //   this.setLayoutActionList({ chex: true, plhg: true })
      // } else {
      //   if (this.$refs.deptSearchIndex.deptSearchState == 4) {
      //     this.setLayoutActionList({ plhg: true, chex: false })
      //   } else {
      //     this.setLayoutActionList({ plhg: false, chex: true })
      //   }
      //   // this.setLayoutActionList({ chex: false })
      // }
      this.checkedArr = rowList
      // 批量撤销、合格
      Tool.actionBtnPl(this)
    },
    /**
     * 顶部历史记录弹框
     */
    historyBar() {
      if (!this.selectRow.fkByEmpId.rid) return
      this.$refs[this.historyHire] && this.$refs[this.historyHire].setShow(1, this.selectRow.fkByEmpId.rid)
    },
    //保存、修改操作
    eventSave(type) {
      // 保存
      if (!type) return this.submit(type)
      this.$refs.msForm.validate(val => {
        // 提交
        if (val) {
          this.ifConnect = false
          this.ifBatch = false
          this.submit(1)
          // this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
        }
      })
    },
    // 提交、保存
    submit(ifSubmit) {
      this.$store.commit('ROUTER_LOADING', true)
      this.ifBatch = false
      this.exportPdfList = []
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyPracticeDgn-1',
        {
          rid: this.selectRow.dgnId,
          chkcsion: this.msForm.chkcsion,
          mhkadvType: this.msForm.mhkadvType[0],
          mhkadv: this.msForm.mhkadv,
          bhkitmcombiIdList: this.msForm.bhkitmcombiIdList,
          rhkDate: this.msForm.rhkDate,
          ifSubmit: ifSubmit
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          // 提交
          if (ifSubmit !== 0) {
            this.$msSystem.message('提交成功', 'success')
            this.editingMark = false
            this.$refs['deptSearchIndex'].refreshTable()
            // this.refresh()
            // Tool.refreshLeftList(this)
            // const res = data.reportList && data.reportList[0]
            // this.exportPdfList.push(res)
            // this.ifConnect = true
            // // 调用fastreport插件生成pdf文件
            // Tools.exportFastreportPdf(this, this.msFastreport, res)
          }
          // 保存
          if (!ifSubmit) {
            this.$msSystem.message('保存成功', 'success')
            this.cacheOldFormData()
            this.$nextTick(() => {
              this.$refs.msForm.clearValidate()
            })
          }
        }
      )
    },

    //撤销
    eventBack() {
      this.$refs.revokHireRef.setShow()
    },
    // 确认撤销(保留主检日期)
    revokeConfirm(type) {
      const arr = this.checkedArr.map(it => it.dgnId)
      this.$refs.deleteFailRef.type = type
      this.$refs.deleteFailRef.sourceRidList = JSON.parse(JSON.stringify(arr))
      this.$refs.deleteFailRef.combVisible = true
    },
    //批量合格
    eventQualified() {
      this.ifBatch = true
      this.ifConnect = false
      this.batchSubmit()
      // this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
    },
    batchSubmit() {
      // 弹框数据初始化
      this.itemVisibleClose()
      this.itemVisible = true
      this.ifBatch = true
      this.checkDataSize = this.checkedArr.length
      if (this.progressIndex < this.checkDataSize) {
        this.request()
      }
    },
    //递归请求
    async request() {
      await this.$msSystem.get(
        this.api + '/npe/batchDealPracticeDgn-1',
        {
          rid: this.checkedArr[this.progressIndex].dgnId
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            this.$msSystem.message(res.mess, 'error')
            // 获取进度条
            Tool.getProgress(this)
            return
          }
          if (res.ifSuccess) {
            // const data = res.reportList && res.reportList[0]
            // this.exportPdfList.push(data)
            // // 调用fastreport插件生成pdf文件
            // Tools.exportFastreportPdf(this, this.msFastreport, data)
            this.progressSuccessNum += 1
            // 获取进度条
            Tool.getProgress(this)
            if (this.progressIndex < this.checkDataSize) return this.request()
          }
        }
      )
    },

    //弹窗关闭
    itemVisibleClose() {
      this.percentage = 0
      this.progressType = 0
      this.progressIndex = 0
      this.progressSuccessNum = 0
      this.ifBatch = false
      this.exportPdfList = []
    },
    //复检项目组件自适应
    portfolioWidth(offsetWidth, offsetHeight) {
      this.exposureWidth = offsetWidth
    },
    //招工从业福利主检结论模板
    getDgnrecpraList() {
      this.$msSystem.get(
        this.api + '/npe/findParameterDgnrecpraList-1',
        {
          peTypeStr: [CodeEnum.PE_HIRE.key, CodeEnum.PE_EMPLOYED.key, CodeEnum.PE_WELFARE.key].join(',') // 招工、从业、福利
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.zgList = res.parameterDgnrecpraList.filter(item => item.mhktpe == CodeEnum.PE_HIRE.key)
          this.cyList = res.parameterDgnrecpraList.filter(item => item.mhktpe == CodeEnum.PE_EMPLOYED.key)
          this.flList = res.parameterDgnrecpraList.filter(item => item.mhktpe == CodeEnum.PE_WELFARE.key)
          this.normalList = res.parameterDgnrecpraList.filter(item => item.mhktpe == CodeEnum.MAININSPECTION_TYPE_CURRENCY.key)
        }
      )
    },
    //获取复检项目列表
    getBhkitmAndChgitmList(arr) {
      Tool.bhkitmAndChgitmList(this, data => {
        this.$refs.rhkitemcomplexRef && this.$refs.rhkitemcomplexRef.setLinearDataList(data)
        if (arr) {
          this.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList(arr)
        } else {
          this.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList(this.dgnrecprarhkBadList)
          this.changeRhkItems()
        }
      })
    },
    //复检项目选中
    changeRhkItems() {
      const res = this.$refs.rhkitemcomplexRef.getCheckDataList()
      this.msForm.bhkitmcombiIdList = res.length > 0 ? res.map(item => item.rid) : []
    },

    //主检结论---合格不合格
    mhkadvTypeClickEvent(val) {
      if (this.isEdit) {
        return
      }
      if (val == 3) {
        this.$nextTick(() => {
          this.getBhkitmAndChgitmList()
        })
        this.msForm.rhkDate = this.$msSystem.formatDate(new Date().setDate(new Date().getDate() + 7), 'YYYY-MM-DD')

        // this.$nextTick(() => {
        //   this.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList(this.dgnrecprarhkBadList)
        //   this.changeRhkItems()
        // })
      }
      if (val != 1) {
        this.msForm.mhkadv = ''
      } else {
        const str = this.getMhkadv()
        this.msForm.mhkadv = str
      }
      this.msForm.mhkadvType = [val]
    },
    //从业、招工主检详情
    getPracticeDgn() {
      this.ifWatchMark = false
      this.msForm = {
        rid: '', //主键id
        chkcsion: '', //科室结果
        mhkadvType: ['1'], //主检结论
        mhkadv: '', //主检结论描述
        bhkitmcombiIdList: [], //复检币选
        rhkDate: '',
        comTag: ''
      }
      Tool.actionButtonDisabled(this, this.msForm.comTag, null)
      if (!this.selectRow?.dgnId) {
        Tool.actionButtonDisabled(this, null, true)
        return
      }
      this.layoutActionList.forEach(item => {
        if (item.name == 'bctj') {
          item.disabled = false
        }
      })
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getPracticeDgn-1', { rid: this.selectRow.dgnId }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.dataList = res.flwcntConcDetail ? res.flwcntConcDetail : []
        this.remindMessList = res.remindMessList || []
        this.$refs.actionIndex.setMessageList(this.remindMessList, false)
        const resDgn = res.dgn
        this.exveRmk = resDgn.exveRmk ? resDgn.exveRmk : ''
        this.flwcntConcDetailList = resDgn.flwcntConcDetailList //检查结果列表
        if (this.selectRow.dgnComTag !== 1 && this.selectRow.dgnComTag !== 4) {
          return this.handlerMainConclusion(resDgn, true)
        }
        if (!res.ifRefresh) return this.handlerMainConclusion(resDgn, true)
        this.$msSystem
          .windowTop()
          .vm.$confirm('该人员科室结果已更新，是否更新主检内容？', '信息提示', {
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
            this.handlerMainConclusion(resDgn, false)
          })
          .catch(() => {
            this.handlerMainConclusion(resDgn, true)
          })
      })
    },

    handlerMainConclusion(resDgn, flag) {
      if (flag) {
        if (resDgn.chkcsion) {
          this.msForm.chkcsion = resDgn.chkcsion
        } else {
          this.generateDeptResults()
        }
        if (resDgn.mhkadvType !== undefined) {
          this.msForm.mhkadvType = [resDgn.mhkadvType + '']
          this.msForm.mhkadv = resDgn.mhkadv ? resDgn.mhkadv : ''
        } else {
          this.msForm.mhkadvType = [this.$refs.deptSearchIndex.deptSearchState]
        }
        if (this.msForm.mhkadvType[0] == 1 && this.msForm.mhkadv == '') {
          //主检结论去模板查询
          const str = this.getMhkadv()
          this.msForm.mhkadv = str
        }
        this.dgnrecprarhkBadList = resDgn.bhkcombiCodeList || []
        if (this.msForm.mhkadvType[0] == 3) {
          this.msForm.rhkDate = resDgn.rhkDate ? resDgn.rhkDate : ''

          if (resDgn.dgnrecprarhkList && resDgn.dgnrecprarhkList.length > 0) {
            this.msForm.bhkitmcombiIdList = resDgn.dgnrecprarhkList.map(item => item.bhkitmcombiId)
            const codeList = resDgn.dgnrecprarhkList.map(item => item.bhkitmcombiCode)
            // this.$nextTick(() => {
            //   this.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList(codeList)
            // })
            this.$nextTick(() => {
              this.getBhkitmAndChgitmList(codeList)
            })
          } else {
            this.getBhkitmAndChgitmList()
            // this.$nextTick(() => {
            //   this.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList(this.dgnrecprarhkBadList)
            //   this.changeRhkItems()
            // })
          }
        }
      } else {
        this.generateDeptResults()
        this.msForm.mhkadvType = [this.$refs.deptSearchIndex.deptSearchState]
        if (this.msForm.mhkadvType[0] == 1 && this.msForm.mhkadv == '') {
          //主检结论去模板查询
          const str = this.getMhkadv()
          this.msForm.mhkadv = str
        }
      }
      // 操作栏按钮控制
      Tool.actionButtonDisabled(this, resDgn.comTag, this.selectRow.dgnLock)
    },

    //查询默认模板
    getMhkadv() {
      let str = ''
      let obj = null
      switch (this.selectRow.peType) {
        case 1:
          obj = this.cyList.find(ite => ite.mhkadvType == 1)
          str = obj !== undefined ? obj.mhkadv : ''
          break
        case 2:
          obj = this.zgList.find(ite => ite.mhkadvType == 1)
          str = obj !== undefined ? obj.mhkadv : ''
          break
        case 3:
          obj = this.flList.find(ite => ite.mhkadvType == 1)
          str = obj !== undefined ? obj.mhkadv : ''
          break
      }
      if (!str) {
        obj = this.normalList.find(ite => ite.mhkadvType == 1)
        str = obj !== undefined ? obj.mhkadv : ''
      }
      return str
    },
    //检查结果恢复
    async recoveryResult() {
      if (this.msForm.chkcsion) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('已填写检查结果，是否确定覆盖？', '信息提示', {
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
          .catch(err => err)
        if (res !== 'confirm') {
          return
        }
      }
      this.generateDeptResults(true)
    },
    /**
     * @param reback 是否恢复操作
     */
    generateDeptResults(reback = false) {
      if (this.flwcntConcDetailList && this.flwcntConcDetailList.length > 0) {
        this.msForm.chkcsion = ''
        let chkcsion = ''
        this.flwcntConcDetailList.forEach(conc => {
          chkcsion += '【' + conc.deptName + '】：' + conc.organSummary.replaceAll('\n', '；') + '\r\n'
        })
        const params = this.selectRow.peType == CodeEnum.PE_EMPLOYED.key ? CodeEnum.CY_QUALIFIED_FALSE_DEPT_CONCLUSION.key : CodeEnum.ZG_QUALIFIED_FALSE_DEPT_CONCLUSION.key
        this.$msApiCache.parameterCacheValue(this, params, parameterValue => {
          chkcsion += parameterValue
          this.msForm.chkcsion = chkcsion
          if (!reback) this.cacheOldFormData()
        })
      } else {
        const params = this.selectRow.peType == CodeEnum.PE_EMPLOYED.key ? CodeEnum.CY_QUALIFIED_DEPT_CONCLUSION.key : CodeEnum.ZG_QUALIFIED_DEPT_CONCLUSION.key
        this.$msApiCache.parameterCacheValue(this, params, parameterValue => {
          this.msForm.chkcsion = parameterValue
          if (!reback) this.cacheOldFormData()
        })
      }
      this.$refs.msForm.clearValidate(['chkcsion'])
    },
    //检查结果合格
    qualifiedResult() {
      if (this.msForm.chkcsion) {
        const res = this.$msSystem
          .windowTop()
          .vm.$confirm('已填写检查结果，是否确定覆盖？', '信息提示', {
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
            this.msForm.chkcsion = this.selectRow.peType == CodeEnum.PE_EMPLOYED.key ? this.cyQualDescription : this.zgQualDescription
          })
          .catch(err => err)
        if (res !== 'confirm') {
          return
        }
      }
      this.$refs.msForm.clearValidate(['chkcsion'])
    },

    //修改指定单元格样式
    cellStyle({ row }) {
      // if (row.ifFollow) {
      //   return { background: 'rgba(255, 235, 240, 1) !important', color: '#ff404f' }
      // }
      if (row.ifFollow) {
        return 'background:rgb(249,193,206) !important;'
      }
    },
    //选中行
    eventSelectRow(row) {
      this.selectRow = row ? JSON.parse(JSON.stringify(row)) : {}
      this.ifWatchMark = false
      this.getPracticeDgn()
    },
    //选择主检结论
    eventSelectMhkadv() {
      switch (this.selectRow.peType) {
        case 1:
          this.wordsList = this.cyList
          break
        case 2:
          this.wordsList = this.zgList
          break
        case 3:
          this.wordsList = this.flList
          break
      }
      this.wordsList = this.wordsList.concat(this.normalList)
      // this.visible = true
      this.$refs.proposalIndex && this.$refs.proposalIndex.setShowDialog(this.wordsList)
    },
    //主检结论搜索
    searchWordsByKey() {
      const wordsShowList = []
      const wordsList = this.wordsList
      if (wordsList) {
        wordsList.forEach(word => {
          if (word.mhkadv.indexOf(this.searchInput) !== -1) {
            wordsShowList.push(word)
          }
        })
      }
      this.wordsShowList = wordsShowList
    },
    //选择主检结论
    commonWordsChange(val) {
      this.multipleSelection = val
    },
    //主检结论弹窗确认
    /**
     * 常用语表选择
     */
    comfirmWords(param) {
      let flag = false
      if (this.msForm.mhkadvType[0] == 3) {
        flag = true
      }
      if (param.length === 0) return
      //这边要根据结论判断合格、不合格、复检类型
      const multipleSelection = param
      const wordsArr = []
      if (multipleSelection) {
        for (let i = 0; i < multipleSelection.length; i++) {
          if (this.msForm.mhkadv.indexOf(multipleSelection[i].mhkadv) !== -1) {
            continue
          }
          wordsArr.push(multipleSelection[i].mhkadv)
        }
      }
      if (wordsArr.length !== 0) {
        const words = wordsArr.join('\r\n')
        if (this.msForm.mhkadv !== '') {
          this.msForm.mhkadv = this.msForm.mhkadv + '\r\n' + words
        } else {
          this.msForm.mhkadv = words
        }
      }

      const mhkadvTypeArr = multipleSelection.map(it => it.mhkadvType)
      if (mhkadvTypeArr.length == 1) {
        this.msForm.mhkadvType = [mhkadvTypeArr[0] + '']
      } else {
        if (mhkadvTypeArr.includes(1)) {
          this.msForm.mhkadvType = ['1']
        }
        if (mhkadvTypeArr.includes(2)) {
          this.msForm.mhkadvType = ['2']
        }
        if (mhkadvTypeArr.includes(3)) {
          this.msForm.mhkadvType = ['3']
        }
      }
      this.$nextTick(() => {
        if (this.msForm.mhkadvType[0] == 3 && !flag) {
          this.getBhkitmAndChgitmList()
          this.msForm.rhkDate = this.$msSystem.formatDate(new Date().setDate(new Date().getDate() + 7), 'YYYY-MM-DD')
        }
        this.$refs.msForm.clearValidate(['mhkadv'])
      })
    },
    /**
     * 缓存历史数据
     */
    cacheOldFormData() {
      this.oldDataText = this.$msSm.md5(JSON.stringify({ ...this.msForm }))
      this.editingMark = false
      this.setClearTime()
      this.time = setTimeout(() => {
        this.ifWatchMark = true
      }, 0)
    },
    setClearTime() {
      if (this.time) {
        clearTimeout(this.time)
        this.time = null
      }
    },
    //批量合格弹窗关闭
    closeBatchSubmitDialog() {
      this.itemVisible = false
      this.refresh()
      // this.$refs.deptSearchIndex.setSearch(1, true)
    },
    eventExit() {
      if (this.editingMark) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('当前人员未提交，请确认是否关闭', '信息提示', {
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
    refresh() {
      this.msForm.comTag = CodeEnum.DGN_DZJ.key
      // 操作栏按钮处理
      Tool.actionButtonDisabled(this, CodeEnum.DGN_DZJ.key)
      // 刷新左侧列表数据
      Tool.refreshLeftList(this)
      this.$refs.deptSearchIndex.getListByTab()
    }
  },
  beforeDestroy() {
    this.setClearTime()
  }
}
</script>

<style lang="less" scoped>
.inspection-hire-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    height: 0;
    &-aside {
      height: calc(100% + 54px) !important;
    }
    &-section {
      flex: 1;
      width: 0;
      height: 100%;
      border-left: 1px solid #c6cfde;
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
      .batch-submit-waiting {
        width: 100%;
        height: 205px;
        padding: 16px;
        > div {
          width: 100%;
          margin-bottom: 12px;
          font-size: 14px;
          font-weight: bold;
          text-align: center;
          user-select: none;
        }
        .error-mess {
          color: #ff404f;
        }
        > div:last-child {
          width: 315px;
          margin: auto;
          margin-top: 23px;
          /deep/ .el-progress-bar__inner {
            background: linear-gradient(270deg, rgba(39, 183, 158, 1) 0%, rgba(65, 182, 120, 1) 100%);
          }
          > button {
            position: absolute;
            bottom: 16px;
            left: 50%;
            transform: translateX(-50%);
          }
        }
      }
      .tool-bar {
        .btn-box {
          display: flex;
          align-items: center;
          margin-left: 15px;
          .btn {
            display: flex;
            align-items: center;
            font-size: 12px;
            cursor: pointer;
            .icon {
              width: 12px;
              height: 12px;
              margin-right: 3px;
              &.recover {
                background: url('../../../assets/ico/ic_recovery.svg') center center no-repeat;
              }
              &.qualified {
                background: url('../../../assets/ico/ic_qualified.svg') center center no-repeat;
              }
              &.select {
                background: url('../../../assets/ico/ic_choice.svg') center center no-repeat;
              }
            }
          }
          .split-line {
            width: 2px;
            height: 12px;
            margin: 0 6px;
            background: #c6cfde;
          }
        }
      }
      /deep/ .ms-table {
        .el-table__body tr td {
          // border-bottom: 1px solid #c6cfde !important;
        }
      }
      .check-result {
        padding: 8px 14px 0;
        border-bottom: 1px solid #c6cfde;
      }
      .select-box {
        display: flex;
        padding: 8px 14px;
        border-bottom: 1px solid rgba(198, 207, 222, 1);
        /deep/ .ms-checkbox.is-bordered .el-checkbox__input > .el-checkbox__inner {
          border-color: rgba(38, 131, 235, 1) !important;
        }
        /deep/ .is-checked {
          .el-checkbox__inner {
            background: rgba(38, 131, 235, 1) !important;
          }
        }
        /deep/ .ms-checkbox.is-bordered.is-disabled .el-checkbox__input.is-checked > .el-checkbox__inner {
          background: rgba(38, 131, 235, 1) !important;
        }
      }
    }
  }
}
/deep/ .btn-group {
  align-items: center !important;
}
.is-disabled {
  // opacity: 0.5;
}
</style>
