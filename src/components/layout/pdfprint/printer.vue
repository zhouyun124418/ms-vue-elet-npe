<template>
  <div class="container">
    <ms-ipc ref="wsPdfPrintRef" @message="wsPdfPrint"></ms-ipc>
    <ms-ipc ref="wsDownloadRef" @message="wsDownload"></ms-ipc>
    <el-dialog class="dialogstyle" custom-class="ms-dialog" width="100%" top="0vh" :visible.sync="dialogVisible" :close-on-click-modal="false">
      <div style="width:100%; height:100%;">
        <PdfPrintIndex v-if="dialogVisible" ref="setPrintList" v-on="$listeners" :UID="uid" :showleft="showleft" :isonlyshow="isonlyshow" @close="close" v-bind="$attrs" />
      </div>
    </el-dialog>

    <div>
      <Chooseprinter ref="chooseprinter" @checkedprinter="checkedprinter" :title="title" />
    </div>
    <!-- 批量处理弹窗 -->
    <el-dialog class="dialog" custom-class="ms-dialog" :title="'批量' + batchtitle" width="530px" :visible.sync="itemVisible" :close-on-click-modal="false">
      <div class="batch-submit-waiting">
        <div>
          <img v-if="count < allcount" src="@/assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
          <img v-if="count == allcount" src="@/assets/images/dept_exam/img_finish.svg" width="50" height="50" />
        </div>
        <div v-if="count < allcount">处理中 ({{ count }}/{{ allcount }}) …</div>
        <div v-if="count == allcount">批量{{ batchtitle }}成功 ({{ count }}/{{ allcount }})</div>
        <div>
          <el-progress :percentage="percentage" :stroke-width="10" :show-text="false"></el-progress>
          <el-button v-if="count == allcount" class="ms-button ms-button-secondary-28" @click="itemVisible = false">关闭</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Chooseprinter from './chooseprinter.vue'
export default {
  name: 'PdfPrinter',
  // 定义属性
  props: {
    uid: {
      type: String,
      default: ''
    },
    showleft: {
      type: Boolean,
      default: true
    }
  },
  components: {
    Chooseprinter
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      dialogVisible: false,
      uuid: '',
      pdfnamelist: [],
      title: '',
      isonlyshow: false,
      count: 0,
      allcount: 0,
      itemVisible: false,
      batchtitle: ''
    }
  },
  // 方法集合
  methods: {
    onlyshow(bool) {
      this.isonlyshow = bool
    },
    //显示预览
    showpreview(list) {
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.setPrintList.setPrintList(list)
      })
    },
    //不显示预览
    async noshowpreview(list) {
      this.batchtitle = '打印'
      const { api: intfac, dataList, reportType, requestmode } = list
      this.allcount = dataList.length
      this.intfac = intfac
      this.dataList = dataList
      this.reportType = reportType
      this.requestmode = requestmode
      //根据reportType获取打印机,打印类型，打印模式
      const deviceNamemodeltype = JSON.parse(await this.$msJsStore.getJsStore(reportType))
      // 打印机,打印类型，打印模式不存在，选择打印机,打印类型，打印模式
      if (!deviceNamemodeltype || !deviceNamemodeltype.deviceName || (deviceNamemodeltype.deviceName && !deviceNamemodeltype.model)) {
        this.title = CodeEnum[reportType] && CodeEnum[reportType].value
        this.$refs.chooseprinter.showprinter()
        return
      }
      const { deviceName, model, type } = deviceNamemodeltype
      this.printcount = 0
      this.count = 0
      // this.itemVisible = true
      this.printer(intfac, dataList, requestmode, deviceName, model, type)
    },
    //选择打印机,打印类型，打印模式后的回调
    async checkedprinter(obj) {
      const { deviceName, model, type } = obj
      await this.$msJsStore.addJsStore([{ key: this.reportType, value: JSON.stringify(obj) }])
      this.printcount = 0
      this.count = 0
      // this.itemVisible = true
      this.printer(this.intfac, this.dataList, this.requestmode, deviceName, model, type)
    },
    // 调用底层打印
    async printer(api, dataList, requestmode, deviceName, model, type) {
      await new Promise(resolve => {
        if (dataList[this.printcount]?.filepath) {
          const filepath = this.file + dataList[this.printcount]?.filepath
          this.$refs['wsPdfPrintRef'] && this.$refs['wsPdfPrintRef'].send({ apuType: 'PRN', operate: 'print', printername: deviceName, urlprintfile: filepath, printcfg: type + ',' + model })
        } else {
          const requireType = requestmode ? requestmode : 'get'
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem[requireType](this.api + api, dataList[this.printcount]?.params, true, true, data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type === '00') {
              const filepath = this.file + data.filePath
              this.$refs['wsPdfPrintRef'] && this.$refs['wsPdfPrintRef'].send({ apuType: 'PRN', operate: 'print', printername: deviceName, urlprintfile: filepath, printcfg: type + ',' + model })
              resolve()
            } else {
              this.$msSystem.message(data.mess, 'error')
              resolve()
            }
          })
        }
      }).catch(error => {})
      if (this.printcount == dataList.length - 1) {
        return
      }
      this.printcount += 1
      this.printer(api, dataList, requestmode, deviceName, model, type)
    },
    // PDF打印
    wsPdfPrint(message) {
      if (message['state'] == '1') {
        if (!this.itemVisible && this.allcount > 1) {
          this.itemVisible = true
        }
        this.count++
      }
    },
    // 导出
    async exportpdf(list) {
      this.$store.commit('ROUTER_LOADING', true)
      this.batchtitle = '导出'
      // 选择单目录
      // let path = this.$msElectron.baseElectronIpcRenderer('electron-win-single-folder')
      this.$refs['wsDownloadRef'] && this.$refs['wsDownloadRef'].send({ apuType: 'FILE', operate: 'dir' })
      this.index = 0
      this.list = list
      this.allcount = list.dataList.length
      this.count = 0
    },
    async exportrequest(dir) {
      this.count++
      const { api, dataList, requestmode } = this.list
      await new Promise((resolve, reject) => {
        if (dataList[this.index]?.filepath) {
          this.export(this.file + dataList[this.index]?.filepath, dataList[this.index]?.chinesename, dir)
          resolve()
        } else {
          const requireType = requestmode ? requestmode : 'get'
          this.$msSystem[requireType](this.api + api, dataList[this.index]?.params, true, true, data => {
            if (data.type == '00') {
              const filepath = this.file + data?.filePath
              this.export(filepath, dataList[this.index]?.chinesename, dir)
              resolve()
            } else {
              resolve()
            }
          })
        }
      }).catch(error => {})

      if (this.index == dataList.length - 1) {
        return
      }
      this.index += 1
      this.exportrequest(dir)
    },
    // 调用底层导出
    export(filepath, chineseaname, dir) {
      this.pdfnamelist.push(chineseaname)
      const repeatname = this.repeatname()
      //导出
      // this.$msElectron.baseElectronIpcRenderer('electron-win-download', this.uuid, filepath, this.path+ repeatname)
      this.$nextTick(() => {
        this.$refs['wsDownloadRef'] && this.$refs['wsDownloadRef'].send({ apuType: 'FILE', operate: 'export', dir, filelist: [{ [filepath]: repeatname }] })
      })
    },
    wsDownload(message) {
      if (message['apuType'] === 'FILE' && message['operate'] === 'dir' && message['content'] !== undefined) {
        if (this.allcount > 1) {
          this.itemVisible = true
        }
        this.exportrequest(message['content'] + '\\')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    //处理重复的name
    repeatname() {
      const originalList = [...this.pdfnamelist]
      // 数组去重
      const maps = new Map()
      const list = originalList.filter(a => !maps.has(a) && maps.set(a, 1))
      // 剔除只出现一次的子
      const List = JSON.parse(JSON.stringify(list))
      for (let x = 0; x < list.length; x++) {
        let num = 0 // 表示出现的次数 只出现1次的可以剔除了
        for (let y = 0; y < originalList.length; y++) {
          if (originalList[y] === list[x]) {
            num += 1
          }
        }
        if (num === 1) {
          // 只重复1次 获取下标 然后移除
          const ind = List.findIndex(item => {
            return item === list[x]
          })
          List.splice(ind, 1)
        }
      }
      // 然后创建变量为0 出现一次就+1  下一次大循环的时候清空
      for (let x = 0; x < List.length; x++) {
        let num = 0
        for (let y = 0; y < originalList.length; y++) {
          if (originalList[y] === List[x]) {
            num += 1
            originalList[y] = originalList[y] + '-' + num
          }
        }
      }
      return originalList[originalList.length - 1] + '.pdf'
    },
    close() {
      this.dialogVisible = false
      this.$emit('closedialog')
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    percentage() {
      return (this.count / this.allcount) * 100 || 0
    }
  },
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  mounted() {
    this.uuid = this.$msSystem.uuid()
    // 主窗口文件下载事件监听
    this.$msElectron.baseGetIpcRendererOn(this.uuid + '-electron-event-win-download', (event, result) => {
      // if (result == 0) this.count++
    })
  },
  beforeDestroy() {
    this.$msElectron.baseGetIpcRendererRemove([this.uuid + '-electron-event-win-download'])
  }
}
</script>

<style lang="less" scoped>
/deep/.el-dialog__wrapper {
  overflow: hidden !important;
}
.container {
  .dialogstyle {
    /deep/.ms-dialog .el-dialog__header {
      display: none !important;
    }
    /deep/.el-dialog.ms-dialog {
      height: 100%;
    }
    /deep/.el-dialog__body {
      height: 100%;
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
        left: 228px;
      }
    }
  }
}
</style>
