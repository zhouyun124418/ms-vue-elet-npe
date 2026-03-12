<template>
  <div class="finance-charges-notice-index">
    <div class="finance-charges-notice-index-search">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" submit.native.prevent>
        <el-form-item label-width="70px" label="通知单号">
          <el-input style="width: 256px !important" class="ms-input" v-model="msForm.chgdhxcod" placeholder="" maxlength="50" clearable @keyup.enter.native="getChargesNotice"></el-input>
        </el-form-item>
        <el-form-item label-width="70px" label="企业名称">
          <!--<select-unit-index v-model="msForm.crptId"></select-unit-index>-->
          <unit-index ref="crptRef" @eventCrptChange="eventCrptChange" :inner-width="256"></unit-index>
        </el-form-item>
        <el-form-item label-width="70px" label="合成日期">
          <select-medical-date-index v-model="msForm.rcdDateArr"></select-medical-date-index>
        </el-form-item>
      </el-form>
      <div class="ms-assembly finance-charges-notice-index-search-button">
        <el-button class="ms-button ms-button-operation-32" @click="getChargesNotice">
          <i class="el-icon-search"></i>
          检索
        </el-button>
      </div>
    </div>
    <div class="finance-charges-notice-index-table" :style="tableHeight">
      <el-table class="ms-table" style="width: 100%" height="100%" :row-key="getRowKeys" :data="newTableList" border stripe @row-click="rowClick" highlight-current-row>
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
        </template>
        <el-table-column prop="rid" width="39" align="center" :resizable="false">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="checked" @change="addPerson(scope.row)" :label="scope.row.rid">{{ scope.row.bhkCode }}</el-checkbox>
          </template>
        </el-table-column>
        <el-table-column prop="chgdhxcod" width="135" header-align="center" align="center" label="通知单号" show-overflow-tooltip></el-table-column>
        <el-table-column prop="payUnit" header-align="center" align="left" label="缴费单位" show-overflow-tooltip></el-table-column>
      </el-table>
      <el-pagination class="ms-pagination" v-if="allNoticeList.length" @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>共 {{ total }} 条</span>
      </el-pagination>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FinanceChargesNoticeIndex',
  props: {
    boxTabHeight: {
      type: Number,
      value: 0
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      infoKey: 1,
      msForm: {
        chgdhxcod: '',
        crptId: '',
        rcdDateArr: {
          dateStart: '',
          dateEnd: ''
        }
      },
      checked: [],
      checkList: [],
      noticeList: [],
      searchHeight: 0,
      allNoticeList: [],
      pageSize: 30,
      currentPage: 1,
      total: 0,
      selectRow: null
    }
  },
  watch: {},
  computed: {
    tableHeight() {
      return `height: calc(100% - ${this.searchHeight + this.boxTabHeight + 1}px )`
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    newTableList() {
      const newNoticeList = []
      this.noticeList.map(e => {
        const index = this.checkList.findIndex(e1 => e1.rid === e.rid)
        if (index === -1) {
          newNoticeList.push(e)
        }
      })
      return this.checkList.concat(newNoticeList).sort(this.compare('selected', 'bhkCode'))
    }
  },
  mounted() {
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('finance-charges-notice-index-search'), (offsetWidth, offsetHeight) => (this.searchHeight = offsetHeight))
    this.getChargesNotice()
  },
  methods: {
    eventCrptChange() {
      const crpt = this.$refs.crptRef.getCrpt()
      this.msForm.crptId = crpt ? crpt.rid : ''
    },
    // 清空
    clear() {
      this.currentPage = 1
      this.checked = []
      this.checkList = []
      this.allNoticeList = []
      this.noticeList = []
      this.$set(this.msForm, 'chgdhxcod', '')
      // this.$set(this.msForm, 'crptId', '')
      // this.msForm.rcdDateArr.dateStart = ''
      // this.msForm.rcdDateArr.dateEnd = ''
      // this.$refs.crptRef.setEchoCrptId('')
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate(Object.keys(this.msForm))
      })
      this.$emit('noticeList', this.checkList)
      this.getChargesNotice()
    },
    // 点击时间
    rowClick(row) {
      this.selectRow = row
      this.$emit('currentSelect', row)
    },
    getRowKeys(row) {
      return row.rid
    },
    getCurrentPageData(currentPage) {
      if (this.routerLoading) return
      this.currentPage = currentPage
      this.getChargesNotice()
    },
    // 列表查询
    getChargesNotice() {
      let data = {}
      if (this.msForm.chgdhxcod) {
        data.chgdhxcod = this.msForm.chgdhxcod
      } else {
        data = JSON.parse(JSON.stringify(this.msForm))
        if (data.rcdDateArr.dateStart) {
          data.searchStartDate = data.rcdDateArr.dateStart
        }
        if (data.rcdDateArr.dateEnd) {
          data.searchEndDate = data.rcdDateArr.dateEnd
        }
        delete data.rcdDateArr
        if (this.verifyIsBlank(data.chgdhxcod)) {
          delete data.chgdhxcod
        }
      }
      data.currentPage = this.currentPage
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getChgdhxChargeList-1', data, true, true, this.searchSuccess, this.error)
    },
    searchSuccess(data) {
      if (data.type === '00') {
        this.allNoticeList = data.chgdhxList || []
        this.total = data.count
        this.pageSize = data.pageSize
        this.noticeList = this.allNoticeList.slice(0, this.pageSize)
        if (JSON.stringify(this.selectRow) !== 'null') {
          const res = data.chgdhxList.find(e => e.rid === this.selectRow.rid)
          if (!res) {
            this.selectRow = null
            this.$emit('currentSelect', null)
          }
        }
        if (!this.verifyIsBlank(this.msForm.chgdhxcod) && this.noticeList.length === 0) {
          this.isclearchgdhxcod = false
          this.$msSystem.message('未查询到通知单信息', 'warning')
        } else {
          this.isclearchgdhxcod = true
        }
        this.noticeList.forEach(item => {
          item.index = 1
        })
        // 数组合并
        if (!this.verifyIsBlank(this.checkList)) {
          this.checkList.forEach(check => {
            const index = this.noticeList.findIndex(item => {
              return item.rid === check.rid
            })
            if (index < 0) {
              check.index = 2
              this.noticeList.push(check)
            } else {
              this.noticeList[index].index = 2
            }
          })
        }
        // 按体检编号查询
        if (!this.verifyIsBlank(this.msForm.chgdhxcod) && !this.verifyIsBlank(this.noticeList)) {
          const index = this.noticeList.findIndex(item => {
            return item.chgdhxcod === this.msForm.chgdhxcod
          })
          // 添加到选中列表
          if (index >= 0 && this.noticeList[index].index === 1) {
            this.noticeList[index].index = 2
            if (this.checked.indexOf(this.noticeList[index].rid) < 0) {
              this.checked.push(this.noticeList[index].rid)
            }
            const index2 = this.checkList.findIndex(item => {
              return item.chgdhxcod === this.msForm.chgdhxcod
            })
            if (index2 < 0) {
              this.getChargesPersonDetail(this.noticeList[index], true)
            } else {
              if (!this.verifyIsBlank(this.msForm.chgdhxcod) && this.isclearchgdhxcod) {
                this.msForm.chgdhxcod = ''
              }
            }
          } else {
            if (!this.verifyIsBlank(this.msForm.chgdhxcod) && this.isclearchgdhxcod) {
              this.msForm.chgdhxcod = ''
            }
          }
        } else {
          if (!this.verifyIsBlank(this.msForm.chgdhxcod) && this.isclearchgdhxcod) {
            this.msForm.chgdhxcod = ''
          }
        }

        // this.noticeList.sort(this.compare('index', 'chgdhxcod'))
        this.infoKey++
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    // 详情
    getChargesPersonDetail(notice, ifClear) {
      const params = { rid: notice.rid }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getChgdhxCharge-1',
        params,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$set(notice, 'chgsubList', this.dealDetail(data.chgdhxsubList))
            this.checkList.push(notice)
            this.$emit('noticeList', this.checkList)
            if (ifClear && !this.verifyIsBlank(this.msForm.chgdhxcod)) {
              this.msForm.chgdhxcod = ''
            }
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },
    reloadGetInfo() {
      if (this.checkList.length > 0) {
        this.$emit('noticeList', [...this.checkList])
      }
    },
    // 数据处理
    dealDetail(bhkchgList) {
      const chgsubList = []
      if (this.verifyIsBlank(bhkchgList)) return chgsubList
      bhkchgList.forEach(item => {
        chgsubList.push({
          chgitmId: item.fkByChgitmId.rid,
          /*bhkchgId: item.rid,*/
          chgitmName: item.fkByChgitmId.chgitmName,
          benchPrice: item.benchPrice, //原价
          cnum: item.cnum, // 数量
          amoutReceivable: item.amoutReceivable, // 应收金额
          reduAmount: item.reduAmount, // 减免金额
          agreeAmount: item.agreeAmount, //套餐协议金额
          reduDiscnt: item.reduDiscnt //  减免折扣率
        })
      })
      return chgsubList
    },
    // 选中or取消选中
    addPerson(row) {
      const index = this.checkList.findIndex(item => {
        return item.rid === row.rid
      })
      if (index < 0) {
        row.index = 2
        this.getChargesPersonDetail(row, false)
      } else {
        row.index = 1
        this.checkList.splice(index, 1)
        this.$emit('noticeList', this.checkList)
      }
      // this.noticeList.sort(this.compare('index', 'chgdhxcod'))
      this.infoKey++
    },
    // 验证值是否为空
    verifyIsBlank: function(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    },
    compare(key1, key2) {
      return function(a, b) {
        let value1 = a[key1]
        let value2 = b[key1]
        if (value1 && value2 && value1 === value2) {
          value1 = a[key2]
          value2 = b[key2]
          const c = value1 > value2
          return c ? 1 : -1
        }
        const c = value1 > value2
        return c ? -1 : 1
      }
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
/deep/.ms-table .el-table__body tr td:last-child .cell {
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}
/deep/.el-table__body {
  overflow: hidden !important;
}
.finance-charges-notice-index {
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
    /deep/ .ms-table {
      thead tr:first-child th {
        border-top: 1px solid #e3e7ed !important;
      }
    }
    .ms-pagination {
      background: #fff;
    }
  }
}
</style>

<style lang="less"></style>
