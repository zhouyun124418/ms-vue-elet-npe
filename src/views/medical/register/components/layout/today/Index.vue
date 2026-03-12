<template>
  <!-- 今日登记 -->
  <!-- :style="`height: ${minHeight}px`" -->
  <div class="register-today-index" :class="fixedBackClass">
    <el-collapse v-model="activeNames">
      <el-collapse-item name="1">
        <template slot="title">
          <ms-headline title="今日登记" class="ms-headline">
            <slot />
            <div class="ms-headline-iconfont">
              <i class="iconfont icon_fr-DoubleUp-L" v-if="!activeNames.length"></i>
              <i class="iconfont icon_fr-DoubleDown-L" v-else></i>
            </div>
          </ms-headline>
        </template>
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
          <div class="register-today-index-search">
            <el-form-item label-width="54px" label="企业名称">
              <el-input style="width:126px !important;" class="ms-input" v-model.trim="msForm.enterpriseLike" @keyup.enter.native="currentChange(1)" placeholder="" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="61px" label="体检编号">
              <el-input style="width:115px !important;" class="ms-input" v-model.trim="msForm.bhkCodeLike" @keyup.enter.native="currentChange(1)" placeholder="" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="61px" label="人员姓名">
              <el-input style="width:125px !important;" class="ms-input" v-model.trim="msForm.examinerNameLike" @keyup.enter.native="currentChange(1)" placeholder="" clearable></el-input>
            </el-form-item>
            <el-button style="margin-left:8px;" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="currentChange(1)">检索</el-button>
          </div>
        </el-form>
        <el-table class="ms-table query-table" style="width: 100% !important; height: 100%;" :height="tableMinHeight" row-key="bhk.rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderTodayList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @row-dblclick="rowDbClick">
          <!-- :key="times" -->
          <template slot="empty">
            <empty-index style="margin: 30px auto 30px -70px !important;" v-if="true" :type="2"></empty-index>
          </template>
          <el-table-column label="选择" width="55" header-align="center" align="center">
            <template slot-scope="scope">
              <el-button class="ms-button ms-button-sign-direction-20"><i class="iconfont icon_op-FillUp-L" @click.stop="rowDbClick(scope.row)"></i></el-button>
            </template>
          </el-table-column>
          <el-table-column v-for="(header, index) in tableHeaderTodayList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.showTooltip">
            <template slot-scope="scope">
              <template v-if="header.prop === 'bhkCode'">
                <span>{{ scope.row.bhk && scope.row.bhk.bhkCode }}</span>
              </template>
              <template v-else-if="header.prop === 'workInfoList'">
                {{ commonJs.workInfoListFormatter(scope.row.bhk.workInfoList) }}
              </template>
              <template v-else-if="header.prop === 'bhkschNames'">
                {{ commonJs.progListFormatter(scope.row.bhk.basicBhkschList) }}
              </template>
              <template v-else-if="header.prop === 'crptName'">
                <span>{{ scope.row.bhk && scope.row.bhk.perCrpt && scope.row.bhk.perCrpt.crptName }}</span>
              </template>
              <template v-else>
                <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
              </template>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" min-width="80" header-align="center" align="center">
            <template slot-scope="scope">
              <i class="iconfont icon_op-Print-L" @click.stop="print(scope.row)"></i>
              <img class="iconfont" src="@/assets/images/register/copy1.svg" alt="" @click.stop="copyClick(scope.row)" />
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderTodayList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        <el-pagination class="ms-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import Tool from './js/tool'
import ToolsR from '../../../js/tool.js'
import CommonJs from '@/views/medical/js/common.js'
export default {
  name: 'RegisterTodayIndex',
  props: {
    minHeight: {
      type: Number,
      value: 200
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      btns: [''],
      activeNames: ['1'],
      tools: Tools,
      toolsR: ToolsR,
      commonJs: CommonJs,
      times: '0',
      msForm: {
        enterpriseLike: '',
        bhkCodeLike: '',
        examinerNameLike: ''
      },
      // 列选项数组
      tableHeaderTodayList: Tool.tableHeaderTodayList(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      rowIndex: ''
    }
  },
  watch: {
    ifTransfer(newValue) {
      if (newValue) this.activeNames = []
      if (!newValue) this.activeNames = ['1']
    },
    tableMinHeight(newValue) {
      this.times = new Date().valueOf()
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    skin() {
      return this.$store.state.skin
    },
    fixedBackClass() {
      if (this.activeNames.length) return ''
      return 'register-today-fixed'
    },
    // 获取vuex中的转岗信息
    ifTransfer() {
      return this.$store.state.Register.registerIfTransfer
    },
    tableMinHeight() {
      const computedHeight = this.minHeight - 104
      const height = 220
      if (computedHeight < 200 && !this.dataList.length) return height
      if (computedHeight >= 200 && !this.dataList.length) return computedHeight
      const remainder = (computedHeight > this.dataList.length * 29 && computedHeight % (this.dataList.length * 29)) || 0
      const multiple = computedHeight / (this.dataList.length * 29)
      let minHeight = 0
      if ((remainder < 29 && multiple > 1 && multiple < 2) || multiple < 1) {
        minHeight = this.dataList.length * 30 + 28
        if (minHeight === 58) {
          minHeight = 64
        }
        return minHeight
      }
      return computedHeight
    }
  },
  created() {},
  mounted() {
    Tool.toDayBhkList(this)
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderTodayList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  methods: {
    // 双击获取今日详情
    rowDbClick(row) {
      this.rowIndex = row.index
      // ifAppo:是否预约登记,ifRhk:是否复检登记 ifDelayBhk:是否延期
      let differenceType = 4
      if (row.bhk.ifAppo) {
        differenceType = 1
        row.bebhkId = row.bhk.rid
      } else if (row.bhk.ifRhk) {
        differenceType = 2
        row.rhkId = row.bhk.rid
      } else if (row.bhk.ifDelayBhk) {
        differenceType = 3
        row.delayId = row.bhk.rid
      }
      this.$emit('eventRecheck', { ...row, differenceType, flag: true })
    },
    // 复用详情
    copyClick(row) {
      this.rowIndex = row.index
      // ifAppo:是否预约登记,ifRhk:是否复检登记 ifDelayBhk:是否延期
      let differenceType = 4
      if (row.bhk.ifAppo) {
        differenceType = 1
        row.bebhkId = row.bhk.rid
      } else if (row.bhk.ifRhk) {
        differenceType = 2
        row.rhkId = row.bhk.rid
      } else if (row.bhk.ifDelayBhk) {
        differenceType = 3
        row.delayId = row.bhk.rid
      }
      this.$emit('eventCopy', { ...row, differenceType, flag: true })
    },
    //把每一行的索引放进row
    tableRowClassName({ row, rowIndex }) {
      row.index = rowIndex
      return this.rowIndex === rowIndex ? 'slect-class' : ''
    },
    currentChange(currentPage) {
      this.currentPage = currentPage
      Tool.toDayBhkList(this)
    },
    // 打印流转单-条码
    print(row) {
      ToolsR.printer(this, row.bhk.rid, row.bhk.bhkCode)
    },
    // 父组件调用，更新今日登记列表
    getToDayBhkList() {
      this.rowIndex = null
      Tool.toDayBhkList(this)
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.register-today-index {
  position: relative;
  z-index: 10;
  background: #fff;
  /deep/.el-collapse-item__header {
    height: 30px !important;
  }
  /deep/.el-collapse-item__arrow {
    display: none !important;
  }
  /deep/ .el-collapse-item__content {
    padding-bottom: 0 !important;
  }
  /deep/.ms-headline {
    width: 100%;
    border-top: 1px solid #d3dce6;
    & > div {
      margin-right: 0 !important;
    }
    &-iconfont {
      width: 40px;
      height: 28px;
      color: #76859f;
      text-align: center;
      cursor: pointer;
      &:hover {
        background: #f2f6f7;
      }
    }
  }
  &-search {
    max-width: 700px;
    padding: 8px 12px 0;
  }
  /deep/.ms-table {
    thead tr > th {
      border-top: 1px solid #e3e7ed !important;
    }
    .el-table__body-wrapper .el-table__empty-block {
      display: block !important;
    }
    .el-table__body {
      &.current-row > td.el-table__cell {
        background-color: transparent !important;
      }
      tr.el-table__row--striped.slect-class td.el-table__cell,
      tr.el-table__row.slect-class td.el-table__cell {
        background-color: #ffd479 !important;
      }
    }
    .el-table__fixed-right {
      height: 100% !important;
    }
    // .icon_op-Print-L {
    //   display: inline-block;
    //   width: 55px;
    //   height: 100%;
    //   margin-left: -14px;
    //   text-align: center;
    //   cursor: pointer;
    // }
    .iconfont {
      display: inline-block;
      cursor: pointer;
      & + .iconfont {
        margin-left: 8px;
      }
    }
  }
  .ms-pagination.el-pagination {
    position: fixed;
    bottom: 0;
    z-index: 1000;
    box-sizing: border-box;
    width: 634px !important;
    padding: 0 !important;
    background: #fff;
    border-top: 1px solid #d3dce6;
  }
}
.register-today-fixed {
  position: fixed;
  bottom: 0;
  z-index: 1;
  width: 634px !important;
  height: 30px !important;
}
</style>

<style lang="less"></style>
