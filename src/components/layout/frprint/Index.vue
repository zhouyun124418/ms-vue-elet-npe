<template>
  <div>
    <!-- 选择目录文件下载 -->
    <ms-ipc :ref="wsDownloadRef" @message="wsDownload" @connect="connect"></ms-ipc>
    <!-- fastreport -->
    <ms-fastreport :ref="msFastreport" @callback="printCallBack" @errorCallback="errorCallback" @connect="connect"></ms-fastreport>
    <!-- 打印机设置 -->
    <Chooseprinter ref="chooseprint" @checkedprinter="checkedprinter" :title="title" />
    <!-- 批量处理弹窗 -->
    <el-dialog class="dialog" custom-class="ms-dialog" :title="'批量' + batchtitle" width="530px" :visible.sync="visible" :close-on-click-modal="false">
      <div class="batch-submit-waiting">
        <div>
          <img v-if="count < allcount" src="@/assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
          <img v-if="count == allcount" src="@/assets/images/dept_exam/img_finish.svg" width="50" height="50" />
        </div>
        <div v-if="count < allcount">处理中 ({{ count }}/{{ allcount }}) …</div>
        <div v-if="count == allcount">批量{{ batchtitle }}成功 ({{ count }}/{{ allcount }})</div>
        <div>
          <el-progress :percentage="percentage" :stroke-width="10" :show-text="false"></el-progress>
          <el-button v-if="count == allcount" class="ms-button ms-button-secondary-28" @click="visible = false">关闭</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'Frprint',
  props: {
    num: {
      type: Number,
      default: 1
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      wsDownloadRef: 'wsDownload' + this.$msSystem.uuid(),
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      connectIpc: false,
      intfac: '', //接口地址
      reportType: '',
      requestmode: '',
      dataList: [],
      printList: [],
      deviceName: '',
      title: '',
      directType: 1,
      dataInfo: {},
      responseInfo: {},
      visible: false,
      count: 0,
      allcount: 0,
      batchtitle: '',
      printCout: 0,
      printSum: 0,
      ifExport: false,
      ifPublish: false,
      isVisible: false,
      dir: '' // 选择本地文件夹
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    percentage() {
      return (this.count / this.allcount) * 100 || 0
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  watch: {
    // 监听中卫信通讯服务连接
    async connectIpc(v) {
      if (v) {
        if (this.directType === 6) return this.caseDirectTypeDy()
        const deviceNamemodeltype = JSON.parse(await this.$msJsStore.getJsStore(this.reportType))
        if (deviceNamemodeltype && deviceNamemodeltype.deviceName && (this.directType === 1 || this.directType === 3)) {
          this.deviceName = deviceNamemodeltype.deviceName
          // 初始化打印数据
          this.initDyData()
          this.caseDirectTypeDy()
          return
        }
        // if ((!deviceNamemodeltype || !deviceNamemodeltype.deviceName) && (this.directType === 1 || this.directType === 3)) {
        //   this.title = CodeEnum[this.reportType] && CodeEnum[this.reportType].value
        //   this.$refs.chooseprint.showprinter()
        //   return
        // }
        // 初始化打印数据
        this.initDyData()
        // 打印|预览|导出
        this.caseDirectTypeDy()
      }
    }
  },
  mounted() {},
  methods: {
    // fastreport组件初始化
    initFastreport() {
      this.$nextTick(() => {
        this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
      })
    },
    // socket连接状态(中卫信服务)
    async connect(connect) {
      this.connectIpc = connect
      if (!connect) {
        this.count = 0
        this.printCout = 0
        this.allcount = 0
        this.$store.commit('ROUTER_LOADING', false)
      }
    },

    // 错误回调
    errorCallback(message) {
      if (this.ifPublish) return this.$emit('returnPrintType', { type: 1, list: this.printList, ifError: true })
    },

    // 打印回调
    printCallBack(operate, reportName, uploadUrl, rid) {
      this.operate = operate
      // 保存 | 关闭-未做任何处理、导出
      // if (operate === '0' || operate === '1' || operate === '3') return
      // 体检报告-导出上传到服务器
      if (operate === '3' && (((this.ifPublish || this.directType == 7) && (this.reportType === CodeEnum.REPORT_TYPE_444.key || this.reportType === CodeEnum.REPORT_TYPE_111.key || this.reportType === CodeEnum.REPORT_TYPE_20.key)) || this.reportType === CodeEnum.REPORT_TYPE_30.key || this.reportType === CodeEnum.REPORT_TYPE_31.key)) {
        this.$store.commit('ROUTER_LOADING', true)
        if (!rid && this.printList[this.printCout]) {
          this.printList[this.printCout].filepath = uploadUrl
        }
        if (rid) {
          // 上传服务器通过rid匹配
          let idx = ''
          if (this.reportType === CodeEnum.REPORT_TYPE_444.key) {
            // 报告发放
            idx = this.printList.findIndex(e => e.params.uid == rid)
            if (this.directType == 7 && idx !== -1) {
              // 体检报告
              this.printList[idx].uid = rid
            }
          } else if (this.reportType === CodeEnum.REPORT_TYPE_20.key) {
            // 总结报告
            idx = this.printList.findIndex(e => e.params.rid == rid)
          } else if (this.reportType === CodeEnum.REPORT_TYPE_111.key) {
            // 通知单
            idx = this.printList.findIndex(e => e.bhkdhxId == rid)
          }
          if (idx !== -1) {
            this.printList[idx].filepath = uploadUrl
          }
        }
        if (this.ifPublish || this.directType == 7 || (this.printCout === this.printSum && this.printCout === 0 && this.printCout === this.allcount - 1) || (this.printCout === this.printSum && this.printCout !== 0)) {
          this.$store.commit('ROUTER_LOADING', false)
          this.$emit('returnPrintType', { type: operate === '2' || (operate === '3' && !this.ifExport) ? 1 : 3, list: this.printList })
        }
        if (!this.ifPublish) {
          this.printCout += 1
        }
      }
      // 预览中的打印
      if (operate === '4') {
        // 健康证打印批量传
        const list = this.reportType === CodeEnum.REPORT_TYPE_333.key ? this.dataList : Array.of(this.printList[this.printCout])
        this.$emit('returnPrintType', { type: 1, list })
        this.printCout += 1
      }
    },

    // 选择目录并下载文件
    wsDownload(message) {
      if (message['apuType'] === 'FILE' && message['operate'] === 'dir' && message['content'] !== undefined) {
        this.download(message['content'] + '\\')
      } else if (message['apuType'] === 'FILE' && message['operate'] === 'dir' && !message['content']) {
        if (message.state == '0') {
          this.ifPublish = false
          this.count = 0
          this.printCout = 0
          this.allcount = 0
          this.printSum = 0
          this.$store.commit('ROUTER_LOADING', false)
        }
        if (this.count == this.dataList.length) {
          this.$store.commit('ROUTER_LOADING', false)
        }
      } else if (message.apuType === 'RPT' && message.operate === '-1') {
        // 体检报告打印使用
        if (message.state === '1') {
          this.$emit('getDataSetName', { dataSets: message.DataSetName })
        } else {
          this.$emit('getDataSetNameError')
        }
      }
    },

    //选择打印机的回调
    async checkedprinter(obj) {
      await this.$msJsStore.addJsStore([{ key: this.reportType, value: JSON.stringify(obj) }])
      const { deviceName } = obj
      this.deviceName = deviceName
      // 中卫信通讯服务未连接
      if (!this.connectIpc) return this.initFastreport()
      // 初始化打印数据
      this.initDyData()
      // 打印 | 预览
      this.caseDirectTypeDy()
    },
    // 初始化打印数据
    initDyData() {
      this.dir = ''
      this.ifPublish = false
      this.allcount = this.dataList.length
      this.count = 0
      this.printCout = 0
      this.printSum = 0
      this.printList = []
    },

    // directType 选择打印|预览
    caseDirectTypeDy() {
      // 直接打印
      if (this.directType === 1) {
        this.$store.commit('ROUTER_LOADING', true)
        this.printerDirective(this.intfac, this.dataList, this.requestmode, this.deviceName)
        return
      }
      // 预览
      if (this.directType === 2) {
        this.$store.commit('ROUTER_LOADING', true)
        this.printerView(this.intfac, this.dataList, this.requestmode)
        return
      }
      // 不调用接口
      if (this.directType === 3) {
        const { reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs } = this.dataInfo
        return this.printFrNoApi({ reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs }, this.deviceName)
      }
      // 导出本地-选择文件夹
      if (this.directType === 4) {
        // 选择文件夹
        this.$refs[this.wsDownloadRef] && this.$refs[this.wsDownloadRef].send({ apuType: 'FILE', operate: 'dir' })
      }
      // 导出本地 - 上传到服务器 保存到数据库
      if (this.directType === 5) {
        this.printerDirectivePdf(this.intfac, this.dataList, this.requestmode, '')
      }
      // 导出本地 - 上传到服务器 保存到数据库（电子报告发布）
      if (this.directType === 6) {
        this.ifPublish = true
        const { reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs, rid } = this.dataInfo
        this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt31(reportCode, `${rid}.pdf`, this.file + reportFilePath, versionNumber, rptDatas, RptDataRefs, rid)
      }
      // 导出本地-选择文件夹 不上传到文件服务器
      if (this.directType === 7) {
        // 选择文件夹
        this.$refs[this.wsDownloadRef] && this.$refs[this.wsDownloadRef].send({ apuType: 'FILE', operate: 'dir' })
      }
    },

    //不显示预览-直接打印(显示进度条)
    async noshowpreview(dataInfo) {
      this.batchtitle = '打印'
      const { api: intfac, dataList, reportType, requestmode } = dataInfo
      this.intfac = intfac
      this.dataList = dataList
      this.reportType = reportType
      this.requestmode = requestmode
      this.directType = 1
      //根据reportType获取打印机
      const deviceNamemodeltype = JSON.parse(await this.$msJsStore.getJsStore(this.reportType))
      // 打印机,选择打印机
      if (!deviceNamemodeltype || !deviceNamemodeltype.deviceName) {
        this.title = CodeEnum[reportType] && CodeEnum[reportType].value
        this.$refs.chooseprint.showprinter()
        return
      }
      // 检查中卫信通讯服务是否打开
      if (!this.connectIpc) return this.initFastreport()
      const { deviceName } = deviceNamemodeltype
      this.$store.commit('ROUTER_LOADING', true)
      // 初始化打印数据
      this.initDyData()
      // 直接打印
      this.printerDirective(intfac, dataList, requestmode, deviceName)
    },

    // 显示预览-先预览再打印
    async showpreview(dataInfo) {
      const { api: intfac, dataList, reportType, requestmode } = dataInfo
      this.intfac = intfac
      this.dataList = dataList
      this.reportType = reportType
      this.requestmode = requestmode
      this.directType = 2
      //根据reportType获取打印机
      const deviceNamemodeltype = JSON.parse(await this.$msJsStore.getJsStore(this.reportType))
      // 打印机,选择打印机
      if (!deviceNamemodeltype || !deviceNamemodeltype.deviceName) {
        this.title = CodeEnum[reportType] && CodeEnum[reportType].value
        this.$refs.chooseprint.showprinter()
        return
      }
      // 检查中卫信通讯服务是否打开
      if (!this.connectIpc) return this.initFastreport()
      this.$store.commit('ROUTER_LOADING', true)
      // 初始化打印数据
      this.initDyData()
      // 预览
      this.printerView(intfac, dataList, requestmode)
    },

    // 直接打印
    async printerDirective(intfac, dataList, requestmode, deviceName) {
      if (!this.connectIpc) return
      const params = dataList[this.count]?.params
      if (!params) return this.$store.commit('ROUTER_LOADING', false)
      try {
        const dataInfo = await this.printerApi(intfac, params, requestmode)
        if (Object.prototype.toString.call(dataInfo) === '[object Array]') {
          dataInfo.forEach(e => {
            const { rptDatas, RptDataRefs } = e
            // 打印多分
            this.num = !this.num ? 1 : this.num
            for (let i = 0; i < this.num; i++) {
              this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt2(e.report?.reportCode, deviceName, 1, this.file + e.report?.reportFilePath, e.report?.versionNumber, rptDatas, RptDataRefs)
            }
          })
        } else {
          const { reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs } = dataInfo
          // 打印多分
          this.num = !this.num ? 1 : this.num
          for (let i = 0; i < this.num; i++) {
            this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt2(reportCode, deviceName, 1, this.file + reportFilePath, versionNumber, rptDatas, RptDataRefs)
          }
        }

        // if (this.reportType === CodeEnum.REPORT_TYPE_444.key) {
        //   // 下载-导出PDF，上传到服务器(报告管理)
        //   this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt31(reportCode, '', this.file + reportFilePath, versionNumber, rptDatas, RptDataRefs)
        // }
        this.printList.push(dataList[this.count])
      } catch (err) {
        this.$msSystem.message(err, 'error')
      }
      this.count += 1
      if (this.count === this.allcount && this.connectIpc) {
        this.$store.commit('ROUTER_LOADING', false)
        this.printSum = this.printList.length - 1
        // 体检报告打印
        // if (this.reportType === CodeEnum.REPORT_TYPE_444.key) return
        return this.$emit('returnPrintType', { type: 1, list: [...this.printList] })
      }
      this.printerDirective(intfac, dataList, requestmode, deviceName)
    },

    // 预览
    async printerView(intfac, dataList, requestmode) {
      if (!this.connectIpc) return
      const params = dataList[this.count]?.params
      try {
        const dataInfo = await this.printerApi(intfac, params, requestmode)
        const { reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs } = dataInfo
        if (reportFilePath) {
          this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt1(reportCode, this.file + reportFilePath, versionNumber, rptDatas, RptDataRefs)
        }
        this.printList.push(dataList[this.count])
      } catch (err) {
        this.$msSystem.message(err, 'error')
      }
      this.count += 1
      if (this.count === this.allcount) return this.$store.commit('ROUTER_LOADING', false)
      this.printerView(intfac, dataList, requestmode)
    },

    // 返回文件-直接打印
    async printFr(dataInfo, reportType, type) {
      const { reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs } = dataInfo
      this.dataInfo = dataInfo
      this.reportType = reportType
      // 直接打印
      if (type === 1) {
        //根据reportType获取打印机
        const deviceNamemodeltype = JSON.parse(await this.$msJsStore.getJsStore(this.reportType))
        // 打印机,选择打印机
        if (!deviceNamemodeltype || !deviceNamemodeltype.deviceName) {
          this.title = CodeEnum[this.reportType] && CodeEnum[this.reportType].value
          this.$refs.chooseprint.showprinter()
          return
        }
        const { deviceName } = deviceNamemodeltype
        return this.printFrNoApi({ reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs }, deviceName)
      }
      // 预览
      this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt1(reportCode, this.file + reportFilePath, versionNumber, rptDatas, RptDataRefs)
    },

    // 导出pdf
    exportpdf(dataInfo, type) {
      this.$store.commit('ROUTER_LOADING', true)
      this.ifExport = type === 1 ? false : true
      this.directType = type === 1 ? 5 : type === 7 ? 7 : 4
      // this.isVisible = type === 7 ? true : false
      this.batchtitle = '导出'
      const { api: intfac, dataList, reportType, requestmode } = dataInfo
      this.intfac = intfac
      this.dataList = dataList
      this.reportType = reportType
      this.requestmode = requestmode
      // 检查中卫信通讯服务是否打开
      if (!this.connectIpc) return this.initFastreport()
      // 初始化数据
      this.initDyData()
      if (type === 1) return this.printerDirectivePdf(this.intfac, this.dataList, this.requestmode, '')
      // 选择文件夹
      this.$refs[this.wsDownloadRef] && this.$refs[this.wsDownloadRef].send({ apuType: 'FILE', operate: 'dir' })
    },

    // pdf导出下载到本地
    download(dir) {
      this.dir = dir
      // 体检报告导出-进度条
      if (this.directType == 7) return this.uploadFilePdfLocalDirective()
      // 直接导出pdf
      this.printerDirectivePdf(this.intfac, this.dataList, this.requestmode, dir)
    },

    // 直接导出pdf
    async printerDirectivePdf(intfac, dataList, requestmode, dir) {
      if (!this.connectIpc) return
      const params = dataList[this.count]?.params
      const fileNames = dataList[this.count]?.fileName
      const crptName = dataList[this.count]?.crptName || ''
      if (!params) return
      this.visible = this.isVisible
      try {
        this.responseInfo = await this.printerApi(intfac, params, requestmode)
        // word导出 return
        if (this.responseInfo.printMold === 'word' && this.responseInfo.filePath) {
          const arr = this.responseInfo.filePath.split('/')
          const fileName = this.responseInfo?.fileNameAfresh ? this.responseInfo?.fileNameAfresh : fileNames ? fileNames : arr[arr.length - 1]
          this.$refs[this.wsDownloadRef] && this.$refs[this.wsDownloadRef].send({ apuType: 'FILE', operate: 'export', dir, filelist: [{ [this.file + this.responseInfo.filePath]: fileName }] })
        }
        if (this.responseInfo.printMold === 'fastReport') {
          // fastreport导出
          const { reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs } = this.responseInfo
          const arr = reportFilePath.replace(/\.[^/.]+$/, '').split('/')
          const fileName = this.responseInfo?.fileNameAfresh ? this.responseInfo?.fileNameAfresh : fileNames ? fileNames : arr[arr.length - 1]
          if (this.reportType === CodeEnum.REPORT_TYPE_30.key || this.reportType === CodeEnum.REPORT_TYPE_31.key) {
            // 下载-导出PDF，上传到服务器-报告管理、职业、放射问诊
            const localFilePath = !dir ? '' : `${dir + fileName}.pdf`
            this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt31(reportCode, localFilePath, this.file + reportFilePath, versionNumber, rptDatas, RptDataRefs)
          } else {
            // 下载-导出PDF
            this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt30(reportCode, `${dir + crptName + '\\' + fileName}.pdf`, this.file + reportFilePath, versionNumber, rptDatas, RptDataRefs)
          }
        }
        this.printList.push(dataList[this.count])
      } catch (err) {
        this.$msSystem.message(err, 'error')
      }
      this.count += 1
      if (this.count === this.allcount) {
        this.$store.commit('ROUTER_LOADING', false)
        this.printSum = this.printList.length - 1
        // 批量导出 this.reportType === CodeEnum.REPORT_TYPE_444.key ||
        if (this.reportType === CodeEnum.REPORT_TYPE_30.key || this.reportType === CodeEnum.REPORT_TYPE_31.key) return
        if (this.connectIpc) return this.$emit('returnPrintType', { type: dir ? 3 : 2, list: [...this.printList] })
      }
      // pdf批量导出
      this.printerDirectivePdf(intfac, dataList, requestmode, dir)
    },

    // 直接打印-不调用接口
    printFrNoApi({ reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs }, deviceName) {
      this.$store.commit('ROUTER_LOADING', false)
      this.num = !this.num ? 1 : this.num
      for (let i = 0; i < this.num; i++) {
        this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt2(reportCode, deviceName, 1, this.file + reportFilePath, versionNumber, rptDatas, RptDataRefs)
      }
    },

    // 直接上传到本地服务器
    uploadFilePdf(reportType, responseInfo, data, progress) {
      this.directType = 6
      this.ifPublish = true
      this.allcount = data.length
      this.printCout = progress
      this.printSum = data.length
      this.printList = data
      this.reportType = reportType
      this.dataInfo = responseInfo
      // 检查中卫信通讯服务是否打开
      if (!this.connectIpc) return this.initFastreport()
      const { reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs, rid } = responseInfo
      this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt31(reportCode, ``, this.file + reportFilePath, versionNumber, rptDatas, RptDataRefs, rid)
    },

    // 直接导出本地+进度条
    uploadFilePdfLocal(reportType, responseInfo, data, progress) {
      this.ifExport = true
      this.directType = 7
      this.ifPublish = false
      this.allcount = data.length
      this.printCout = progress
      this.printSum = data.length
      this.printList = data
      this.reportType = reportType
      this.dataInfo = responseInfo
      if (progress === 0) {
        this.dir = ''
      }
      // 检查中卫信通讯服务是否打开
      if (!this.connectIpc) return this.initFastreport()
      // 下载-导出PDF
      this.uploadFilePdfLocalDirective()
    },

    // 直接导出本地+进度条---
    uploadFilePdfLocalDirective() {
      // 选择文件夹
      if (!this.dir) return this.$refs[this.wsDownloadRef] && this.$refs[this.wsDownloadRef].send({ apuType: 'FILE', operate: 'dir' })
      // 下载-导出PDF
      const { name, reportCode, reportFilePath, versionNumber, rptDatas, RptDataRefs, rid } = this.dataInfo
      const idx = this.printList.findIndex(e => e?.params?.uid == rid)
      let fileNames = '',
        crptName = ''
      if (idx !== -1) {
        fileNames = this.printList[idx]?.fileName
        crptName = this.printList[idx]?.crptName || ''
      }
      const arr = reportFilePath.replace(/\.[^/.]+$/, '').split('/')
      const newFileName = name ? name : fileNames ? fileNames : arr[arr.length - 1]
      this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt30(reportCode, `${this.dir + crptName + '\\' + newFileName}.pdf`, this.file + reportFilePath, versionNumber, rptDatas, RptDataRefs, rid)
    },

    // 调用底层打印
    printerApi(api, params, requestmode) {
      return new Promise((resolve, reject) => {
        const requireType = requestmode ? requestmode : 'get'
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem[requireType](
          this.api + api,
          params,
          true,
          false,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type === '00') {
              if (data.resultList && data.resultList.length) {
                return resolve(data.resultList)
              }
              let dataInfo = {}
              if (data.dataList && data.dataList.length) {
                dataInfo = data.dataList[0].report || {}
                dataInfo.fileNameAfresh = data.dataList[0]?.name || ''
                dataInfo.filePath = data.dataList[0].filePath || ''
                dataInfo.printMold = data.dataList[0].printMold || 'fastReport'
                dataInfo.RptDataRefs = data.dataList[0].RptDataRefs || []
                dataInfo.rptDatas = data.dataList[0].rptDatas || []
              } else {
                dataInfo = data?.report || {}
                dataInfo.fileNameAfresh = data?.name || ''
                dataInfo.filePath = data.filePath || ''
                dataInfo.printMold = data.printMold || 'fastReport'
                dataInfo.RptDataRefs = data.RptDataRefs || []
                dataInfo.rptDatas = data.rptDatas || []
              }
              resolve(dataInfo)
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
    // 体检报告打印使用
    sendRPT(reportName, rptUrl, version) {
      this.$refs[this.wsDownloadRef] && this.$refs[this.wsDownloadRef].send({ apuType: 'RPT', operate: '-1', reportName, rptUrl, version })
    }
  }
}
</script>

<style lang="less" scoped>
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
      left: 228px;
    }
  }
}
</style>
<style lang="less"></style>
