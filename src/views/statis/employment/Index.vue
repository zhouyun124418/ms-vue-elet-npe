<template>
  <div class="statis-employment-index">
    <!-- 从业人员体检情况统计 -->
    <action-index ref="actionindex" :layoutActionList="layoutActionList" @eventExit="eventModelOut" @cx="eventSearch" @dc="eventExport" :layoutList="[2]"></action-index>
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" style="padding-left:20px">
      <div style="padding-top:8px">
        <el-form-item label-width="58px" label="体检机构">
          <el-select class="ms-select" style="width:256px !important" v-model="msForm.insUnitUid" placeholder="请选择" filterable clearable popper-class="ms-select-popper">
            <el-option v-for="it in unitList" :key="it.uid" :label="it.unitName" :value="it.uid"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label-width="80px" label="检查日期">
          <ms-date-range ref="dateRangeRef"></ms-date-range>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="企业名称">
          <!-- <ms-complex-table ref="companySelect" @eventConfirm="eventCompanyConfirm" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="593" placeholder="请选择" :clearable="true" :ifParentCanSelect="true" :maxSelectCount="1"></ms-complex-table> -->
          <ms-complex ref="companySelect" @eventConfirm="eventCompanyConfirm" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="593" placeholder="请选择" :clearable="true" :ifCanSelectAll="true" :ifStrictly="true" :ifLoading="true"></ms-complex>
        </el-form-item>
      </div>
      <div>
        <el-form-item label-width="58px" label="发证类别">
          <ms-select-simple-multiple ref="certTypeList" @eventSimpleCodeListChange="simpleCodeChangeCertType" codeTypeCode="1012" :innerWidth="593" placeholder="请选择"></ms-select-simple-multiple>
        </el-form-item>
      </div>
    </el-form>
    <ms-headline title="查询结果"></ms-headline>
    <div class="table-box">
      <el-table :key="tableKey" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" ref="checkboxRef" class="ms-table" height="100%" style="width: 100%;" row-key="rid" :data="dataList" border stripe highlight-current-row :header-cell-style="{ textAlign: 'center' }">
        <template slot="empty">
          <empty-index style="margin-top:50px" :type="2"></empty-index>
        </template>
        <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
          <template v-if="header.child">
            <el-table-column v-for="(header1, index1) in header.child" :key="tableKey + index + index1" :index="index1" :label="header1.label" :width="header1.width" :min-width="header1.minWidth" :header-align="header1.headerAlign" :align="header1.align" :resizable="header1.resizable" show-overflow-tooltip>
              <template slot-scope="scope">
                <template>{{ scope.row[header1.prop] }}</template>
              </template>
            </el-table-column>
          </template>
          <template slot-scope="scope">
            <template>{{ scope.row[header.prop] }}</template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
    </div>
    <!-- <div class="page-box"> -->
    <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
      <span>查询到 {{ total }} 条记录</span>
    </el-pagination>
    <!-- </div> -->
  </div>
</template>

<script>
export default {
  name: 'StatisEmploymentIndex',
  components: {},
  data() {
    return {
      menuCode: '85cf1b1b5b7a8884',
      api: this.$store.state.api,
      users: this.$store.state.users,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'cx', disbaled: true },
        { name: 'dc', disbaled: true, btncode: 'b206040787e428f7' }
      ],
      msForm: {
        peDateEnd: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'),
        peDateStart: this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'),
        crptIdList: [],
        insUnitUid: '',
        certTypeList: []
      },
      // 列选项数组
      tableHeaderList: [],
      sourceTableHeaderList: [
        { prop: 'crptName', label: '企业名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'resultCount1', label: '总人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'resultCount2', label: '合格人数', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'resultRate', label: '合格率（%）', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      unitList: [],
      rules: {},
      dataList: [],
      pageSize: 18,
      currentPage: 1,
      total: 0
    }
  },
  mounted() {
    this.$refs.dateRangeRef.setDate(this.msForm.peDateStart, this.msForm.peDateEnd)
    this.getCompany()
    this.getCheckUnit()
  },
  methods: {
    eventExport() {
      const exportarr = []
      const headarr = []
      const headarrTwo = [null, null, null, null]
      const headarrprop = []
      const merges = []
      this.tableHeaderList.forEach(obj => {
        if (obj.child && obj.child.length > 0) {
          headarr.push(obj.label)
          headarr.push(null)
          headarr.push(null)
          obj.child.forEach(it => {
            headarrTwo.push(it.label)
            headarrprop.push(it.prop)
          })
        } else {
          headarr.push(obj.label)
          headarrprop.push(obj.prop)
        }
      })
      exportarr.push(headarr)
      exportarr.push(headarrTwo)
      this.bhkCountList.map(obj => {
        const arr = []
        headarrprop.forEach(item => {
          arr.push(obj[item] || 0)
        })
        exportarr.push(arr)
      })
      merges.push({ s: { r: 0, c: 0 }, e: { r: 1, c: 0 } })
      merges.push({ s: { r: 0, c: 1 }, e: { r: 1, c: 1 } })
      merges.push({ s: { r: 0, c: 2 }, e: { r: 1, c: 2 } })
      merges.push({ s: { r: 0, c: 3 }, e: { r: 1, c: 3 } })

      headarr.forEach((item, index) => {
        if (item === null && index !== 0 && headarr[index - 1] !== null) {
          merges.push({ s: { r: 0, c: index - 1 }, e: { r: 0, c: index + 1 } })
        }
      })
      this.$msSystem.excelAoaTo(`从业人员体检清单${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, 'sheetName', exportarr, [...merges], [], true, 0, 1)
    },
    //查询
    eventSearch() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/statisticsBhkCyCount-1', { ...this.msForm, peDateEnd: this.$refs.dateRangeRef.getDateEnd(), peDateStart: this.$refs.dateRangeRef.getDateStart() }, true, true, this.fSuccess)
    },
    fSuccess(res) {
      this.$store.commit('ROUTER_LOADING', false)
      if (res.type !== '00') {
        return this.$msSystem.message(res.mess, 'error')
      }
      this.bhkCountList = res.bhkCountList
      this.total = this.bhkCountList.length
      this.initData()
    },

    initData() {
      const headArr = []
      this.bhkCountList.forEach((item, index) => {
        item.subList.forEach(it => {
          item['certTypeName' + it.certType] = it.certTypeName
          item['resultCount1' + it.certType] = it.resultCount1
          item['resultCount2' + it.certType] = it.resultCount2
          item['resultRate' + it.certType] = it.resultRate
          if (index === 0) {
            headArr.push({
              prop: 'certTypeName' + it.certType,
              label: it.certTypeName,
              headerAlign: 'center',
              align: 'center',
              resizable: true,
              child: [
                { prop: 'resultCount1' + it.certType, label: '总人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
                { prop: 'resultCount2' + it.certType, label: '合格人数', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
                { prop: 'resultRate' + it.certType, label: '合格率（%）', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
              ]
            })
          }
        })
      })
      this.tableHeaderList = [...this.sourceTableHeaderList, ...headArr]

      this.dataList = this.bhkCountList
      // 表格列选项初始化
      this.$nextTick(() => {
        this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
      })
    },
    //获取用工单位列表
    getCompany() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, data => {
        if (data.type !== '00') return
        const crptList = data.crptList.map(e => {
          e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
          return e
        })
        this.$refs.companySelect.setLinearDataList(crptList)
      })
    },
    // 获取检查机构列表
    getCheckUnit() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, result => {
        this.unitList = result.unitList
        this.msForm.insUnitUid = this.users.fkByUnitId.uid
        // this.eventSearch()
      })
    },
    // 公司选择
    eventCompanyConfirm() {
      const companyArr = this.$refs.companySelect.getCheckDataList()
      const ridArr = companyArr.map(item => {
        return item.rid
      })
      this.msForm.crptIdList = ridArr
    },

    // 发证类别
    simpleCodeChangeCertType() {
      this.certTypeArr = this.$refs.certTypeList && this.$refs.certTypeList.getSimpleCodeList()
      this.msForm.certTypeList = this.certTypeArr.length > 0 ? this.certTypeArr.map(it => it.codeNo) : []
    },
    currentChange(val) {
      this.currentPage = val
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      this.dataList = this.bhkCountList.slice(begin, end)
    },
    // 退出当前模块
    eventModelOut() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  }
}
</script>

<style lang="less" scoped>
.statis-employment-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
.table-box {
  flex: 1;
  height: 0;
}
.page-box {
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid #c6cfde;
}
</style>
