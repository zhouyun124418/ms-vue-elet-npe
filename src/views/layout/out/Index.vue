<template>
  <div class="out-index">
    <div class="out-index-content">
      <div class="out-index-content-tip">外出设备注册管理</div>
      <div class="out-index-content-table">
        <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :header-cell-style="{ height: '36px !important' }" :data="dataList" :row-style="{ height: '36px' }" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
            <template slot-scope="scope">
              {{ scope.row[header.prop] }}
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'OutIndex',
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      tableHeaderList: [
        { prop: 'machineCode', label: '外出机器码', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'modifyTime', label: '注册日期', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'onlineCount', label: '终端许可数', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'exterCodePrefix', label: '前缀标识', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: []
    }
  },
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    this.getTableList()
  },
  methods: {
    getTableList() {
      this.$msSystem.get(this.api + '/npe/getExterRegList-1', { currentPage: 1 }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        res.exterRegList.forEach(item => {
          item.modifyTime = item.modifyTime ? item.modifyTime.split(' ')[0] : ''
        })
        this.dataList = res.exterRegList
      })
    }
  }
}
</script>

<style lang="less" scoped>
.out-index {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 12px;
  &-content {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background: #fff;
    &-tip {
      height: 44px;
      padding: 0 12px;
      font-size: 14px;
      line-height: 44px;
      color: #3953b3;
      background: linear-gradient(180deg, #fff, #f2f7f9);
      box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset;
    }
    &-table {
      flex: 1;
      height: 0;
    }
  }
}
</style>
