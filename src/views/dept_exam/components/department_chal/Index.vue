<template>
  <div>
    <el-dialog custom-class="ms-dialog standard-dialog" title="查漏列表" width="1330px" :visible.sync="dialogVisible" @open="open" :close-on-click-modal="false" top="5vh" @close="modelClose">
      <div class="content">
        <div class="query-box">
          <ms-subtitle :innerWidth="34" title="查询条件"></ms-subtitle>
          <el-form class="ms-form ms-query-form" ref="msForm" :inline="true" :model="msForm" label-position="left" @submit.native.prevent>
            <el-form-item style="margin-left:13px" label-width="60px" label="科室状态">
              <el-radio-group class="ms-radio-group" v-model="msForm.deptState">
                <el-radio class="ms-radio" :label="1">待检</el-radio>
                <el-radio class="ms-radio" :label="2">已检</el-radio>
                <el-radio class="ms-radio" :label="3">所有待检</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item style="margin-left:15px" label-width="30px" label="性别">
              <el-checkbox-group v-model="msForm.sexList">
                <el-checkbox class="ms-checkbox" label="10010001">男</el-checkbox>
                <el-checkbox class="ms-checkbox" label="10010002">女</el-checkbox>
              </el-checkbox-group>
            </el-form-item>

            <el-form-item style="margin-left:13px" label-width="60px" label="登记日期">
              <ms-date-range ref="msRegDateRange" :innerWidth="160" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
            </el-form-item>
            <el-form-item style="margin-left:26px" label-width="60px" label="体检日期">
              <ms-date-range ref="msDhkDateRange" :innerWidth="160" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
            </el-form-item>

            <div>
              <el-form-item style="margin-left:13px" label-width="60px" label="用人单位">
                <enterprise-index :innerWidth="730" ref="enterpriseRef" @eventConfirm="eventCrptChange" placeholder="请选择" clearable :ifStrictly="true"></enterprise-index>
              </el-form-item>
              <el-button class="ms-button ms-button-text-icon-28" style="width: 80px !important;" icon="iconfont icon_op-Search-F" @click="search">检索</el-button>
              <el-button class="ms-button ms-button-primary-28" type="primary" @click="exportExcel">导出</el-button>
            </div>
          </el-form>
        </div>
        <ms-subtitle :innerWidth="34" title="查询结果"></ms-subtitle>
        <div class="table-box">
          <el-table class="ms-table" row-key="rid" :data="tableData" border stripe height="100%" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @sort-change="onSortChange">
            <template slot="empty">
              <empty-index style="margin-top:30px !important;" :type="2"></empty-index>
            </template>
            <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column v-for="(header, index) in tableHeaderList" :prop="header.prop" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :sortable="header.sortable">
              <template slot-scope="scope">
                <template v-if="header.prop === 'sex'">{{ scope.row[header.prop] == '10010001' ? '男' : '女' }}</template>
                <template v-else>{{ scope.row[header.prop] !== undefined ? scope.row[header.prop] : '--' }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
        <div style="text-align:center;border-top:1px solid #c6cfde">
          <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="msForm.pageSize" :current-page.sync="msForm.currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: '',
  components: {},
  props: {
    deptCheck: {
      required: false,
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      dialogVisible: false,
      msForm: {
        rcdDateStart: '',
        rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: '',
        perCrptIdList: [],
        pageSize: 18,
        currentPage: 1,
        orderColumn: '',
        orderFlag: '',
        deptState: 1,
        deptId: '',
        sexList: []
      },
      tableHeaderList: [
        { prop: 'bhkCode', label: '体检编号', width: '120', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'personName', label: '姓名', width: '200', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'sex', label: '性别', width: '200', headerAlign: 'center', align: 'center', resizable: true, sortable: 'custom' },
        { prop: 'perCrptName', label: '用人单位', headerAlign: 'left', align: 'left', resizable: true, sortable: 'custom' }
      ],
      tableData: [],
      total: 0,
      checkList: []
    }
  },
  watch: {},
  created() {},
  mounted() {},
  methods: {
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.tableData, checkType)
      this.getCheckDataList()
    },
    getCheckDataList() {
      this.checkList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.msForm.rcdDateStart = this.$refs.msRegDateRange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.msRegDateRange.getDateEnd()
      this.msForm.peDateStart = this.$refs.msDhkDateRange.getDateStart()
      this.msForm.peDateEnd = this.$refs.msDhkDateRange.getDateEnd()
      const param = {
        ...this.msForm,
        currentPage: null
      }
      this.$msSystem.postJson(this.api + '/npe/getBhkDeptStatList-1', { ...param }, true, true, data => {
        if (data.type === '00') {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.tableData, data.bhkList)
        } else if (data.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: data.mess } })
        } else {
          this.$msSystem.message(data.mess, 'error')
        }
        this.$store.commit('ROUTER_LOADING', false)
      })
    },
    onSortChange(column) {
      if (column.order) {
        this.msForm.orderColumn = column.prop
        this.msForm.orderFlag = column.order == 'ascending' ? 1 : 2
      } else {
        this.msForm.orderColumn = ''
        this.msForm.orderFlag = ''
      }
      this.search()
    },
    open() {
      this.msForm.deptId = this.deptCheck.rid
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      this.$nextTick(() => {
        this.search()
      })
    },
    getTime(time) {
      return time ? time.split(' ')[0] : '--'
    },
    search(flage = true) {
      this.$store.commit('ROUTER_LOADING', true)
      this.msForm.rcdDateStart = this.$refs.msRegDateRange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.msRegDateRange.getDateEnd()
      this.msForm.peDateStart = this.$refs.msDhkDateRange.getDateStart()
      this.msForm.peDateEnd = this.$refs.msDhkDateRange.getDateEnd()

      if (flage) {
        this.msForm.currentPage = 1
      }
      this.$msSystem.postJson(
        this.api + '/npe/getBhkDeptStatList-1',
        {
          ...this.msForm
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.tableData, res.bhkList, res.bhkCount, flage)
          this.total = res.bhkCount
        }
      )
    },

    currentChange(val) {
      this.msForm.currentPage = val
      this.search(false)
    },

    eventCrptChange() {
      const list = this.$refs.enterpriseRef.getCheckDataList() || []
      this.msForm.perCrptIdList = list.map(it => it.rid)
    },
    exportExcel() {
      this.$msSystem.postJson(this.api + '/npe/bhkDeptStatExportUid-1', { ridList: this.checkList.map(it => it.rid) }, true, true, data => {
        if (data.type == '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'YYYY年MM月DD日')
          this.$msSystem.downloadUrlFile(`科室查漏${time}.xls`, this.api + '/npe/bhkDeptStateExportExcel-0?uid=' + data.uid)
        }
      })
    },

    modelClose() {
      this.$refs.msRegDateRange.setDate('', '')
      this.$refs.msRegDateRange.setDate('', '')
      this.$refs.msDhkDateRange.setDate('', '')
      this.$refs.msDhkDateRange.setDate('', '')
      this.$refs.enterpriseRef.setClear()
      Object.assign(this.$data, this.$options.data.call(this))
      this.tableData = []
      this.checkList = []
    }
  }
}
</script>

<style lang="less" scoped>
.content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .ms-query-form {
    margin-top: 12px;
  }
  /deep/.plan-medical {
    .select-medical-plan-select {
      width: 769px !important;
      .el-input {
        .el-input__inner {
          width: 769px !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
          border-top-right-radius: 0 !important;
          border-bottom-right-radius: 0 !important;
        }
      }
    }
  }
  .table-box {
    flex: 1;
    height: 0;
  }
}
</style>
