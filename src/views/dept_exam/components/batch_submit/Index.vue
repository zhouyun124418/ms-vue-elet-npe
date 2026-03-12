<template>
  <!-- 批量合格弹出框-->
  <div class="batch-submit-index">
    <el-dialog custom-class="ms-dialog standard-dialog" width="960px" title="批量合格" :visible.sync="batchSubmitForm.visible" @close="myDialogClose" v-el-drag top="5vh">
      <el-form style="display:flex;flex:1;flex-direction: column;height:0;" class="ms-form" ref="personForm" :model="batchSubmitForm" label-position="right">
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
              <el-input class="ms-input" style="width: 120px!important;" v-model.trim="batchSubmitForm.bhkCodeStart" clearable></el-input>
              <div class="ms-date-range-line"></div>
              <el-input class="ms-input" style="width: 120px!important;" v-model.trim="batchSubmitForm.bhkCodeEnd" clearable></el-input>
            </el-form-item>
            <el-form-item label-width="80px" label="企业名称">
              <unit-index ref="batchUnitIndex" :innerWidth="190"></unit-index>
            </el-form-item>
            <el-button class="ms-button ms-button-text-icon-28" icon="el-icon-search" @click="searchTableList(1, true)">检索</el-button>
          </div>
        </div>
        <div style="flex:1;height:0;border-top: 1px solid #d8d8d8">
          <!-- <el-table class="ms-table ms-table-bottom" ref="batchSubmitTable" style="width: 100%;" height="100%" row-key="rid" :data="batchSubmitForm.dataList" border stripe>
            <el-table-column width="45" align="center">
              <template slot="header" slot-scope="scope">
                <el-checkbox v-model="allChecked" :indeterminate="isIndeterminate" @change="handleCheckAllChange"></el-checkbox>
              </template>
              <template slot-scope="scope">
                <el-checkbox v-model="scope.row.checked" @change="handleCheckedCitiesChange"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="personName" width="138" label="人员姓名" header-align="center" :resizable="false" align="left"></el-table-column>
            <el-table-column prop="bhkCode" width="143" label="体检编号" header-align="center" align="left" :resizable="false"></el-table-column>
            <el-table-column prop="workCrptName" label="企业名称" header-align="center" align="left">
              <template slot-scope="scope">
                <span>{{ scope.row.workCrptName || scope.row.perCrptName }}</span>
              </template>
            </el-table-column>
            <template slot="empty">
              <empty-index style="height: 270px !important;" :type="2"></empty-index>
            </template>
          </el-table> -->
          <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="batchSubmitForm.dataList" border stripe>
            <!-- 'rid'，集合中的唯一字段名称，默认rid -->
            <!-- 'checked'，集合中表示选中的字段名称，默认checked -->
            <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="personName" width="138" label="人员姓名" header-align="center" :resizable="false" align="left"></el-table-column>
            <el-table-column prop="bhkCode" width="143" label="体检编号" header-align="center" align="left" :resizable="false"></el-table-column>
            <el-table-column prop="workCrptName" label="企业名称" header-align="center" align="left">
              <template slot-scope="scope">
                <span>{{ scope.row.workCrptName || scope.row.perCrptName }}</span>
              </template>
            </el-table-column>
            <template slot="empty">
              <empty-index style="height: 270px !important;" :type="2"></empty-index>
            </template>
          </el-table>
        </div>
      </el-form>
      <el-pagination class="ms-pagination ms-small-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total" small>
        <span>查询到 {{ total }} 条记录</span>
      </el-pagination>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="myDialogClose">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="submitDialog">确认</el-button>
      </span>
    </el-dialog>
    <el-dialog custom-class="ms-dialog" width="500px" title="批量合格" :visible.sync="processVisible" v-el-drag top="5vh">
      <div class="batch-submit-waiting">
        <div>
          <img v-if="batchSubmitForm.dialogType === '2'" src="../../../../assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
          <img v-if="batchSubmitForm.dialogType === '3'" src="../../../../assets/images/dept_exam/img_finish.svg" width="50" height="50" />
        </div>
        <div v-if="batchSubmitForm.dialogType === '2'">处理中 ({{ batchSubmitForm.finishSize }}/{{ batchSubmitForm.dataSize }}) …</div>
        <div v-if="batchSubmitForm.dialogType === '3'">批量合格处理成功 ({{ batchSubmitForm.successSize }}/{{ batchSubmitForm.dataSize }})</div>
        <div>
          <el-progress v-if="batchSubmitForm.dialogType === '2'" :percentage="batchSubmitForm.percentage" :stroke-width="10" :show-text="false"></el-progress>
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
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      batchSubmitForm: {
        deptId: '',
        visible: false,
        bhkCodeStart: '',
        bhkCodeEnd: '',
        successSize: 0,
        finishSize: 0,
        percentage: 0,
        errorMess: '',
        resultData: [],
        dataList: []
      },
      pageSize: 18,
      currentPage: 1,
      total: 0,
      processVisible: false,
      bhkList: [],
      allChecked: false,
      isIndeterminate: false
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
      this.batchSubmitForm.visible = newV
      if (this.batchSubmitForm.visible) {
        this.batchSubmitInit()
      }
    },
    deptId(newV) {
      this.batchSubmitForm.deptId = newV
    }
  },
  methods: {
    // handleCheckAllChange(val) {
    //   if (val) {
    //     this.bhkList.forEach(item => {
    //       this.$set(item, 'checked', true)
    //     })
    //   } else {
    //     this.bhkList.forEach(item => {
    //       this.$set(item, 'checked', false)
    //     })
    //   }
    //   this.isIndeterminate = false
    // },
    // handleCheckedCitiesChange(val) {
    //   let arr = this.bhkList.filter(it => {
    //     if (it.checked) {
    //       return it
    //     }
    //   })
    //   let checkedCount = arr.length
    //   this.allChecked = checkedCount === this.bhkList.length
    //   this.isIndeterminate = checkedCount > 0 && checkedCount < this.bhkList.length
    // },
    // currentChange(currentPage) {
    //   // this.currentPage = currentPage
    //   // this.batchSubmitForm.dataList = this.bhkList.slice((currentPage - 1) * this.pageSize, currentPage * this.pageSize)
    //   this.batchSubmitSearch(currentPage)
    // },
    // 批量合格弹出框初始化
    batchSubmitInit() {
      this.searchTableList(1, true)
    },
    // 弹出框表格检索
    batchSubmitSearch(currentPage) {
      this.currentPage = currentPage
      const param = {
        deptSearchModule: 8,
        crptId: this.$refs['batchUnitIndex'] && this.$refs['batchUnitIndex'].getCrpt() && this.$refs['batchUnitIndex'].getCrpt().rid,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart(),
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd(),
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart(),
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd(),
        bhkCodeStart: this.batchSubmitForm.bhkCodeStart,
        bhkCodeEnd: this.batchSubmitForm.bhkCodeEnd,
        deptSearchState: 8,
        deptId: this.batchSubmitForm.deptId,
        currentPage: this.currentPage
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDeptSearchList-1',
        param,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.total = data.count
            this.bhkList = data.bhkList
            this.bhkList.forEach(item => {
              this.$set(item, 'checked', false)
            })
            this.batchSubmitForm.dataList = this.bhkList
            this.isIndeterminate = false
            this.allChecked = false
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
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
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取指定页码的数据集合
    currentChange(currentPage) {
      this.searchTableList(currentPage, false)
    },
    // clear表示是否重新查询
    searchTableList(currentPage, clear) {
      this.$store.commit('ROUTER_LOADING', true)
      this.currentPage = currentPage
      const param = {
        deptSearchModule: 8,
        crptId: this.$refs['batchUnitIndex'] && this.$refs['batchUnitIndex'].getCrpt() && this.$refs['batchUnitIndex'].getCrpt().rid,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart(),
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd(),
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart(),
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd(),
        bhkCodeStart: this.batchSubmitForm.bhkCodeStart,
        bhkCodeEnd: this.batchSubmitForm.bhkCodeEnd,
        deptSearchState: 8,
        deptId: this.batchSubmitForm.deptId,
        currentPage: this.currentPage
      }
      this.$msSystem.get(this.api + '/npe/getDeptSearchList-1', param, true, true, this.searchTableListSuccess, this.error, { clear })
    },
    searchTableListSuccess(data, { clear }) {
      if (data.type === '00') {
        this.pageSize = data.pageSize
        this.total = data.count
        this.bhkList = data.bhkList
        this.bhkList.forEach(item => {
          this.$set(item, 'checked', false)
        })
        this.isIndeterminate = false
        this.allChecked = false
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.batchSubmitForm.dataList, data.bhkList, data.count, clear)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取所有符合条件的数据集合（只包含rid字段）
    searchAllTableList() {
      this.$store.commit('ROUTER_LOADING', true)
      const param = {
        deptSearchModule: 8,
        crptId: this.$refs['batchUnitIndex'] && this.$refs['batchUnitIndex'].getCrpt() && this.$refs['batchUnitIndex'].getCrpt().rid,
        rcdDateStart: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateStart(),
        rcdDateEnd: this.$refs['rcdDateRef'] && this.$refs['rcdDateRef'].getDateEnd(),
        peDateStart: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateStart(),
        peDateEnd: this.$refs['peDateRef'] && this.$refs['peDateRef'].getDateEnd(),
        bhkCodeStart: this.batchSubmitForm.bhkCodeStart,
        bhkCodeEnd: this.batchSubmitForm.bhkCodeEnd,
        deptSearchState: 8,
        deptId: this.batchSubmitForm.deptId
      }
      this.$msSystem.get(this.api + '/npe/getDeptSearchList-1', param, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.batchSubmitForm.dataList, data.bhkList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.batchSubmitForm.resultData = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },

    // 批量合格确定事件
    submitDialog() {
      // this.batchSubmitForm.resultData = this.bhkList.filter(item => {
      //   if (item.checked) return item
      // })
      this.batchSubmitForm.dataSize = this.batchSubmitForm.resultData.length
      if (this.batchSubmitForm.resultData.length === 0) {
        this.$msSystem.message('请选择体检人员', 'error')
        return
      } else {
        this.$emit('update:visible', false)
        this.processVisible = true
        this.batchSubmitForm.dialogType = '2'
        this.batchSubmitForm.finishSize = 0
        this.batchSubmitForm.successSize = 0
        this.batchSubmitForm.percentage = 0
        this.batchSubmitForm.errorMess = ''
        this.batchSubmitBhksub()
      }
    },
    batchSubmitBhksub() {
      const resultDatum = this.batchSubmitForm.resultData[this.batchSubmitForm.finishSize]
      const data = {
        bhkId: resultDatum.rid,
        deptId: this.batchSubmitForm.deptId
      }
      this.$msSystem.post(
        this.api + '/npe/batchSubmitBhksub-1',
        data,
        true,
        true,
        data => {
          this.batchSubmitForm.finishSize++
          if (data.type === '00') {
            this.batchSubmitForm.successSize++
          } else {
            this.batchSubmitForm.errorMess = data.mess
          }
          if (this.batchSubmitForm.finishSize === this.batchSubmitForm.dataSize) {
            this.batchSubmitForm.dialogType = '3'
          } else {
            this.batchSubmitForm.percentage = parseInt((this.batchSubmitForm.finishSize / this.batchSubmitForm.dataSize) * 100 + '')
            this.batchSubmitBhksub()
          }
        },
        this.error
      )
    },
    myDialogClose() {
      this.$emit('update:visible', false)
      this.$refs['rcdDateRef'].setDate('', '')
      this.$refs['peDateRef'].setDate('', '')
      this.$refs['batchUnitIndex'].setEchoCrptId('')
      this.batchSubmitForm.bhkCodeStart = ''
      this.batchSubmitForm.bhkCodeEnd = ''
      this.allChecked = false
      this.isIndeterminate = false
      this.batchSubmitForm.dataList = []
    },
    // 关闭回调事件
    closeBatchSubmitDialog() {
      if (this.batchSubmitForm.dialogType === '3') {
        this.processVisible = false
        this.$emit('close')
      }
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
    margin-top: 23px;
    text-align: center;
    /deep/ .el-progress-bar__inner {
      background: linear-gradient(270deg, rgba(39, 183, 158, 1) 0%, rgba(65, 182, 120, 1) 100%);
    }
    > button {
      position: absolute;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
    }
  }
}
.ms-table-bottom {
  /deep/ table > tbody > tr:last-child > td {
    // border-bottom: 1px solid #d8d8d8 !important;
  }
}
/deep/ .el-checkbox__input .el-checkbox__inner {
  width: 16px !important;
  height: 16px !important;
  border: 1px solid #2683eb;
  &::after {
    top: 2px !important;
    left: 5px !important;
  }
}
</style>

<style lang="less"></style>
