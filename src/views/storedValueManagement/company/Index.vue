<template>
  <div class="stored-value-company-index">
    <div class="stored-value-company-index-search">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" submit.native.prevent>
        <el-form-item label-width="70px" label="账户状态">
          <el-checkbox-group v-model="msForm.accountStatusList">
            <el-checkbox style="margin-left:12px" class="ms-checkbox" label="1">正常</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2">欠费</el-checkbox>
            <el-checkbox class="ms-checkbox" label="3">停用</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label-width="70px" label="企业名称">
          <ms-complex ref="complexRef" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" innerWidth="256" :ifCanSelectAll="true" :ifStrictly="true" @eventConfirm="getCheckDataList"></ms-complex>
        </el-form-item>
      </el-form>
      <div class="ms-assembly stored-value-company-index-search-button">
        <el-button class="ms-button ms-button-operation-32" @click="getTjStoredaccountList">
          <i class="el-icon-search"></i>
          检索
        </el-button>
      </div>
    </div>
    <div class="stored-value-company-index-detail" v-if="selectRow">
      <div class="company-name">
        {{ selectRow.fkByCrptId.crptName }}
        <span class="span-1" v-if="selectRow.ifEnable && Number(selectRow.accountBalance) >= 0">正常</span>
        <span class="span-2" v-if="selectRow.ifEnable && Number(selectRow.accountBalance) < 0">欠费</span>
        <span class="span-3" v-if="!selectRow.ifEnable">停用</span>
      </div>
      <div class="company-info">
        <div>社会信用代码：{{ selectRow.fkByCrptId.socialCode }}</div>
        <div style="display: flex;flex-wrap: wrap;">
          <div style="width: 50%;">账户余额：¥ {{ selectRow.accountBalance }}</div>
          <div style="width: 50%;">累计充值：¥ {{ selectRow.rechargeTotal }}</div>
        </div>
        <div v-if="selectRow.ifAllowArrear">允许欠费额度：¥ {{ selectRow.arrearQuota }}</div>
      </div>
    </div>
    <div class="stored-value-company-index-table">
      <el-table class="ms-table" ref="tableX" style="width: 100%" height="100%" row-key="rid" :data="tableData" border stripe @row-click="rowClick" highlight-current-row>
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
        </template>

        <el-table-column prop="fkByCrptId.crptName" header-align="center" align="center" label="企业名称" show-overflow-tooltip></el-table-column>
        <el-table-column prop="accountBalance" width="135" header-align="center" align="center" label="账户余额" show-overflow-tooltip></el-table-column>
      </el-table>
    </div>
    <el-pagination class="ms-pagination" @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
      <span>共 {{ total }} 条</span>
      <!--   -->
    </el-pagination>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import { refresh } from 'less'
export default {
  name: 'FinanceChargesPersonalIndex',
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
        accountStatusList: ['1'],
        crptIdList: []
      },
      ginsengInfo: {
        peType: [],
        crptId: ''
      },
      tableData: [],
      searchHeight: 0,
      pageSize: 50,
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
    }
  },
  mounted() {
    // 获取企业名称
    this.getCrptList()
    this.currentPage = 1
    this.getTjStoredaccountList()
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.$refs.peTypeRef && this.$refs.peTypeRef.setDataList(data)
    })
  },
  methods: {
    getCheckDataList() {
      this.msForm.crptIdList = []
      const list = this.$refs.complexRef.getCheckDataList()
      if (list.length > 0) {
        list.forEach(obj => {
          this.msForm.crptIdList.push(obj.rid)
        })
      }
    },
    getTjStoredaccountList() {
      const data = {
        accountStatus: this.msForm.accountStatusList.join(','),
        crptIdList: this.msForm.crptIdList,
        currentPage: this.currentPage,
        pageSize: this.pageSize
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getTjStoredaccountList-1', data, true, true, this.searchSuccess, this.error)
    },
    // 获取企业名称
    getCrptList() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.$nextTick(() => {
          const crptList = res.crptList.map(e => {
            e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
            return e
          })
          this.$refs.complexRef?.setLinearDataList(crptList)
        })
      })
    },
    refresh() {
      this.currentPage = 1
      this.getTjStoredaccountList()
    },

    // 清空
    clear() {
      this.currentPage = 1
      this.$set(this.msForm, 'bhkCode', '')
      this.$set(this.msForm, 'crptId', '')
      this.$refs.crptRef.setEchoCrptId('')
      this.$set(this.msForm, 'bhkschIdList', [])
      this.$refs.planRef.setPackageRid([])
      this.$set(this.msForm, 'peType', [])
      this.$refs.peTypeRef.setEchoDataKeyList([])
      this.msForm.rcdDateArr.dateStart = ''
      this.msForm.rcdDateArr.dateEnd = ''
      this.getTjStoredaccountList()
    },
    // 点击时间
    rowClick(row) {
      this.selectRow = row
      this.$emit('currentSelect', row)
    },
    getCurrentPageData(currentPage) {
      if (this.routerLoading) return
      this.currentPage = currentPage
      this.getTjStoredaccountList()
    },
    // 获取体检类型
    eventPetypeChange() {
      const arr = this.$refs.peTypeRef && this.$refs.peTypeRef.getDataList()
      this.msForm.peType = arr.map(e => e.key)
    },
    // 列表查询
    searchSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.tableData = data.tjStoredaccountList
        this.total = data.tjStoredaccountCount
        this.selectRow = null
        if (this.tableData.length > 0) {
          this.$refs.tableX.setCurrentRow(this.tableData[0])
          this.rowClick(this.tableData[0])
        } else {
          this.$refs.tableX.setCurrentRow()
          this.rowClick(null)
        }
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    }
  }
}
</script>

<style lang="less" scoped>
.stored-value-company-index {
  display: flex;
  flex-direction: column;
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
  &-detail {
    padding: 12px;
    border-top: 1px solid #d8d8d8;
    .company-name {
      padding: 8px 0;
      font-size: 14px !important;
      font-weight: 500 !important;
      line-height: 26px;
      color: #244e7d !important;
      border-bottom: 1px solid #d8d8d8;
      .span-1 {
        padding: 3px 6px;
        font-size: 12px;
        color: #fff;
        background: #2683eb;
        border-radius: 3px;
      }
      .span-2 {
        padding: 3px 6px;
        font-size: 12px;
        color: #fff;
        background: #fea726;
        border-radius: 3px;
      }
      .span-3 {
        padding: 3px 6px;
        font-size: 12px;
        color: #fff;
        background: #e2564f;
        border-radius: 3px;
      }
    }
    .company-info {
      font-size: 12px;
      color: #595959 !important;
      & > div {
        padding: 6px 0;
      }
    }
  }
  &-table {
    flex: 1;
    height: 0;
    /deep/ .ms-table {
      thead tr:first-child th {
        border-top: 1px solid #e3e7ed !important;
      }
    }
  }
  .ms-pagination {
    background: #fff;
  }
}
</style>

<style lang="less"></style>
