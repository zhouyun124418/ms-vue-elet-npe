<template>
  <!-- 失败文件 -->
  <div class="failure-index">
    <el-dialog custom-class="ms-dialog" :title="title" width="650px" height="400px" :visible.sync="visible" :close-on-click-modal="false" v-el-drag top="5vh">
      <div class="failure-index-box">
        <div class="failure-index-box-title">
          <i class="iconfont icon_td-msgerror-F"></i>
          <span>{{ desc }}</span>
        </div>
        <el-table class="ms-table ms-table-export" ref="msTable" style="width: 100%" height="420px" :data="tableData" border stripe>
          <!-- 空状态 -->
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
          </template>
          <el-table-column v-for="c in columnList" :key="c.prop" :prop="c.prop" :label="c.label" :min-width="c.minWidth" header-align="center" align="center" show-overflow-tooltip></el-table-column>
        </el-table>
      </div>
      <div slot="footer" class="dialog-footer">
        <span class="dialog-footer-btn" @click="downloadErrorFile">
          <img class="dialog-footer-btn-icon" src="@/assets/ico/ic_wenjiancuowu.svg" />
          错误文件下载
        </span>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'FailureIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      visible: false,
      title: '',
      desc: '',
      columnList: [],
      // 案例
      // columnList: [
      //   {
      //     label: '卡号',
      //     prop: 'cardNo',
      //     minWidth: 150
      //   },
      //   {
      //     label: '失败原因',
      //     prop: 'reason',
      //     minWidth: 150
      //   }
      // ],
      tableData: []
    }
  },
  watch: {},
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 父组件调用，选中的体检信息rid赋值
    setShow({ title, desc, columnList, tableData }) {
      this.title = title
      this.desc = desc
      this.columnList = columnList
      this.tableData = tableData
      this.visible = true
    },
    // 下载错误文件
    downloadErrorFile() {
      const exportArr = []
      // 表头
      exportArr.push(this.columnList.map(item => item.label))
      // 数据
      const dataArr = this.tableData.map(d => {
        return this.columnList.map(item => d[item.prop] || '无')
      })
      exportArr.push(...dataArr)
      // 导出错误文件
      this.$msSystem.excelAoaTo(`错误文件_${this.$msSystem.formatDate(new Date(), 'YYYYMMDD')}.xlsx`, 'sheetName', exportArr, [], [], true)
    },
    // 确认
    confirm() {
      this.visible = false
      this.$emit('refresh')
    }
  },
  beforeDestroy() {
    // 初始化
    this.title = ''
    this.desc = ''
    this.columnList = []
    this.tableData = []
  }
}
</script>

<style lang="less" scoped>
.failure-index {
  &-box {
    &-title {
      padding: 8px 12px;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: 400;
      line-height: 12px;
      color: #ff404f;
      background: #fff4f4;
    }
  }
  /deep/.ms-table {
    thead tr > th {
      border-top: 1px solid #e3e7ed !important;
    }
    th.el-table__cell > .cell {
      padding: 0 0 0 4px !important;
    }
    .el-table__body tr td {
      padding: 0 !important;
    }
  }
  .dialog-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    &-btn {
      margin-left: 12px;
      font-size: 12px;
      font-weight: 400;
      color: #1369c9;
      cursor: pointer;
      &:hover {
        color: lighten(#1369c9, 10%);
      }
      &-icon {
        width: 16px;
        height: 16px;
        vertical-align: middle;
      }
    }
  }
}
</style>
