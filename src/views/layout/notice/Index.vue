<template>
  <div class="notice-index">
    <!-- 选择功能项 -->
    <action-index ref="noticeIndexRef" :layoutActionList="layoutActionList" @cx="eventSearch" @eventExit="eventModelOut" :layoutList="[2]"></action-index>
    <div class="notice-index-title">
      <ms-subtitle :innerWidth="34" title="查询条件"></ms-subtitle>
    </div>
    <div class="notice-index-query">
      <el-form class="ms-form ms-query-form" ref="msForm" :inline="true" :model="msForm" label-position="left" @submit.native.prevent>
        <el-form-item label-width="60px" label="通知标题">
          <el-input style="width:250px !important" class="ms-input" v-model="msForm.infoTitleLike" placeholder="请输入内容" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="60px" label="发布日期" style="margin-left:30px">
          <ms-date-range ref="dateRangeRef" placeholderStart="请选择日期" placeholderEnd="请选择日期"></ms-date-range>
        </el-form-item>
        <el-form-item label-width="60px" label="是否已阅" style="margin-left:30px">
          <el-checkbox-group v-model="msForm.infoReadStateList">
            <el-checkbox class="ms-checkbox" label="0">未阅</el-checkbox>
            <el-checkbox class="ms-checkbox" label="1">已阅</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
    </div>
    <ms-subtitle :innerWidth="34" title="查询结果" slotLayout="left">
      <div class="notice-num" v-if="num">
        <el-badge :value="num" :max="99" class="item" :style="{ 'margin-right': num < 99 ? '12px' : '23px' }">
          <el-button class="notice-num-button" size="small"></el-button>
        </el-badge>
        <div class="notice-num-text">您有{{ num }}条通知公告未阅</div>
      </div>
    </ms-subtitle>
    <!-- 结果表格 -->
    <div class="notice-index-table">
      <el-table class="ms-table " highlight-current-row ref="report-table" row-key="rid" style="width: 100%;" :data="tableDataList" :key="tableKey" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" height="100%" border stripe :header-cell-style="{ textAlign: 'center', background: '#DEE6EE' }">
        <template slot="empty">
          <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
        </template>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="header.prop" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip>
          <template slot-scope="scope">
            <template v-if="header.prop === 'caozuo'">
              <span style="font-size:12px;color:rgba(42, 130, 228, 1);  cursor: pointer;" @click="eventView(scope.row)">
                查看
              </span>
            </template>
            <template v-if="header.prop === 'infoPubDate'">
              {{ getTime(scope.row.infoPubDate) }}
            </template>
            <template v-else-if="header.prop === 'infoTitle'">
              <div style="  display: flex;align-items: center;width:100%;">
                <span class="sign" :style="{ visibility: !scope.row.readState ? '' : 'hidden' }">
                  未阅
                </span>
                <span>{{ scope.row.infoTitle }}</span>
              </div>
            </template>
            <template v-else>
              <div v-if="scope.row[header.prop]" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
    <div class="notice-index-pagebox">
      <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
    </div>
    <NoticeDialog ref="noticeDialog"></NoticeDialog>
  </div>
</template>

<script>
import NoticeDialog from '@/views/layout/notice/components/detail.vue'

export default {
  name: 'NoticeIndex',
  components: { NoticeDialog },
  data() {
    return {
      api: this.$store.state.api,
      menuCode: '336adc2a10156106',
      layoutActionList: [{ name: 'cx', disabled: false }],
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      tableHeaderList: [
        { prop: 'infoPubDate', label: '发布日期', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'infoTitle', label: '通知标题', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'caozuo', label: '操作', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true }
      ],
      tableDataList: [],
      msForm: {
        infoTitleLike: '',
        infoPubDateEnd: '',
        infoPubDateFrom: '',
        infoReadStateList: [],
        currentPage: 1
      },
      num: 0,
      total: 0,
      pageSize: 18
    }
  },
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.eventSearch()
    this.getNoticeNum()
  },
  methods: {
    eventView(row) {
      if (!row.readState) {
        row.readState = true
        this.updateRead(row)
      }
      this.viewInfo(row)
    },
    getTime(time) {
      return time ? time.split(' ')[0] : ''
    },
    viewInfo(row) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/systematic/getNoticeInformation-1', { rid: row.rid }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type == '00') {
          this.$refs.noticeDialog.setOpen(res.information)
        }
      })
    },
    updateRead(row) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.post(this.api + '/systematic/readUnReadInformation-1', { rid: row.rid }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
      })
    },
    eventSearch() {
      this.msForm.infoPubDateFrom = this.$refs['dateRangeRef'] && this.$refs['dateRangeRef'].getDateStart()
      this.msForm.infoPubDateEnd = this.$refs['dateRangeRef'] && this.$refs['dateRangeRef'].getDateEnd()
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/systematic/getSelfInformationList-1', { ...this.msForm }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.tableDataList = res.informationList
        this.total = res.informationCount
      })
    },
    getNoticeNum() {
      this.$msSystem.get(this.api + '/systematic/getUnReadInformationCount-1', {}, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.num = res.informationCount
      })
    },
    currentChange(val) {
      this.msForm.currentPage = val
      this.eventSearch()
    },
    // 退出当前模块
    eventModelOut() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.notice-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-query {
    box-sizing: border-box;
    padding: 18px 15px 10px;
  }
  .ms-subtitle {
    overflow: hidden !important;
  }
  .notice-num {
    position: relative;
    display: flex;
    align-items: center;
    height: 100%;
    margin-left: 50px;
    font-size: 12px;
    .item {
      margin-top: 29px;
    }
    .notice-num-button {
      width: 0 !important;
      padding: 0 !important;
      visibility: hidden;
    }
  }
  &-table {
    flex: 1;
    height: 0;
    .sign {
      display: inline-block;
      width: 32px;
      height: 18px;
      margin-right: 15px;
      font-size: 10px;
      line-height: 15px;
      color: #f41d39;
      text-align: center;
      background: #ffeaed;
      border: 1px solid #ffc7cf;
      border-radius: 3px;
    }
  }
  &-pagebox {
    text-align: center;
    border-top: 1px solid #c6cfde;
  }
}
</style>
