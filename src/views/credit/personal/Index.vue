<template>
  <div class="credit-management-personal-index">
    <dept-search-index-999 ref="deptSearchIndex" :deptSearchModule="999" @eventSelectRow="eventSelectRow"></dept-search-index-999>
  </div>
</template>

<script>
export default {
  name: 'CreditManagementPersonalIndex',
  data() {
    return {
      api: this.$store.state.api,
      selectRow: {},
    }
  },
  mounted() {},
  watch: {
    selectRow: {
      handler(newVal) {
        if (Object.keys(newVal)?.length !== 0) {
          this.getChargesPersonDetail(newVal)
        }
      },
      deep: true,
    },
  },
  methods: {
    setIfTermShow() {
      this.$refs.deptSearchIndex.ifTermShow = false
    },
    //设置默认选中新增行
    setSelectRow(row) {
      this.$refs.deptSearchIndex.setPersonRowSelect(row)
    },
    // 详情
    getChargesPersonDetail(person) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getReliefDetail-1',
        {
          rid: person.rid,
          ifInReview: false,
          ifDhk: false,
        },
        true,
        true,
        data => {
          this.checkList = []
          if (data.type === '00') {
            this.checkList.push({
              ...data.reliefDetail,
            })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$emit('personalList', this.checkList)
          this.$store.commit('ROUTER_LOADING', false)
        },
        err => {
          this.$store.commit('ROUTER_LOADING', false)
          this.$msSystem.message(`${err.mess}`, 'error')
        }
      )
    },
    //传递当前行数据
    eventSelectRow(row) {
      this.selectRow = row || {}
    },
    setReload(id) {
      let arr = this.$refs.deptSearchIndex.dataList
      if (arr[arr?.length - 1].rid === undefined) {
        this.$refs.deptSearchIndex.dataList.splice(this.$refs.deptSearchIndex.dataList.length - 1, 1)
      }
      this.$refs.deptSearchIndex.setSearch(false)
    },
    getRowStatus() {
      let arr = this.$refs.deptSearchIndex.dataList
      if (arr?.length == 0) {
        return false
      }
      return arr[arr?.length - 1].rid === undefined
    },
    tabSearch() {
      this.$refs.deptSearchIndex.setSearch(false)
    },
    search() {
      this.$refs.deptSearchIndex.tabSearch()
    },
  },
}
</script>

<style lang="less" scoped>
.credit-management-personal-index {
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
    // /deep/ .ms-table {
    // .el-table__body tr td {
    //   border-bottom: 1px solid #e3e7ed !important;
    // }
    // }
  }
}
</style>

<style lang="less"></style>
