<template>
  <div>
    <el-dialog custom-class="ms-dialog standard-dialog" title="打印日志" width="1330px" :visible.sync="dialogVisible" @open="open" :close-on-click-modal="false" top="5vh" @close="modelClose">
      <div class="content">
        <div class="query-box">
          <ms-subtitle :innerWidth="34" title="查询条件"></ms-subtitle>
          <el-form class="ms-form ms-query-form" ref="msForm" :inline="true" :model="msForm" label-position="left" @submit.native.prevent>
            <el-form-item style="margin-left:13px" label-width="60px" label="打印人">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.printUserUid" placeholder="请选择" multiple clearable>
                <el-option v-for="item in doctorList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item style="margin-left:13px" label-width="60px" label="体检编号">
              <el-input class="ms-input" v-model="msForm.bhkCode" placeholder="请输入体检编号" clearable></el-input>
            </el-form-item>
            <el-form-item style="margin-left:13px" label-width="60px" label="打印方式">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.printType" placeholder="请选择" clearable>
                <el-option label="虚拟打印" value="1"></el-option>
                <el-option label="物理打印" value="2"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item style="margin-left:26px" label-width="60px" label="打印时间">
              <ms-date-range ref="msDhkDateRange" :innerWidth="160" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
            </el-form-item>
            <el-button class="ms-button ms-button-text-icon-28" style="width: 80px !important;" icon="iconfont icon_op-Search-F" @click="search">检索</el-button>
          </el-form>
        </div>
        <ms-subtitle :innerWidth="34" title="查询结果"></ms-subtitle>
        <div class="table-box">
          <el-table class="ms-table" row-key="rid" :data="tableData" border stripe height="100%" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row>
            <template slot="empty">
              <empty-index style="margin-top:30px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
              <template slot-scope="scope">
                <template v-if="header.prop === 'printDate'">{{ getTime(scope.row[header.prop]) }}</template>
                <template v-else-if="header.prop === 'printType'">{{ scope.row[header.prop] == 1 ? '虚拟打印' : '物理打印' }}</template>
                <template v-else-if="header.prop === 'peType'">{{ getPeTypeStr(scope.row[header.prop]) }}</template>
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
import tools from '@/assets/js/tools.js'
export default {
  name: '',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      dialogVisible: false,
      msForm: {
        printDateStart: '',
        printDateEnd: '',
        pageSize: 18,
        currentPage: 1,
        printType: '',
        printUserUid: [],
        bhkCode: ''
      },

      tableHeaderList: [
        { prop: 'printType', label: '打印方式', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'bhkCode', label: '体检编号', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peType', label: '体检类型', width: '130', minWidth: '130', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'printUser', label: '打印人', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'printDate', label: '打印时间', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'reportName', label: '打印报表名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }
      ],

      wrkstaList: [],
      tableData: [],
      total: 0,
      doctorList: []
    }
  },
  watch: {},
  created() {},
  mounted() {},
  methods: {
    open() {
      this.getRecUserList()
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    },
    // 获取检查医生
    getRecUserList() {
      this.$msSystem.get(this.api + '/npe/getRecUserList-1', { menuCode: '03eb158f3e75ef8d,42e5f817c9021787,23f38de4df9d7dbf,ebb31bd29b422bdc,e394f35853187f47,d551a3b5b9a20242,97bd8d436b5ec47e,cfd3b746fe37b7d6,0ada811620b62857,4bc9a7a28d87fde1,3750ea7f686567ae,c00b0092a068f47f,f75559e66277c831,b34fc7c262b12d2f,4b5f3b8c65160feb,b748663818962e2d' }, true, true, data => {
        this.doctorList = data.userInfoList
      })
    },

    getPeTypeStr(val) {
      return tools.peTypeFormatter(val)
    },

    getTime(time) {
      return time ? time.split(' ')[0] : '--'
    },
    search(flage = true) {
      this.$store.commit('ROUTER_LOADING', true)

      this.msForm.printDateStart = this.$refs.msDhkDateRange.getDateStart()
      this.msForm.printDateEnd = this.$refs.msDhkDateRange.getDateEnd()

      if (flage) {
        this.msForm.currentPage = 1
      }

      const param = {
        ...this.msForm,
        printUserUid: this.msForm.printUserUid.join(',')
      }

      this.$msSystem.get(
        this.api + '/npe/getTjPrintLogList-1',
        {
          ...param
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.total = res.tjPrintLogCount
          this.tableData = res.tjPrintLogList
        }
      )
    },

    currentChange(val) {
      this.msForm.currentPage = val
      this.search(false)
    },

    modelClose() {
      this.$refs.msDhkDateRange.setDate('', '')
      Object.assign(this.$data, this.$options.data.call(this))
      this.tableData = []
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
