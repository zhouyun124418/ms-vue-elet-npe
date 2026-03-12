<template>
  <div class="notice-management-search-index">
    <div class="notice-management-search-index-search">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
        <el-form-item label-width="70px" label="通知单号">
          <el-input style="width: 256px !important" class="ms-input" v-model.trim="msForm.chgdhxcod" placeholder="" maxlength="50" clearable @keyup.enter.native="currentChange(1)"></el-input>
        </el-form-item>
        <!-- <el-form-item label-width="70px" label="企业名称">
          <unit-index ref="crptRef" @eventCrptChange="eventCrptChange" :inner-width="256"></unit-index>
        </el-form-item> -->
        <el-form-item label-width="70px" label="用人单位">
          <export-company-index :innerWidth="256" ref="crptRef" @eventConfirm="eventCrptChange" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
        </el-form-item>
        <el-form-item label-width="70px" label="用工单位">
          <export-company-index :innerWidth="256" ref="workCrptIdRef" @eventConfirm="eventWorkChange" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
        </el-form-item>
        <!-- <el-form-item label-width="70px" label="部门">
          <organ-index ref="organSelect" :innerWidth="256" @eventInputContentChange="organChange" placeholder="请选择"></organ-index>
        </el-form-item> -->
        <el-form-item label-width="70px" label="缴费单位">
          <el-input style="width: 256px !important" class="ms-input" v-model.trim="msForm.payUnitLike" placeholder="" maxlength="50" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="70px" label="合成日期">
          <select-medical-date-index v-model="msForm.searchDate" :reduce-day="30"></select-medical-date-index>
        </el-form-item>
        <el-form-item label-width="70px" label="是否收费">
          <el-radio-group class="ms-radio-group" v-model="msForm.ifSett">
            <el-radio class="ms-radio" :label="0">全部</el-radio>
            <el-radio class="ms-radio" :label="1">未收费</el-radio>
            <el-radio class="ms-radio" :label="2">已收费</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div class="ms-assembly notice-management-search-index-search-button">
        <el-button class="ms-button ms-button-operation-32" @click="currentChange(1)">
          <i class="el-icon-search"></i>
          检索
        </el-button>
      </div>
    </div>
    <div class="notice-management-search-index-table" :style="tableHeight">
      <el-table class="ms-table" style="width: 100%" height="calc(100% - 32px)" row-key="rid" :data="dataList" border stripe @row-click="rowClick" :cell-style="selectedHighlight" highlight-current-row>
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
        </template>
        <el-table-column prop="chgdhxcod" width="140" header-align="center" align="center" label="通知单号" show-overflow-tooltip :resizable="true"></el-table-column>
        <el-table-column prop="payUnit" header-align="center" align="left" label="缴费单位" :resizable="true" show-overflow-tooltip></el-table-column>
      </el-table>
      <el-pagination v-if="dataList.length > 0" class="ms-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>共 {{ total }} 条</span>
      </el-pagination>
    </div>
  </div>
</template>

<script>
import Tool from '../js/tool'
export default {
  name: 'NoticeManagementSearchIndex',
  props: {
    addChgdhxcod: { type: String, value: '' },
    boxTabHeight: {
      type: Number,
      value: 0
    }
  },
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      msForm: {
        chgdhxcod: this.addChgdhxcod,
        // crptId: '',
        perCrptIds: '',
        workCrptIds: '',
        ifSett: 0,
        searchDate: {
          dateStart: '',
          dateEnd: ''
        },
        payUnitLike: ''
        // orgName: ''
      },
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      getIndex: '',
      searchHeight: 0
    }
  },
  watch: {
    'msForm.chgdhxcod'(newValue) {
      if (Tool.verifyIsBlank(newValue)) {
        this.currentChange(1)
      }
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    tableHeight() {
      return `height: calc(100% - ${this.searchHeight + this.boxTabHeight + 2}px )`
    }
  },
  created() {},
  activated() {
    this.currentPage = 1
    this.getChgdhxList(1)
  },
  mounted() {
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('notice-management-search-index-search'), (offsetWidth, offsetHeight) => (this.searchHeight = offsetHeight))
    this.getChgdhxList(this.currentPage)
  },
  methods: {
    organChange() {
      this.msForm.orgName = this.$refs.organSelect.getInput()
    },
    // 企业回调
    // eventCrptChange() {
    //   let crpt = this.$refs.crptRef.getCrpt()
    //   this.msForm.crptId = crpt ? crpt.rid : ''
    //   this.$refs['organSelect'].setCrptId(this.msForm.crptId)
    //   this.$refs['organSelect'].setInput('')
    //   this.msForm.orgName = ''
    // },
    // 企业回调
    eventCrptChange() {
      const list = this.$refs.crptRef.getCheckDataList()
      this.msForm.perCrptIds = (list && list.map(e => e.rid).join(',')) || ''
    },
    //用工改变
    eventWorkChange() {
      const list = this.$refs.workCrptIdRef.getCheckDataList() || []
      this.msForm.workCrptIds = (list && list.map(it => it.rid).join(',')) || ''
    },
    // 列表查询
    getChgdhxList(currentPage) {
      if (this.routerLoading) return
      const data = {
        currentPage: currentPage,
        pageSize: 18,
        chgdhxcod: this.msForm.chgdhxcod,
        // crptId: this.msForm.crptId,
        // orgName: this.msForm.orgName
        perCrptIds: this.msForm.perCrptIds || null,
        workCrptIds: this.msForm.workCrptIds || null,
        payUnitLike: this.msForm.payUnitLike || null
      }
      if (this.msForm.searchDate.dateStart) {
        data.searchStartDate = this.msForm.searchDate.dateStart
      }
      if (this.msForm.searchDate.dateEnd) {
        data.searchEndDate = this.msForm.searchDate.dateEnd
      }
      if (this.msForm.ifSett === 1) {
        data.ifSett = false
      }
      if (this.msForm.ifSett === 2) {
        data.ifSett = true
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getChgdhxList-1', data, true, true, this.getChgdhxListSuccess, this.error)
    },
    getChgdhxListSuccess(data) {
      if (data.type === '00') {
        this.dataList = data.chgdhxList || []
        if (this.dataList.length > 0) {
          this.getIndex = this.dataList[0].rid
          this.$emit('currentSelect', this.dataList[0])
        } else {
          if (this.msForm.chgdhxcod) {
            this.$msSystem.message('未查到通知单信息', 'warning')
            this.$emit('currentSelect', null)
          }
        }
        this.total = data.chgdhxCount
        this.pageSize = data.pageSize
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
      this.$emit('chgdhx', this.dataList.length > 0 ? this.dataList[0] : '')
    },
    // 分页
    currentChange(currentPage) {
      this.currentPage = currentPage
      this.getChgdhxList(this.currentPage)
    },
    // 点击时间
    rowClick(row) {
      this.getIndex = row.rid
      this.$emit('chgdhx', row)
      this.$emit('currentSelect', row)
    },
    // 选中数据样式
    selectedHighlight({ row, rowIndex }) {
      if (this.getIndex === row.rid) {
        return { 'background-color': '#ffd479 !important' }
      }
    },
    // 清空筛选条件
    clear() {
      this.msForm.chgdhxcod = ''
      // this.msForm.crptId = ''
      this.msForm.perCrptIds = ''
      this.msForm.workCrptIds = ''
      this.msForm.ifSett = 0
      // this.msForm.orgName = ''
      // this.$refs['organSelect'].setInput('')
      // this.$refs.crptRef.setEchoCrptId('')
      this.$refs.crptRef.setClear()
      this.$refs.workCrptIdRef.setClear()
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate(Object.keys(this.msForm))
        this.getChgdhxList(1)
      })
    }
  }
}
</script>

<style lang="less" scoped>
.notice-management-search-index {
  height: 100%;
  &-search {
    padding: 8px 0;
    &-button {
      padding: 0 18px;
      /deep/.ms-button-operation-32 {
        width: 100%;
        height: 28px !important;
        .el-icon-search {
          padding: 0 4px;
          font-weight: 600;
          line-height: 25px;
          color: #2683eb;
        }
        span {
          justify-content: center !important;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-size: 12px;
          font-weight: 400;
          line-height: 28px;
          color: #202937;
          text-align: left;
        }
      }
    }
  }
  &-table {
    /deep/ .ms-table {
      .el-table__body tr {
        cursor: pointer;
      }
      thead tr:first-child th {
        border-top: 1px solid #e3e7ed !important;
      }
    }
  }
  /deep/.el-table__body tr.current-row > td.el-table__cell {
    background-color: transparent !important;
  }
  .ms-pagination {
    background: #fff;
  }
}
/deep/.select-row {
  background-color: #ffd479 !important;
}
/deep/.ms-table .el-table__body tr td:last-child .cell {
  overflow: hidden !important;
}
</style>

<style lang="less"></style>
