<template>
  <div class="credit-management-notice-index">
    <dept-search-index-1000 ref="deptSearchIndex" :deptSearchModule="1000" @eventSelectRow="eventSelectRow"></dept-search-index-1000>
  </div>
</template>

<script>
export default {
  name: 'CreditManagementNoticeIndex',
  data() {
    return {
      api: this.$store.state.api,
      selectRow: {}
    }
  },
  watch: {
    selectRow: {
      handler(newVal) {
        if (newVal && Object.keys(newVal).length !== 0) {
          this.getChargesPersonDetail(newVal)
        }
      },
      deep: true
    }
  },
  methods: {
    setIfTermShow() {
      this.$refs.deptSearchIndex.ifTermShow = false
    },
    //设置默认选中新增行
    setSelectRow(row) {
      this.$refs.deptSearchIndex.setNoticeRowSelect(row)
    },
    // 详情
    getChargesPersonDetail(notice) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getReliefDetail-1',
        {
          rid: notice.rid,
          ifInReview: false,
          ifDhk: true
        },
        true,
        true,
        data => {
          this.checkList = []
          if (data.type === '00') {
            this.checkList.push({
              ...data.reliefDetail
            })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$emit('noticeList', this.checkList)
          this.$store.commit('ROUTER_LOADING', false)
        },
        err => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message(`${err.mess}`, 'error')
        }
      )
    },
    setReload(id) {
      let arr = this.$refs.deptSearchIndex.dataList
      if (arr[arr.length - 1].rid === undefined) {
        this.$refs.deptSearchIndex.dataList.splice(this.$refs.deptSearchIndex.dataList.length - 1, 1)
      }
      this.$refs.deptSearchIndex.setSearch(false)
    },
    eventSelectRow(row) {
      this.selectRow = row
    },
    tabSearch() {
      this.$refs.deptSearchIndex.setSearch(false)
    },
    getRowStatus() {
      let arr = this.$refs.deptSearchIndex.dataList
      if (arr.length == 0) {
        return false
      }
      return arr[arr.length - 1].rid === undefined
    },
    search() {
      this.$refs.deptSearchIndex.tabSearch()
    }
  }
}
</script>

<style lang="less" scoped>
.credit-management-notice-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-search {
    padding: 8px 0;
    &-button {
      padding: 0 18px;
      /deep/.ms-button-operation-32 {
        width: 100%;
        height: 28px !important;
        .el-icon-search {
          padding: 0 4px;
          font-weight: 600;
          line-height: 25px;
          color: #2683eb;
        }
        span {
          justify-content: center !important;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
          font-size: 12px;
          font-weight: 400;
          line-height: 28px;
          color: #202937;
          text-align: left;
        }
      }
    }
  }
  &-table {
    flex: 1;
    height: 0;
    // /deep/ .ms-table {
    //   .el-table__body tr td {
    //     border-bottom: 1px solid #e3e7ed !important;
    //   }
    // }
  }
}
</style>

<style lang="less"></style>
