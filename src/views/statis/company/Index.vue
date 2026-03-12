<template>
  <div class="company-query-index">
    <div class="company-query-index-tool">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="form" label-position="right">
        <el-form-item label="体检日期:" label-width="58px">
          <ms-date-range></ms-date-range>
        </el-form-item>
        <el-form-item label="身份证号:" label-width="80px">
          <el-input class="ms-input" v-model="form.name" placeholder="请输入"></el-input>
        </el-form-item>
        <el-form-item label="姓名:" label-width="58px">
          <el-input class="ms-input" v-model="form.name" placeholder="请输入"></el-input>
        </el-form-item>
        <el-form-item label="部门:" label-width="58px">
          <el-input class="ms-input" v-model="form.name" placeholder="请输入"></el-input>
        </el-form-item>
        <el-form-item label="工号:" label-width="58px">
          <el-input class="ms-input" v-model="form.name" placeholder="请输入"></el-input>
        </el-form-item>
      </el-form>
      <div class="split-line"></div>
      <div class="row">
        <div class="label">体检类型:</div>
        <div class="content">
          <div class="_active">所有类型</div>
          <div>职业体检</div>
          <div>放射体检</div>
          <div>招工体检</div>
          <div>公卫体检</div>
          <div>福利性体检</div>
        </div>
      </div>
      <div class="row">
        <div class="label">状态:</div>
        <div class="content">
          <div class="_active">所有类型</div>
          <div>已完成</div>
          <div>进行中</div>
        </div>
      </div>
    </div>
    <div class="company-query-index-content">
      <div class="table-box">
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe height="100%" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
          <template slot="empty">
            <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
          </template>
          <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
            <template slot-scope="scope">
              <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
            <template slot-scope="scope">
              <template v-if="header.prop === 'userNo'">{{ scope.row.userNo }}</template>
              <template v-if="header.prop === 'requestIp'">{{ scope.row.requestIp }}</template>
              <template else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
      <div class="page-box">
        <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CompanyQueryIndex',
  components: {},
  data() {
    return {
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      form: {},
      currentPage: 1,
      total: 0,
      pageSize: 18,
      // 列选项数组
      tableHeaderList: [
        { prop: 'status', label: '状态', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: false },
        { prop: 'bhkCode', label: '体检编号', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'date', label: '日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'name', label: '姓名', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'age', label: '年龄', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'companyName', label: '企业名称', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'type', label: '体检类型', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'case', label: '体检套餐', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'caozuo', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      dataList: [{ rid: 1, status: 1, bhkCode: 'zwx0001', date: '2022-2-11', name: '1' }]
    }
  },
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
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
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getAllTableList-0', {}, false, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.tableList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取选中数据集合
    getCheckDataList() {},
    currentChange() {}
  }
}
</script>

<style lang="less" scoped>
.company-query-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-tool {
    background: #fff;
    .ms-form {
      padding: 8px 12px 0;
    }
    .split-line {
      height: 0;
      border-bottom: 1px dashed rgba(204, 211, 235, 1);
    }
    .row {
      display: flex;
      align-items: center;
      padding: 8px 12px 0;
      margin-bottom: 12px;
      font-size: 12px;
      .label {
        width: 58px;
        padding: 1px 4px 0 0 !important;
        text-align: right;
      }
      .content {
        display: flex;
        align-items: center;
        > div {
          width: 84px;
          height: 30px;
          margin: 0 15px;
          line-height: 30px;
          text-align: center;
          cursor: pointer;
          border-radius: 15px;
          &._active {
            color: #fff;
            background: rgba(73, 105, 217, 1);
          }
        }
      }
    }
  }
  &-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 0;
    padding: 20px 20px 12px;
    background: #fff;
    .table-box {
      flex: 1;
      height: 0;
      .ms-table {
        border: 1px solid #c6cfde !important;
      }
    }
    .page-box {
      border: 1px solid #c6cfde;
      border-top: none;
    }
  }
}
</style>
