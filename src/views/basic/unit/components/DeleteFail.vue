<template>
  <!-- 失败文件 -->
  <div class="layout-batch-failure-index">
    <el-dialog custom-class="ms-dialog" title="删除失败" width="50%" height="400px" :visible.sync="combVisible" :close-on-click-modal="false">
      <div class="layout-batch-failure-index-box">
        <div class="layout-batch-failure-index-box-title">
          <i class="iconfont icon_td-msgerror-F"></i>
          <span>以下{{ failList.length }}企业删除失败</span>
        </div>
        <el-table class="ms-table ms-table-export" ref="msTable" style="width: 100%" height="447px" row-key="bhkitmcombiCode" :data="failList" border stripe>
          <!-- 空状态 -->
          <template slot="empty">
            <empty-index style="margin-top: 50px !important;" v-if="true" :type="2"></empty-index>
          </template>
          <el-table-column prop="crptName" label="企业名称" min-width="300" header-align="center" align="left" show-overflow-tooltip></el-table-column>
          <el-table-column prop="failReason" label="删除失败原因" min-width="200" header-align="center" align="left"></el-table-column>
        </el-table>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="combVisible = false">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'LayoutBatchFailureIndex',
  props: ['failList'],
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      combVisible: false,
    }
  },
  watch: {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
  },
  created() {},
  mounted() {},
  methods: {},
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
/deep/.el-dialog.ms-dialog {
  margin-top: 0 !important;
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
}

.layout-batch-failure-index {
  &-box {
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
    .el-table__body tr:last-of-type td {
      border-bottom: 1px solid #e3e7ed !important;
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
