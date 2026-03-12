<template>
  <div class="tableBox">
    <div class="table-block">
      <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" highlight-current-row row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" @row-click="eventSelectRow" @row-dblclick="detail">
        <template slot="empty">
          <empty-index :type="2"></empty-index>
        </template>
        <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
          <template slot-scope="scope">
            <template v-if="header.prop === 'operation'">
              <el-button class="ms-button ms-button-text-26" type="text" @click="detail(scope.row)">查看报文</el-button>
            </template>
            <template v-else-if="header.prop === 'recordTime'">{{ scope.row.recordTime && scope.row.recordTime.slice(0, 10) }}</template>
            <template v-else-if="header.prop === 'busType'">
              {{ getBusType(scope.row) }}
            </template>
            <template v-else-if="header.prop === 'opType'">
              {{ getQueType(scope.row) }}
            </template>
            <template v-else-if="header.prop === 'dockpfUid'">
              {{ getdockpf(scope.row) }}
            </template>
            <template v-else-if="header.prop === 'queueState'">
              {{ getRecordState(scope.row) }}
            </template>
            <template v-else-if="header.prop === 'status'">
              {{ getRecordStatus(scope.row) }}
            </template>
            <template v-else>{{ scope.row[header.prop] }}</template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
    <div class="page-box">
      <el-pagination background class="ms-pagination  ms-big-pagination" @current-change="currentchange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TableBox',
  components: {},
  props: {
    tableHeaderList: {
      require: true,
      type: Array,
      default: () => {
        return []
      }
    },
    busTypeList: {
      require: true,
      type: Array,
      default: () => {
        return []
      }
    },
    queTypeList: {
      require: true,
      type: Array,
      default: () => {
        return []
      }
    },
    dockpfList: {
      require: true,
      type: Array,
      default: () => {
        return []
      }
    },
    queueStateList: {
      require: true,
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      // 表格
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      currentPage: 1,
      pageSize: 18,
      total: 0,
      // 行数组
      dataList: [],
      msForm: {},
      selectRow: {},
      cjhflag: false
    }
  },
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    detail(row) {
      this.$parent.detail(row)
    },
    eventSelectRow(row) {
      this.selectRow = row
    },
    currentchange(currentPage) {
      this.currentPage = currentPage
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
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      if (this.cjhflag) {
        this.$msSystem.postJson(this.api + '/abutmentnpe/getTdTjDockrealtimeList-1', { busType: this.msForm.busType, status: this.msForm.queueState, busUnq: this.msForm.busUnq, startTime: this.msForm.queryDateStart, endTime: this.msForm.queryDateEnd, uid: this.msForm.uid, currentPage: this.currentPage }, true, true, this.searchAllTableListSuccess, this.onError)
      } else {
        this.$msSystem.postJson(
          this.api + '/npe/getDockingLogList-1',
          {
            ...this.msForm
          },
          true,
          true,
          this.searchAllTableListSuccess,
          this.onError
        )
      }
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        if (this.cjhflag) {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.tdTjDockrealtimeList)
          // this.dataList.forEach(i => {
          //   data.tdTjDockrealtimeList?.forEach(e => {
          //     if (e.rid == i.rid) {
          //       this.$set(i, 'checked', true)
          //     }
          //   })
          // })
          this.$nextTick(() => {
            this.$refs['tableref'].doLayout()
            this.$forceUpdate()
          })
          // console.log(1, this.dataList, this.$refs[this.checkboxRef].getCheckDataList())
        } else {
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.dataList)
        }
        this.getCheckDataList()
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取选中数据集合
    getCheckDataList() {
      const arr = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
      this.$emit('setSelectArr', arr)
    },

    search(obj, flage = true, cjhflag = false) {
      this.clearTableCheckData()
      this.msForm = { ...obj }
      this.cjhflag = cjhflag
      this.eventSearch(flage)
    },

    eventSearch(clear = true) {
      if (clear) {
        this.currentPage = 1
      }
      this.$store.commit('ROUTER_LOADING', true)
      if (this.cjhflag) {
        this.$msSystem.postJson(
          this.api + '/abutmentnpe/getTdTjDockrealtimeList-1',
          { busType: this.msForm.busType, status: this.msForm.queueState, busUnq: this.msForm.busUnq, startTime: this.msForm.queryDateStart, endTime: this.msForm.queryDateEnd, currentPage: this.currentPage, uid: this.msForm.uid },
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type === '00') {
              this.total = data.tdTjDockrealtimeCount
              this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.tdTjDockrealtimeList, data.tdTjDockrealtimeCount, clear)
              this.selectRow = {}
            } else {
              this.$msSystem.message(data.mess, 'error')
            }
          },
          this.onError
        )
      } else {
        this.$msSystem.postJson(
          this.api + '/npe/getDockingLogList-1',
          { ...this.msForm, currentPage: this.currentPage },
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type === '00') {
              this.total = data.totalCount
              this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.dataList, data.totalCount, clear)
              this.selectRow = {}
            } else {
              this.$msSystem.message(data.mess, 'error')
            }
          },
          this.onError
        )
      }
    },
    getBusType(row) {
      const arr = this.busTypeList?.filter(obj => {
        return obj.busType === row.busType
      })
      return arr[0]?.busTypeName
    },
    getQueType(row) {
      const arr = this.queTypeList?.filter(obj => {
        return obj.queType === row.opType
      })
      return arr[0]?.queTypeName
    },
    getdockpf(row) {
      return this.dockpfList.find(it => it.uid == row.dockpfUid)?.dockpfName
    },
    getRecordState(row) {
      const arr = this.queueStateList?.filter(obj => {
        return obj.queueState == row.queueState
      })
      return arr[0]?.queueStateName
    },
    //清楚表格勾选的数据
    clearTableCheckData() {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setClear()
    },
    getRecordStatus(row) {
      const arr = this.queueStateList?.filter(obj => {
        return obj.queueState == row.status
      })
      return arr[0]?.queueStateName
    },
    onError() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.tableBox {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .table-block {
    flex: 1;
    width: 100%;
    height: 0;
    /deep/.el-button {
      padding-top: 0 !important;
      padding-bottom: 0 !important;
      font-size: 12px !important;
    }
  }
}
</style>
