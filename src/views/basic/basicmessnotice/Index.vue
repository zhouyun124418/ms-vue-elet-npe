/* 短信通知 */
<template>
  <div class="mess-notice">
    <div class="mess-notice-toolbar">
      <action-index :layoutActionList="layoutActionList" @fs="eventBatchSend" @xzhz="xzhz" @dc="eventExport" :layoutList="[2]" @cx="eventSearch" @eventExit="eventExit"></action-index>
    </div>
    <div class="mess-notice-content">
      <ms-subtitle :innerWidth="34" title="查询条件"></ms-subtitle>
      <div class="mess-notice-content-query">
        <el-form class="ms-form ms-query-form" ref="msForm" :inline="true" :model="msForm" label-position="left" @submit.native.prevent>
          <el-form-item label-width="60px" label="用工单位">
            <ms-complex ref="companySelect" @eventConfirm="eventCompanyConfirm" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="256" placeholder="请选择" :clearable="true" :ifCanSelectAll="true" :ifStrictly="true" :ifLoading="true"></ms-complex>
          </el-form-item>
          <span v-show="![3, 8].includes(msForm.noticeType)">
            <el-form-item label-width="60px" label="登记日期" key="registerRange">
              <ms-date-range ref="registerRange" clearable placeholderStart="请选择" placeholderEnd="请选择"></ms-date-range>
            </el-form-item>
            <el-form-item label-width="60px" label="体检日期" key="physicalRange">
              <ms-date-range ref="physicalRange" clearable placeholderStart="请选择" placeholderEnd="请选择"></ms-date-range>
            </el-form-item>
          </span>
          <span v-show="msForm.noticeType === 3">
            <el-form-item label-width="90px" label="复检登记时间" key="recheckRange">
              <ms-date-range ref="recheckRange" clearable placeholderStart="请选择" placeholderEnd="请选择" :limitDateNow="false"></ms-date-range>
            </el-form-item>
          </span>
          <span v-show="msForm.noticeType === 8">
            <el-form-item label-width="60px" label="预约时间" key="reserveRange">
              <ms-date-range ref="reserveRange" clearable placeholderStart="请选择" placeholderEnd="请选择" :limitDateNow="false"></ms-date-range>
            </el-form-item>
          </span>
          <el-form-item label-width="60px" label="通知日期" key="noticeRange">
            <ms-date-range ref="noticeRange" clearable placeholderStart="请选择" placeholderEnd="请选择"></ms-date-range>
          </el-form-item>
          <br />
          <el-form-item label-width="60px" label="人员姓名">
            <el-input style="width:256px !important" class="ms-input" v-model="msForm.personNameLike" placeholder="请输入内容" clearable></el-input>
          </el-form-item>
          <!-- 体检编号 -->
          <el-form-item label-width="60px" label="体检编号">
            <el-input class="ms-input" v-model="msForm.bhkCodeStart" placeholder="请输入" style="width:120px !important" clearable></el-input>
            <div class="ms-date-range-line"></div>
            <el-input class="ms-input" v-model="msForm.bhkCodeEnd" placeholder="请输入" style="width:120px !important" clearable></el-input>
          </el-form-item>
          <br />
          <el-form-item label-width="60px" label="通知类型">
            <el-radio-group v-model="msForm.noticeType" @input="handleNoticeTypeChange">
              <el-radio class="ms-radio" :label="1">职业禁忌证</el-radio>
              <el-radio class="ms-radio" :label="2">疑似职业病</el-radio>
              <el-radio class="ms-radio" :label="3">复检通知</el-radio>
              <el-radio class="ms-radio" :label="6">检中通知</el-radio>
              <el-radio class="ms-radio" :label="7">报告领取通知</el-radio>
              <el-radio class="ms-radio" :label="8">预检通知</el-radio>
              <!-- <el-radio class="ms-radio" :label="3">复查</el-radio> -->
            </el-radio-group>
          </el-form-item>
          <el-form-item style="margin-left:30px" label-width="60px" label="通知状态">
            <el-radio-group v-model="msForm.noticeStatus">
              <el-radio class="ms-radio" :label="1">已通知</el-radio>
              <el-radio class="ms-radio" :label="0">未通知</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item style="margin-left:30px" label-width="60px" label="发送状态">
            <el-checkbox-group v-model="msForm.sendStateList">
              <el-checkbox class="ms-checkbox" :label="0">发送中</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="1">发送成功</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="2">发送失败</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <br />
          <el-form-item label-width="60px" label="危害因素">
            <hazard-index ref="hazardIndexRef" @eventConfirm="eventHazardConfirm" :innerWidth="900" placeholder="请选择" clearable></hazard-index>
          </el-form-item>
        </el-form>
      </div>
      <ms-subtitle :innerWidth="34" title="查询结果"></ms-subtitle>
      <div class="mess-notice-content-section">
        <el-table class="ms-table" height="100%" style="width: 100%;" :data="tableDataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" @current-change="currentRowChange" highlight-current-row>
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
          </template>
          <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'uniqueId', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
            <template slot-scope="scope">
              <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
            </template>
          </el-table-column>
          <template v-for="(header, index) in tableHeaderList">
            <el-table-column v-if="!header.showTypes || header.showTypes.includes(msForm.noticeType)" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.prop !== 'idc' && header.prop !== 'mobileTel'">
              <template slot-scope="scope">
                <template v-if="header.prop === 'idc'">
                  <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row[header.prop])" placement="top-start" :disabled="scope.row[header.prop] == ''">
                    <span>
                      {{ tool.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row[header.prop])) }}
                    </span>
                  </el-tooltip>
                </template>
                <template v-else-if="header.prop === 'sex'">
                  {{ getSex(scope.row.sex) }}
                </template>
                <template v-else-if="header.prop === 'noticeStatus'">
                  {{ scope.row.noticeStatus == 0 ? '未通知' : '已通知' }}
                </template>
                <template v-else-if="header.prop === 'mobileTel'">
                  <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row.mobileTel)" placement="top" :disabled="false">
                    <span>{{ scope.row.mobileTel ? tool.baseMobileDesensitization($msSm.sm4JsDecrypt(scope.row.mobileTel)) : '--' }}</span>
                  </el-tooltip>
                </template>
                <template v-else-if="header.prop === 'rhkData'">
                  {{ $msSystem.formatDate(scope.row.rhkData, 'YYYY-MM-DD') }}
                </template>
                <template v-else-if="header.prop === 'appoPeDate'">
                  {{ $msSystem.formatDate(scope.row.appoPeDate, 'YYYY-MM-DD') }}
                </template>
                <template v-else-if="header.prop === 'noticeTime'">
                  {{ scope.row.noticeStatus == 0 ? '--' : scope.row.noticeTime }}
                </template>
                <template v-else-if="header.prop === 'noticeContent'">
                  {{ scope.row.noticeStatus == 0 ? '--' : scope.row.noticeContent }}
                </template>
                <template v-else-if="header.prop === 'noticeNum'">
                  {{ scope.row.noticeStatus == 0 ? '--' : scope.row.noticeNum }}
                </template>
                <template v-else-if="header.prop === 'sendState'">
                  {{ scope.row.sendState !== undefined ? (scope.row.sendState == 0 ? '发送中' : scope.row.sendState == 1 ? '发送成功' : '发送失败') : '--' }}
                </template>
                <template v-else-if="header.prop === 'caozuo'">
                  <div class="btn-box">
                    <el-button v-if="scope.row.noticeStatus == 0" class="ms-button ms-button-text-26" type="text" @click="eventSend(scope.row)">发送</el-button>
                    <el-button v-if="scope.row.noticeStatus == 1" class="ms-button ms-button-text-26" type="text" @click="eventSend(scope.row)">重发</el-button>
                    <el-button v-if="scope.row.noticeStatus == 1" class="ms-button ms-button-text-26" type="text" @click="enentDownLoad(scope.row)">下载回执</el-button>
                  </div>
                </template>
                <template v-else>
                  {{ scope.row[header.prop] ? scope.row[header.prop] : '--' }}
                </template>
              </template>
            </el-table-column>
          </template>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
      <div class="mess-notice-content-page">
        <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
          <span>查询到 {{ total }} 条记录，共 {{ parseInt((total + pageSize - 1) / pageSize) }} 页</span>
        </el-pagination>
      </div>
    </div>
    <send-mess ref="sendMessRef"></send-mess>
  </div>
</template>

<script>
import Tool from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import SendMess from '@/views/basic/basicmessnotice/components/sendMess.vue'
export default {
  name: 'BasicMessNotice',
  components: { SendMess },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '6f86c083fbc14e4e',
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tool: Tool,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'fs', disabled: true },
        { name: 'xzhz', disabled: true },
        { name: 'dc', disabled: true }
      ],
      msForm: {
        crptIdList: [],
        rcdDateStart: '',
        rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: '',
        noticeTimeStart: '',
        noticeTimeEnd: '',
        personNameLike: '',
        bhkCodeStart: '',
        bhkCodeEnd: '',
        hazardsList: [],
        noticeStatus: 0,
        noticeType: 1,
        currentPage: 1,
        sendStateList: [0, 1, 2]
      },
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'idc', label: '证件号', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'personName', label: '姓名', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sex', label: '性别', width: '90', minWidth: '90', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'crptName', label: '用工单位', width: '180', minWidth: '180', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'mobileTel', label: '联系电话', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peTypeStr', label: '体检类型', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, showTypes: [3, 7] },
        { prop: 'workStateStr', label: '在岗状态', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, showTypes: [7] },
        { prop: 'rhkData', label: '复检日期', width: '120', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, showTypes: [3] },
        { prop: 'appoPeDate', label: '预约日期', width: '120', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true, showTypes: [8] },
        { prop: 'noticeStatus', label: '通知状态', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'sendState', label: '发送状态', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'noticeContent', label: '通知内容', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'noticeTime', label: '最新通知时间', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'noticeNum', label: '通知次数', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'caozuo', label: '操作', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true }
      ],
      tableDataList: [],
      pageSize: 18,
      total: 0,
      selectArr: [],
      selectRow: null
    }
  },
  created() {
    this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, this.allCrptListSuccess)
  },
  mounted() {
    this.$refs.registerRange && this.$refs.registerRange.setDate(new Date().setDate(new Date().getDate() - 30), new Date())
    this.$refs.physicalRange && this.$refs.physicalRange.setDate(new Date().setDate(new Date().getDate() - 30), new Date())
    this.$refs.noticeRange && this.$refs.noticeRange.setDate(new Date().setDate(new Date().getDate() - 30), new Date())
    this.$refs.reserveRange && this.$refs.reserveRange.setDate(new Date(), new Date())
    this.$refs.recheckRange && this.$refs.recheckRange.setDate(new Date(), new Date())

    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.eventSearch()
  },
  watch: {
    selectArr: {
      handler(val) {
        if (val.length > 0) {
          this.layoutActionList[1].disabled = false
          this.layoutActionList[2].disabled = false
          this.layoutActionList[3].disabled = false
          if (val[0].noticeStatus == 0) {
            this.layoutActionList[2].disabled = true
          }
        } else {
          this.layoutActionList[1].disabled = true
          this.layoutActionList[2].disabled = true
          this.layoutActionList[3].disabled = true
        }
      },
      deep: true
    },
    selectRow: {
      handler(v) {
        const index = this.layoutActionList.findIndex(e => e.name === 'fs')
        this.layoutActionList[index].disabled = (this.msForm.noticeType != 6 && this.selectArr?.length) || (this.msForm.noticeType == 6 && v) ? false : true
      }
    }
  },
  methods: {
    eventExport() {
      // const bhkCodeArr = this.selectArr.map(it => it.bhkCode)
      const uniqueIdArr = this.selectArr.map(it => it.uniqueId)
      this.$msSystem.postJson(this.api + '/npe/generateAfterNoticeExportUid-1', { uniqueIdList: uniqueIdArr, noticeType: this.msForm.noticeType }, true, true, data => {
        if (data.type == '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'YYYY年MM月DD日')
          let name = ''
          switch (this.msForm.noticeType) {
            case 1:
              name = '检后通知'
              break
            case 2:
              name = '检后通知'
              break
            case 3:
              name = '复检通知'
              break
            case 6:
              name = '检中通知'
              break
            case 7:
              name = '报告领取通知'
              break
            case 8:
              name = '预检通知'
              break
            default:
              name = '未知通知'
              break
          }
          this.$msSystem.downloadUrlFile(`${name + time}.xls`, this.api + '/npe/getAfterNoticeExportExcel-0?uid=' + data.uid)
        }
      })
    },
    xzhz() {
      // const bhkCodeArr = this.selectArr.map(it => it.bhkCode)
      const uniqueIdArr = this.selectArr.map(it => it.uniqueId)
      this.$msSystem.postJson(this.api + '/npe/generateAfterNoticeExportUid-1', { uniqueIdList: uniqueIdArr, noticeType: this.msForm.noticeType }, true, true, data => {
        if (data.type == '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'YYYY年MM月DD日')
          this.$msSystem.downloadUrlFile(`通知回执${time}.xls`, this.api + '/npe/getReceiptExportExcel-0?uid=' + data.uid)
        }
      })
    },
    enentDownLoad(row) {
      this.$msSystem.postJson(this.api + '/npe/generateAfterNoticeExportUid-1', { uniqueIdList: [row.uniqueId], noticeType: this.msForm.noticeType }, true, true, data => {
        if (data.type == '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'YYYY年MM月DD日')
          this.$msSystem.downloadUrlFile(`通知回执${time}.xls`, this.api + '/npe/getReceiptExportExcel-0?uid=' + data.uid)
        }
      })
    },
    eventBatchSend() {
      const arr = []
      if (this.msForm.noticeType == 6) {
        arr.push({
          personName: this.selectRow.personName,
          mobileTel: this.selectRow.mobileTel ? this.$msSm.sm4JsDecrypt(this.selectRow.mobileTel) : '',
          noticeContent: '',
          bhkCode: this.selectRow.bhkCode,
          uniqueId: this.selectRow.uniqueId
        })
      } else {
        this.selectArr.forEach(it => {
          arr.push({
            personName: it.personName,
            mobileTel: it.mobileTel ? this.$msSm.sm4JsDecrypt(it.mobileTel) : '',
            noticeContent: '',
            bhkCode: it.bhkCode,
            uniqueId: it.uniqueId
          })
        })
      }

      this.$refs.sendMessRef.setOpen(arr, this.msForm.noticeType)
    },

    eventSend(obj) {
      const arr = [
        {
          personName: obj.personName,
          mobileTel: obj.mobileTel ? this.$msSm.sm4JsDecrypt(obj.mobileTel) : '',
          noticeContent: '',
          bhkCode: obj.bhkCode,
          uniqueId: obj.uniqueId
        }
      ]
      this.$refs.sendMessRef.setOpen(arr, this.msForm.noticeType)
    },
    getSex(v) {
      const sexList = [CodeEnum.CODE_SEX_MAN, CodeEnum.CODE_SEX_WOMAN]
      return sexList.find(it => it.key == v)?.value
    },
    getTime(time) {
      return time ? time.split(' ')[0] : '--'
    },
    handleNoticeTypeChange() {
      this.tableDataList = []
    },
    eventHazardConfirm() {
      const arr = this.$refs.hazardIndexRef.getCheckDataList() || []
      this.msForm.hazardsList = arr.map(it => it.badrsnCode)
    },
    eventSearch(clear = true) {
      this.$store.commit('ROUTER_LOADING', true)
      if (clear) {
        this.msForm.currentPage = 1
      }
      const data = JSON.parse(JSON.stringify(this.msForm))
      if (data.noticeType === 3) {
        data.noticeTimeStart = this.$refs.noticeRange.getDateStart()
        data.noticeTimeEnd = this.$refs.noticeRange.getDateEnd()
        data.rhkRcdDateStart = this.$refs.recheckRange.getDateStart()
        data.rhkRcdDateEnd = this.$refs.recheckRange.getDateEnd()
      } else if (data.noticeType === 8) {
        data.noticeTimeStart = this.$refs.noticeRange.getDateStart()
        data.noticeTimeEnd = this.$refs.noticeRange.getDateEnd()
        data.appoPeDateStart = this.$refs.reserveRange.getDateStart()
        data.appoPeDateEnd = this.$refs.reserveRange.getDateEnd()
      } else {
        data.rcdDateStart = this.$refs.registerRange.getDateStart()
        data.rcdDateEnd = this.$refs.registerRange.getDateEnd()
        data.peDateStart = this.$refs.physicalRange.getDateStart()
        data.peDateEnd = this.$refs.physicalRange.getDateEnd()
        data.noticeTimeStart = this.$refs.noticeRange.getDateStart()
        data.noticeTimeEnd = this.$refs.noticeRange.getDateEnd()
      }
      this.$msSystem.postJson(this.api + '/npe/getTdTjBhkafterList-1', data, true, true, this.searchTableListSuccess, this.error, { clear })
    },
    searchTableListSuccess(data, { clear }) {
      this.$store.commit('ROUTER_LOADING', false)
      this.tableDataList = []
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.tableDataList, data.tdTjBhkafterList, data.tdTjBhkafterCount, clear)
        this.pageSize = data.pageSize
        this.total = data.tdTjBhkafterCount
        if (JSON.stringify(this.selectRow) === 'null') return
        const res = data.tdTjBhkafterList.find(e => e.bhkCode === this.selectRow.bhkCode)
        if (!res) {
          this.selectRow = null
        } else {
          this.selectRow = res
        }
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
    },

    // 获取指定页码的数据集合
    currentChange(currentPage) {
      this.msForm.currentPage = currentPage
      this.selectRow = null
      this.eventSearch(false)
    },

    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableDataList, checkType)

      this.getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },

    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      const data = JSON.parse(JSON.stringify(this.msForm))
      if (data.noticeType === 3) {
        data.noticeTimeStart = this.$refs.noticeRange.getDateStart()
        data.noticeTimeEnd = this.$refs.noticeRange.getDateEnd()
        data.rhkRcdDateStart = this.$refs.recheckRange.getDateStart()
        data.rhkRcdDateEnd = this.$refs.recheckRange.getDateEnd()
      } else if (data.noticeType === 8) {
        data.noticeTimeStart = this.$refs.noticeRange.getDateStart()
        data.noticeTimeEnd = this.$refs.noticeRange.getDateEnd()
        data.appoPeDateStart = this.$refs.reserveRange.getDateStart()
        data.appoPeDateEnd = this.$refs.reserveRange.getDateEnd()
      } else {
        data.rcdDateStart = this.$refs.registerRange.getDateStart()
        data.rcdDateEnd = this.$refs.registerRange.getDateEnd()
        data.peDateStart = this.$refs.physicalRange.getDateStart()
        data.peDateEnd = this.$refs.physicalRange.getDateEnd()
        data.noticeTimeStart = this.$refs.noticeRange.getDateStart()
        data.noticeTimeEnd = this.$refs.noticeRange.getDateEnd()
      }
      this.$msSystem.postJson(
        this.api + '/npe/getTdTjBhkafterList-1',
        {
          ...data,
          currentPage: ''
        },
        true,
        true,
        this.searchAllTableListSuccess,
        this.error
      )
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.tableDataList, data.tdTjBhkafterList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    currentRowChange(row) {
      // 修改按钮控制
      this.selectRow = row
    },

    // 获取选中数据集合
    getCheckDataList() {
      this.selectArr = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },

    //获取公司列表
    allCrptListSuccess(data) {
      if (data.type !== '00') return
      const crptList = data.crptList.map(e => {
        e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
        return e
      })
      this.$refs.companySelect.setLinearDataList(crptList)
    },
    // 公司选择
    eventCompanyConfirm() {
      const companyArr = this.$refs.companySelect.getCheckDataList()
      const ridArr = companyArr.map(item => {
        return item.rid
      })
      this.msForm.crptIdList = ridArr
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.mess-notice {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 0;
    &-query {
      box-sizing: border-box;
      padding: 11px 15px 0;
      border-bottom: 1px solid #c6cfde;
    }
    &-section {
      flex: 1;
      height: 0;
    }
    &-page {
      text-align: center;
      border-top: 1px solid #c6cfde;
    }
    /deep/.el-button {
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      font-size: 12px !important;
    }
  }
}
</style>
