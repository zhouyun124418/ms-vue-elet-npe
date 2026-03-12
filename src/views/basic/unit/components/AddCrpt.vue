<template>
  <el-dialog custom-class="ms-dialog" title="选择用工单位" width="800px" :visible.sync="dialogVisible" :close-on-click-modal="false" @open="dialogVisibleOpen" @close="dialogVisibleClose" :append-to-body="true">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right">
      <div>
        <el-form-item label-width="60px" label="企业名称">
          <el-input style="width:250px !important" class="ms-input" v-model="msForm.crptName" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="100px" label="社会信用代码" prop="socialCode" :rules="[{ validator: $msValidate.creditCode }]">
          <el-input class="ms-input" style="width:250px !important" v-model="msForm.socialCode" clearable></el-input>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="60px" label="业务类型">
          <el-checkbox-group v-model="msForm.peTypes">
            <el-checkbox class="ms-checkbox" :label="item.key" v-for="item in peTypeList" :key="item.key">{{ item.value }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label-width="30px">
          <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="eventCompanySearch">检索</el-button>
        </el-form-item>
      </div>
    </el-form>
    <div class="table-box">
      <el-table class="ms-table" ref="msTableRef" style="width: 100%;" row-key="rid" height="100%" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }" highlight-current-row>
        <template slot="empty">
          <empty-index style="margin-top: 100px !important;" :type="2"></empty-index>
        </template>
        <el-table-column width="54" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column prop="crptName" label="企业名称" header-align="center" align="left" show-overflow-tooltip></el-table-column>
        <el-table-column prop="socialCode" label="社会信用代码" header-align="center" align="left" show-overflow-tooltip></el-table-column>
        <el-table-column prop="peTypeNames" label="业务类型" header-align="center" align="left" show-overflow-tooltip></el-table-column>
        <el-table-column prop="crptFileNum" label="档案号" header-align="center" align="left" show-overflow-tooltip></el-table-column>
      </el-table>
    </div>
    <div class="page-box">
      <el-pagination class="ms-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'AddCrpt',
  components: {},
  props: {
    peTypeList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      dialogVisible: false,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      msForm: {
        currentPage: 1,
        crptName: '',
        socialCode: '',
        peTypes: []
      },
      pageSize: 18,
      total: 0,
      dataList: [],
      selectRowList: [],
      exceptRids: ''
    }
  },
  methods: {
    sure() {
      this.$emit('getEmployer', [...this.selectRowList])
      this.dialogVisible = false
    },
    //弹窗打开
    dialogVisibleOpen() {
      this.$nextTick(() => {
        this.eventCompanySearch()
      })
    },
    //获取用工单位表格数据
    eventCompanySearch(clear = true) {
      if (clear) {
        this.$refs.msTableRef.setCurrentRow()
        this.msForm.currentPage = 1
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCrptMaintainList-1',
        {
          ...this.msForm,
          peTypes: this.msForm.peTypes.length ? this.msForm.peTypes.join(',') : '',
          ifHuman: false,
          ifClientUnit: false,
          exceptRids: this.exceptRids
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, res.crptList, res.crptCount, clear)
          this.total = res.crptCount
          this.pageSize = res.pageSize - 0
        }
      )
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, checkType)
      this.getCheckDataList()
    },
    //获取选中的项
    getCheckDataList() {
      this.selectRowList = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCrptMaintainListAllId-1',
        {
          ...this.msForm,
          peTypes: this.msForm.peTypes.length ? this.msForm.peTypes.join(',') : '',
          ifHuman: false,
          ifClientUnit: false,
          exceptRids: this.exceptRids
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, res.crptList)
        }
      )
    },
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    //弹窗关闭
    dialogVisibleClose() {
      this.msForm = {
        currentPage: 1,
        crptName: '',
        socialCode: '',
        peTypes: []
      }
      this.$refs.msForm.clearValidate()
      this.selectRowList = []
      this.dataList = []
    },
    //当前页发生改变
    currentChange(val) {
      this.msForm.currentPage = val
      this.eventCompanySearch(false)
    }
  }
}
</script>

<style lang="less" scoped>
.ms-form {
  padding: 8px;
}
.table-box {
  position: relative;
  height: 45vh;
}
.page-box {
  border-top: 1px solid #c6cfde;
}
/deep/ .ms-table .el-table__body tr:last-child td {
  border-bottom: 1px solid #c6cfde !important;
}
</style>
