<template>
  <div style="height:100%;">
    <el-table class="ms-table" ref="tableSortRef22" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef22], tableHeaderList22, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef22] && $refs[tableSortRef22].eventShowTh(event)">
      <template slot="empty">
        <empty-index :type="2"></empty-index>
      </template>
      <el-table-column v-for="(header, index) in tableHeaderList22" :key="tableKey22 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
        <template slot-scope="scope">
          <template v-if="header.prop === 'ifRhk'">
            {{ scope.row.ifRhk ? '已复检' : '未复检' }}
          </template>
          <template v-else-if="header.prop === 'index'">{{ scope.$index + 1 }}</template>
          <template v-else>{{ scope.row[header.prop] }}</template>
        </template>
      </el-table-column>
    </el-table>
    <ms-table-sort :ref="tableSortRef22" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef22], tableHeaderList22, () => (tableKey22 = $msSystem.uuid()))"></ms-table-sort>
  </div>
</template>

<script>
export default {
  name: 'tablecomponent',
  props: {
    tableHeaderList22: { type: Array },
    dataList: { type: Array }
  },
  // 定义属性
  data() {
    return {
      // 表格
      tableSortRef22: 'tableSort_' + this.$msSystem.uuid(),
      tableKey22: this.$msSystem.uuid()
    }
  },
  // 方法集合
  methods: {
    updatetable() {
      // 表格列选项初始化
      this.$msSystem.tableHeaderInit(this, this.tableSortRef22, 'tableHeaderList22', () => (this.tableKey22 = this.$msSystem.uuid()))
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
      if (this.$refs.tableref) {
        this.$refs.tableref.doLayout()
        this.$refs.tableref.bodyWrapper.scrollTop = 0
      }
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
