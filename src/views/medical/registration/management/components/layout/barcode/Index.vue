<template>
  <!-- 补打条码 -->
  <div class="layout-barcode-index">
    <el-dialog custom-class="ms-dialog" title="补打条码" width="650px" :visible.sync="barcodeVisible" :close-on-click-modal="false" v-el-drag>
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent style="max-width: 650px; padding: 8px 12px 0;">
        <el-form-item label-width="65px" label="项目组合">
          <el-select class="ms-select" style="width: 250px !important;" ref="exam" popper-class="ms-select-popper" v-model="portfolio" multiple collapse-tags clearable filterable :filter-method="filterMethod">
            <el-option v-for="item in filterExamDeptList" :key="item.bhkitmcombiName" :value="item.bhkitmcombiName" :label="item.bhkitmcombiName">{{ item.bhkitmcombiName }}</el-option>
          </el-select>
        </el-form-item>
        <el-button style="margin-left:8px;" class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="getSearch(1)">检索</el-button>
      </el-form>
      <!-- :key="index" -->
      <el-table class="ms-table" ref="msTable" style="width: 100%" :height="tableHeight" row-key="rid" :data="barCodeList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderBarcodeList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
        <!-- 空状态 -->
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
        </template>
        <el-table-column label="选择" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderBarcodeList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.showOverFlowTooltip">
          <template slot-scope="scope">
            <template v-if="header.prop === 'personName'">
              {{ scope.row.tdTjBhkExp && scope.row.tdTjBhkExp.personName }}
            </template>
            <template v-else>
              <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderBarcodeList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      <el-pagination class="ms-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="barcodeVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import Tool from './js/tool'
export default {
  name: 'LayoutBarcodeIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      tableHeaderBarcodeList: Tool.tableHeaderList(),
      barcodeVisible: false,
      bhkIdList: [],
      allBarCodeList: [],
      barCodeList: [],
      multipleSelectionList: [],
      msForm: {},
      portfolio: '',
      currentPage: 1,
      total: 0,
      pageSize: 18,
      examDeptList: [],
      filterExamDeptList: [],
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      index: 0,
      tableHeight: 0
    }
  },
  watch: {
    portfolio: {
      handler(newValue) {
        if (!newValue.length) {
          this.filterBarCodeList = []
          this.index++
          this.currentChange(1, true)
        }
      },
      deep: true
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  created() {
    // 获取体检项目组合列表
    Tool.examDeptList(this)
  },
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderBarcodeList', () => (this.tableKey = this.$msSystem.uuid()))
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('ms-dialog'), (offsetWidth, offsetHeight) => {
      this.tableHeight = `${offsetHeight - 180}px`
    })
  },
  methods: {
    // 处理row-key
    getRowKey(data) {
      return data.barcode + this.$msSystem.uuid()
    },
    // 树形节点过滤
    filterMethod(query) {
      if (query === undefined || query === null || query === '') return true
      this.filterExamDeptList = this.examDeptList.filter(e => {
        return e.bhkitmcombiName.indexOf(query) !== -1 || (e.pyxName && e.pyxName.toUpperCase().indexOf(query.toUpperCase()) !== -1)
      })
    },
    /**
     * 根据指定的关键词过滤商品列表
     * @param {Array} a - 关键词数组，用于过滤商品
     * @param {Array} b - 商品列表数组，包含多个商品对象
     * @returns {Array} - 过滤后的数组包含a种的所有项
     */
    filterByAllItemNames(a, b) {
      return b.filter(item => {
        // 模糊匹配：itemNames 是一个字符串，判断是否包含 a 中每一项
        return a.every(key => item.itemNames.includes(key))
      })
    },

    // 搜索（本地过滤）
    getSearch() {
      if (!this.portfolio.length) return
      this.filterExamDeptList = this.examDeptList
      this.index++
      // this.filterBarCodeList = this.allBarCodeList.filter(e => this.portfolio.includes(e.itemNames))
      this.filterBarCodeList = this.filterByAllItemNames(this.portfolio, this.allBarCodeList)
      if (this.filterBarCodeList) {
        Tool.currentPageList(this, 1, this.filterBarCodeList, true)
      }
    },
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.barCodeList, checkType)
      this.getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      const barcodeList = this.filterBarCodeList.length ? this.filterBarCodeList : this.allBarCodeList
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.barCodeList, barcodeList)
    },
    // 分页
    currentChange(currentPage, clear) {
      if (this.routerLoading) return
      const barcodeList = this.filterBarCodeList.length ? this.filterBarCodeList : this.allBarCodeList
      Tool.currentPageList(this, currentPage, barcodeList, clear || false)
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.multipleSelectionList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 确认提交
    confirmEdit() {
      this.barcodeVisible = false
      const selectList = JSON.parse(JSON.stringify(this.multipleSelectionList))
      selectList.map(e => {
        delete e.rid
      })
      this.$emit('printTube', selectList)
    },
    // 父组件调用，选中的体检信息rid赋值
    setShow(bhkIdList) {
      this.barcodeVisible = true
      this.bhkIdList = bhkIdList
      this.barCodeList = []
      this.allBarCodeList = []
      this.filterBarCodeList = []
      this.portfolio = []
      this.currentPage = 1
      this.total = 0
      // 获取所选人需要补打的条码
      Tool.barcodeList(this)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
/deep/.el-dialog.ms-dialog {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  height: 80%;
  margin-top: 0 !important;
  overflow: hidden;
  transform: translate(-50%, -50%) !important;
}
/deep/.ms-table .el-table__body tr td:last-child .cell {
  overflow: hidden !important;
}
.layout-barcode-index {
  /deep/.ms-table {
    thead tr > th {
      border-top: 1px solid #e3e7ed !important;
    }
    // 头部
    .el-table__header {
      .el-checkbox {
        margin-left: -2px !important;
      }
      .el-checkbox__input.is-checked .el-checkbox__inner,
      .el-checkbox__input.is-indeterminate .el-checkbox__inner {
        background-color: #2683eb !important;
        border-color: #2683eb !important;
      }
      .el-checkbox__inner {
        width: 16px !important;
        height: 16px !important;
        border-color: #2683eb !important;
        &::after {
          left: 5px !important;
        }
      }
    }
    .el-table__body tr td {
      .el-checkbox__input.is-checked .el-checkbox__inner,
      .el-checkbox__input.is-indeterminate .el-checkbox__inner {
        background-color: #2683eb !important;
        border-color: #2683eb !important;
      }
      .el-checkbox__inner {
        width: 16px !important;
        height: 16px !important;
        border-color: #2683eb !important;
        &::after {
          left: 5px !important;
        }
      }
    }
  }
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 500px !important;
}
</style>
