<template>
  <el-dialog class="statis-financialsummary-index" v-el-drag custom-class="ms-dialog standard-dialog" title="汇总" :width="'1000px'" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog" top="5vh">
    <div class="statis-financialsummary-index-content">
      <div class="statis-financialsummary-index-search">
        <ms-headline title="查询条件"></ms-headline>
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
          <div style="padding-top:8px">
            <!-- 收费日期 -->
            <el-form-item label="收费日期">
              <ms-date-range ref="eventDateChange" @eventDateChange="eventDateChange"></ms-date-range>
            </el-form-item>
            <!-- 收费员 -->
            <el-form-item label="收费员">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.chgPerUidList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in chgPerList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <!-- 付款方式 -->
            <el-form-item label="付款方式" prop="chgType">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.chgTypeList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in chgTypeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
              </el-select>
            </el-form-item>
            <el-button class="ms-button ms-button-primary-28" style="margin-left:8px;" @click="search()">查询</el-button>
          </div>
        </el-form>
      </div>
      <div class="statis-financialsummary-index-result">
        <ms-headline title="查询结果"></ms-headline>

        <div class="statis-financialsummary-index-result-table">
          <!-- <div class="tableBox"> -->
          <!-- <ms-scrollbar-y style="height:100%"> -->
          <el-table class="ms-table ms-table-export" ref="tableref1" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
              <template v-if="header.ishavechild">
                <el-table-column label="收费金额" width="100" header-align="center" align="center" show-overflow-tooltip>
                  <template slot-scope="scope">{{ getAmo(1, scope.$index, header.prop) }}</template>
                </el-table-column>
                <el-table-column label="作废金额" width="100" header-align="center" align="center" show-overflow-tooltip>
                  <template slot-scope="scope">{{ getAmo(2, scope.$index, header.prop) }}</template>
                </el-table-column>
              </template>
              <template slot-scope="scope">
                <template>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          <!-- </div> -->
          <!-- </ms-scrollbar-y> -->
        </div>
      </div>
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" @click="exportdata">导出</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'FinancialSummary',
  // 定义属性
  data() {
    return {
      dialogVisible: false,
      api: this.$store.state.api,
      msForm: { chgDateStart: '', chgDateEnd: '', chgTypeList: [], chgPerUidList: [] },
      rules: {},
      chgTypeList: [],
      chgPerList: [],
      // 表格
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'userNo', label: '收费员', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: false },
        { prop: 'requestIp', label: '收费总金额', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'count3', label: '作废总金额', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'count4', label: '合计金额', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: []
    }
  },
  // 方法集合
  methods: {
    showdialog(chgPerList, chgTypeList) {
      this.dialogVisible = true
      this.$nextTick(() => {
        this.chgPerList = chgPerList
        this.chgTypeList = chgTypeList
        // 收费日期
        this.$refs.eventDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 0, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
        this.eventDateChange()
        this.search()
      })
    },

    // 收费日期
    eventDateChange() {
      this.msForm.chgDateStart = this.$refs.eventDateChange.getDateStart()
      this.msForm.chgDateEnd = this.$refs.eventDateChange.getDateEnd()
    },
    search() {
      this.dataList = []
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getWealthSettSummary-1', this.msForm, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') {
          return this.$msSystem.message(data.mess, 'error')
        }
        this.dataList = data.chgTotalList
      })
      this.tableHeaderList = [
        { prop: 'chgPer', label: '收费员', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'chgAmo', label: '收费总金额', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'refundAmo', label: '作废总金额', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgAmoTotal', label: '合计金额', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }
      ]
      const arr = []
      let filterarr = this.chgTypeList.filter(obj => {
        return this.msForm.chgTypeList.indexOf(obj.codeNo) !== -1
      })
      if (filterarr.length == 0) {
        filterarr = JSON.parse(JSON.stringify(this.chgTypeList))
      }
      filterarr.forEach(obj => {
        arr.push({ prop: this.$msBases.pyFullChars(obj.codeName).toLowerCase(), label: obj.codeName, width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true, initShow: true, ishavechild: true })
      })
      this.tableHeaderList.splice(1, 0, ...arr)
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    },
    // 导出
    exportdata() {
      const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
      this.$msSystem.excelTableTo(`财务汇总${time}.xlsx`, 'sheetName', document.getElementsByClassName('ms-table-export')[0], [], true, 0, 1)
    },
    // 退出
    closeDialog() {
      this.dialogVisible = false
      // 收费日期
      this.$refs.eventDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 0, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
      this.msForm.chgTypeList = []
      this.msForm.chgPerUidList = []
      this.tableHeaderList = [
        { prop: 'userNo', label: '收费员', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'requestIp', label: '收费总金额', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'count3', label: '作废总金额', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'count4', label: '合计金额', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }
      ]
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    //返回收费金额，作废金额
    getAmo() {
      return (type, index, prop) => {
        if (type == 1) {
          const arr = this.dataList[index].payTypeList.filter(obj => {
            return this.$msBases.pyFullChars(obj.chgTypeName).toLowerCase() == prop
          })
          return arr[0].chgAmo
        }
        if (type == 2) {
          const arr = this.dataList[index].payTypeList.filter(obj => {
            return this.$msBases.pyFullChars(obj.chgTypeName).toLowerCase() == prop
          })
          return arr[0].refundAmo
        }
      }
    }
  },
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},
  beforeUpdate() {
    this.$nextTick(() => {
      this.$refs.tableref1?.doLayout()
    })
  }
}
</script>

<style lang="less" scoped>
/deep/.el-table__body tr:last-of-type td {
  border-bottom: 1px solid #e3e7ed !important;
}
.statis-financialsummary-index {
  &-content {
    // height: calc(100% - 82px);
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
  }
  &-search {
    .formstyle {
      display: flex;
      padding-top: 10px;
    }
  }
  &-result {
    display: flex !important;
    flex: 1;
    flex-direction: column !important;
    height: 0;
    &-table {
      flex: 1;
      height: 0;
    }
  }
}
</style>
