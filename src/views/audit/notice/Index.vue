<template>
  <div class="audit-management-notice-index">
    <dept-search-index ref="deptSearchIndex" :deptSearchModule="2" @eventSelectRow="eventSelectRow"></dept-search-index>
  </div>
</template>

<script>
import DeptSearchIndex from '../components/search/Index.vue'
export default {
  name: 'AuditManagementNoticeIndex',
  components: { DeptSearchIndex },
  data() {
    return {
      api: this.$store.state.api,
      checkedInfo: {},
      noticeList: [],
      selectRow: {},
    }
  },
  watch: {
    selectRow: {
      handler(newVal) {
        this.checkedInfo = {}
        if (Object.keys(newVal).length !== 0) {
          this.getChargesPersonDetail(newVal)
        }
      },
      deep: true,
    },
    checkedInfo: {
      handler(newVal) {
        this.$emit('getCheckedInfo', newVal)
      },
      deep: true,
    },
  },
  mounted() {},
  methods: {
    eventSelectRow(val) {
      this.selectRow = val
    },
    // 详情
    getChargesPersonDetail(notice) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getReliefDetail-1',
        { rid: notice.rid, ifInReview: true, ifDhk: true },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.checkedInfo = {
              ...data.reliefDetail,
            }
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        err => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message(`${err.mess}`, 'error')
        }
      )
    },
    //重新刷新
    setReload() {
      this.$refs.deptSearchIndex.setSearch()
    },
  },
}
</script>

<style lang="less" scoped>
.audit-management-notice-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-search {
    padding: 8px 0;
    &-button {
      padding: 0 18px;
      /deep/.ms-button-operation-32 {
        height: 28px !important;
        width: 100%;
        .el-icon-search {
          line-height: 25px;
          color: #2683eb;
          font-weight: 600;
          padding: 0 4px;
        }
        span {
          justify-content: center !important;
          font-size: 12px;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-weight: 400;
          text-align: left;
          color: #202937;
          line-height: 28px;
        }
      }
    }
  }
  &-table {
    flex: 1;
    height: 0;
    /deep/ .ms-table {
      .el-table__body tr td {
        border-bottom: 1px solid #e3e7ed !important;
      }
    }
  }
}
</style>

<style lang="less"></style>
