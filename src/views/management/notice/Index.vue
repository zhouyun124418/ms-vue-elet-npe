<template>
  <div class="management-notice-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndexRef" :layoutActionList="layoutActionList" @cx="cx" @dk="dk" @mbpz="dyTempaltePz" @dy="dy" @yl="yl" @pdfdc="pdfdc" @qddc="eventBtnClick(4)" @eventExit="eventExit" @resetPrinter="resetPrinter" @dc="dc"></action-index>
    <!-- 身份证自动读卡 -->
    <ms-ipc style="height:170px!important" :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
    <div class="management-notice-index-content">
      <!-- 左侧信息 -->
      <div class="management-notice-index-content-left">
        <ms-headline title="检索条件" class="ms-headline"></ms-headline>
        <notice-searchconditions-index ref="noticeSearchconditionsIndex" @eventSearch="eventSearch" :selectTypeList="selectTypeList"></notice-searchconditions-index>
        <ms-headline title="待打印" class="ms-headline">
          <i class="iconfont icon_fr-DoubleDown-L" v-if="rightCollapseShow" style="color: #22548c !important;cursor: pointer" @click="rightCollapseShow = false" />
          <i class="iconfont icon_fr-DoubleUp-L" v-else style="color: #22548c !important;cursor: pointer" @click="rightCollapseShow = true" />
        </ms-headline>
        <notice-waitprint-index v-show="rightCollapseShow" :selectTypeList="selectTypeList" ref="noticeWaitprintIndex"></notice-waitprint-index>
      </div>
      <!-- 右侧信息 -->
      <div class="management-notice-index-content-right">
        <ms-headline title="检索结果" class="ms-headline" slotLayout="right">
          <div class="print-setting" style="display:flex;align-items: center;">
            <span style="margin-right:10px">打印份数</span>
            <el-input-number size="mini" v-model="num" :min="1" :max="10" @keydown.native="eventKeyDown"></el-input-number>
            <span style="margin-left:20px">打印模板</span>
            <el-select class="ms-select model-select" popper-class="ms-select-popper" :disabled="isDisabled" v-model="printModel" placeholder="请选择" clearable>
              <el-option v-for="item in selectModeList" :key="item.rid" :label="item.reportName" :value="item.rid"></el-option>
            </el-select>
          </div>
        </ms-headline>
        <notice-searchresult-index ref="noticeSearchresultIndex" @eventChecked="eventChecked" @changeRow="cunrentChangeRow"></notice-searchresult-index>
      </div>
    </div>
    <!-- fastreport 打印、预览-->
    <frprint :ref="frprint" @returnPrintType="btnCallback" :num="num"></frprint>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 模板设计-模板选择 -->
    <template-select :ref="templateSelectRef" @confirm="confirmOrder"></template-select>
  </div>
</template>
<script>
import tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import NoticeSearchconditionsIndex from './components/searchconditions/index'
import NoticeWaitprintIndex from './components/waitprint/index'
import NoticeSearchresultIndex from './components/searchresult/index'
export default {
  name: 'ManagementNoticeIndex',
  components: {
    NoticeSearchconditionsIndex,
    NoticeWaitprintIndex,
    NoticeSearchresultIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      menuCode: '89315e8c54e13510',
      setSearchData: {
        currentPage: 1
      },
      checkList: [],
      checkArr: [],
      msFastreport: 'noticeFastreport' + this.$msSystem.uuid(),
      frprint: 'noticeFrprint' + this.$msSystem.uuid(),
      templateSelectRef: 'templateSelectRef' + this.$msSystem.uuid(),
      templateData: {},
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dk', disabled: false },
        {
          name: 'dy',
          reportName: '打印',
          ico: require('@/assets/ico/ic_dayin.png'),
          disabled: true,
          list: [
            { menuname: '通知单', disabled: false, ico: require('@/assets/ico/ic_dayin.png') },
            { menuname: '复检清单', disabled: false, ico: require('@/assets/ico/ic_dayin.png') }
          ]
        },
        {
          name: 'yl',
          reportName: '预览',
          ico: require('@/assets/ico/ic_yulan.png'),
          disabled: true,
          list: [
            { menuname: '通知单', disabled: false, ico: require('@/assets/ico/ic_yulan.png') },
            { menuname: '复检清单', disabled: false, ico: require('@/assets/ico/ic_yulan.png') }
          ]
        },
        {
          name: 'pdfdc',
          reportName: 'pdf导出',
          ico: require('@/assets/ico/ic_PDFdaochu.png'),
          disabled: true,
          list: [
            { menuname: '通知单', disabled: false, ico: require('@/assets/ico/ic_PDFdaochu.png') },
            { menuname: '复检清单', disabled: false, ico: require('@/assets/ico/ic_PDFdaochu.png') }
          ]
        },
        // { name: 'qddc', disabled: true, btncode: 'c1415fdf026fc5fd' },
        {
          name: 'dc',
          reportName: '导出',
          ico: require('@/assets/ico/ic_daochu.png'),
          disabled: true,
          btncode: 'c1415fdf026fc5fd',
          list: [
            { menuname: '清单导出', disabled: false, ico: require('@/assets/ico/ic_daochu.png') },
            { menuname: '复检导出', disabled: false, ico: require('@/assets/ico/ic_daochu.png') }
          ]
        },
        {
          name: 'mbpz',
          reportName: '模板配置',
          ico: require('@/assets/ico/ic_peizhi.png'),
          disabled: false,
          list: [
            { menuname: '通知单', disabled: false, ico: require('@/assets/ico/ic_peizhi.png') },
            { menuname: '复检清单', disabled: false, ico: require('@/assets/ico/ic_peizhi.png') }
          ]
        }
      ],
      noticeTypeList: {
        1: '复检通知单',
        2: '禁忌证通知单',
        3: '疑似职业病通知单',
        4: '不宜从事通知单',
        5: '暂时脱离通知单',
        6: '不合格通知单',
        7: '不予评价通知单',
        8: '放射不予评价通知单'
      },
      selectTypeList: [],
      selectRow: null,
      rightCollapseShow: true,
      idc: '',
      num: 1,
      modeList: [],
      selectModeList: [],
      isDisabled: false,
      printModel: ''
    }
  },
  created() {},
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    // 获取体检类型
    tools.peTypeList(this, data => {
      this.selectTypeList = data
      this.eventSearch()
    })
    this.getPrintModelList()
    // 初始化fastreport组件
    this.$nextTick(() => {
      this.$refs[this.frprint] && this.$refs[this.frprint].initFastreport()
    })
  },
  watch: {
    checkList: {
      handler(newList) {
        if (newList.length === 0) {
          this.layoutActionList.map(el => {
            if (el.name !== 'cx' && el.name !== 'mbpz' && el.name !== 'dk') this.$set(el, 'disabled', true)
            return el
          })
          this.printModel = ''
          this.isDisabled = true
        } else {
          this.layoutActionList.map(el => {
            this.$set(el, 'disabled', false)
            return el
          })

          let peTypeArr = newList.map(e => e.reportType)
          peTypeArr = [...new Set(peTypeArr)]
          if (peTypeArr.length === 1) {
            this.isDisabled = false
            this.selectModeList = this.modeList.filter(item => {
              if (peTypeArr[0] === item.reportType) {
                return item
              }
            })
            if (this.printModel === '默认模板' || this.selectModeList.findIndex(it => it.rid == this.printModel) == -1) {
              this.printModel = this.selectModeList.find(item => {
                return item.ifDefault
              })?.rid
            }
          } else {
            this.isDisabled = true
            this.printModel = '默认模板'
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
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    yulanIconSvg() {
      return `background: url(${require('@/assets/ico/ic_yulan.svg')}) center center no-repeat`
    },
    dayinIconSvg() {
      return `background: url(${require('@/assets/ico/ic_dayin.svg')}) center center no-repeat`
    },
    PDFdaochuIconSvg() {
      return `background: url(${require('@/assets/ico/ic_PDFdaochu.svg')}) center center no-repeat`
    },
    daochuIconSvg() {
      return `background: url(${require('@/assets/ico/ic_daochu.svg')}) center center no-repeat`
    }
  },
  methods: {
    dy(index) {
      if (index == 0) {
        this.eventBtnClick(1)
      } else {
        this.eventBtnClickQd(1)
      }
    },
    yl(index) {
      if (index == 0) {
        this.eventBtnClick(2)
      } else {
        this.eventBtnClickQd(2)
      }
    },
    pdfdc(index) {
      if (index == 0) {
        this.eventBtnClick(3)
      } else {
        this.eventBtnClickQd(3)
      }
    },
    eventKeyDown(event) {
      event.returnValue = ''
    },
    dc(index) {
      if (index == 0) {
        this.eventBtnClick(4)
      } else {
        this.eventBtnClick(5)
      }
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
      this.$refs.noticeSearchconditionsIndex.searchObj.idc = this.idc
      this.cx()
    },

    // 获取通知单打印模板
    getNoticeTemplate(bhkdhxType, peType) {
      const template = [
        { key: CodeEnum.REPORT_TYPE_7.key, peTypes: CodeEnum.PE_PROFESSIONAL.key, bhkdhxType: 1 },
        { key: CodeEnum.REPORT_TYPE_8.key, peTypes: CodeEnum.PE_RADIATION.key, bhkdhxType: 1 },
        { key: CodeEnum.REPORT_TYPE_9.key, peTypes: CodeEnum.PE_EMPLOYED.key, bhkdhxType: 1 },
        { key: CodeEnum.REPORT_TYPE_10.key, peTypes: CodeEnum.PE_HIRE.key, bhkdhxType: 1 },
        { key: CodeEnum.REPORT_TYPE_11.key, peTypes: CodeEnum.PE_WELFARE.key, bhkdhxType: 1 },
        { key: CodeEnum.REPORT_TYPE_12.key, peTypes: CodeEnum.PE_EMPLOYED.key, bhkdhxType: 6 },
        { key: CodeEnum.REPORT_TYPE_13.key, peTypes: CodeEnum.PE_HIRE.key, bhkdhxType: 6 },
        { key: CodeEnum.REPORT_TYPE_14.key, peTypes: CodeEnum.PE_PROFESSIONAL.key, bhkdhxType: 2 },
        { key: CodeEnum.REPORT_TYPE_15.key, peTypes: CodeEnum.PE_PROFESSIONAL.key, bhkdhxType: 3 },
        { key: CodeEnum.REPORT_TYPE_16.key, peTypes: CodeEnum.PE_RADIATION.key, bhkdhxType: 4 },
        { key: CodeEnum.REPORT_TYPE_17.key, peTypes: CodeEnum.PE_RADIATION.key, bhkdhxType: 5 },
        { key: CodeEnum.REPORT_TYPE_46.key, peTypes: CodeEnum.PE_PROFESSIONAL.key, bhkdhxType: 7 },
        { key: CodeEnum.REPORT_TYPE_47.key, peTypes: CodeEnum.PE_RADIATION.key, bhkdhxType: 8 }
      ]
      const arr = template.filter(e => e.peTypes == peType && e.bhkdhxType == bhkdhxType)
      return arr.map(e => e.key)
    },
    // 通知单打印模板配置
    dyTempaltePz(index) {
      if (index == 0) {
        if (!this.selectRow.ifExist) return this.$msSystem.message('所选通知单类型没有默认模板！', 'warning')
        this.templateData = {
          requestmode: 'postJson',
          api: '/npe/getBhkdhxReport-1',
          params: { ridList: Array.of(this.selectRow.rid), peType: this.selectRow.peType, bhkdhxType: this.selectRow.bhkdhxType, printTag: 2 }
        }
        // 判断打印模板弹框是否打开
        const { bhkdhxType, peType } = this.selectRow
        const keys = this.getNoticeTemplate(bhkdhxType, peType)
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
      } else {
        if (this.selectRow.bhkdhxType != 1) return this.$msSystem.message('请选择一条复检通知单再进行模板设置！', 'error')
        this.templateData = {
          requestmode: 'postJson',
          api: '/npe/getBhkdhxReport-1',
          params: { ridList: Array.of(this.selectRow.rid), peType: this.selectRow.peType, bhkdhxType: 9, printTag: 2 }
        }
        // 判断打印模板弹框是否打开
        const keys = ['REPORT_TYPE_51']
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
      }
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
    // 获取打印模板rid
    confirmOrder(printModel) {
      this.templateData.params.printId = printModel
      tools.setFsPrintContTemplate(this, this.msFastreport, this.templateData)
    },
    // 通知单打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    //打印回调
    btnCallback(val) {
      const param = {}
      param.printTag = val.type === 1 || val.type === 2 ? 1 : 3
      const ridList = []
      if (val.list) {
        val.list.forEach(item => {
          if (item.params && item.params.ridList) {
            ridList.push(...item.params.ridList)
          }
        })
      }
      if (ridList.length > 0) {
        param.ridList = ridList
        this.$msSystem.postJson(this.api + '/npe/updateBhkdhxReport-1', param, true, true, data => {
          this.eventSearch()
          this.$refs.noticeWaitprintIndex.getPrintcount()
        })
      }
      this.num = 1
    },
    cx() {
      this.$refs.noticeSearchconditionsIndex.gotoSearch()
    },
    eventBtnClick(type) {
      if (this.checkList.length === 0) return this.$msSystem.message('至少选择一项!', 'warning')
      const arr = this.checkList.filter(item => {
        if (item.ifExist) {
          return item
        }
      })
      // 同种类型的通知单模板预览在一起
      const dataList = this.dealWithParams(arr, type)
      if (arr.length == 0) return this.$msSystem.message('所选通知单类型没有默认模板！', 'warning')
      // 清单导出-excel
      if (type === 4 || type === 5) return this.export(arr, type)
      const printList = {
        reportType: CodeEnum.REPORT_TYPE_111.key,
        requestmode: 'postJson',
        api: '/npe/getBhkdhxReport-1',
        dataList: dataList.map(item => {
          return { filepath: '', fileName: item.fileName, params: item.params }
        })
      }
      switch (type) {
        case 1:
          this.$refs[this.frprint].noshowpreview(printList)
          // this.setClearTime()
          // this.time = setTimeout(() => {
          //   this.eventSearch()
          //   this.$refs.noticeWaitprintIndex.getPrintcount()
          // }, 5000)
          break
        case 2:
          this.$refs[this.frprint].showpreview(printList)
          break
        case 3:
          this.$refs[this.frprint].exportpdf(printList)
          break
      }
    },
    eventBtnClickQd(type) {
      if (this.checkList.length === 0) return this.$msSystem.message('至少选择一项!', 'warning')
      const arr = this.checkList.filter(item => item.bhkdhxType == 1)
      if (arr.length == 0) return this.$msSystem.message('所选通知单类型没有复检通知单！', 'warning')
      const ridList = arr.map(item => item.rid)
      tools
        .getPrintModelList(this, ['REPORT_TYPE_51'])
        .then(data => {
          if (data.length > 0) {
            // this.templateData.params.printId = data[0].rid
            // 清单导出-excel
            const printList = {
              reportType: CodeEnum.REPORT_TYPE_51.key,
              requestmode: 'postJson',
              api: '/npe/getBhkdhxReport-1',
              dataList: [{ filepath: '', fileName: '复检清单', params: { ridList: ridList, peType: arr[0].peType, bhkdhxType: 9, printTag: type, printId: data[0].rid } }]
            }
            switch (type) {
              case 1:
                this.$refs[this.frprint].noshowpreview(printList)
                break
              case 2:
                this.$refs[this.frprint].showpreview(printList)
                break
              case 3:
                this.$refs[this.frprint].exportpdf(printList)
                break
            }
          } else {
            this.$msSystem.message(`暂无清单模板`, 'error')
          }
        })
        .catch(err => {
          console.log(err, '123123132')
          this.$msSystem.message(`${err.mess}`, 'error')
        })
    },

    // 处理同类型的参数
    dealWithParams(arr, type) {
      // 体检编号+人名+通知单类型
      if (!arr.length) return arr
      const dataList = []
      if (type !== 2) {
        // 打印、导出
        arr.map(e => {
          const params = {
            ridList: Array.of(e.rid),
            peType: e.peType,
            printTag: type,
            bhkdhxType: e.bhkdhxType,
            printId: this.printModel == '默认模板' ? null : this.printModel
          }
          const fileName = !e.workStateName ? `${e.bhkCode}_${e.personName}_${this.noticeTypeList[e.bhkdhxType]}` : `${e.bhkCode}_${e.personName}_${this.noticeTypeList[e.bhkdhxType]}_${e.workStateName}`
          dataList.push({
            fileName: fileName,
            params
          })
        })
      } else {
        // 预览
        // 获取重复的bhkdhxType
        const newArr = [...new Set(arr.map(e => e.bhkdhxType))]
        const temp = []
        newArr.forEach(e => {
          temp.push(arr.filter(e1 => e1.bhkdhxType === e))
        })
        temp.map(e => {
          const params = {
            ridList: e.map(e1 => e1.rid),
            peType: e[0].peType,
            printTag: type,
            bhkdhxType: e[0].bhkdhxType,
            printId: this.printModel == '默认模板' ? null : this.printModel
          }
          dataList.push({
            params
          })
        })
      }
      return dataList
    },

    eventSearch() {
      this.setSearchData = this.$refs.noticeSearchconditionsIndex.getSearchData()
      this.setdata()
    },
    setdata() {
      this.$refs.noticeSearchresultIndex.setSearchData(this.setSearchData)
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    resetPrinter() {
      this.$refs.actionIndexRef.setreportTypeList([CodeEnum.REPORT_TYPE_111.key])
    },
    eventChecked(data) {
      this.checkList = data
    },
    // 获取当前行选中-设计模板
    cunrentChangeRow(row) {
      this.selectRow = row
    },
    // 通知单清单导出
    export(list, type) {
      const arr = list.map(it => it.rid)
      const str = arr.length ? arr.join(',') : ''
      this.$msSystem.get(this.api + '/npe/getBhkdhxListExoprtUid-1', { ridList: str }, true, true, data => {
        if (data.type == '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
          if (type == 4) {
            this.$msSystem.downloadUrlFile(`通知单清单${time}.xls`, this.api + '/npe/getBhkdhxListExoprt-0?uid=' + data.uid)
          } else {
            this.$msSystem.downloadUrlFile(`复检清单${time}.xls`, this.api + '/npe/getBhkReDhxListExport-0?uid=' + data.uid)
          }
        }
      })
    },
    setClearTime() {
      if (this.time) {
        clearTimeout(this.time)
        this.time = null
      }
    }
  },
  beforeDestroy() {
    this.setClearTime()
  }
}
</script>

<style lang="less" scoped>
.management-notice-index {
  height: 100%;
  &-top {
    display: flex;
    align-items: center;
    height: 60px !important;
    padding-left: 12px !important;
    background: rgba(242, 247, 249, 1) !important;
    box-shadow: inset 0 -1px 0 rgba(219, 224, 226, 1), 0 1px 12px rgba(0, 0, 0, 0.15) !important;
    /deep/.ms-button.ms-button-updown {
      font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
    }
  }
  &-content {
    display: flex;
    width: 100%;
    height: calc(100% - 60px);
    background: var(--pageBackGroundColor) !important;
    &-left {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: 370px !important;
      height: 100%;
      // padding-bottom: 20px;
      border-right: 4px solid #d1d6df;
    }
    &-right {
      width: calc(100% - 346px);
      .print-setting {
        display: flex;
        justify-content: space-between;
        // width: 100%;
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
}
</style>

<style lang="less"></style>
