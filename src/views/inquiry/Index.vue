<template>
  <!-- 问诊 -->
  <div class="inquiry-index" v-shortkey="sbkeys" @shortkey="sbkeys.length > 0 ? tj() : ''">
    <!-- 串口通信    -->
    <ms-ipc ref="wsSerialRef" @message="wsSerial" @connect="connect"></ms-ipc>
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2, 3, 4]" @cx="eventCx" @tj="$msSystem.throttle(tj, 2000)" @chex="chex" @bc="$msSystem.throttle(bc, 2000)" @lsdr="dr" @dy="dy" @resetPrinter="resetPrinter" @lc="viewProcess" @zl="relatedData" @wz="historyBar(0)" @ls="historyBar(1)" @mbpz="dyTempaltePz" @hy="checkSignal" @qm="signature" @sm="scanning" @setInstrument="setInstrument" @eventExit="eventExit">
      <template slot="btn-right">
        <!--仪器连接组件-->
        <instrument-connect-index :ref="instrumentConnectIndex" @faceMatchSuccess="faceMatchSuccess" @changeInst="changeInst"></instrument-connect-index>
      </template>
    </action-index>
    <!-- 主体内容 -->
    <dept-search-index-1 ref="deptSearchIndex" @eventTableCurrent="deptSearchTableCurrent" :deptSearchModule="1" :deptSpecFunc="deptSpecFunc" :editing="editing" @getDataListLength="setIsShow" @upperHeadFile="getHeadFile">
      <template slot="rightSlot">
        <!-- 问诊组件 -->
        <inquiry-inquiry-index ref="inquiryInquiryIndexRef" :badrsnList="badrsnList" @saveSign="ptSignSuccess" @eventLayoutActionListDisabled="eventLayoutActionListDisabled" @eventCx="eventCx" @eventDeptSearchState="eventDeptSearchState" @eventEditing="eventEditing" :isShowTabOne.sync="isShowTabOne" :isShowTabTwo.sync="isShowTabTwo"></inquiry-inquiry-index>
      </template>
    </dept-search-index-1>

    <!-- 查看流程弹框 -->
    <process-index :ref="processInquiry"></process-index>
    <!-- 提醒资料弹框 -->
    <remind-bhk-index :ref="remindBhkInquiry"></remind-bhk-index>
    <!-- 历史|问诊弹框 -->
    <history-index :ref="historyInquiry" :isShowTabOne.sync="isShowTabOne" :isShowTabTwo.sync="isShowTabTwo"></history-index>
    <ms-signature ref="msSignatureRef" @success="ptSignSuccessBefore" @error="ptSignError"></ms-signature>
    <!-- 高拍仪组件 -->
    <ms-gpy ref="wsDllGpyRef" :type="1" @message="sacnningFile"></ms-gpy>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import InquiryInquiryIndex from './components/inquiry/Index.vue'
import ProcessIndex from './../dept_exam/components/process/Index.vue'
import RemindBhkIndex from './../dept_exam/components/remind_bhk/Index.vue'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import sbkey from '@/mixins/sbkey.js'

export default {
  name: 'InquiryIndex',
  mixins: [sbkey],
  components: { InquiryInquiryIndex, ProcessIndex, RemindBhkIndex, HistoryIndex },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      menuCode: '42e5f817c9021787',
      processInquiry: 'processInquiry' + this.$msSystem.uuid(),
      remindBhkInquiry: 'remindBhkInquiry' + this.$msSystem.uuid(),
      instrumentConnectIndex: 'inquiry' + this.$msSystem.uuid(),
      historyInquiry: 'historyInquiry' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx' },
        { name: 'tj', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'bc', disabled: true },
        {
          name: 'lsdr',
          disabled: true,
          istwinkle: true
        },
        { name: 'dy', disabled: true },
        { name: 'lc', disabled: true },
        { name: 'zl', disabled: true },
        {
          name: 'wz',
          disabled: true
        },
        { name: 'ls', disabled: true },
        { name: 'mbpz', disabled: true },
        { name: 'hy', disabled: false },
        { name: 'qm', disabled: false },
        { name: 'sm', disabled: true }
      ],

      deptSpecFunc: CodeEnum.OCC_INQUIRY.key,
      editing: false,
      bhkId: '',
      deptId: '',
      empId: '',
      ifExve: false, // 是否录入完成
      isshow: false,
      isShowTabOne: true,
      isShowTabTwo: true,
      badrsnList: [],
      bhkCode: '',
      personName: '',
      moniType: '', //监测类型
      crptId: '', // 企业 | 用工单位rid
      // 仪器选择缓存用的key
      instUuid: 'd08d986176a311ed90b2000c290b000c',
      SN: '',
      SNList: [],
      checkState: true, //true核验、false签名
      instType: '', //当前设备类型
      ptSignIsOpen: false, //普通签名版是否打开
      ptSignBase64: '' //暂存普通签名版base64
    }
  },
  created() {
    this.$msApiCache.currencyCacheValue(this, '/npe/getBadrsnList-0', false, CodeEnum.HAZARD_FACTORS_TYPE.key, 'badrsnList', badrsnList => {
      badrsnList?.map(e => {
        if (e.upBadrsnCode && !e.ifStd) {
          e.color = '#2683eb'
        }
        return e
      })
      this.badrsnList = badrsnList
    })
  },
  async mounted() {
    this.instrumentList()
    // 主窗口tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
    // 默认搜索
    // this.$refs['deptSearchIndex'] && this.$refs['deptSearchIndex'].setSearch()
    // 设置双目摄像头选择
    this.$refs[this.instrumentConnectIndex].initInstrumentList(this.menuCode, 4)
    this.open()
    const instCache = await this.$msJsStore.getJsStore(CodeEnum.SIGN_NATURE.key)
    if (instCache) {
      this.SN = instCache
    }
  },
  watch: {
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
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    changeInst(SN, inst) {
      this.instType = inst.instType
      this.SN = SN[0] ?? ''
    },
    instrumentList() {
      this.$msSystem.get(this.api + '/npe/getDeptInstList-1', { ifEnable: true }, true, true, data => {
        if (data.type === '00') {
          this.SNList = data.instTypeList.filter(item => item.instType == CodeEnum.INSTRUMENT_SIGNTURE.key).map(it => it.instCode)
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
      })
    },
    // 串口通信
    wsSerial(message) {
      if (message.operate == 'getSN') {
        if (this.SN !== message.SN || (message.SN == '' && this.SN !== '')) {
          return this.$msSystem.message('该设备未连接', 'error')
        }
        if (!this.SNList.includes(message.SN)) {
          return this.$msSystem.message('该设备未注册', 'error')
        }
        if (this.checkState) {
          //核验
          this.$msSystem.get(this.api + '/npe/querySignatureBoardFile-1', { bhkCode: this.bhkCode }, true, true, res => {
            if (res.type === '00') {
              if (res.face == '') {
                this.$refs['wsSerialRef'] && this.$refs['wsSerialRef'].send({ apuType: 'EXM', operate: 'verification', bhkCode: this.bhkCode, empName: this.personName, face: 'none', fingerprint: '' })
                this.$msSystem.message('未能获取到用户身份证信息', 'error')
              } else {
                this.$refs['wsSerialRef'] && this.$refs['wsSerialRef'].send({ apuType: 'EXM', operate: 'verification', bhkCode: this.bhkCode, empName: res.empName, face: res.face, fingerprint: res.fingerprint !== '' ? this.$msSm.sm4JsEncrypt(res.fingerprint) : '' })
              }
            } else {
              // this.$refs['wsSerialRef'] && this.$refs['wsSerialRef'].send({ apuType: 'EXM', operate: 'verification', bhkCode: this.bhkCode, empName: this.personName, face: 'none', fingerprint: '' })
              this.$msSystem.message(res.mess, 'error')
            }
          })
        } else {
          //签名
          // 未问诊
          if (!this.ifExve) return this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].tj(true, true, 1)
          // 已问诊
          this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].commitDy(true, 1)
        }
      }
      if (message.operate == 'faceApp') {
        if (message.faceState == '1') {
          this.$msSystem.message('人脸核验通过', 'success')
        } else {
          this.$msSystem.message('人脸核验失败', 'error')
        }
      }
      if (message.operate == 'fingerApp') {
        if (message.fingerState == '1') {
          this.$msSystem.message('指纹核验通过', 'success')
        } else if (message.fingerState == '3') {
          this.$msSystem.message('指纹采集失败', 'error')
        } else if (message.fingerState == '4') {
          this.$msSystem.message('指纹采集成功', 'success')
          this.$msSystem.postJson(this.api + '/npe/saveFingerPrint-1', { bhkCode: this.bhkCode, fingerPrintBase64: message.fingerprint != '' ? this.$msSm.sm4JsDecrypt(message.fingerprint) : '' }, true, true, res => {
            if (res.type == '00') {
              this.$msSystem.message('指纹保存成功', 'success')
            }
          })
        } else {
          this.$msSystem.message('指纹核验失败', 'error')
        }
      }
      if (message.operate == 'signApp') {
        this.$msSystem.postJson(
          this.api + '/npe/uploadPdfOrPicBase64Data-1',
          [
            {
              fileName: '1',
              fileData: message.sign
            }
          ],
          true,
          true,
          data => {
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            const fileList = data?.filePathList[0]
            this.$msSystem.postJson(this.api + '/npe/saveSignaturePath-1', { bhkRid: message.rid, signaturePath: fileList }, true, true, res => {
              if (res.type == '00') {
                this.$msSystem.message('签名保存成功', 'success')
                // 获取签名pdf、上传
                this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].commitSignPdf(message.rid, message.peType, 2)
              }
            })
          }
        )
      }
    },
    // socket连接状态
    connect(connect) {},
    // 串口open
    open() {
      // hexStr 是否按十六进制发送和接收  0:否 1:是
      this.$refs['wsSerialRef'] && this.$refs['wsSerialRef'].send({ apuType: 'EXM', operate: 'openPc' })
    },
    // 串口send
    send() {
      this.$refs['wsSerialRef'] && this.$refs['wsSerialRef'].send({ apuType: 'COM', operate: 'send', comName: 'COM2', cmd: '65' })
    },
    // 串口close
    close() {
      this.$refs['wsSerialRef'] && this.$refs['wsSerialRef'].send({ apuType: 'COM', operate: 'close', comName: 'COM2' })
    },
    // 检查中卫信设备通信服务运行状态
    check() {
      this.$refs['wsSerialRef'] && this.$refs['wsSerialRef'].check()
    },
    // 问诊单打印模板配置
    dyTempaltePz() {
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].dyTempaltePz()
    },
    // 查询
    eventCx() {
      // 如果正在加载，则return
      if (this.routerLoading) return
      // 查询
      this.$refs['deptSearchIndex'] && this.$refs['deptSearchIndex'].setSearch()
    },
    // 提交
    tj() {
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].tj(true)
    },
    // 撤销
    chex() {
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].chex()
    },
    // 保存
    bc() {
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].tj(false)
    },
    // 导入
    dr() {
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].dr()
    },
    // 打印
    dy() {
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].dy()
    },
    //查看体检流程
    viewProcess() {
      if (!this.bhkId) return this.$msSystem.message(`当前人员无流程信息`, 'error')
      this.$nextTick(() => {
        this.$refs[this.processInquiry] && this.$refs[this.processInquiry].setOpenProcessShow({ bhkId: this.bhkId, deptId: this.deptId })
      })
    },
    // 资料
    relatedData() {
      if (!this.bhkId) return
      this.$refs[this.remindBhkInquiry] && this.$refs[this.remindBhkInquiry].setShow(this.bhkId)
    },
    /**
     * 顶部历史记录弹框
     */
    historyBar(data) {
      if (!this.empId) return
      this.$refs[this.historyInquiry] && this.$refs[this.historyInquiry].setShow(data, this.empId)
    },
    // 重置打印机
    resetPrinter() {
      this.$refs['actionIndex'] && this.$refs['actionIndex'].setreportTypeList([CodeEnum.REPORT_TYPE_30.key, CodeEnum.REPORT_TYPE_31.key])
    },
    // 表格选中项事件
    deptSearchTableCurrent(row) {
      if (row) {
        this.bhkId = row.rid
        this.deptId = row.deptId
        this.empId = row.fkByEmpId?.rid
        this.ifExve = row.ifExve
        this.bhkCode = row.bhkCode
        this.personName = row.personName
        this.moniType = row.moniType || ''
        this.crptId = row?.fkByWorkCrptId?.rid ? row?.fkByWorkCrptId?.rid : row?.fkByPerCrptId?.rid || ''
      } else {
        this.bhkId = ''
        this.deptId = ''
        this.empId = ''
        this.ifExve = ''
        this.bhkCode = ''
        this.personName = ''
        this.moniType = ''
        this.crptId = ''
      }
      // 表格选中项事件
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].searchBhkId(row?.rid, { moniType: this.moniType, crptId: this.crptId })
    },
    setIsShow(length) {
      if (length > 0) {
        this.isshow = true
      } else {
        this.isshow = false
      }
    },
    // 获取当前选中人头像-设置到双目摄像头中
    getHeadFile(file) {
      this.$refs[this.instrumentConnectIndex] && this.$refs[this.instrumentConnectIndex].setCameraFile(file)
    },
    //设置仪器连接
    setInstrument() {
      this.$refs[this.instrumentConnectIndex].openInstSelectDialog()
    },
    // 打开摄像头-开启人脸识别结果
    faceMatchSuccess(flag) {
      this.$refs['deptSearchIndex'] && this.$refs['deptSearchIndex'].setFaceSuccess(flag)
    },
    // tab关闭
    eventExit() {
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].eventExit(this.menuCode)
    },
    // 核验
    checkSignal() {
      if (this.SN == '') return
      this.$refs['wsSerialRef'] && this.$refs['wsSerialRef'].send({ apuType: 'EXM', operate: 'getSN' })
      this.checkState = true
    },
    // 签名
    signature() {
      if (!this.instType) {
        return this.$msSystem.message(`请先选择签名设备`, 'error')
      }
      if (this.instType === '10370009') {
        //智能核签设备
        if (this.SN == '') return
        this.$refs['wsSerialRef'] && this.$refs['wsSerialRef'].send({ apuType: 'EXM', operate: 'getSN' })
        this.checkState = false
      } else {
        //普通签名版
        this.ptSignIsOpen = true
        this.$refs['msSignatureRef'] && this.$refs['msSignatureRef'].open()
      }
    },
    // 设置eventLayoutActionList的禁用状态
    eventLayoutActionListDisabled(disabledList) {
      for (let i = 0, length = disabledList.length; i < length; i++) {
        this.layoutActionList[disabledList[i].index].disabled = disabledList[i].disabled
        if (disabledList[i].index == 4) {
          this.layoutActionList[disabledList[i].index].istwinkle = disabledList[i].istwinkle == undefined ? true : false
        }
      }
    },
    // 设置deptSearchIndex的状态
    eventDeptSearchState(ifState) {
      this.$nextTick(() => this.$refs['deptSearchIndex'] && this.$refs['deptSearchIndex'].setIfState(ifState))
    },
    // 设置编辑状态
    eventEditing(editing) {
      this.editing = editing
    },

    ptSignSuccessBefore(base64) {
      this.ptSignIsOpen = false
      this.ptSignBase64 = 'data:image/png;base64,' + base64
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].tj(false, undefined, undefined, true)
    },

    ptSignSuccess(base64) {
      this.ptSignIsOpen = false
      // const base64png = 'data:image/png;base64,' + base64
      this.$msSystem.postJson(
        this.api + '/npe/uploadPdfOrPicBase64Data-1',
        [
          {
            fileName: '1',
            fileData: this.ptSignBase64,
            ifReplace: true
          }
        ],
        true,
        true,
        data => {
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          const fileList = data?.filePathList[0]
          this.$msSystem.postJson(this.api + '/npe/saveSignaturePath-1', { bhkRid: this.bhkId, signaturePath: fileList }, true, true, res => {
            if (res.type == '00') {
              this.$msSystem.message('签名保存成功', 'success')
              // 获取签名pdf、上传
              let peType = ''
              const workInfoList = JSON.parse(JSON.stringify(this.$refs['inquiryInquiryIndexRef'].workInfoList))
              const peTypeList = workInfoList.map(item => item.peType)
              if (peTypeList.includes(4)) {
                peType = 4
              } else {
                peType = 3
              }
              this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].commitSignPdf(this.bhkId, peType, 2)
            }
          })
        }
      )
    },

    ptSignError(res) {
      this.ptSignIsOpen = false
      this.$msSystem.message(res, 'error')
    },
    // 扫描（高拍仪扫描文件）
    scanning() {
      // 主窗口高拍仪
      this.$refs['wsDllGpyRef'] && this.$refs['wsDllGpyRef'].openGpy()
    },
    // 获取高拍仪扫描文件
    sacnningFile(result) {
      this.$refs['inquiryInquiryIndexRef'] && this.$refs['inquiryInquiryIndexRef'].sacnningFile(result)
    }
  },
  beforeDestroy() {
    // 还原摄像头store状态
    this.$msLocalStorage.addLocalStorage([{ key: 'IF_CAMERA_OPEN', value: JSON.stringify(0) }])
    // 串口close
    this.$refs['wsSerialRef'] && this.$refs['wsSerialRef'].send({ apuType: 'COM', operate: 'close', comName: 'COM2' })
  }
}
</script>

<style lang="less" scoped>
.inquiry-index {
  height: 100% !important;
  /deep/ .dept-search-index-right {
    height: 100% !important;
    background: var(--pageBackGroundColor) !important;
    border-left: 1px solid #c6cfde !important;
  }
}
</style>

<style scoped></style>

<style lang="less"></style>
