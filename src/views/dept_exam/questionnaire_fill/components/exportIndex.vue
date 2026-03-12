<template>
  <el-dialog custom-class="ms-dialog standard-dialog" title="问卷导出" :visible.sync="dialogVisible" width="1080px" @close="dialogClose" @open="dialogOpen" v-el-drag top="5vh">
    <div class="export-index">
      <ms-subtitle title="检索条件"></ms-subtitle>
      <div class="export-index-query">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent style="padding:8px 8px 0">
          <div style="text-align: left !important;">
            <!-- 公卫问诊、主检没有企业 -->
            <el-form-item label-width="72px" label="问卷名称 ">
              <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.questionnaireName" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="72px" label="问卷类型 ">
              <el-select class="ms-select" style="width:256px !important" v-model="msForm.questionnaireTypeList" placeholder="请选择" clearable multiple filterable popper-class="ms-select-popper">
                <el-option v-for="it in questionnaireTypeList" :key="it.codeNo" :label="it.codeName" :value="it.codeNo"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="72px" label="人员姓名 ">
              <el-input class="ms-input" style="width: 256px !important;" v-model="msForm.personNameLike" placeholder="请输入" clearable></el-input>
            </el-form-item>

            <br />
            <el-form-item label-width="72px" label="企业名称">
              <unit-index ref="crptRef" :innerWidth="256"></unit-index>
            </el-form-item>
            <el-form-item label-width="72px" label="登记日期">
              <ms-date-range ref="rcdDateRef"></ms-date-range>
            </el-form-item>
            <el-form-item label-width="72px" label="体检日期">
              <ms-date-range ref="peDateRef"></ms-date-range>
            </el-form-item>
            <el-form-item label-width="72px" label="导出状态 ">
              <el-checkbox-group v-model="msForm.ifExport">
                <el-checkbox class="ms-checkbox" :label="true">已导出</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="false">未导出</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label-width="72px" label="">
              <el-button class="ms-button ms-button-primary-28" type="primary" @click="eventSearch">查询</el-button>
            </el-form-item>
          </div>
        </el-form>
      </div>
      <ms-subtitle title="检索结果"></ms-subtitle>
      <div class="table-box">
        <el-table class="ms-table" style="width:100%;" row-key="answerId" height="100%" ref="dataTable" :data="dataList" stripe border highlight-current-row @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
          <template slot="empty">
            <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
          </template>
          <el-table-column width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'answerId', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
            <template slot-scope="scope">
              <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column v-for="(header, index) in tableHeaderList" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip :key="tableKey + index">
            <template slot-scope="scope">
              <template v-if="header.prop == 'rcdDate' || header.prop == 'peDate' || header.prop == 'publishDate'">
                {{ scope.row[header.prop] ? scope.row[header.prop].slice(0, 11) : '' }}
              </template>
              <template v-else-if="header.prop == 'questionnaireType'" slot-scope="scope">
                {{ getQuestionnaireType(scope.row[header.prop]) }}
              </template>
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
      <div style="border-top:1px solid #d8d8d8 ">
        <el-pagination class="ms-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
    <div slot="footer" class="dialog-footer" style="text-align:center">
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="sureExport">导出</el-button>
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'ExportIndex',
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      dialogVisible: false,
      questionnaireTypeList: [],
      msForm: {
        questionnaireName: '',
        questionnaireTypeList: [],
        ifExport: [],
        currentPage: 1,
        crptId: ''
      },
      total: 0,
      pageSize: 18,
      tableHeaderList: [
        { prop: 'personName', label: '人员姓名', minWidth: '130', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'bhkCode', label: '体检编号', minWidth: '130', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'rcdDate', label: '登记日期', minWidth: '150', width: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'peDate', label: '体检日期', minWidth: '150', width: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'questionnaireName', label: '问卷名称', minWidth: '150', width: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'questionnaireType', label: '问卷类型', minWidth: '150', width: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'publishDate', label: '提交日期', minWidth: '150', width: '150', headerAlign: 'center', align: 'left', resizable: true }
      ],
      dataList: [],
      checkedList: []
    }
  },
  created() {
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_QUESTIONNAIRE_TYPE.key, data => {
      this.questionnaireTypeList = data
    })
  },
  methods: {
    getQuestionnaireType(value) {
      return this.questionnaireTypeList.find(v => v.codeNo == value)?.codeName
    },
    sureExport() {
      if (this.checkedList.length == 0) {
        return this.$msSystem.message('请选择问卷', 'error')
      }
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        answerIdList: this.checkedList.map(it => it.answerId)
      }
      this.$msSystem.postJson(this.api + '/npe/generateQuesExportUid-1', param, true, true, data => {
        if (data.type == '00') {
          this.$msSystem.downloadUrlFile(`问卷信息${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, this.api + `/npe/getQuesExportExcel-0?uid=${data.uid}`)
          this.$store.commit('ROUTER_LOADING', false)
        } else if (data.type == '99') {
          this.$store.commit('ROUTER_LOADING', false)
          this.$router.push({ name: 'MsError', params: { mess: data.mess } })
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    eventSearch(flag = true) {
      if (flag) {
        this.msForm.currentPage = 1
      }
      const param = { ...this.msForm }
      const crpt = this.$refs['crptRef'] && this.$refs['crptRef'].getCrpt()
      param.crptId = crpt ? crpt.rid : undefined
      param.rcdDateStart = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart()
      param.rcdDateEnd = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd()
      param.peDateStart = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart()
      param.peDateEnd = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd()
      param.ifExport = this.msForm.ifExport.length == 1 ? this.msForm.ifExport[0] : null
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/queryAnswerList-1', param, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type == '00') {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.bhkList || [], data.count, flag)
          this.pageSize = data.pageSize
          this.total = data.count
        } else if (data.type == '99') {
          this.$router.push({ name: 'MsError', params: { mess: data.mess } })
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
      })
    },
    currentChange(val) {
      this.msForm.currentPage = val
      this.eventSearch(false)
    },
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, checkType)
      this.getCheckDataList()
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.checkedList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      const param = { ...this.msForm }
      const crpt = this.$refs['crptRef'] && this.$refs['crptRef'].getCrpt()
      param.crptId = crpt ? crpt.rid : undefined
      param.rcdDateStart = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart()
      param.rcdDateEnd = this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd()
      param.peDateStart = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart()
      param.peDateEnd = this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd()
      param.ifExport = this.msForm.ifExport.length == 1 ? this.msForm.ifExport[0] : null
      param.currentPage = ''
      this.$msSystem.postJson(this.api + '/npe/queryAnswerList-1', param, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.bhkList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    dialogOpen() {
      this.$nextTick(() => {
        this.msForm = Object.assign({}, this.$options.data.call(this).msForm)
        this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].setDate('', '')
        this.$refs['peDateRef'] && this.$refs['peDateRef'].setDate('', '')
        this.$refs['crptRef'] && this.$refs['crptRef'].setEchoCrptId(undefined)

        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))

        this.eventSearch()
      })
    },
    dialogClose() {}
  }
}
</script>

<style lang="less" scoped>
.export-index {
  display: flex;
  flex-direction: column;
  height: 100%;
  .table-box {
    flex: 1;
    height: 0;
  }
}
</style>
