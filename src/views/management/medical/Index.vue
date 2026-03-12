<template>
  <div class="management-medical-index">
    <action-index
      ref="actionIndexRef"
      :layoutActionList="layoutActionList"
      @cx="cx"
      @plchax="eventBatchSearch"
      @chal="eventChaL"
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
      @xndy="virtualPrint"
      @dyrz="eventPrint"
      @eventExit="eventExit"
      @resetPrinter="resetPrinter"
    ></action-index>
    <!-- 身份证自动读卡 -->
    <ms-ipc style="height:170px!important" :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
    <div class="management-medical-index-content">
      <!-- 左侧信息 -->
      <div class="management-medical-index-content-left">
        <ms-headline title="检索条件" class="ms-headline"></ms-headline>
        <medical-searchconditions-index ref="medicalSearchconditionsIndex" @eventSearch="eventSearch" :selectTypeList="selectTypeList"></medical-searchconditions-index>
        <ms-headline title="待打印" class="ms-headline"></ms-headline>
        <medical-waitprint-index ref="waitPrintIndexRef" :selectTypeList="selectTypeList"></medical-waitprint-index>
      </div>
      <!-- 右侧信息 -->
      <div class="management-medical-index-content-right">
        <ms-headline title="检索结果" class="ms-headline" slotLayout="right">
          <div class="print-setting">
            <el-checkbox class="ms-checkbox" style="margin-left:10px" v-model="selectcurrentpage">全选当前页</el-checkbox>
            <div style="display:flex;align-items: center;">
              <span style="margin-left:10px">打印份数</span>
              <el-input-number size="mini" v-model="num" :min="1" :max="10" @keydown.native="eventKeyDown"></el-input-number>
              <span style="margin-left:20px">打印模板</span>
              <el-select class="ms-select model-select" popper-class="ms-select-popper" :disabled="isDisabled" v-model="printModel" placeholder="请选择" clearable>
                <el-option v-for="item in selectModeList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
              </el-select>
            </div>
          </div>
        </ms-headline>
        <medical-searchresult-index :selectcurrentpage.sync="selectcurrentpage" ref="medicalSearchresultIndex" @eventChecked="eventChecked" @changeRow="cunrentChangeRow"></medical-searchresult-index>
      </div>
    </div>
    <FailDialog ref="failDialogRef" @refresh="refresh"></FailDialog>
    <ChaDialog ref="chaDialogRef"></ChaDialog>
    <print-log ref="printDialogRef"></print-log>
    <!-- fastreport流转单、模板设计 -->
    <frprint :ref="frprint" @returnPrintType="btnCallback" @getDataSetName="getDataSetName" @getDataSetNameError="getDataSetNameError" :num="num"></frprint>
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 模板设计-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
    <el-dialog custom-class="ms-dialog" title="选择打印模板" width="360px" :visible.sync="tipDialogVisible" :close-on-click-modal="false" v-el-drag top="5vh">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="tipForm" :rules="rules" label-position="right" @submit.native.prevent style="max-width: 650px; padding: 20px 12px 8px;">
        <el-form-item label-width="65px" label="打印模板" prop="printModel">
          <el-select class="ms-select" style="width: 250px !important;" popper-class="ms-select-popper" v-model="tipForm.printModel" placeholder="请选择" clearable>
            <el-option v-for="item in tipPrintList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="tipDialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="tipConfirm">确认</el-button>
      </div>
    </el-dialog>
    <!-- 批量查询 -->
    <batch-query-condition ref="batchQueryConditionRef" @eventSearch="eventAllSearch"></batch-query-condition>
    <!-- 进度条 -->
    <el-dialog custom-class="ms-dialog" title="体检报告pdf导出" width="500px" :visible.sync="progressVisible" v-if="refresh" :close-on-click-modal="false" @closed="cancel">
      <ms-scrollbar-y ref="msScrollbarY" style="width: 100%;height: calc(100% - 34px)">
        <div class="management-progress-index-content">
          <div :class="imageReviewClass">
            <img :src="imageReview" alt="" />
          </div>
          <div class="management-progress-index-content-info" v-if="progressNum === totalNum">体检报告导出成功 ({{ progressNum }}/{{ totalNum }})</div>
          <div class="management-progress-index-content-info" v-if="progressNum < totalNum">{{ promptInfo }} ({{ progressNum }}/{{ totalNum }})</div>
          <el-progress v-if="!success && !isError" class="ms-el-progress" color="#31b78f" :show-text="false" :stroke-width="10" :percentage="percent" status="success"></el-progress>
        </div>
      </ms-scrollbar-y>
    </el-dialog>
  </div>
</template>

<script>
import tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import FailDialog from '@/views/management/medical/components/FailDialog'
import MedicalSearchconditionsIndex from './components/searchconditions/index'
import MedicalWaitprintIndex from './components/waitprint/index'
import MedicalSearchresultIndex from './components/searchresult/index'
import ChaDialog from '@/views/management/medical/components/ChaDialog.vue'
import BatchQueryCondition from '@/views/medical/registration/management/components/batchQueryCondition/Index'
import BigNumber from 'bignumber.js'
import PrintLog from './components/PrintLog.vue'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
export default {
  name: 'ManagementMedicalIndex',
  components: {
    MedicalSearchconditionsIndex,
    MedicalWaitprintIndex,
    MedicalSearchresultIndex,
    FailDialog,
    ChaDialog,
    BatchQueryCondition,
    PrintLog
  },
  data() {
    return {
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: 'b748663818962e2d',
      setSearchData: {},
      printModel: '',
      modeList: [],
      selectModeList: [],
      checkList: [],
      selectRow: {},
      isDisabled: false,
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      frprint: 'frprint' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      templateData: {},
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'plchax', disabled: false },
        { name: 'dk', disabled: false },
        { name: 'dy', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'pdfdc', disabled: true },
        { name: 'qddc', disabled: true, btncode: '587c6875080b8521' },
        { name: 'chex', disabled: true },
        { name: 'mbpz', disabled: true },
        { name: 'chal', disabled: false },
        { name: 'xndy', chineseaname: '虚拟打印', ico: require('@/assets/ico/ic_dayin.png'), disabled: true, istwinkle: false, btncode: '' },
        { name: 'dyrz', chineseaname: '打印日志', ico: require('@/assets/ico/ic_rizhi.png'), disabled: false, istwinkle: false, btncode: '' }
      ],
      ifPrint: 'false', //用于判断是否是已打印状态
      selectTypeList: [],
      idc: '',
      selectcurrentpage: false,
      // chooseType: 0,
      num: 1,
      printType: 1,
      tipDialogVisible: false,
      tipForm: {
        printModel: ''
      },
      rules: {
        printModel: [{ required: true, message: '选择打印模板', trigger: ['change', 'blur'] }]
      },
      endPrintModel: '',
      type: 0,
      totalNum: 1,
      progressNum: 0,
      printer: [],
      isError: false,
      progressIndex: 0,
      progressVisible: false,
      publishVisible: false,
      submitList: [],
      ifClose: false
    }
  },
  created() {},
  watch: {
    checkList: {
      handler(newList) {
        if (newList.length === 0) {
          this.layoutActionList.forEach(el => {
            if (el.name !== 'cx' && el.name !== 'plchax' && el.name !== 'mbpz' && el.name !== 'dk' && el.name !== 'chal' && el.name !== 'dyrz') {
              this.$set(el, 'disabled', true)
            }
          })
          this.printModel = ''
          this.isDisabled = true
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
        //单选
        if (newList.length === 1) {
          const selectObj = newList[0]
          //单选是不是复检(职业 和 放射 和 招工有复检模版)
          if (selectObj.ifRecheck) {
            if (selectObj.peType == CodeEnum.PE_RADIATION.key || selectObj.peType == CodeEnum.PE_PROFESSIONAL.key || selectObj.peType == CodeEnum.PE_HIRE.key) {
              this.selectModeList = this.modeList.filter(item => {
                return item.ifRecheck == selectObj.ifRecheck && item.peType == selectObj.peType
              })
            } else {
              this.selectModeList = this.modeList.filter(item => {
                return item.peType == selectObj.peType
              })
            }

            this.isDisabled = false
            if (this.printModel === '默认模板' || this.selectModeList.findIndex(it => it.rid == this.printModel) == -1) {
              this.printModel = this.selectModeList.find(item => {
                return item.ifDefault
              })?.rid
            }
          } else {
            this.selectModeList = this.modeList.filter(item => {
              if (selectObj.peType === item.peType && !item.ifRecheck) {
                return item
              }
            })
            // 判断选择的数据是否是职业+放射混合体检，如果是就把混合模板也放进去
            if (selectObj?.peTypeList?.includes(CodeEnum.PE_PROFESSIONAL.key) && selectObj?.peTypeList?.includes(CodeEnum.PE_RADIATION.key)) {
              this.selectModeList = [...this.selectModeList, ...this.modeList.filter(item => item.reportType == 44)]
            }

            this.isDisabled = false
            if (this.printModel === '默认模板' || this.selectModeList.findIndex(it => it.rid == this.printModel) == -1) {
              this.printModel = this.selectModeList.find(item => {
                return item.ifDefault
              })?.rid
            }
          }
        } else {
          let peTypeArr = newList.map(e => e.peType)
          peTypeArr = [...new Set(peTypeArr)]
          //同一种类型多选
          if (peTypeArr.length === 1) {
            this.selectModeList = this.modeList.filter(item => {
              if (peTypeArr[0] === item.peType) {
                return item
              }
            })
            //体检类型非职业和放射
            if (peTypeArr[0] !== CodeEnum.PE_RADIATION.key && peTypeArr[0] !== CodeEnum.PE_PROFESSIONAL.key && peTypeArr[0] !== CodeEnum.PE_HIRE.key) {
              this.isDisabled = false
              if (this.printModel === '默认模板' || this.selectModeList.findIndex(it => it.rid == this.printModel) == -1) {
                this.printModel = this.selectModeList.find(item => {
                  return item.ifDefault
                })?.rid
              }
            } else {
              //判断选择的数据是否是职业+放射混合体检，如果是就把混合模板也放进去
              const flag = newList.findIndex(it => it?.peTypeList?.includes(CodeEnum.PE_PROFESSIONAL.key) && it?.peTypeList?.includes(CodeEnum.PE_RADIATION.key))
              if (flag !== -1) {
                this.selectModeList = [...this.selectModeList, ...this.modeList.filter(item => item.reportType == 44)]
              }

              //判断选中数据是否全部是复检
              const res = newList.every(it => it.ifRecheck)
              if (res) {
                this.selectModeList = this.modeList.filter(item => {
                  return item.ifRecheck == newList[0].ifRecheck && item.peType == newList[0].peType
                })
              } else {
                //非全部复检去掉复检模版，可选，但是打印时候后端处理是复检的，走招工、职业、放射复检的默认模板
                this.selectModeList = this.selectModeList.filter(item => {
                  if (!item.ifRecheck) {
                    return item
                  }
                })
              }
              this.isDisabled = false
              if (this.printModel === '默认模板' || this.selectModeList.findIndex(it => it.rid == this.printModel) == -1) {
                this.printModel = this.selectModeList.find(item => {
                  return item.ifDefault
                })?.rid
              }
            }
          } else {
            // 非同一种类型多选
            this.selectModeList = this.modeList
            newList.forEach(item => {
              let obj = {}
              //非职业、放射、招工类型
              if (item.peType !== CodeEnum.PE_RADIATION.key && item.peType !== CodeEnum.PE_PROFESSIONAL.key && item.peType !== CodeEnum.PE_HIRE.key) {
                obj = this.selectModeList.find(it => {
                  if (item.peType === it.peType && it.ifDefault) {
                    return it
                  }
                })
              } else {
                //职业、放射、招工类型复检
                if (item.ifRecheck) {
                  obj = this.selectModeList.find(it => {
                    if (item.peType === it.peType && it.ifDefault && item.ifRecheck === it.ifRecheck) {
                      return it
                    }
                  })
                } else {
                  //职业、放射、招工类型非复检
                  obj = this.selectModeList.find(it => {
                    if (item.peType === it.peType && it.ifDefault) {
                      return it
                    }
                  })
                }
              }
              item.default = obj ? obj.rid : ''
            })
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
    }
    // printModel: {
    //   handler(val) {
    //     if (!this.printModel || this.printModel === '默认模板') {
    //       this.chooseType = 0
    //     } else {
    //       this.chooseType = 1
    //     }
    //   }
    // }
  },
  computed: {
    chooseType() {
      // let peTypeArr = this.checkList.map(e => e.peType)
      // peTypeArr = [...new Set(peTypeArr)]
      if (!this.printModel || this.printModel === '默认模板') {
        return 0
      } else {
        return 1
      }
    },
    skin() {
      return this.$store.state.skin
    },
    tipPrintList() {
      const arr = this.modeList.filter(it => it.rid == this.printModel)

      if (arr.length > 0 && this.selectRow?.printList) {
        if (this.selectRow.printList.some(it => it.rid == arr[0].rid)) {
          return [...this.selectRow.printList]
        }
      }
      return this.selectRow?.printList ? [...this.selectRow.printList, ...arr] : []
    },
    // 图片尺寸
    imageReviewClass() {
      const className = this.success || this.isError ? 'registration-management-progress-index-content-image1' : 'registration-management-progress-index-content-image2'
      return className
    },
    // 显示图片
    imageReview() {
      const pathUrl = this.success || this.isError ? require('@/assets/ico/img_successful.svg') : require('@/assets/ico/img_waiting.svg')
      return pathUrl
    },
    // 进度条
    percent() {
      return Number(
        new BigNumber(this.progressNum || 0)
          .div(new BigNumber(this.totalNum))
          .times(100)
          .toFormat(0) || 0
      )
    },
    // 完成
    success() {
      return this.progressNum === this.totalNum ? true : false
    },
    // 信息提示
    promptInfo() {
      return !this.success && !this.isError ? '体检报告导出中' : '体检报告导出完成'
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
    tipConfirm() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.endPrintModel = this.tipForm.printModel
          this.getPrintTypeById()
          this.tipDialogVisible = false
          this.tipForm.printModel = ''
        }
      })
    },
    eventKeyDown(event) {
      event.returnValue = ''
    },
    eventChaL() {
      this.$refs.chaDialogRef.dialogVisible = true
    },
    eventPrint() {
      this.$refs.printDialogRef.dialogVisible = true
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
    getMedicalTemplate(selectRow) {
      const { ifRecheck, peType, peTypeList } = selectRow
      const template = [
        { key: CodeEnum.REPORT_TYPE_1.key, peTypes: CodeEnum.PE_EMPLOYED.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_2.key, peTypes: CodeEnum.PE_HIRE.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_3.key, peTypes: CodeEnum.PE_PROFESSIONAL.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_4.key, peTypes: CodeEnum.PE_RADIATION.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_5.key, peTypes: CodeEnum.PE_PUBLIC.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_6.key, peTypes: CodeEnum.PE_WELFARE.key, ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_37.key, peTypes: CodeEnum.PE_PROFESSIONAL.key, ifRecheck: true },
        { key: CodeEnum.REPORT_TYPE_38.key, peTypes: CodeEnum.PE_RADIATION.key, ifRecheck: true },
        { key: CodeEnum.REPORT_TYPE_44.key, peTypes: '', ifRecheck: false },
        { key: CodeEnum.REPORT_TYPE_50.key, peTypes: CodeEnum.PE_HIRE.key, ifRecheck: true }
      ]

      //职业 + 放射混合体检
      if (peTypeList && peTypeList?.includes(CodeEnum.PE_PROFESSIONAL.key) && peTypeList?.includes(CodeEnum.PE_RADIATION.key)) {
        const idx = template.findIndex(it => it.key == CodeEnum.REPORT_TYPE_44.key)
        template[idx].peTypes = peType
      }
      const arr = template.filter(e => e.peTypes == peType).filter(e => ((peType === CodeEnum.PE_PROFESSIONAL.key || peType === CodeEnum.PE_RADIATION.key || peType === CodeEnum.PE_HIRE.key) && e.ifRecheck === ifRecheck) || (peType !== CodeEnum.PE_RADIATION.key && peType !== CodeEnum.PE_PROFESSIONAL.key && peType !== CodeEnum.PE_HIRE.key))
      return arr.map(e => e.key)
    },
    // 体检报告打印模板配置
    dyTempaltePz() {
      this.templateData = {
        requestmode: 'postJson',
        api: '/npe/getBhkReportPrint-1',
        params: { rid: this.selectRow.fkByPeId.rid, workInfoId: this.selectRow.fkByWorkInfoId.rid, ifSeal: false, printTag: 2, uid: this.selectRow.rid, peType: this.selectRow.peType }
      }
      // 判断打印模板弹框是否打开
      const keys = this.getMedicalTemplate(this.selectRow)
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
    // 虚拟打印（不上传文件）
    virtualPrint() {
      if (this.checkList.length === 0) return this.$msSystem.message('至少选择一项!', 'warning')
      const param = {}
      param.printTag = 1
      const bhkExpList = []
      this.checkList.map(e => {
        const obj = {
          rid: e.fkByPeId.rid,
          uid: e.rid,
          workInfoId: e.fkByWorkInfoId.rid,
          filePath: '',
          peType: e.peType,
          ifSeal: true
        }
        bhkExpList.push(obj)
      })
      param.bhkExpList = bhkExpList
      param.printType = 1
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/updateBhkReportPrint-1', param, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        this.$nextTick(() => {
          this.eventSearch()
          this.$refs.waitPrintIndexRef.getPrintcount()
        })
      })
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
      if (!this.printModel) {
        return this.$msSystem.message(
          '无' +
            this.selectTypeList.find(item => {
              return item.key == this.checkList[0].peType
            })?.value +
            '类型的体检报告模板',
          'warning'
        )
      }
      this.printType = type
      if (this.checkList.length == 1 && this.selectRow.printList) {
        if (this.selectRow.printList.length > 1 || (this.selectRow.printList.length == 1 && this.printModel !== this.selectRow.printList[0].rid)) {
          this.tipForm.printModel = this.printModel
          this.tipDialogVisible = true
          return
        }
      }
      this.endPrintModel = this.printModel
      let peTypeArr = this.checkList.map(e => e.peType)
      peTypeArr = [...new Set(peTypeArr)]

      if (this.endPrintModel === '默认模板' || peTypeArr.length === 1) {
        this.setPrint(type, { dataSets: '' })
        return
      }
      this.getPrintTypeById()
    },
    setPrint(type, dataSets) {
      let printList = null,
        dataList = []
      if (!this.isDisabled) {
        // 清单导出
        if (type === 4) return this.export(this.checkList)
        dataList = this.dealWithParams(this.checkList, type, this.endPrintModel)
        printList = {
          reportType: CodeEnum.REPORT_TYPE_444.key,
          requestmode: 'postJson',
          api: '/npe/getBhkReportPrint-1',
          dataList: dataList.map(item => {
            return { ...item, fileName: item.fileName, crptName: item.crptName, params: { ...item.params, ...dataSets } }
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
            return { ...item, filepath: '', fileName: item.fileName, crptName: item.crptName, params: { ...item.params, ...dataSets } }
          })
        }
      }
      // if (~~type !== 1) return this.printReportFastreport(printList, type)
      // 打印
      // this.$msApiCache.parameterCacheValue(this, CodeEnum.IF_RECHECK_REPORT.key, data => {
      // 正常流程打印
      // if (~~data === 0) return this.printReportFastreport(printList, type)
      // 初检、复检报告一起生成
      const paramsList = []
      dataList.forEach(e1 => {
        paramsList.push({
          rid: e1.params?.rid,
          uid: e1.params?.uid,
          peType: e1.params?.peType,
          workInfoId: e1.params?.workInfoId,
          printId: e1.params?.printId,
          printTag: e1.params?.printTag,
          reportType: e1.params?.reportType,
          fileName: e1.fileName,
          crptName: e1.crptName
        })
      })
      this.$msSystem.postJson(this.api + '/npe/getBhkRecheckReport-1', { bhkExpList: paramsList, chooseType: this.chooseType }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        if (data.errorMess) this.$msSystem.message(`${data.errorMess}`, 'error')
        const bhkExpList = data.bhkExpList || []
        bhkExpList.map(e => {
          e.ifSeal = true
        })
        let arrOne = []
        let arrTwo = []
        const arrThree = []
        arrOne = bhkExpList.filter(it => it.peTypesNo)
        arrTwo = bhkExpList.filter(it => !it.peTypesNo)

        arrOne.forEach(it => {
          if (arrThree.findIndex(i => i.peTypesNo == it.peTypesNo) == -1) {
            arrThree.push(it)
          }
        })
        const newbhkExpList = [...arrTwo, ...arrThree]

        printList = {
          reportType: CodeEnum.REPORT_TYPE_444.key,
          requestmode: 'postJson',
          api: '/npe/getBhkReportPrint-1',
          dataList: newbhkExpList.map(item => {
            return { filepath: '', fileName: item.fileName, crptName: item.crptName, params: { ...item, ...dataSets } }
          })
        }
        this.printReportFastreport(printList, type)
        // })
      })
    },
    getDataSetName(dataSets) {
      this.setPrint(this.printType, dataSets)
    },
    getDataSetNameError() {
      this.setPrint(this.printType, { dataSets: '' })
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
          // this.$refs[this.frprint].exportpdf(printList, 7)
          this.initProgressData(printList)
          break
        default:
          break
      }
    },

    // 处理同类型的参数
    dealWithParams(arr, type, printModel) {
      if (!arr.length) return arr
      return this.dealwithPrint(arr, type, printModel)
    },

    // 打印、导出数据处理
    dealwithPrint(arr, type, printModel) {
      const showPrintModel = printModel == '默认模板' || !printModel ? '' : printModel
      const dataList = []
      arr.map(e => {
        //体检编号+人名+体检类型+在岗状态，18998_王二_职业_上岗前
        const commonFileName = `${e.personName}_${tools.peTypeFormatter(e.peType).substring(0, 2)}`

        let reportType = ''
        reportType = this.modeList.find(item => {
          if (item.rid == showPrintModel) {
            return item
          }
        })?.reportType

        dataList.push({
          fileName: commonFileName,
          crptName: e.crptName ?? '',
          params: {
            peType: e.peType,
            rid: e.fkByPeId.rid,
            workInfoId: e.fkByWorkInfoId.rid,
            printId: showPrintModel ? showPrintModel : e.default,
            ifSeal: type === 1 ? true : false,
            printTag: type,
            uid: e.rid,
            reportType: reportType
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
    eventSearch(arr) {
      this.selectcurrentpage = false
      this.setSearchData = this.$refs.medicalSearchconditionsIndex.getSearchData()
      this.setdata(arr)
    },
    setdata(arr) {
      this.$refs.medicalSearchresultIndex.setSearchData(this.setSearchData, arr)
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
      this.checkList = data
    },
    // 获取当前行选中-设计模板
    cunrentChangeRow(row) {
      this.selectRow = row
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
      // 体检报告导出-进度条
      if (val.type === 3) return this.exportPdfCallback(val)
      // 体检报告打印|预览|导出更新
      this.printCallback(val?.list || [], val.type)
    },
    // 体检报告导出-回调
    async exportPdfCallback(val) {
      this.progressVisible = true
      const newVal = JSON.parse(JSON.stringify(val))
      if (newVal?.list) {
        this.printer = newVal.list
      }
      // 更新体检报告导出状态
      await this.uploadPdfReview(this.printer[this.progressIndex])
      if (this.progressIndex === this.totalNum - 1 && !this.ifClose) {
        this.progressNum = this.totalNum
        this.printer = []
        this.$nextTick(() => {
          this.eventSearch()
          this.$refs.waitPrintIndexRef.getPrintcount()
        })
        return
        // 体检报告
        // return this.printCallback(this.printer, 3)
      }
      this.progressIndex += 1
      if (this.ifClose) return
      // 体检报告
      this.registerApi()
    },
    uploadPdfReview(val) {
      const param = {}
      const bhkExpList = []
      if (val && val.params && !val.params.bhkReportList) {
        val.params.filePath = val.filepath || ''
        bhkExpList.push(val.params)
      }
      if (val && val.params && val.params.bhkReportList && val.params.bhkReportList.length) {
        val.params.bhkReportList.map(e => {
          const obj = {
            rid: e.rid,
            uid: e.uid,
            workInfoId: e.workInfoId,
            filePath: val.filepath || ''
          }
          bhkExpList.push(obj)
        })
      }
      if (bhkExpList.length > 0) {
        param.bhkExpList = bhkExpList
        param.printTag = 3
        return new Promise((resolve, reject) => {
          this.$msSystem.postJson(this.api + '/npe/updateBhkReportPrint-1', param, true, true, data => {
            if (data.type === '00') {
              resolve()
            } else {
              reject()
            }
          })
        })
      }
    },
    // 体检报告打印|预览|导出更新
    printCallback(list, type) {
      const param = {}
      param.printTag = type === 1 || type === 2 ? 1 : 3
      const bhkExpList = []
      if (list && list.length) {
        list.forEach(item => {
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
      this.num = 1
    },
    // 递归调取接口-体检报告
    async registerApi() {
      try {
        const response = await this.requestReport()
        // 导出到本地
        this.$refs[this.frprint] && this.$refs[this.frprint].uploadFilePdfLocal(CodeEnum.REPORT_TYPE_444.key, response || {}, this.submitList, this.progressIndex)
        this.progressNum += 1
        this.isError = false
      } catch (mess) {
        this.isError = true
        if (!mess || mess === 'undefined') return
        this.$msSystem.message(mess, 'error')
      }
    },

    // 导出-体检报告
    requestReport() {
      return new Promise((resolve, reject) => {
        // that.$store.commit('ROUTER_LOADING', true)
        const params = this.submitList[this.progressIndex]?.params
        this.$msSystem.postJson(
          this.api + '/npe/getBhkReportPrint-1',
          params,
          true,
          false,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type === '00') {
              const response = {
                name: data?.name || '',
                reportCode: data.report?.reportCode,
                reportFilePath: data.report?.reportFilePath,
                versionNumber: data.report?.versionNumber,
                rptDatas: data.rptDatas || [],
                RptDataRefs: data.RptDataRefs || [],
                rid: params.uid
              }
              resolve(response)
            } else {
              reject(data.mess)
            }
          },
          () => {
            this.$store.commit('ROUTER_LOADING', false)
          }
        )
      })
    },

    // 初始化进度条弹框数据
    initProgressData(printList) {
      this.ifClose = false
      this.progressNum = 0
      this.progressIndex = 0
      this.submitList = printList?.dataList || []
      this.printer = []
      this.progressVisible = false
      this.totalNum = this.submitList.length
      this.registerApi()
    },

    // 取消
    cancel() {
      this.progressVisible = false
      // if (this.printer.length) {
      //   const newPriter = this.printer.filter(e => e.uid)
      //   this.printCallback(newPriter, 3)
      // } else {
      // 更新
      this.refresh()
      // }
      // if (this.progressIndex === this.submitList.length) return
      // 接口请求关闭
      this.ifClose = true
    },
    // 获取打印信息
    getPrintTypeById() {
      this.$msSystem.get(this.api + '/npe/getPrintTypeById-1', { rid: this.endPrintModel }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(`${res.mess}`, 'error')
        this.$refs[this.frprint] && this.$refs[this.frprint].sendRPT(res.report.reportName, this.file + res.report.reportFilePath, res.report.versionNumber)
      })
    },
    // 批量检索
    eventBatchSearch() {
      this.$refs.batchQueryConditionRef.setShow()
    },
    // 批量检索 体检编号
    eventAllSearch(value) {
      this.selectcurrentpage = false
      const searchData = this.$refs.medicalSearchconditionsIndex.getSearchData()
      const param = {
        bhkCodeStr: value,
        currentPage: 1,
        ifPrint: searchData?.ifPrint,
        ifExport: searchData?.ifExport
      }
      // 查询分页
      this.$refs.medicalSearchresultIndex.setSearchAllData(param)
    },
    // 接口获取错误返回
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {
    this.setClearTime()
  }
}
</script>

<style lang="less" scoped>
.management-medical-index {
  height: 100%;
  background: var(--pageBackGroundColor);
  &-content {
    display: flex;
    width: 100%;
    height: calc(100% - 60px);
    &-left {
      position: relative;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: 346px !important;
      height: 100%;
      padding-bottom: 20px;
      border-right: 4px solid #d1d6df;
    }
    &-right {
      width: calc(100% - 346px);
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
  .management-progress-index {
    -webkit-app-region: no-drag !important;
    &-tip {
      position: relative;
      z-index: 10000;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 34px;
      padding: 0 12px;
      background: #22548c;
      .title {
        font-size: 14px;
        color: #fff;
      }
    }
    &-content {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
      height: 100%;
      padding: 16px 90px;
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      -webkit-app-region: no-drag !important;
      &-image1 {
        width: 60px;
        height: 60px;
      }
      &-image2 {
        width: 99px;
        height: 100px;
      }
      &-info {
        margin: 12px auto;
        font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
        font-size: 14px;
        font-weight: 500;
        line-height: 14px;
        color: #374459;
        text-align: left;
      }
      &-success {
        margin: 22px auto;
        font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
        font-size: 14px;
        font-weight: 500;
        line-height: 14px;
        color: #374459;
        text-align: left;
      }
      .ms-el-progress {
        width: 100% !important;
        margin-top: 12px;
      }
    }
    .ms-button {
      line-height: 1 !important;
    }
  }
}
</style>

<style lang="less"></style>
