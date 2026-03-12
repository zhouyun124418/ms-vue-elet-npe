<template>
  <div class="statis-departset-index">
    <div class="statis-departset-index-tool">
      <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @cx="eventSearch" @dc="eventExport" @eventExit="eventExit"></action-index>
    </div>
    <div class="statis-departset-index-main">
      <ms-headline title="查询条件"></ms-headline>
      <div class="form-box">
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right">
          <el-form-item label-width="70px" label="体检日期">
            <ms-date-range ref="peDateRangeRef"></ms-date-range>
          </el-form-item>
          <el-form-item label-width="70px" label="收费日期">
            <ms-date-range ref="chgDateRangeRef"></ms-date-range>
          </el-form-item>
          <el-form-item label-width="70px" label="收费方式">
            <el-checkbox-group v-model="msForm.settMethodList">
              <el-checkbox style="margin-left:5px" class="ms-checkbox" :label="1">预付费</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="2">后付费</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <!-- <br /> -->
          <el-form-item label-width="130px" label="缴费人/缴费单位">
            <el-input class="ms-input" v-model="msForm.payTitle" clearable placeholder="请输入" style="width: 500px!important"></el-input>
          </el-form-item>
        </el-form>
      </div>
      <ms-headline title="查询结果"></ms-headline>
      <div class="table-box">
        <el-table class="ms-table" ref="tableref" style="width: 100%;" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row height="100%">
          <template slot="empty">
            <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.overflow">
            <template slot-scope="scope">
              {{ scope.row[header.prop] }}
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
      <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'StaticDepartSet',
  data() {
    return {
      menuCode: 'a2b48ff7b7db87f5',
      api: this.$store.state.api,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: true }
      ],
      msForm: {
        settMethodList: [],
        // rcdDateStart: '',
        // rcdDateEnd: '',
        peDateStart: '',
        peDateEnd: '',
        chgTimeStart: '',
        chgTimeEnd: '',
        payTitle: ''
      },
      chgTimeStart: '',
      chgTimeEnd: '',
      currentPage: 1,
      pageSize: 18,
      total: 0,
      dataList: [],
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      tableHeaderList: [
        // { prop: 'bhkCode', label: '缴费人/缴费单位', width: '140', minWidth: '140', headerAlign: 'center', align: 'left', resizable: true, ifSourceShow: true },
        // { prop: 'operUser', label: '开单医生', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        // { prop: 'operTime', label: '操作时间', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        // { prop: 'logType', label: '日志模块', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true },
        // { prop: 'operContent', label: '操作内容', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true }
      ],
      pageData: []
    }
  },
  created() {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.$refs.chgDateRangeRef.setDate(new Date(), new Date())
    this.eventSearch()
  },
  methods: {
    eventExport() {
      let param = 'peDateStart=' + this.queryData.peDateStart || ''
      param = param + '&peDateEnd=' + this.queryData.peDateEnd || ''
      param = param + '&chgTimeStart=' + this.queryData.chgTimeStart
      param = param + '&chgTimeEnd=' + this.queryData.chgTimeEnd
      param = param + '&payTitle=' + this.queryData.payTitle
      param = param + '&settMethodStr=' + this.queryData.settMethodList.join(',')
      this.$msSystem.downloadUrlFile(`科室结算统计-${this.$msSystem.formatDate(Date.now(this.chgTimeStart), 'YYYY年MM月DD')}-${this.$msSystem.formatDate(Date.now(this.chgTimeEnd), 'YYYY年MM月DD')}.xls`, this.api + '/npe/statisticsDeptChgCountExport-0?' + param)
    },
    //查询
    eventSearch() {
      this.currentPage = 1
      this.msForm.peDateStart = this.$refs.peDateRangeRef.getDateStart()
      this.msForm.peDateEnd = this.$refs.peDateRangeRef.getDateEnd()

      this.chgTimeStart = this.msForm.chgTimeStart = this.$refs.chgDateRangeRef.getDateStart()
      this.chgTimeEnd = this.msForm.chgTimeEnd = this.$refs.chgDateRangeRef.getDateEnd()
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/statisticsDeptChgCount-1', this.msForm, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.queryData = JSON.parse(JSON.stringify(this.msForm))
        this.total = res?.deptChgList?.length ? res?.deptChgList?.length : 0
        if (this.total > 0) {
          this.layoutActionList[1].disabled = false
        }
        this.pageData = res?.deptChgList?.length ? JSON.parse(JSON.stringify(res.deptChgList)) : []

        const headArr = res?.deptChgHead || []

        headArr.forEach(it => {
          const key = Object.keys(it)[0]
          this.tableHeaderList.push({
            prop: key,
            label: it[key],
            width: '200',
            minWidth: '200',
            headerAlign: 'center',
            align: 'left',
            resizable: true,
            overflow: true
          })
        })
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
        this.$nextTick(() => {
          this.$refs.tableref?.doLayout()
        })
        this.currentChange()
      })
    },

    currentChange() {
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      this.dataList = this.pageData.slice(begin, end)
      this.$refs.tableref.bodyWrapper.scrollTop = 0
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.statis-departset-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 0;
    .form-box {
      padding-top: 10px;
      padding-left: 8px;
    }
    .table-box {
      position: relative;
      flex: 1;
      flex-direction: column;
      height: 0;
      /deep/ .ms-table {
        .el-table__body tr:last-child td {
          // border-bottom: 1px solid #c6cfde !important;
        }
      }
      .info-aside {
        position: absolute;
        top: 0;
        right: 0;
        display: flex;
        flex-direction: column;
        width: 18%;
        height: 100%;
        background: #fff;
        box-shadow: -2px 0 12px 0 rgba(0, 0, 0, 0.1);
        &-tip {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 38px;
          padding: 0 10px;
          font-size: 12px;
          color: rgba(54, 68, 79, 1);
          border-bottom: 1px solid rgba(198, 207, 222, 1);
        }
        &-content {
          box-sizing: border-box;
          flex: 1;
          height: 0;
          font-size: 12px;
          line-height: 35px;
          span {
            margin-right: 3px;
          }
        }
      }
    }
  }
}
.move-enter-active,
.move-leave-active {
  transition: all 0.25s;
}
.move-enter,
.move-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
