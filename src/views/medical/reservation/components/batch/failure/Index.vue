<template>
  <!-- 失败文件 -->
  <div class="layout-batch-failure-index">
    <el-dialog custom-class="ms-dialog standard-dialog" :title="title" width="960px" :visible.sync="combVisible" :close-on-click-modal="false" v-el-drag top="5vh">
      <div class="layout-batch-failure-index-box">
        <div class="layout-batch-failure-index-box-title">
          <i class="iconfont icon_td-msgerror-F"></i>
          <span v-if="combIndex < 3">以下{{ failList.length }}人无法修改{{ combIndex === 0 ? '项目组合' : '收费项目' }}</span>
          <span v-else-if="combIndex === 3">以下{{ failList.length }}人无法删除体检信息</span>
          <span v-else-if="combIndex === 4 || combIndex === 5">以下{{ failList.length }}人无法{{ combIndex === 4 ? '取消' : '恢复' }}体检信息</span>
          <span v-else>以下{{ failList.length }}人无法修复套餐信息</span>
        </div>
        <div style="flex:1;height:0">
          <el-table class="ms-table ms-table-export" ref="msTable" style="width: 100%" height="100%" row-key="bhkitmcombiCode" :data="failList" border stripe>
            <!-- 空状态 -->
            <template slot="empty">
              <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
            </template>
            <el-table-column prop="personName" label="人员姓名" width="90" header-align="center" align="center" show-overflow-tooltip></el-table-column>
            <el-table-column prop="failureReason" :label="`${title}原因`" min-width="200" align="left"></el-table-column>
          </el-table>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-text-icon-28" style="position: absolute;left:12px;" icon="iconfont icon_op-Import-F" @click="exportFailure">导出列表</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmEdit()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'BatchFailureIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      combVisible: false,
      combIndex: 0,
      failList: [],
      title: '',
    }
  },
  watch: {
    combIndex: {
      handler(newValue) {
        if (newValue === 3) {
          this.title = '删除失败'
        } else if (newValue === 4) {
          this.title = '取消失败'
        } else if (newValue === 5) {
          this.title = '恢复失败'
        } else if (newValue === 6) {
          this.title = '修复失败'
        } else {
          this.title = '修改失败'
        }
      },
      immediate: true,
    },
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
  },
  created() {},
  mounted() {},
  methods: {
    // 导出列表
    exportFailure() {
      const fileName = this.combIndex < 3 ? `修改失败${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx` : this.combIndex === 3 ? `删除失败${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx` : this.combIndex === 4 ? `取消失败${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx` : `恢复失败${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`
      this.$msSystem.excelTableTo(fileName, 'sheetName', document.getElementsByClassName('ms-table-export')[0], [], true)
    },
    // 确认提交
    confirmEdit() {
      this.combVisible = false
      if (~~this.combIndex < 3) {
        this.$emit('refresh')
      }
    },
    // 父组件调用，选中的体检信息rid赋值
    setShow(index, bhkIdList) {
      this.combIndex = ~~index
      this.failList = bhkIdList
      this.combVisible = true
    },
  },
  beforeDestroy() {
    // 清空数组
    this.failList && this.failList.splice(0, this.failList.length)
  },
}
</script>

<style lang="less" scoped>
.layout-batch-failure-index {
  &-box {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    &-title {
      font-size: 12px;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-weight: 400;
      color: #ff404f;
      line-height: 12px;
      padding: 8px 12px;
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
      padding: 0px !important;
    }
  }
}
</style>

<style lang="less"></style>
