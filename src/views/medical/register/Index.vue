<template>
  <!-- 预约登记 -->
  <div class="register-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[0, 1, 2, 3, 4]" @tj="submit()" @qm="signature" @yy="yy" @fj="fj" @smdz="smdz" @eventClear="eventClear" @eventExit="eventExit" @resetPrinter="resetPrinter" @setInstrument="setInstrument">
      <div class="register-index-top" slot="btn-right" style="height: 52px;">
        <div class="register-index-top-print">
          <div class="register-index-top-print-label">流转单：</div>
          <el-select v-if="printerlist.length > 1" class="ms-select printer-select" style="margin-right:10px" popper-class="ms-select-popper" v-model="printId" placeholder="请选择" clearable>
            <el-option v-for="(item, index) in printerlist" :key="index" :label="item.reportName" :value="item.rid"></el-option>
          </el-select>
          <el-checkbox-group v-model="checkList">
            <el-checkbox class="ms-checkbox" :label="1" @click.native.prevent="clickChage(1)">打印</el-checkbox>
            <el-checkbox class="ms-checkbox" :label="2" @click.native.prevent="clickChage(2)">预览</el-checkbox>
          </el-checkbox-group>
          <el-divider direction="vertical"></el-divider>
          <el-checkbox class="ms-checkbox" v-model="printCode">条码</el-checkbox>
          <el-checkbox class="ms-checkbox" v-model="checkOrder" :disabled="!PeTypeList.includes(codeEnum.PE_PROFESSIONAL.key) && !PeTypeList.includes(codeEnum.PE_RADIATION.key)">检查单-职业</el-checkbox>
          <el-divider direction="vertical"></el-divider>
          <!--仪器连接组件-->
          <instrument-connect-index :ref="instrumentConnectIndex" :menuCode="menuCode" @faceMatchSuccess="faceMatchSuccess" @openCarame="openCarame" @changeInst="changeInst"></instrument-connect-index>
        </div>
        <!-- 体检类型选择 -->
        <register-pe-index ref="registerPeIndex" @eventPeTypeList="eventPeTypeList" @eventClearRelatedTypeInfo="eventClearRelatedTypeInfo"></register-pe-index>
      </div>
    </action-index>
    <div class="register-index-content">
      <!-- 左侧信息 -->
      <div class="register-index-content-left">
        <ms-headline title="人员信息" class="ms-headline">
          <div class="register-pernum-index-user">
            <!-- 人员标签 -->
            <div class="register-pernum-index-check">
              <el-checkbox class="ms-checkbox" v-model="ifVip"></el-checkbox>
              <img src="@/assets/images/img_vip_check@2x.png" alt="" style="height: 16px;margin-left: 5px;" v-if="ifVip" />
              <img src="@/assets/images/img_vip_unchecked@2x.png" alt="" style="height: 16px;margin-left: 5px" v-if="!ifVip" />
            </div>
            <!-- 人员状态 新增>复检>预约>历史-->
            <div class="register-pernum-index-user-message" v-if="statusName !== '' && statusName !== undefined && statusName !== null">
              <ms-sign innerBgColor="rgb(38, 131, 235)" style="margin-right: 6px;">{{ statusName }}</ms-sign>
              <span>{{ remindMess }}</span>
            </div>
          </div>
        </ms-headline>
        <ms-scrollbar-y ref="msScrollbarY" style="width: 100%; height: calc(100% - 30px)">
          <!-- 人员信息 -->
          <register-user-index ref="registerUserIndex" @eventRegisterPortrait="eventRegisterPortrait" @eventDialogRecheck="eventDialogRecheck" @eventMessageRemind="eventMessageRemind" @addPersonStatus="addPersonStatus" @eventChangePerCrptRid="eventChangePerCrptRid" @validateMsForm="validateMsForm">
            <!-- 人像采集 -->
            <template slot="portrait">
              <register-portrait-index ref="registerPortraitIndex" @success="uploadSuccess" @error="uploadError" @portraitUrl="portraitUrl" :menuCode="menuCode"></register-portrait-index>
            </template>
            <!-- 转岗信息 -->
            <register-transfer-index ref="RegisterTransferIndex" @validateMsForm="validateMsForm"></register-transfer-index>
          </register-user-index>
          <!-- 今日登记 -->
          <register-today-index :minHeight="registerTodayHeight" ref="registerTodayIndex" @eventRecheck="eventRecheck" @eventCopy="eventCopy">
            <!-- 今日共登记人数 -->
            <register-pernum-index ref="registerPernum"></register-pernum-index>
          </register-today-index>
        </ms-scrollbar-y>
      </div>
      <div class="register-index-content-right">
        <ms-drag-vertical class="ms-drag-vertical" :innerHeight="360" :innerMinHeight="200" :innerMaxHeight="420">
          <!-- 套餐、项目组合 -->
          <register-plan-index ref="registerPlan" @eventComb="eventWorkInfoList" @updatePackage="updatePackage"></register-plan-index>
        </ms-drag-vertical>
        <div style="display: flex;" :style="registerChargeHeight">
          <!-- 收费项目 -->
          <register-charge-index ref="registerCharge" :ifUsePecard="ifUsePecard" :totalCardAmount="totalCardAmount"></register-charge-index>
          <!-- 体检卡 -->
          <PecardIndex ref="PecardIndexRef" v-if="ifUsePecard" :differenceType="differenceType" @showPecardAdd="showPecardAdd" @pecardChange="pecardChange"></PecardIndex>
        </div>
      </div>
    </div>
    <!-- 预约复检信息弹框 -->
    <register-dialog-recheck-index ref="dialogRecheck" @eventRecheck="eventRecheck" @eventHistoryInfo="eventHistoryInfo"></register-dialog-recheck-index>
    <!-- 判断是否重新生成条码号 -->
    <el-dialog custom-class="ms-dialog" title="条码生成" width="360px" :visible.sync="barcodeVisible" :show-close="false" :close-on-click-modal="false" top="5vh" v-el-drag>
      <ms-scrollbar-y style="height:100%">
        <el-form class="ms-form" key="msForm" ref="msForm" label-position="right" style="padding: 8px 0 0 20px;">
          <el-form-item label="是否生成新条码号：" style="width:100% !important">
            <el-radio-group class="ms-radio-group" v-model="newBarCode">
              <el-radio class="ms-radio" :label="false">否</el-radio>
              <el-radio class="ms-radio" :label="true">是</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </ms-scrollbar-y>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmBarcode()">确认</el-button>
      </div>
    </el-dialog>
    <!-- fastreport 流转单打印、预览-->
    <frprint :ref="frprintSheet"></frprint>
    <!-- fastreport 条码打印 -->
    <frprint :ref="frprintTube"></frprint>
    <!-- 检查单-职业 -->
    <frprint :ref="frprintCheckOrder"></frprint>
    <!-- 微信扫描登记弹框 -->
    <el-dialog @close="wxVisibleColse" custom-class="ms-dialog wx-dialog" title="微信扫码登记" width="634px" :visible.sync="wxVisible" :close-on-click-modal="false" v-el-drag top="5vh">
      <div class="wx-dialog-content">
        <i class="wx-dialog-close el-icon-close" style=" cursor: pointer;" @click="wxVisible = false"></i>
        <div class="wx-dialog-content-tip">微信扫码登记</div>
        <div class="wx-dialog-content-box">
          <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
            <el-form-item style="position: absolute;opacity: 0" label-width="65px" label="微信编号" prop="wxScanCode">
              <el-input ref="customTubeCodeInput" v-model.trim="msForm.wxScanCode" class="ms-input ms-input-append-button" style="width: 300px !important;" @keyup.enter.native="customTubeScan" placeholder="请扫描或输入条码号">
                <el-button slot="append" icon="iconfont icon_op-Scan-L" />
              </el-input>
            </el-form-item>
            <div class="wx-scan-box" v-if="!(infoObj.emp || infoObj.bhksch)">
              <img src="~@/assets/images/register/wx_scan.gif" alt="" />
              <div>请受检者出示二维码，扫码登记</div>
            </div>
          </el-form>
          <div class="info-box" v-if="infoObj.emp || infoObj.bhksch">
            <div class="info-box-top">
              <span>订单编号：{{ infoObj.orderNum }}</span>
              <span>下单时间：{{ getTime(infoObj.paymentTime) }}</span>
            </div>
            <el-divider class="split-line"></el-divider>
            <div class="info-box-body">
              <div class="info-box-body-person" v-if="infoObj.emp">
                <div>
                  <div class="name">{{ infoObj.emp && infoObj.emp.personName }}</div>
                  <img style="width:16px;height:16px;margin:0 10px" :src="getSex(infoObj.emp.sex)" alt="" />
                  <div class="age">{{ infoObj.bebhkList[0].age }}岁</div>
                </div>
                <div style="margin-top:15px">
                  <div>身份证号：{{ infoObj.emp && $msSm.sm4JsDecrypt(infoObj.emp.idc) }}</div>
                  <div style="margin-left:50px">预约时间：{{ getTime(infoObj.bebhkList[0].appoPeDate) }}</div>
                </div>
              </div>
              <div class="info-box-body-package" :style="{ 'margin-top': !infoObj.emp ? '60px' : '30px' }">
                <div class="case-image">
                  <img v-if="!infoObj.emp" :src="file + infoObj.bhksch.rotationChart" alt="" />
                  <img v-else :src="file + infoObj.bebhkList[0].bhkschList[0].rotationChart" alt="" />
                </div>
                <div class="content">
                  <div class="title" v-if="!infoObj.emp">{{ infoObj.bhksch && infoObj.bhksch.progName }}</div>
                  <div v-else class="title">{{ infoObj.bebhkList[0].bhkschList[0].progName }}</div>
                  <div class="check-item" v-if="!infoObj.emp">{{ getCombi(infoObj.bhksch.basicBhkitmcombiList) }}</div>
                  <div class="check-item" v-else>{{ getCombi(infoObj.bebhkList[0].bhkschList[0].basicBhkitmcombiList) }}</div>
                  <div class="amount" v-if="!infoObj.emp">{{ infoObj.bhksch && '¥' + infoObj.bhksch.agreeAmount }}</div>
                  <div class="amount" v-else>{{ '¥' + infoObj.bebhkList[0].bhkschList[0].agreeAmount }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="wx-dialog-content-footer">
          <el-button class="ms-button ms-button-secondary-28" @click="wxVisible = false">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" :disabled="!(infoObj.emp || infoObj.bhksch)" type="primary" @click="wxConfirmEdit()">确认</el-button>
        </div>
      </div>
    </el-dialog>
    <ReservationDialog ref="reservationDialog" @eventRecheck="eventRecheck"></ReservationDialog>
    <ReInspectionDialog ref="reInspectionDialog" @eventRecheck="eventRecheck"></ReInspectionDialog>
    <!-- 签名版 -->
    <ms-signature ref="msSignatureRef" @success="ptSignSuccess" @error="ptSignError"></ms-signature>
    <!-- 添加体检卡 -->
    <PecardAddIndex ref="PecardAddIndexRef" v-if="ifUsePecard" @addPecard="addPecard"></PecardAddIndex>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import BigNumber from 'bignumber.js'
import Tools from '@/assets/js/tools.js'
import CommonJs from '../js/common'
import Tool from './js/tool'
import RegisterPeIndex from './components/system/pe/Index.vue'
import RegisterPernumIndex from './components/system/pernum/Index.vue'
import RegisterUserIndex from './components/layout/user/Index.vue'
import RegisterTransferIndex from './components/layout/transfer/Index.vue'
import RegisterTodayIndex from './components/layout/today/Index.vue'
import RegisterDialogRecheckIndex from './components/layout/dialog/recheck/Index.vue'
import RegisterPlanIndex from './components/layout/plan/Index.vue'
import RegisterChargeIndex from './components/layout/charge/Index.vue'
import ReservationDialog from './components/layout/reservation/Index.vue'
import ReInspectionDialog from './components/layout/reinspection/Index.vue'
import PecardIndex from './components/layout/pecard/Index.vue'
import PecardAddIndex from './components/layout/pecardadd/Index.vue'

export default {
  name: 'RegisterIndex',
  components: {
    RegisterPeIndex,
    RegisterPernumIndex,
    RegisterUserIndex,
    RegisterTransferIndex,
    RegisterTodayIndex,
    RegisterDialogRecheckIndex,
    RegisterPlanIndex,
    RegisterChargeIndex,
    ReservationDialog,
    ReInspectionDialog,
    PecardIndex,
    PecardAddIndex
  },
  data() {
    return {
      codeEnum: CodeEnum,
      ifVip: false,
      bhkSign: '', // 签名
      identifyResult: '', // 人脸比对结果
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: '03eb158f3e75ef8d',
      instrumentConnectIndex: 'register' + this.$msSystem.uuid(),
      layoutActionList: [{ name: 'tj' }, { name: 'yy' }, { name: 'fj' }],
      frprintSheet: 'frprintSheet' + this.$msSystem.uuid(),
      frprintTube: 'frprintTube' + this.$msSystem.uuid(),
      frprintCheckOrder: 'frprintCheckOrder' + this.$msSystem.uuid(),
      that: this,
      checkList: [],
      printCode: null,
      checkOrder: null,
      peType: '',
      mutexPeTypeList: [],
      workInfoList: [],
      idcPhotoPath: null,
      livePhotoPath: null,
      rightHeight: 0,
      verticalHeight: 0,
      userHeight: 0,
      submitData: {},
      configClear: 1,
      ActionWidth: 0,
      btnWidth: 144,
      printWidth: 0,
      ifToday: false,
      medicalInfo: {},
      oldBhkcombiList: [],
      oldBhkchgList: [],
      ifOut: false,
      wxVisible: false,
      msForm: {
        wxScanCode: ''
      },
      rules: {
        wxScanCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      infoObj: {},
      barcodeVisible: false,
      newBarCode: false,
      wxScanCodeArr: [],
      printerlist: [],
      printId: '',
      checkOrderId: '',
      personStatus: '', // 0新增，1历史，2预约，3复检
      remindMess: '',
      instType: '', //当前设备类型
      ptSignIsOpen: false, //普通签名版是否打开
      ifUsePecard: false,
      totalCardAmount: '0.00'
    }
  },
  watch: {
    PeTypeList: {
      handler(v) {
        if (!v.includes(CodeEnum.PE_PROFESSIONAL.key) && !v.includes(CodeEnum.PE_RADIATION.key)) {
          this.checkOrder = null
        }
      },
      deep: true,
      immediate: true
    },
    ptSignIsOpen(newVal) {
      this.layoutActionList.forEach(item => {
        if (item.name == 'qm') {
          if (newVal) {
            item.disabled = true
          } else {
            item.disabled = false
          }
        }
      })
    },
    checkList: {
      handler(v) {
        // 设置本地磁盘缓存（打印设置）
        Tool.setDefaultPrintConfig(this)
      },
      deep: true
    },
    printId: {
      handler(v) {
        Tool.setDefaultModel(this)
      },
      deep: true
    },
    printCode(newValue) {
      // 设置本地磁盘缓存（打印设置）
      Tool.setDefaultPrintCodeConfig(this)
    },
    peTypeWidth(newValue) {
      // 设置体检类型展示最大宽度
      this.$refs.registerPeIndex && this.$refs.registerPeIndex.setWidth(newValue)
    }
  },

  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    submiIconSvg() {
      return `background: url(${require('@/assets/ico/ic_cz-submit.svg')}) center center no-repeat`
    },
    searchIconSvg() {
      return `background: url(${require('@/assets/ico/ic_cz-search.svg')}) center center no-repeat`
    },
    // 体检类型宽度
    peTypeWidth() {
      return this.ActionWidth - this.btnWidth - this.printWidth
    },
    // 今日登记
    registerTodayHeight() {
      // 最小高度323
      const minHeight = this.rightHeight - this.userHeight - 32
      return minHeight
    },
    // 收费列表
    registerChargeHeight() {
      return `height: ${this.rightHeight - this.verticalHeight}px`
    },
    // 获取vuex中微信扫码登记编号
    wxScancode() {
      return this.$store.state.Register.registerWxScanCode
    },
    // 获取vuex中微信扫码登记套餐
    wxScancodeBhksch() {
      return this.$store.state.Register.registerWxScanCodeBhksch
    },
    // 获取vuex中预约、复检、今日登记
    differenceType() {
      return this.$store.state.Register.registerDiff
    },
    // 获取vuex中的性别
    registerSex() {
      return this.$store.state.Register.registerUserInfo.sex
    },
    // 获取vuex中的体检类型
    PeTypeList() {
      return this.$store.state.Register.registerPeTypeList
    },
    // 获取vuex中的转岗信息
    ifTransfer() {
      return this.$store.state.Register.registerIfTransfer
    },
    // 获取vuex中套餐信息
    bhkschList() {
      return this.$store.state.Register.registerBhkschList
    },
    // 获取vuex中项目组合信息
    bhkcombiList() {
      return this.$store.state.Register.registerBhkitmcombi.duplicateList
    },
    // 获取收费项目信息
    bhkchgList() {
      return this.$refs.registerCharge.getBhkchgList()
    },
    canModifyMoney() {
      return this.$refs.registerCharge.canModifyMoney
    },
    // 人员状态文字
    statusName() {
      let name = ''
      switch (this.personStatus) {
        case 0:
          name = '新增'
          break
        case 1:
          name = '历史'
          break
        case 2:
          name = '预约'
          break
        case 3:
          name = '复检'
          break
        default:
          name = ''
          break
      }
      return name
    }
  },
  async created() {
    // 主动监测企业缓存
    this.$msSystem.get(this.api + '/npe/getCrptList-1', { ifActive: true, enableFlag: 1 }, true, true, async data => {
      if (data.type !== '00') return
      await this.$msJsStore.addJsStore([{ key: 'CURRENCY_' + this.$msSm.md5(CodeEnum.ACTIVE_CRPT_LIST.KEY), value: JSON.stringify(data.crptList || []) }])
    })
    // 根据体检类型获取复检是否需要收费
    Tools.rhkTypeCharge(this, res => {
      this.$store.commit('REGISTER_PE_TYPE_CHARGE', res)
    })
    // 获取打印配置（本地磁盘缓存）
    Tool.getStorePrintconfig(this)
    // 设置_this
    CommonJs.setThat(this)
    // 获取等价项目组合列表（缓存）
    CommonJs.equBhkitmcombiList(this)
    //  获取打印id
    this.getPrintModeList()
    // 获取是否外出体检(本地存储)
    this.ifOut = await Tools.getIfOut(this)
    // 获取是否包含微信（本地存储）
    this.ifWechat = await Tools.getIfWechat(this)
    if (!this.ifWechat) return
    this.btnWidth = 216
    // 添加微信扫码登记功能
    this.layoutActionList.push({ name: 'smdz' })
    // 是否是用体检卡
    this.$msApiCache.parameterCacheValue(this, 'IF_NEED_USE_TJK', data => {
      this.ifUsePecard = data == '1'
    })
  },
  mounted() {
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('action-index-left'), this.registerActionWidth)
    // 获取打印宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('register-index-top-print'), this.registerActionPrintWidth)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('register-user-index'), this.registerUserHeight)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('register-index-content-right'), this.registerRightHeight)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('ms-drag-vertical'), this.dragVerticalHeight)
    // 获取本地磁盘缓存，获取登记提交后的配置清除信息
    Tool.storeGetClear(this)
    // tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
    // 设置双目摄像头选择
    this.$refs[this.instrumentConnectIndex].initInstrumentList(this.menuCode, 6)
  },
  methods: {
    changeInst(SN, inst) {
      let flag = false
      this.instType = inst.instType
      if (this.instType === CodeEnum.INSTRUMENT_SIGNTURE_PT.key) {
        const index = this.layoutActionList.findIndex(e => e.name === 'qm')
        if (index === -1) {
          this.layoutActionList.splice(1, 0, { name: 'qm', disabled: false })
          flag = true
        }
      } else {
        const index = this.layoutActionList.findIndex(e => e.name === 'qm')
        if (index === -1) return
        this.layoutActionList.splice(index, 1)
        flag = false
      }
      if (flag) {
        this.btnWidth = !this.ifWechat ? 194 : 266
      } else {
        this.btnWidth = !this.ifWechat ? 144 : 216
      }
    },
    // 签名
    signature() {
      if (!this.instType) return this.$msSystem.message(`请先选择签名设备`, 'error')
      //普通签名版
      this.ptSignIsOpen = true
      this.$refs['msSignatureRef'] && this.$refs['msSignatureRef'].open()
    },
    // 保存签名图片
    ptSignSuccess(base64) {
      Tool.ptSignSave(this, base64)
    },

    ptSignError(res) {
      this.ptSignIsOpen = false
      this.$msSystem.message(res, 'error')
    },
    //打开预约弹窗
    yy() {
      this.$refs.reservationDialog.dialogVisible = true
    },
    fj() {
      this.$refs.reInspectionDialog.dialogVisible = true
    },
    getCombi(list) {
      const bhkitmcombiNameArr = list.map(it => it.bhkitmcombiName)
      return bhkitmcombiNameArr.join(' | ')
    },
    getSex(sex) {
      if (sex == CodeEnum.CODE_SEX_MAN.key) {
        return require('../../../assets/images/register/ic_male.png')
      } else {
        return require('../../../assets/images/register/ic_female.png')
      }
    },
    keydown(e) {
      if (e.code == 'Enter') {
        this.msForm.wxScanCode = this.wxScanCodeArr.join('').toLowerCase()
        this.wxScanCodeArr = []
        this.customTubeScan()
      } else {
        this.wxScanCodeArr.push(e.code.charAt(e.code.length - 1))
      }
    },
    wxVisibleColse() {
      this.msForm.wxScanCode = ''
      this.infoObj = {}
      window.removeEventListener('keydown', this.keydown)
    },
    getTime(time) {
      return time ? time.split(' ')[0] : ''
    },
    // 微信扫码登记
    smdz() {
      window.addEventListener('keydown', this.keydown)
      this.wxVisible = true
      this.msForm.wxScanCode = ''
      // 聚焦输入框扫码
      this.$nextTick(() => {
        this.$refs['customTubeCodeInput'].focus()
        this.$refs['customTubeCodeInput'].blur()
      })
    },
    // 微信扫码登记
    customTubeScan() {
      if (!this.msForm.wxScanCode) return
      // 获取扫码信息
      Tool.getCustomTubeScanInfo(this)
    },
    wxConfirmEdit() {
      // 获取扫码信息
      Tool.getCustomTubeScanInfoOne(this)
    },
    getPrintModeList() {
      this.$msSystem.get(this.api + '/npe/getParameterPrintList-1', {}, true, true, res => {
        if (res.type == '00') {
          this.printerlist = res.parameterPrintList || []
          const printType = CodeEnum.REPORT_TYPE_18.key.split('_')[2]
          const checkType = CodeEnum.REPORT_TYPE_42.key.split('_')[2]
          if (!this.printId) {
            const arr = this.printerlist.filter(item => item.reportType == printType)
            this.printId = arr.length === 1 ? arr[0].rid : arr.find(item => item.ifDefault)?.rid
          }
          const arr1 = this.printerlist.filter(item => item.reportType == checkType)
          this.checkOrderId = arr1.length === 1 ? arr1[0].rid : arr1.find(item => item.ifDefault)?.rid
        }
      })
    },
    // 流转单 打印/预览（二选一）
    clickChage(type) {
      // 取消勾选
      if (this.checkList.indexOf(type) !== -1) {
        this.checkList = []
      } else {
        this.checkList = []
        this.checkList.push(type)
      }
    },
    // 重新设置打印机
    resetPrinter() {
      this.$refs.actionIndex.setreportTypeList([CodeEnum.REPORT_TYPE_18.key, CodeEnum.REPORT_TYPE_19.key, CodeEnum.REPORT_TYPE_42.key])
    },
    registerActionWidth(offsetWidth, offsetHeight) {
      this.ActionWidth = offsetWidth
    },
    registerActionPrintWidth(offsetWidth, offsetHeight) {
      this.printWidth = offsetWidth
    },
    // 父级尺寸改变回调
    registerRightHeight(offsetWidth, offsetHeight) {
      this.rightHeight = offsetHeight
    },
    registerUserHeight(offsetWidth, offsetHeight) {
      this.userHeight = offsetHeight
    },

    // 项目组合尺寸改变回调
    dragVerticalHeight(offsetWidth, offsetHeight) {
      this.verticalHeight = offsetHeight
    },

    // 体检类型、转岗切换
    eventPeTypeList({ peType, mutexPeTypeList, ifTransfer }) {
      this.peType = peType
      this.mutexPeTypeList = mutexPeTypeList
      // 转岗按钮切换
      if (~~this.peType === 7 && !mutexPeTypeList.length) {
        this.mutexPeTypeList = [CodeEnum.PE_RADIATION.key, CodeEnum.PE_PROFESSIONAL.key]
      }
      // 人员信息
      const ifEemplyInfo = this.$refs.registerUserIndex.getIfClearPeTypeInfo(peType, mutexPeTypeList, ifTransfer)
      // 转岗
      const ifTransferFlag = this.$refs.RegisterTransferIndex && this.$refs.RegisterTransferIndex.getIfClearPeTypeInfo(mutexPeTypeList, ifTransfer)
      // 项目组合信息
      const ifBhkSchList = this.$refs.registerPlan.getIfClearPeTypeInfo(peType, this.mutexPeTypeList, ifTransfer)
      // 判断有没有要清除的对应的体检类型的套餐或是项目组合
      const arr = []
      arr.push(ifEemplyInfo, ifTransferFlag, ifBhkSchList)
      const flag = arr.indexOf(true) !== -1 ? true : false
      // 提示信息
      this.$refs.registerPeIndex.setMessageInfo(flag, peType)
    },

    // 清除对应的体检类型信息
    eventClearRelatedTypeInfo() {
      // 人员信息
      this.$refs.registerUserIndex.setClearRelatedPeTypeInfo(this.peType, this.mutexPeTypeList)
      // 清除vuex中对应的体检类型的套餐
      Tool.removePeTypeBhkschList(this, this.mutexPeTypeList, true)
      // 清除危害因素对应项目组合中的的体检类型
      Tool.removePeTypeHazardsList(this, this.mutexPeTypeList)
      // 清除vuex中的后加的对应的体检类型的项目组合
      Tool.removePeTypeAfterList(this, this.mutexPeTypeList)
      // 点击转岗按钮的切换
      if (~~this.peType === 7) {
        // 清除转岗信息
        this.$refs.RegisterTransferIndex && this.$refs.RegisterTransferIndex.setClearRelatedPeTypeInfo()
        // 清除vuex中的职业和放射套餐
        Tool.removePeTypeBhkschList(this, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
        // 清除在岗状态、危害因素、危害因素项目组合
        Tool.clearHazardsInfo(this)
        // 清除vuex中的后加的职业和放射的项目组合
        Tool.removePeTypeAfterList(this, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
      }
    },

    // 企业信息修改，用工单位信息修改
    eventChangePerCrptRid({ perCrptRid, workCrptRid }) {
      // 用工单位rid存在 优先使用用工单位rid
      const rid = workCrptRid ? workCrptRid : perCrptRid
      // 套餐
      this.$refs.registerPlan.setPerCrpt(rid)
      // 部门
      if (this.ifTransfer) this.$refs.RegisterTransferIndex.setOrgan(rid)
    },

    // 获取岗位信息
    eventWorkInfoList() {
      // 转岗和非转岗
      this.workInfoList = !this.ifTransfer ? this.$refs.registerUserIndex.getWorkInfoList() : this.$refs.RegisterTransferIndex.getWorkInfoList()
      this.$refs.registerPlan.setWorkInfoList(this.workInfoList || [])
    },

    // 更新套餐
    updatePackage() {
      if (this.medicalInfo.flag) {
        this.ifToday = this.medicalInfo.flag
      }
      // 登记信息套餐更新
      Tool.getDetails(this, this.medicalInfo, true)
    },

    // 预约复检信息弹框显示
    eventDialogRecheck(obj) {
      this.$refs.dialogRecheck.setDialogShow(obj)
    },

    // 预约复检历史人员信息赋值
    eventHistoryInfo(remindMess) {
      this.personStatus = 1
      this.remindMess = remindMess
      this.$refs.registerUserIndex.setHistoryInfo()
      // vuex 体检类型赋值
      this.$store.commit('REGISTER_PE_TYPE_LIST', this.PeTypeList)
      // vuex 转岗赋值
      this.$store.commit('REGISTER_IF_TRANSFER', this.ifTransfer)
    },

    // 获取预约、复检、今日登记详情信息
    eventRecheck(obj) {
      // 今日登记
      if (obj.flag) return Tool.getDetails(this, obj)
      // 预约、复检、延期
      this.personStatus = obj.differenceType === 1 && !obj.flag ? 2 : obj.differenceType === 2 && !obj.flag ? 3 : ''
      this.remindMess = obj.remindMess || ''
      // 设置vuex中预约、复检
      this.$store.commit('REGISTER_DIFF', obj.differenceType)
      this.medicalInfo = { ...obj }
      // 获取详情
      Tool.getDetails(this, obj)
    },
    eventCopy(obj) {
      if (this.differenceType !== 0) return this.$msSystem.message(`已有登记信息不能复用`, 'error')
      Tool.getDetails(this, obj, undefined, true)
    },
    // 消息提醒
    eventMessageRemind(remindMessList, flag) {
      this.$refs.actionIndex.setMessageList(remindMessList, flag)
    },

    // 新增人员状态
    addPersonStatus() {
      this.personStatus = 0
      this.remindMess = ''
    },

    // 清除页面信息
    eventClear() {
      if (this.differenceType !== 0) Tool.accordingConfigClear(this, true, 1)
      Tool.accordingConfigClear(this, false, 1)
    },

    // 身份证读卡，头像回显
    eventRegisterPortrait(photoPath, flag) {
      if (flag) return this.$refs.registerPortraitIndex.setIdcPhotoBase64(photoPath)
      this.$refs.registerPortraitIndex.setPhotoPath({ idcPhotoPath: photoPath })
    },

    // 上传图片成功
    uploadSuccess() {
      const obj = this.$refs.registerPortraitIndex.getPhotoPath()
      this.idcPhotoPath = obj.idcPhotoPath
      this.livePhotoPath = obj.livePhotoPath
      // 登记提交
      Tool.registerApi(this)
    },

    // 上传图片失败
    uploadError() {},

    // 提交
    submit() {
      if (this.routerLoading) return
      this.$msSystem.throttle(async () => {
        // 人员信息必填验证
        if (!this.$refs.registerUserIndex.getUserInfoValidate()) return
        // 转岗信息必填验证
        if (this.ifTransfer && !this.$refs.RegisterTransferIndex.getWorkInfoListValidate()) return
        this.workInfoList = !this.ifTransfer ? this.$refs.registerUserIndex.getWorkInfoList() : this.$refs.RegisterTransferIndex.getWorkInfoList()
        // 项目组合必选验证
        if (this.$refs.registerPlan.getBhkitmcombiValidate(this.workInfoList)) return
        // 收费项目非体检费输入数量必填校验
        if (this.$refs.registerCharge && !this.$refs.registerCharge.getBhkchgListValidate()) return
        // 项目组合中是否停用，是否包含有停用的收费项目
        if (CommonJs.submitEnableNot(this.bhkcombiList, this.bhkchgList)) return this.$msSystem.message(`选择的项目组合中包含停用项目、或停用收费项目，不能添加`, 'error')
        // 获取提交数据
        Tool.getSubmitData(this)
        this.newBarCode = false
        const flag = this.ifAddCombiList()
        // 新增
        if (!this.submitData.rid || !flag) return Tool.registerSubmit(this)
        // 修改
        try {
          const bhkIdList = Array.of(this.submitData.rid)
          const bhkitmcombiList = []
          this.submitData.bhkcombiList.forEach(e => {
            bhkitmcombiList.push({
              bhkitmcombiId: e.bhkitmcombiId
            })
          })
          const { ifNewBarcode } = await CommonJs.ifRegenerateBarCode(this, bhkIdList, bhkitmcombiList)
          // 提交
          if (!ifNewBarcode) return Tool.registerSubmit(this)
          // 弹框选择是否重新生成条码号
          this.barcodeVisible = true
        } catch (message) {
          this.$msSystem.message(message, 'error')
        }
      }, 2000)
    },

    // 判断是否有新增项目组合
    ifAddCombiList() {
      const oldCombList = this.oldBhkcombiList.map(e => ({ rid: e.rid }))
      const newCombList = this.submitData.bhkcombiList.map(e => ({ rid: e.bhkitmcombiId }))
      return this.$msSm.md5(JSON.stringify(oldCombList.sort(CommonJs.compare('rid')))) !== this.$msSm.md5(JSON.stringify(newCombList.sort(CommonJs.compare('rid'))))
    },

    // 新增加的项目组合是否重新生成条码号
    confirmBarcode() {
      this.barcodeVisible = false
      Tool.registerSubmit(this)
    },

    // 转岗信息校验提示文字位置优化
    validateMsForm() {
      this.$nextTick(() => {
        this.$msSystem.formErrorScrollbarY(this, this.$refs['msScrollbarY'])
      })
    },
    //设置仪器连接
    setInstrument() {
      this.$refs[this.instrumentConnectIndex].openInstSelectDialog()
    },
    // 获取当前选中人头像-设置到双目摄像头中
    portraitUrl(file) {
      this.$refs[this.instrumentConnectIndex] && this.$refs[this.instrumentConnectIndex].setCameraFile(file)
    },
    // 打开双目摄像头
    openCarame(flag) {
      // 设置拍照组件类型
      this.$refs.registerPortraitIndex.setCamareType(flag)
    },
    // 打开摄像头-开启人脸识别结果
    faceMatchSuccess(state) {
      // 1 对比成功 2 失败
      this.identifyResult = state
      this.$refs['registerPortraitIndex'] && this.$refs['registerPortraitIndex'].setFaceSuccess(state)
    },
    // 打开添加体检卡弹框
    showPecardAdd() {
      this.$refs.PecardAddIndexRef?.setShow()
    },
    // 添加体检卡
    addPecard(pecard) {
      this.$refs.PecardIndexRef?.addPecard(pecard)
    },
    // 体检卡变更回调
    pecardChange() {
      this.totalCardAmount = this.calculateCardAmount()
    },
    // 计算卡面金额合计
    calculateCardAmount() {
      let amount = new BigNumber(0)
      const pecardList = this.$refs.PecardIndexRef?.getPecardList()
      pecardList.forEach(item => {
        amount = amount.plus(new BigNumber(item.remainAmount))
      })
      return amount.toFixed(2)
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 退出当前模块
    eventExit() {
      const oldMsForm = {},
        newMsForm = {}
      // 获取用户个人信息
      oldMsForm.userInfo = CommonJs.handlerFormEmpty(this.$refs.registerUserIndex.getOldUserInfo())
      newMsForm.userInfo = CommonJs.handlerFormEmpty(this.$refs.registerUserIndex.getData())
      if (this.ifTransfer) {
        // 获取转岗岗位信息
        newMsForm.workInfoList = this.$refs.RegisterTransferIndex.getWorkInfoList()
      }
      // 获取项目组合信息
      oldMsForm.bhkcombiList = this.oldBhkcombiList
      newMsForm.bhkcombiList = CommonJs.planBhkCombHandler(this.bhkcombiList)
      // 获取收费项目信息
      oldMsForm.bhkchgList = this.oldBhkchgList
      newMsForm.bhkchgList = CommonJs.planBhkChgHandler(this.bhkchgList)
      if (this.$msSm.md5(JSON.stringify(oldMsForm)) !== this.$msSm.md5(JSON.stringify(newMsForm))) {
        // 有信息未保存的时候要提示
        this.$msSystem
          .windowTop()
          .vm.$msgbox({ customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', title: '信息提示', message: '请确认是否退出？', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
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
    this.$refs.registerPortraitIndex && this.$refs.registerPortraitIndex.setClearCamera()
    // 还原摄像头store状态
    this.$msLocalStorage.addLocalStorage([{ key: 'IF_CAMERA_OPEN', value: JSON.stringify(0) }])
    this.$msLocalStorage.addLocalStorage([{ key: 'IF_REGISTER_CAMERA_OPEN', value: JSON.stringify(0) }])
  }
}
</script>

<style lang="less" scoped>
.split-line {
  margin: 0 !important;
}
.info-box {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding: 0 20px;
  &-top {
    display: flex;
    justify-content: space-between;
    height: 50px;
    font-size: 14px;
    line-height: 50px;
    color: #595959;
  }
  &-body {
    flex: 1;
    height: 0;
    overflow: hidden;
    &-person {
      margin-top: 25px;
      > div {
        display: flex;
        align-items: center;
      }
      .name {
        font-size: 18px;
        font-weight: 500;
        color: #202937;
      }
      .age {
        width: 45px;
        height: 18px;
        line-height: 18px;
        color: #595959;
        text-align: center;
        background: #dfe5ff;
      }
    }
    &-package {
      display: flex;
      .case-image {
        flex-shrink: 0;
        width: 82px;
        height: 82px;
        border-radius: 4px;
        box-shadow: 0 2px 2px 0 #e4e5e8;
        img {
          width: 100%;
          height: 100%;
        }
      }
      .content {
        display: flex;
        flex: 1;
        flex-direction: column;
        width: 0;
        margin-left: 25px;
        .title {
          font-size: 16px;
          font-weight: 500;
          color: #4a4a4a;
        }
        .check-item {
          display: -webkit-box !important;
          flex: 1;
          width: 100%;
          height: 0;
          padding-right: 100px;
          margin-top: 15px;
          overflow: hidden;
          font-size: 12px;
          font-weight: 400;
          color: #666;
          text-align: left;
          text-overflow: ellipsis;
          word-break: break-all;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical !important;
        }
        .amount {
          font-family: 'PingFang SC', 'PingFang SC-Semibold';
          font-size: 16px;
          font-weight: 600;
          color: #ff6d04;
          text-align: right;
        }
      }
    }
  }
}
.register-index {
  height: 100%;
  /deep/.action-index-left > .el-button-group {
    width: 100%;
  }
  /deep/.instrument-connect {
    margin: 0 !important;
  }
  &-top {
    display: flex;
    align-items: center;
    &-btn-img {
      display: inline-block;
      width: 15.49px;
      height: 15.49px;
      margin-right: 8px;
      background-size: 100% 100% !important;
    }
    &-print {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      justify-content: flex-start;
      padding-left: 12px;
      .ms-checkbox-group {
        white-space: nowrap !important;
      }
      &-label {
        width: 50px;
        height: 12px;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
        font-size: 12px;
        font-weight: 400;
        line-height: 12px;
        color: #202937;
        text-align: left;
      }
    }
  }
  &-content {
    display: flex;
    width: 100%;
    height: calc(100% - 54px);
    &-left {
      position: relative;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: 638px !important;
      height: 100%;
      padding-bottom: 28px;
      border-right: 4px solid #d1d6df;
      // overflow-y: auto;
    }
    &-right {
      display: flex;
      flex-direction: column;
      width: calc(100% - 638px);
      min-width: 400px;
      height: 100%;
    }
  }
}
/deep/ .wx-dialog {
  .el-dialog__header {
    display: none;
  }
  .el-dialog__body {
    border-radius: 7px;
  }
  &-content {
    position: relative;
    width: 100%;
    height: 449px;
    overflow: hidden;
    background: url('../../../assets/images/register/wx-bg.png') center center no-repeat;
    background-size: 100% 100%;
    &-tip {
      margin-top: 30px;
      font-size: 20px;
      font-weight: 600;
      line-height: 28px;
      color: #3b3939;
      text-align: center;
    }
    &-box {
      width: 574px;
      height: 271px;
      margin: 25px auto 30px;
      background: #fff;
      border-radius: 7px;
      box-shadow: 1px 2px 7px 0 #e5ebff;
      .wx-scan-box {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-top: 37px;
        font-size: 14px;
        font-weight: 400;
        line-height: 14px;
        color: #595959;
        text-align: center;
        img {
          width: 150px;
          height: 150px;
          margin-bottom: 28px;
        }
      }
    }
    &-footer {
      display: flex;
      justify-content: flex-end;
      padding-right: 30px;
      .ms-button {
        width: 100px !important;
        height: 38px !important;
        border-radius: 8px !important;
      }
    }
  }
  &-close {
    position: absolute;
    top: 16px;
    right: 16px;
    font-size: 22px;
    color: #919191;
  }
}
.register-pernum-index-user {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-left: 12px;
  &-message {
    font-size: 12px;
  }
}
.register-pernum-index-check {
  display: flex;
  align-items: center;
  margin-right: 12px;
}
.ms-sign {
  line-height: 17px !important;
}
</style>

<style lang="less"></style>
