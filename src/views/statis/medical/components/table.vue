<template>
  <div style="height:100%;">
    <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth, column.label)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" :header-cell-style="{ textAlign: 'center' }">
      <template slot="empty">
        <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
      </template>
      <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
        <template v-if="header.child">
          <el-table-column v-for="(header1, index1) in header.child" :key="tableKey + index + index1" :index="index1" :label="header1.label" :width="header1.width" :min-width="header1.minWidth" :header-align="header1.headerAlign" :align="header1.align" :resizable="header1.resizable" show-overflow-tooltip>
            <template slot-scope="scope">
              <template v-if="header.label == '异常率' && scope.row.deptName && scope.row.deptName.indexOf('问诊') !== -1">-</template>
              <template v-else>{{ scope.row[header1.prop] }}</template>
            </template>
          </el-table-column>
        </template>
        <template slot-scope="scope">
          <template>{{ scope.row[header.prop] }}</template>
        </template>
      </el-table-column>
    </el-table>
    <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
  </div>
</template>

<script>
export default {
  name: 'tablecomponent',
  props: {
    tableHeaderList: { type: Array },
    dataList: { type: Array }
  },
  // 定义属性
  data() {
    return {
      // 表格
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid()
    }
  },
  // 方法集合
  methods: {
    updatetable() {
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.updatetable()
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {
    this.$nextTick(() => {
      this.$refs.tableref.doLayout()
      this.$refs.tableref.bodyWrapper.scrollTop = 0
    })
  }, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
/deep/.ms-table thead tr th:nth-last-child(2) {
  border-right: none !important;
}
</style>
