<template>
  <!-- 批量撤销弹出框-->
  <div class="batch-submit-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="批量撤销" width="960px" :visible.sync="batchRevokeForm.visible" :close-on-click-modal="false" :close-on-press-escape="false" @close="myDialogClose" top="5vh" v-el-drag>
      <el-form class="ms-form" ref="personForm" :model="batchRevokeForm" label-position="right">
        <div class="form-search-header">
          <div class="form-search-item">
            <el-form-item label-width="52px" label="登记日期">
              <ms-date-range ref="rcdDateRef"></ms-date-range>
            </el-form-item>
            <el-form-item label-width="72px" label="体检日期">
              <ms-date-range ref="peDateRef"></ms-date-range>
            </el-form-item>
          </div>
          <div class="form-search-item">
            <el-form-item label-width="52px" label="检查日期">
              <ms-date-range ref="examDateRef"></ms-date-range>
            </el-form-item>
            <el-form-item label-width="72px" label="体检编号">
              <el-input class="ms-input" style="width: 120px!important;" v-model="batchRevokeForm.bhkCodeStart" clearable></el-input>
              <div class="ms-date-range-line"></div>
              <el-input class="ms-input" style="width: 120px!important;" v-model="batchRevokeForm.bhkCodeEnd" clearable></el-input>
            </el-form-item>
          </div>
          <div class="form-search-item">
            <el-form-item label-width="52px" label="企业名称">
              <unit-index ref="batchUnitIndex" :innerWidth="518"></unit-index>
            </el-form-item>
            <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="batchSubmitSearch">检索</el-button>
          </div>
        </div>
      </el-form>
      <div class="table-box" style="flex:1;height:0">
        <el-table class="ms-table" style="width:100%;" row-key="rid" height="100%" ref="dataTable" :data="batchRevokeForm.dataList" stripe border highlight-current-row @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
          <template slot="empty">
            <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
          </template>
          <el-table-column width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
            <template slot-scope="scope">
              <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column v-for="(header, index) in tableHeaderList" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip :key="tableKey + index">
            <template slot-scope="scope">
              {{ scope.row[header.prop] }}
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
      <div class="page-box" style="display:flex; justify-content: flex-start; border-top: 1px solid  #e3e7ed;">
        <el-pagination small class="ms-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
      <span slot="footer" class="dialog-footer">
        <span style="float: left;margin-top: 7px;margin-left: 13px;font-size: 12px;">查询结果：共 {{ total }} 人</span>
        <el-button class="ms-button ms-button-secondary-28" @click="myDialogClose">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="submitDialog">确认</el-button>
      </span>
    </el-dialog>
    <!-- 批量撤销弹框 -->
    <el-dialog custom-class="ms-dialog" title="批量撤销" width="500px" :visible.sync="smallVisible" :close-on-click-modal="false" :close-on-press-escape="false" @close="myDialogClose" top="5vh" v-el-drag>
      <div class="batch-submit-waiting">
        <div>
          <img v-if="batchRevokeForm.dialogType === '2'" src="@/assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
          <img v-if="batchRevokeForm.dialogType === '3'" src="@/assets/images/dept_exam/img_finish.svg" width="50" height="50" />
        </div>
        <div v-if="batchRevokeForm.dialogType === '2'">处理中 ({{ batchRevokeForm.finishSize }}/{{ batchRevokeForm.dataSize }}) …</div>
        <div v-if="batchRevokeForm.dialogType === '3'">批量撤销处理成功 ({{ batchRevokeForm.successSize }}/{{ batchRevokeForm.dataSize }})</div>
        <div>
          <el-progress v-if="batchRevokeForm.dialogType === '2'" :percentage="batchRevokeForm.percentage" :stroke-width="10" :show-text="false"></el-progress>
        </div>
        <div style="display:flex;justify-content: center; margin-top: 30px;">
          <el-button v-if="batchRevokeForm.dialogType === '3'" class="ms-button ms-button-secondary-28" @click="closeBatchSubmitDialog">关闭</el-button>
        </div>
      </div>
    </el-dialog>
    <!-- 批量撤销失败弹框 -->
    <batch-failure-index ref="batchFailureRef" @refresh="closeBatchSubmitDialog"></batch-failure-index>
  </div>
</template>

<script>
import BatchFailureIndex from '../batch_failure/Index'
export default {
  name: 'BatchRevokeIndex',
  components: { BatchFailureIndex },
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      smallVisible: false,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      tableHeaderList: [
        { prop: 'personName', label: '人员姓名', minWidth: '130', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'bhkCode', label: '体检编号', minWidth: '130', width: '130', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'perCrptName', label: '企业名称', minWidth: '130', width: '130', headerAlign: 'center', align: 'left', resizable: true }
      ],
      batchRevokeForm: {
        deptId: '',
        visible: false,
        //弹出框类别 1:批量通过查询页 2:批量提交等待页面 3:批量通过完成页
        dialogType: '1',
        // dialogWidth: '600px',
        bhkCodeStart: '',
        bhkCodeEnd: '',
        dataSize: 40,
        successSize: 0,
        finishSize: 0,
        percentage: 0,
        resultData: [],
        dataList: [],
        count: 0,
        failList: []
      },
      total: 0,
      pageSize: 18,
      currentPage: 1,
      deptSearchModule: '',
      deptSpecFunc: ''
    }
  },
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  watch: {},
  methods: {
    setShow(deptId, deptSearchModule, deptSpecFunc) {
      this.deptSearchModule = deptSearchModule
      this.deptSpecFunc = deptSpecFunc
      this.batchRevokeForm.deptId = deptId
      this.batchRevokeForm.visible = true
      this.$nextTick(() => {
        this.$refs['examDateRef'] && this.$refs['examDateRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
        // 表格列选项初始化
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      })
      if (this.batchRevokeForm.visible) {
        this.batchSubmitInit()
      } else {
        this.batchRevokeForm.dataList = []
      }
    },
    currentChange(val) {
      this.currentPage = val
      this.batchSubmitSearch(false)
    },
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.batchRevokeForm.dataList, checkType)
      this.getCheckDataList()
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.batchRevokeForm.resultData = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },

    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        deptSearchModule: this.deptSearchModule,
        deptSpecFunc: this.deptSpecFunc,
        deptSearchState: 1,
        ifComplete: true,
        crptId: this.$refs['batchUnitIndex'] && this.$refs['batchUnitIndex'].getCrpt() && this.$refs['batchUnitIndex'].getCrpt().rid,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart(),
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd(),
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart(),
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd(),
        examTimeStart: this.$refs['examDateRef'] && this.$refs['examDateRef'].getDateStart(),
        examTimeEnd: this.$refs['examDateRef'] && this.$refs['examDateRef'].getDateEnd(),
        bhkCodeStart: this.batchRevokeForm.bhkCodeStart,
        bhkCodeEnd: this.batchRevokeForm.bhkCodeEnd,
        deptId: this.batchRevokeForm.deptId,
        pageSize: this.pageSize
      }
      this.$msSystem.get(this.api + '/npe/getDeptSearchList-1', param, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.batchRevokeForm.dataList, data.bhkList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    // 批量撤销弹出框初始化
    batchSubmitInit() {
      this.batchRevokeForm.dialogType = '1'
      // this.batchRevokeForm.dialogWidth = '680px'
      this.batchRevokeForm.visible = true
      this.$nextTick(() => {
        this.batchSubmitSearch()
      })
    },
    // 弹出框表格检索
    batchSubmitSearch(flag = true) {
      this.batchRevokeForm.resultData = []
      const param = {
        deptSearchModule: this.deptSearchModule,
        deptSpecFunc: this.deptSpecFunc,
        deptSearchState: 1,
        ifComplete: true,
        crptId: this.$refs['batchUnitIndex'] && this.$refs['batchUnitIndex'].getCrpt() && this.$refs['batchUnitIndex'].getCrpt().rid,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart(),
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd(),
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart(),
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd(),
        examTimeStart: this.$refs['examDateRef'] && this.$refs['examDateRef'].getDateStart(),
        examTimeEnd: this.$refs['examDateRef'] && this.$refs['examDateRef'].getDateEnd(),
        bhkCodeStart: this.batchRevokeForm.bhkCodeStart,
        bhkCodeEnd: this.batchRevokeForm.bhkCodeEnd,
        deptId: this.batchRevokeForm.deptId,
        currentPage: flag ? 1 : this.currentPage,
        pageSize: this.pageSize
      }
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDeptSearchList-1',
        param,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type == '00') {
            // this.batchRevokeForm.dataList = data.flwcntList
            // this.batchRevokeForm.count = data.count
            this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.batchRevokeForm.dataList, data.bhkList, data.count, flag)
            this.pageSize = data.pageSize
            this.total = data.count
          } else if (data.type == '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        data => {}
      )
    },

    // 多选改变事件
    handleSelectionChange(data) {
      this.batchRevokeForm.resultData = data
    },

    // 批量通过确定事件
    submitDialog() {
      if (this.batchRevokeForm.resultData.length === 0) return this.$msSystem.message('请选择体检人员', 'error')
      this.myDialogClose()
      this.smallVisible = true
      this.batchRevokeForm.dialogType = '2'
      // that.batchRevokeForm.dialogWidth = '500px'
      this.batchRevokeForm.finishSize = 0
      this.batchRevokeForm.successSize = 0
      this.batchRevokeForm.percentage = 0
      this.batchRevokeForm.dataSize = this.batchRevokeForm.resultData.length
      this.batchRevokeForm.failList = []
      this.batchRevokeBhksub()
    },
    batchRevokeBhksub() {
      const resultDatum = []
      this.batchRevokeForm.resultData.map(el => {
        resultDatum.push({
          bhkId: el.rid,
          deptId: this.batchRevokeForm.deptId
        })
      })
      const params = resultDatum[this.batchRevokeForm.finishSize]
      this.$msSystem.post(
        this.api + '/npe/revokeFlwcntReviewInfo-1',
        params,
        true,
        true,
        data => {
          this.batchRevokeForm.finishSize++
          if (data.type === '00') {
            this.batchRevokeForm.successSize++
          } else {
            this.batchRevokeForm.failList.push({
              bhkCode: this.batchRevokeForm.resultData[this.batchRevokeForm.finishSize - 1]?.bhkCode,
              personName: this.batchRevokeForm.resultData[this.batchRevokeForm.finishSize - 1]?.personName,
              failureReason: data.mess
            })
          }
          if (this.batchRevokeForm.finishSize === this.batchRevokeForm.dataSize) {
            this.batchRevokeForm.dialogType = '3'
            this.batchRevokeForm.visible = false
            if (!this.batchRevokeForm.failList.length) return
            // 打开撤销失败弹框
            this.smallVisible = false
            this.$refs.batchFailureRef && this.$refs.batchFailureRef.setShow(this.batchRevokeForm.failList)
          } else {
            this.batchRevokeForm.percentage = parseInt((this.batchRevokeForm.finishSize / this.batchRevokeForm.dataSize) * 100 + '')
            if (this.batchRevokeForm.finishSize < this.batchRevokeForm.dataSize) {
              this.batchRevokeBhksub()
            }
          }
        },
        this.error
      )
    },
    myDialogClose() {
      this.batchRevokeForm.visible = false
      this.$refs['rcdDateRef'].setDate('', '')
      this.$refs['peDateRef'].setDate('', '')
      this.$refs['batchUnitIndex'].setEchoCrptId('')
      this.batchRevokeForm.bhkCodeStart = ''
      this.batchRevokeForm.bhkCodeEnd = ''
    },
    // 关闭回调事件
    closeBatchSubmitDialog() {
      if (this.batchRevokeForm.dialogType === '3') {
        this.$emit('close')
      }
      this.batchRevokeForm.visible = false
      this.smallVisible = false
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.form-search-header {
  margin: 13px 16px 5px;
  .form-search-item > button {
    margin-left: 8px;
  }
}
.batch-submit-waiting {
  width: 100%;
  height: 205px;
  padding: 16px;
  > div {
    width: 100%;
    margin-bottom: 12px;
    font-size: 14px;
    font-weight: bold;
    text-align: center;
    user-select: none;
  }
  .error-mess {
    color: #ff404f;
  }
  > div:last-child {
    width: 315px;
    margin: auto;
    /deep/ .el-progress-bar__inner {
      background: linear-gradient(270deg, rgba(39, 183, 158, 1) 0%, rgba(65, 182, 120, 1) 100%);
    }
  }
}
</style>

<style lang="less"></style>
