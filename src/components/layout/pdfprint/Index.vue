<template>
  <!-- pdf预览打印组件 -->
  <div id="searchBar" class="pdfprint-index">
    <div class="pdfprint-head">
      <div class="head">
        <ms-ipc ref="wsPdfPrintRef" @message="wsPdfPrint"></ms-ipc>
        <ms-ipc ref="wsDownloadRef" @message="wsDownload"></ms-ipc>
        <action-index :layoutActionList="layoutActionList" @qbdy="printAllPdf" @dddy="printPdf" @dc="exportPdf" @syf="lastpdf" @xyf="nextpdf" :layoutList="[2]" @eventExit="close">
          <template slot="right-left">
            <div class="progress" v-show="showprogress">
              <div style="height:12px;font-size:12px;line-height:12px;white-space:nowrap">{{ printList.length == count ? (type == 1 ? '打印完成' : '导出完成') : type == 1 ? '打印中' : '导出中' }} ({{ count }}/{{ printList.length }})</div>
              <span style="padding:0 10px;">:</span>
              <el-progress :stroke-width="10" :percentage="percentage" :format="format" style="width:214px;margin-right:12px;"></el-progress>
            </div>
          </template>
        </action-index>
      </div>
    </div>
    <div class="pdfprint-content">
      <div v-show="showleft" class="pdfprint-content-left">
        <div class="pdfprint-num">编号</div>
        <ms-scrollbar-y style="height:calc(100% - 28px)">
          <recycle-scroller pageMode :items="printList" key-field="rid" :item-size="28" v-slot="{ item, index }">
            <div class="pdfprint-pointer" :class="{ clickstyle: showtitlenum == index }" @click="clickleftnum(item, index, true)">
              {{ item.name }}
            </div>
          </recycle-scroller>
        </ms-scrollbar-y>
      </div>
      <!-- v-if="!isErrorUrl"  <span v-if="isErrorUrl">文件地址不存在</span> -->
      <div class="pdfprint-content-right">
        <embed type="application/pdf" :src="url + '#scrollbar=0&toolbar=0&navpanes=0'" controls="console" align="top" width="100%" height="100%" />
      </div>
    </div>
    <div>
      <Chooseprinter ref="chooseprint" @checkedprinter="checkedprinter" :title="title" />
      <el-dialog custom-class="ms-dialog" title="选择打印页数" width="40%" append-to-body :visible.sync="choosepage" :close-on-click-modal="false">
        <div style="display:flex;flex-direction:column;align-items: center;justify-content:center;height:250px;">
          <img src="@/assets/ico/img_printer.svg" width="100" />
          <el-form label-position="right" label-width="110px" :inline="true">
            <div class="printpage">
              <el-form-item label="页数:" prop="page">
                <div style="display:flex;flex-direction:column;">
                  <el-radio class="ms-radio" v-model="page" label="allpage">全部</el-radio>
                  <el-radio class="ms-radio" style="margin-left:0 !important;" v-model="page" label="page">
                    <span>从:</span>
                    <el-input class="ms-input " style="width:80px!important;margin-left:8px!important;" v-model.Number="pagestart" placeholder="" clearable></el-input>
                    <span style="margin-left:4px;">至:</span>
                    <el-input class="ms-input " style="width:80px!important;margin-left:8px!important;" v-model.Number="pageend" placeholder="" clearable></el-input>
                  </el-radio>
                </div>
              </el-form-item>
            </div>
            <el-form-item label="打印类型:" prop="pagemodel">
              <el-radio-group v-model="pagemodel">
                <el-radio class="ms-radio" label="simplex">单面打印</el-radio>
                <el-radio class="ms-radio" label="duplexlong">双面打印(长)</el-radio>
                <el-radio class="ms-radio" label="duplexshort">双面打印(短)</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-form>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button class="ms-button ms-button-secondary-28" @click="choosepage = false">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="getpage">确认</el-button>
        </span>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import Chooseprinter from './chooseprinter.vue'
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'PdfPrintIndex',
  props: {
    // 子窗口UID
    UID: {
      type: String,
      default: ''
    },
    showleft: {
      type: Boolean,
      default: true
    },
    isonlyshow: {
      type: Boolean,
      default: false
    },
    showHead: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      layoutActionList: [
        { name: 'dddy', chineseaname: '打印', ico: require('@/assets/ico/ic_dayin.png') },
        { name: 'qbdy', chineseaname: '全部打印', ico: require('@/assets/ico/ic_dayin.png') },
        { name: 'dc', chineseaname: '导出', ico: require('@/assets/ico/ic_PDFdaochu.png') },
        { name: 'syf', chineseaname: '上一份', ico: require('@/assets/ico/ic_shangyiye.png'), disabled: true },
        { name: 'xyf', chineseaname: '下一份', ico: require('@/assets/ico/ic_xiayiye.png') }
      ],
      page: 'allpage',
      choosepage: false,
      pagestart: 1, //起始页
      pageend: 1, //结束页
      printList: [], //左侧显示的列表
      showPrintList: [],
      showtitlenum: 0, //点击左侧时的下标
      showprogress: false, //显示进度条
      count: 0, //完成打印/导出的总数
      deviceName: '', //打印机名称
      url: '', //pdf预览地址
      printseparately: false,
      type: 1, //1打印2导出
      pdfnamelist: [],
      uapi: '', //接口地址
      model: '', //simplex:单面打印、duplexlong:双面打印（长）、duplexshort:双面打印（短）
      pagemodel: 'simplex',
      direction: '', //landscape:横向 ,portrait:纵向
      uuid: '', //不是子窗口的唯一值
      title: '',
      chekcedObj: {},
      errorstr: ''
    }
  },
  components: {
    Chooseprinter
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    btnRefreshIconSvg() {
      return info => {
        return `background: url(${require(`@/assets/ico/ic_${info}.png`)}) center center no-repeat;`
      }
    },
    percentage() {
      return (this.count / this.printList.length) * 100 || 0
    }
  },
  watch: {
    showtitlenum: {
      handler(newVal) {
        if (newVal == 0) {
          this.layoutActionList[3].disabled = true
        } else {
          this.layoutActionList[3].disabled = false
        }
      },
      immediate: true
    },
    // showPrintList: {
    //   handler(newVal) {
    //     let arr = newVal.filter(obj => {
    //       return obj.rid == this.chekcedObj.rid
    //     })
    //     this.$refs.tableref?.setCurrentRow(arr[0])
    //   },
    // },
    isonlyshow: {
      handler(newVal) {
        if (newVal) {
          this.layoutActionList = [{}, {}, {}, { name: 'syf', chineseaname: '上一份', ico: require('@/assets/ico/ic_shangyiye.png'), disabled: true }, { name: 'xyf', chineseaname: '下一份', ico: require('@/assets/ico/ic_xiayiye.png') }]
        }
      },
      immediate: true
    },
    printList: {
      handler(newVal) {
        if (newVal.length <= 1 && this.showHead) {
          this.layoutActionList = [
            { name: 'dddy', chineseaname: '打印', ico: require('@/assets/ico/ic_dayin.png') },
            // { name: 'qbdy', chineseaname: '全部打印', ico: require('@/assets/ico/ic_dayin.png') },
            { name: 'dc', chineseaname: '导出', ico: require('@/assets/ico/ic_PDFdaochu.png') }
          ]
        }
      }
    }
  },
  methods: {
    // 取消进度条后的文字
    format() {
      return ''
    },
    // 设置待打印清单
    setPrintList(printList) {
      const { dataList, api, reportType, requestmode } = printList
      this.printList = dataList
      this.uapi = api
      this.reportType = reportType
      this.requestmode = requestmode
      this.printList.forEach(obj => {
        obj.rid = this.$msSystem.uuid()
      })
      if (!this.showleft) {
        this.layoutActionList = [
          { name: 'dddy', chineseaname: '打印', ico: require('@/assets/ico/ic_dayin.png') },
          { name: 'dc', chineseaname: '导出', ico: require('@/assets/ico/ic_PDFdaochu.png') }
        ]
        this.getPDFFilePath(this.printList[0], 0)
      } else {
        this.clickleftnum(this.printList[0], 0)
        // this.$refs.tableref?.setCurrentRow(this.printList[0])
      }
      if (!this.showHead) {
        this.layoutActionList.splice(0, this.layoutActionList.length)
      }
    },
    tableRowClassName({ row, rowIndex }) {
      row.index = rowIndex
    },
    // rowClick(row) {
    //   this.clickleftnum(row, row.index)
    // },
    // 点击左侧编号
    clickleftnum(print, index, bool = false) {
      this.chekcedObj = print
      this.showtitlenum = index
      if (this.printList.length - 1 == 0) {
        this.$set(this.layoutActionList[3], 'disabled', true)
        this.$set(this.layoutActionList[4], 'disabled', true)
      } else {
        if (index == 0) {
          this.$set(this.layoutActionList[3], 'disabled', true)
          this.$set(this.layoutActionList[4], 'disabled', false)
        }
        if (index == this.printList.length - 1) {
          this.$set(this.layoutActionList[3], 'disabled', false)
          this.$set(this.layoutActionList[4], 'disabled', true)
        }
      }
      this.getPDFFilePath(print, index, bool)
    },
    //获取pdf地址
    getPDFFilePath(print, index, bool) {
      if (this.printList[index].filepath) {
        this.url = this.file + this.printList[index].filepath
      } else {
        const requireType = this.requestmode ? this.requestmode : 'get'
        if (bool) {
          this.$store.commit('ROUTER_LOADING', true)
        }
        this.$msSystem[requireType](this.api + this.uapi, print.params, true, true, data => {
          if (data.type === '00') {
            this.printList.filter(obj => {
              if (obj.rid === print.rid) {
                this.url = this.file + data.filePath
                obj.filepath = data.filePath
                return
              }
            })
            // this.printList[index].filepath = data.filePath
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          if (bool) {
            this.$store.commit('ROUTER_LOADING', false)
          }
        })
      }
    },
    // 全部打印
    async printAllPdf() {
      //判断是否有打印机
      const deviceNamemodeltype = JSON.parse(await this.$msJsStore.getJsStore(this.reportType))
      // 打印机,打印类型，打印模式不存在，选择打印机,打印类型，打印模式
      if (!deviceNamemodeltype || !deviceNamemodeltype.deviceName || (deviceNamemodeltype.deviceName && !deviceNamemodeltype.model)) {
        this.title = CodeEnum[this.reportType] && CodeEnum[this.reportType].value
        this.$refs.chooseprint.showprinter()
        return
      }
      const { deviceName, model, type } = deviceNamemodeltype
      this.showprogress = true
      this.count = 0
      this.type = 1
      this.deviceName = deviceName
      this.model = model
      this.direction = type
      // 循环获取pdf地址打印
      this.getPDFAddress()
    },
    //选择打印机,打印类型，打印模式后的回调
    async checkedprinter(obj) {
      await this.$msJsStore.addJsStore([{ key: this.reportType, value: JSON.stringify(obj) }])
      const { deviceName, model, type } = obj
      this.deviceName = deviceName
      this.model = model
      this.direction = type
      if (this.printseparately) {
        this.choosepage = true
      } else {
        this.layoutActionList[0].disabled = true
        this.layoutActionList[1].disabled = true
        if (this.layoutActionList[2]) this.layoutActionList[2].disabled = true
        this.getPDFAddress()
      }
    },
    //导出
    exportPdf() {
      this.$store.commit('ROUTER_LOADING', true)
      this.pdfnamelist = []
      this.type = 2
      this.count = 0
      // 选择单目录
      // let path = this.$msElectron.baseElectronIpcRenderer('electron-win-single-folder')
      this.$refs['wsDownloadRef'] && this.$refs['wsDownloadRef'].send({ apuType: 'FILE', operate: 'dir' })
      //判断是否选择了目录,循环获取pdf地址导出
      // if (path) {
      // this.layoutActionList[0].disabled = true
      // this.layoutActionList[1].disabled = true
      // if (this.layoutActionList[2]) this.layoutActionList[2].disabled = true
      // this.getPDFAddress(path)
      // }
    },
    // 获取pdf地址
    getPDFAddress(dir) {
      this.$emit('returnPrintType', { type: dir ? 3 : 2, list: [...this.printList] })
      this.exportOrprintcount = 0
      this.exportOrprint(dir)
    },
    async exportOrprint(dir) {
      if (dir) this.count++
      await new Promise(resolve => {
        if (!this.printList[this.exportOrprintcount]?.filepath) {
          const requireType = this.requestmode ? this.requestmode : 'get'
          this.$msSystem[requireType](this.api + this.uapi, this.printList[this.exportOrprintcount]?.params, true, true, data => {
            if (data.type === '00') {
              this.printList[this.exportOrprintcount].filepath = data.filePath
              // 调用底层导出/打印
              dir ? this.export(dir, this.file + this.printList[this.exportOrprintcount]?.filepath, this.printList[this.exportOrprintcount]?.chinesename) : this.print(this.file + this.printList[this.exportOrprintcount]?.filepath)
              resolve()
            } else {
              this.errorstr += data.mess
              resolve()
            }
          })
        } else {
          // 调用底层导出/打印
          dir ? this.export(dir, this.file + this.printList[this.exportOrprintcount]?.filepath, this.printList[this.exportOrprintcount]?.chinesename) : this.print(this.file + this.printList[this.exportOrprintcount]?.filepath)
          resolve()
        }
      }).catch(error => {})
      if (this.exportOrprintcount == this.printList.length - 1) {
        return
      }
      this.exportOrprintcount += 1
      this.exportOrprint(dir)
    },
    // 调用底层打印
    print(filepath) {
      //打印
      this.$refs['wsPdfPrintRef'] && this.$refs['wsPdfPrintRef'].send({ apuType: 'PRN', operate: 'print', printername: this.deviceName, urlprintfile: filepath, printcfg: this.direction + ',' + this.model })
    },
    // PDF打印
    wsPdfPrint(message) {
      if (message['state'] == '1') this.count++
      this.btndisabled()
    },
    wsDownload(message) {
      if (message['apuType'] === 'FILE' && message['operate'] === 'dir' && message['content'] !== undefined) {
        this.getPDFAddress(message['content'] + '\\')
        this.showprogress = true
      }
      if (message.state == '0') {
        this.$store.commit('ROUTER_LOADING', false)
      }
      if (this.count == this.printList.length) {
        this.$store.commit('ROUTER_LOADING', false)
        // this.$msSystem.message(this.errorstr, 'error')
      }
    },
    // 调用底层导出
    export(dir, filepath, chinesename) {
      this.pdfnamelist.push(chinesename)
      const repeatname = this.repeatname()
      //导出
      // this.$msElectron.baseElectronIpcRenderer('electron-win-download', this.uuid, filepath, path + repeatname)
      this.$nextTick(() => {
        this.$refs['wsDownloadRef'] && this.$refs['wsDownloadRef'].send({ apuType: 'FILE', operate: 'export', dir, filelist: [{ [filepath]: repeatname }] })
      })
    },
    //处理重复的chinesename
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
    //单独打印
    async printPdf() {
      this.printseparately = true
      //判断是否有打印机
      const deviceNamemodeltype = JSON.parse(await this.$msJsStore.getJsStore(this.reportType))
      // 打印机,打印类型，打印模式不存在，选择打印机,打印类型，打印模式
      if (!deviceNamemodeltype || !deviceNamemodeltype.deviceName || (deviceNamemodeltype.deviceName && !deviceNamemodeltype.model)) {
        this.title = CodeEnum[this.reportType] && CodeEnum[this.reportType].value
        this.$refs.chooseprint.showprinter()
        return
      }
      const { deviceName, model, type } = deviceNamemodeltype
      this.deviceName = deviceName
      this.model = model
      this.direction = type
      this.choosepage = true
    },
    // 获取打印页数后打印
    getpage() {
      // 1-3,portrait/landscape,noscale/shrink/fit,duplex/duplexshort/duplexlong/simplex,paper=A2/A3/A4/A5/A6
      let params = ''
      if (this.page == 'allpage') {
        params = this.direction + ',' + this.pagemodel
      }
      if (this.page == 'page') {
        params = this.pagestart + '-' + this.pageend + ',' + this.direction + ',' + this.pagemodel
      }
      this.$refs['wsPdfPrintRef'] && this.$refs['wsPdfPrintRef'].send({ apuType: 'PRN', operate: 'print', printername: this.deviceName, urlprintfile: this.url, printcfg: params })
      this.choosepage = false
      this.$emit('returnPrintType', { type: 1, list: [this.printList[this.showtitlenum]] })
    },
    // 上一份
    lastpdf() {
      this.$set(this.layoutActionList[4], 'disabled', false)
      if (--this.showtitlenum == 0) {
        this.showtitlenum = 0
        this.$set(this.layoutActionList[3], 'disabled', true)
      }
      this.clickleftnum(this.printList[this.showtitlenum], this.showtitlenum, true)
      // this.$refs.tableref?.setCurrentRow(this.printList[this.showtitlenum])
    },
    // 下一份
    nextpdf() {
      this.$set(this.layoutActionList[3], 'disabled', false)
      if (++this.showtitlenum == this.printList.length - 1) {
        this.showtitlenum = this.printList.length - 1
        this.$set(this.layoutActionList[4], 'disabled', true)
      }
      this.clickleftnum(this.printList[this.showtitlenum], this.showtitlenum, true)
      // this.$refs.tableref?.setCurrentRow(this.printList[this.showtitlenum])
    },
    close() {
      this.$emit('close')
    },
    btndisabled() {
      if (this.count == this.printList.length) {
        this.layoutActionList[0].disabled = false
        this.layoutActionList[1].disabled = false
        this.layoutActionList[2].disabled = false
      }
    }
  },
  mounted() {
    this.uuid = this.$msSystem.uuid()
    // 主窗口文件下载事件监听
    this.$msElectron.baseGetIpcRendererOn(this.uuid + '-electron-event-win-download', (event, result) => {
      // if (result == 0) this.count++
      // this.btndisabled()
    })
  },
  beforeDestroy() {
    this.$msElectron.baseGetIpcRendererRemove([this.uuid + '-electron-event-win-download'])
  }
}
</script>

<style lang="less" scoped>
.pdfprint-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  font-size: 12px;
  -webkit-app-region: no-drag !important;
  .pdfprint-head {
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #f2f7f9;
      box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.2), 0 -1px 0 0 #dbe0e2 inset;
      .progress {
        display: flex;
        height: 20px;
        color: #5068a1;
        /deep/.el-progress-bar__outer {
          background-color: #d8d8d8;
        }
        /deep/.el-progress-bar__inner {
          background-color: unset;
          background-image: linear-gradient(to right, #27b79d, #40b679);
        }
        /deep/.el-progress-bar {
          padding-right: 0;
        }
      }
    }
  }
  .pdfprint-content {
    display: flex;
    width: 100%;
    // flex: 1;
    height: calc(100% - 50px);
    .pdfprint-content-left {
      width: 150px;
      .pdfprint-num {
        height: 24px;
        font-size: 12px;
        line-height: 24px;
        text-align: center;
        background-color: #dee6ee;
      }
      .pdfprint-pointer {
        height: 28px;
        padding: 5px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        &:hover {
          cursor: pointer;
        }
      }
      .clickstyle {
        background: rgba(255, 212, 121, 1);
      }
    }
    .pdfprint-content-right {
      flex: 1;
      height: 100%;
      overflow: hidden;
      border-left: 1px solid #c6cfde;
    }
  }
}
.printpage {
  /deep/.el-form-item__label {
    line-height: 28px !important;
  }
}
</style>
<style lang="less"></style>
