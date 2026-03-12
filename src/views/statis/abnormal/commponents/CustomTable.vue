<template>
  <div class="table-index">
    <el-table ref="checkboxRef" class="ms-table" height="100%" :key="tableKey" style="width: 100%;" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row>
      <template slot="empty">
        <empty-index style="margin-top:50px" :type="2"></empty-index>
      </template>
      <el-table-column v-for="(header, index) in tableHeaderList" :key="header.prop" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.prop !== 'idc'">
        <template slot-scope="scope">
          <template v-if="header.prop === 'idc'">
            <el-tooltip :content="$msSm.sm4JsDecrypt(scope.row[header.prop])" placement="top-start" :disabled="scope.row[header.prop] == ''">
              <div>
                {{ tool.baseIdcDesensitization($msSm.sm4JsDecrypt(scope.row[header.prop])) }}
              </div>
            </el-tooltip>
          </template>
          <template v-else>
            {{ scope.row[header.prop] }}
          </template>
        </template>
      </el-table-column>
    </el-table>
    <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
  </div>
</template>

<script>
import Tool from '@/assets/js/tools.js'
export default {
  name: 'TableIndex',
  props: {
    tableHeaderList: {
      require: true,
      type: Array,
      default: () => []
    },
    dataList: {
      require: true,
      type: Array,
      default: () => []
    }
  },

  components: {},
  data() {
    return {
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      tool: Tool
    }
  },
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  }
}
</script>

<style lang="less" scoped>
.table-index {
  width: 100%;
  height: 100%;
}
/deep/ .ms-table {
  .el-table__body {
    overflow: hidden;
  }
  .el-table__body tr td:last-child .cell {
    width: 100%;
    overflow: hidden !important; //溢出隐藏
    text-overflow: ellipsis !important; //...
    white-space: nowrap !important; //禁止换行
  }
}
</style>
