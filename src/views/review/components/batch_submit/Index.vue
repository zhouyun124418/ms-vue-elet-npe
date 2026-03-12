<template>
  <!-- 批量通过弹出框-->
  <div class="batch-submit-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="批量通过" width="960px" :visible.sync="batchSubmitForm.visible" :close-on-click-modal="false" :close-on-press-escape="false" @close="myDialogClose" top="5vh" v-el-drag>
      <el-form class="ms-form" ref="personForm" :model="batchSubmitForm" label-position="right">
        <div class="form-search-header">
          <div class="form-search-item">
            <el-form-item label-width="52px" label="登记日期">
              <ms-date-range ref="rcdDateRef"></ms-date-range>
            </el-form-item>
            <el-form-item label-width="80px" label="体检日期">
              <ms-date-range ref="peDateRef"></ms-date-range>
            </el-form-item>
          </div>
          <div class="form-search-item">
            <el-form-item label-width="52px" label="体检编号">
              <el-input class="ms-input" style="width: 120px!important;" v-model="batchSubmitForm.bhkCodeStart" clearable></el-input>
              <div class="ms-date-range-line"></div>
              <el-input class="ms-input" style="width: 120px!important;" v-model="batchSubmitForm.bhkCodeEnd" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="80px" label="企业名称">
              <unit-index ref="batchUnitIndex" :innerWidth="190"></unit-index>
            </el-form-item>
            <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="batchSubmitSearch">检索</el-button>
          </div>
        </div>
      </el-form>
      <div class="table-box" style="flex:1;height:0">
        <el-table class="ms-table" style="width:100%;" row-key="rid" height="100%" ref="dataTable" :data="batchSubmitForm.dataList" stripe border highlight-current-row @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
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
          <!-- <el-table-column prop="personName" width="138" label="人员姓名" header-align="center" :resizable="false" align="left"></el-table-column>
          <el-table-column prop="bhkCode" width="143" label="体检编号" header-align="center" align="left" :resizable="false"></el-table-column>
          <el-table-column prop="crptName" label="企业名称" header-align="center" align="left"></el-table-column> -->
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

    <el-dialog custom-class="ms-dialog" title="批量通过" width="500px" :visible.sync="smallVisible" :close-on-click-modal="false" :close-on-press-escape="false" @close="myDialogClose" top="5vh" v-el-drag>
      <div class="batch-submit-waiting">
        <div>
          <img v-if="batchSubmitForm.dialogType === '2'" src="../../../../assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
          <img v-if="batchSubmitForm.dialogType === '3'" src="../../../../assets/images/dept_exam/img_finish.svg" width="50" height="50" />
        </div>
        <div v-if="batchSubmitForm.dialogType === '2'">处理中 ({{ batchSubmitForm.finishSize }}/{{ batchSubmitForm.dataSize }}) …</div>
        <div v-if="batchSubmitForm.dialogType === '3'">批量通过处理成功 ({{ batchSubmitForm.successSize }}/{{ batchSubmitForm.dataSize }})</div>
        <!--<div class="error-mess" v-if="batchSubmitForm.successSize !== batchSubmitForm.dataSize">
          {{ batchSubmitForm.errorMess }}
        </div>-->
        <div>
          <el-progress v-if="batchSubmitForm.dialogType === '2'" :percentage="batchSubmitForm.percentage" :stroke-width="10" :show-text="false"></el-progress>
        </div>
        <div style="display:flex;justify-content: center; margin-top: 30px;">
          <el-button v-if="batchSubmitForm.dialogType === '3'" class="ms-button ms-button-secondary-28" @click="closeBatchSubmitDialog">关闭</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'BatchSubmitIndex',
  components: {},
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    deptId: {
      type: String,
      default: ''
    }
  },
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
        { prop: 'crptName', label: '企业名称', minWidth: '130', width: '130', headerAlign: 'center', align: 'left', resizable: true }
      ],
      batchSubmitForm: {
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
        errorMess: '',
        resultData: [],
        dataList: [],
        flwcntCount: 0
      },
      total: 0,
      pageSize: 18,
      currentPage: 1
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
  watch: {
    visible(newV) {
      this.$nextTick(() => {
        this.$refs.rcdDateRef.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss'))

        // 表格列选项初始化
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      })
      this.batchSubmitForm.visible = newV
      if (this.batchSubmitForm.visible) {
        this.batchSubmitInit()
      } else {
        this.batchSubmitForm.dataList = []
      }
    },
    deptId(newV) {
      this.batchSubmitForm.deptId = newV
    }
  },
  methods: {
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
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.batchSubmitForm.dataList, checkType)
      this.getCheckDataList()
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.batchSubmitForm.resultData = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },

    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        crptId: this.$refs['batchUnitIndex'] && this.$refs['batchUnitIndex'].getCrpt() && this.$refs['batchUnitIndex'].getCrpt().rid,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart(),
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd(),
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart(),
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd(),
        bhkCodeStart: this.batchSubmitForm.bhkCodeStart,
        bhkCodeEnd: this.batchSubmitForm.bhkCodeEnd,
        deptId: this.batchSubmitForm.deptId
      }
      this.$msSystem.get(this.api + '/npe/getBatchReviewFlwcntList-1', param, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.batchSubmitForm.dataList, data.flwcntList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    // 批量通过弹出框初始化
    batchSubmitInit() {
      this.batchSubmitForm.dialogType = '1'
      // this.batchSubmitForm.dialogWidth = '680px'
      this.batchSubmitForm.visible = true
      this.$nextTick(() => {
        this.batchSubmitSearch()
      })
    },
    // 弹出框表格检索
    batchSubmitSearch(flag = true) {
      this.batchSubmitForm.resultData = []
      const param = {
        crptId: this.$refs['batchUnitIndex'] && this.$refs['batchUnitIndex'].getCrpt() && this.$refs['batchUnitIndex'].getCrpt().rid,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart(),
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd(),
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart(),
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd(),
        bhkCodeStart: this.batchSubmitForm.bhkCodeStart,
        bhkCodeEnd: this.batchSubmitForm.bhkCodeEnd,
        deptId: this.batchSubmitForm.deptId,
        currentPage: flag ? 1 : this.currentPage
      }
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBatchReviewFlwcntList-1',
        param,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type == '00') {
            // this.batchSubmitForm.dataList = data.flwcntList
            // this.batchSubmitForm.flwcntCount = data.flwcntCount

            this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.batchSubmitForm.dataList, data.flwcntList, data.flwcntCount, flag)
            // this.pageSize = data.pageSize
            this.total = data.flwcntCount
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
      this.batchSubmitForm.resultData = data
    },

    // 批量通过确定事件
    submitDialog() {
      const that = this
      if (that.batchSubmitForm.resultData.length === 0) {
        that.$msSystem.message('请选择体检人员', 'error')
        return
      } else {
        this.myDialogClose()
        this.smallVisible = true
        that.batchSubmitForm.dialogType = '2'
        // that.batchSubmitForm.dialogWidth = '500px'
        that.batchSubmitForm.finishSize = 0
        that.batchSubmitForm.successSize = 0
        that.batchSubmitForm.percentage = 0
        that.batchSubmitForm.errorMess = ''
        that.batchSubmitForm.dataSize = that.batchSubmitForm.resultData.length
        that.batchSubmitBhksub()
      }
    },
    batchSubmitBhksub() {
      const that = this
      const resultDatum = []
      that.batchSubmitForm.resultData.map(el => {
        resultDatum.push(el.rid)
      })
      const data = {
        flwcntRidList: resultDatum[that.batchSubmitForm.finishSize]
      }
      that.$msSystem.post(
        that.api + '/npe/batchReviewFlwcnt-1',
        data,
        true,
        true,
        data => {
          that.batchSubmitForm.finishSize++
          if (data.type === '00') {
            that.batchSubmitForm.successSize++
          } else if (data.type === '99') {
            that.batchSubmitForm.errorMess = data.mess
          } else {
            that.batchSubmitForm.errorMess = data.mess
          }
          if (that.batchSubmitForm.finishSize === that.batchSubmitForm.dataSize) {
            that.batchSubmitForm.dialogType = '3'
          } else {
            that.batchSubmitForm.percentage = parseInt((that.batchSubmitForm.finishSize / that.batchSubmitForm.dataSize) * 100 + '')
            if (that.batchSubmitForm.finishSize < that.batchSubmitForm.dataSize) {
              that.batchSubmitBhksub()
            }
          }
        },
        that.error
      )
    },
    myDialogClose() {
      this.$emit('update:visible', false)
      this.$refs['rcdDateRef'].setDate('', '')
      this.$refs['peDateRef'].setDate('', '')
      this.$refs['batchUnitIndex'].setEchoCrptId('')
      this.batchSubmitForm.bhkCodeStart = ''
      this.batchSubmitForm.bhkCodeEnd = ''
    },
    // 关闭回调事件
    closeBatchSubmitDialog() {
      if (this.batchSubmitForm.dialogType === '3') {
        this.$emit('close')
      }
      this.smallVisible = false
      // this.myDialogClose()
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
