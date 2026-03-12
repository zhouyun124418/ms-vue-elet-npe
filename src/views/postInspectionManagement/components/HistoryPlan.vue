<template>
  <!-- 历史检查 -->
  <div class="history-dept-record-index">
    <div class="history-dept-record-index-aside">
      <el-table ref="msTable" class="ms-table" style="width: 100%" height="100%" row-key="deptId" :data="sicknessList" border stripe @row-click="rowClick" :header-cell-class-name="headerCellClassName" :cell-style="selectedHighlight" highlight-current-row>
        <template slot="empty">
          <empty-index style="min-height: 300px !important;" :type="1"></empty-index>
        </template>
        <el-table-column prop="rcdDate" header-align="left" align="left">
          <template slot="header">
            <div style="display:flex; align-items: center; justify-content: center;">
              <span class="table-head">随访重点</span>
            </div>
          </template>
          <template slot-scope="scope">
            <div style="display:flex;align-items: center;">
              <span>{{ scope.row.name + '(' + (scope.row.list.length || 0) + ')' }}</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="history-dept-record-index-content">
      <template v-if="sicknessList.length == 0">
        <empty-index style="min-height: 300px !important;" :type="2"></empty-index>
      </template>
      <template v-else>
        <ms-scrollbar-y style="height: 100%">
          <div class="history-dept-record-index-content-header" style="border-top: unset">
            <div class="history-dept-record-index-content-header-text">随访结果</div>
          </div>
          <el-table class="ms-table" row-key="bhkitmName" :data="recordList" border stripe>
            <el-table-column prop="peDate" header-align="center" align="center" label="体检日期" width="150" :resizable="false"></el-table-column>
            <el-table-column prop="interviewDate" header-align="center" align="center" label="随访日期" width="150" :resizable="false"></el-table-column>
            <el-table-column prop="interviewType" header-align="center" align="center" label="随访方式" width="80" :resizable="false">
              <template slot-scope="scope">
                <div v-if="scope.row.interviewType == 1">短信</div>
                <div v-else-if="scope.row.interviewType == 2">电话</div>
                <div v-else-if="scope.row.interviewType == 3">上门</div>
                <div v-else-if="scope.row.interviewType == 4">其他</div>
              </template>
            </el-table-column>
            <el-table-column prop="interviewUser" header-align="center" align="center" label="随访人" width="100" :resizable="false" show-overflow-tooltip></el-table-column>
            <el-table-column prop="interviewContent" header-align="center" align="center" label="随访内容" min-width="200" :resizable="false"></el-table-column>
          </el-table>
        </ms-scrollbar-y>
      </template>
    </div>
    <ms-preview ref="msPreview"></ms-preview>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
export default {
  name: 'HistoryPlan',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    empId: {
      type: String,
      default: ''
    },
    deptCheck: {
      type: Object,
      default: () => {
        return {}
      }
    },
    isEdit: {
      type: Boolean,
      default: true
    },
    // 是否是复核
    isReview: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      tools: Tools,
      getIndex: 0,
      url: '/assets/ico/ic_warning.svg',
      timer: null,
      sicknessList: [],
      recordList: []
    }
  },
  watch: {
    empId(newVal) {
      if (!newVal) return
      this.getHistoryPlan(newVal)
    }
  },
  created() {
    if (!this.empId) return
    this.getHistoryPlan(this.empId)
  },
  mounted() {},
  computed: {
    smallFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_normaldanger.svg')}) center center no-repeat`
    },
    bigFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_danger.png')}) center center no-repeat`
    },
    packIconSvg() {
      return require('@/assets/ico/ic_wenjianjia.svg')
    },
    skin() {
      return this.$store.state.skin
    }
  },
  methods: {
    eventChange(item) {
      this.$set(item, 'isOpen', !item.isOpen)
    },
    tableCellStyle({ row }) {
      if (row.ifFollow !== undefined && row.ifFollow) {
        return 'background:rgb(249,193,206) !important;'
      }
    },
    getHistoryPlan(empId) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getTdTjInterviewPlanHistoryList-1', { empId: empId }, true, true, this.getHistoryPlanSuccess, this.error)
    },
    getHistoryPlanSuccess(data) {
      if (data.type === '00') {
        this.sicknessList = data.data || []
        if (this.sicknessList.length > 0) {
          this.rowClick(this.sicknessList[0])
        }
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 点击时间
    rowClick(row) {
      this.getIndex = row.name
      this.recordList = row.list || []
    },

    headerCellClassName: function(row, column, rowIndex, columnIndex) {
      return 'table-head'
    },
    refresh() {
      this.getHistoryPlan(this.empId)
    },
    // 选中数据样式
    selectedHighlight({ row, rowIndex }) {
      if (this.getIndex == row.name) {
        return { backgroundColor: '#ffd479 !important' }
      }
    }
  },

  beforeDestroy() {
    // 清空数组
  }
}
</script>

<style lang="less" scoped>
/deep/ .ms-table {
  thead tr:first-child th {
    border-top: 1px solid #e3e7ed !important;
  }
}
.history-dept-record-index {
  display: flex;
  width: 100%;
  height: 100%;
  &-aside {
    width: 200px;
    height: 100%;
    border-right: 1px solid #c6cfde;
  }
  &-content {
    box-sizing: border-box;
    flex: 1;
    width: 0;
    height: 100%;
    padding-top: 20px;
    background: #f2f7f9 !important ;
    &-header {
      display: flex;
      align-items: center;
      width: 100%;
      height: 36px;
      border-top: 1px solid #c6cfde;
      &-text {
        position: relative;
        padding-left: 26px;
        font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
        font-size: 12px;
        font-weight: bold;
        line-height: 12px;
        color: #191919;
        text-align: left;
      }
      &-text::before {
        position: absolute;
        top: 0;
        left: 15px;
        width: 3px;
        height: 11px;
        content: '';
        background: #f29542;
      }
      &-mess {
        display: flex;
        align-items: center;
        font-size: 12px;
        .icon {
          width: 14px;
          height: 14px;
          margin-right: 6px;
          margin-left: 10px;
          content: url('../../../assets/images/inspection/info.svg');
        }
      }
    }
    &-img {
      display: inline-block;
      width: 14px;
      height: 14px;
      margin-left: 8px;
      background-size: 100% 100% !important;
    }
  }
  /deep/ .heard-class {
    background: linear-gradient(180deg, #fff, #f2f7f9) !important;
    box-shadow: 0 4px 13px -9px #c2d0df, 0 -1px 0 0 #d3dce6 inset !important;
  }
  .table-head {
    width: 48px;
    height: 12px;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    font-weight: 500;
    line-height: 12px;
    color: #3953b3;
    text-align: left;
  }
}
.el-container {
  height: 100%;
}
.el-main {
  padding: unset;
  background: #f1fafe;
}
.el-descriptions {
  padding: 0 25px;
}
/deep/ .el-descriptions__body {
  background-color: unset !important;
}
/deep/ .el-descriptions-item__label:not(.is-bordered-label) {
  margin-right: 5px !important;
}
.el-aside {
  width: 250px !important;
  border-right: 3px solid #c6cfde;
}
.warning-follow {
  color: #ff404f;
}
.danger-follow {
  background: rgb(249, 193, 206) !important;
}
.table-item {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  padding: 0 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.image-box {
  display: flex;
  width: 100%;
  // background: #fff;
  padding: 0 10px;
  &-item {
    max-height: 450px;
    margin-bottom: 10px;
    cursor: pointer;
  }
  &-item:nth-child(n + 1) {
    margin-left: 10px;
  }
}
.history-dept-record-index-content-img {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin: 0 5px;
  background-size: 100% 100% !important;
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 30%;
}
</style>
