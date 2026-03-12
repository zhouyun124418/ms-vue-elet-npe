<template>
  <div class="notice-management-synthetic-index">
    <div class="notice-management-synthetic-index-search">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" submit.native.prevent>
        <el-form-item label-width="70px" label="体检编号" prop="bhkCode">
          <el-input style="width: 256px !important" class="ms-input" v-model.trim="msForm.bhkCode" placeholder="" maxlength="50" clearable @keyup.enter.native="getNoticeBhkList()"></el-input>
        </el-form-item>
        <el-form-item label-width="70px" label="体检类型" prop="peType">
          <select-medical-type-index ref="peTypeRef" v-model="msForm.peType"></select-medical-type-index>
        </el-form-item>
        <!-- <el-form-item label-width="70px" label="企业名称" prop="crptId">
          <unit-index ref="crptRef" @eventCrptChange="eventCrptChange" :inner-width="256"></unit-index>
        </el-form-item> -->
        <el-form-item label-width="70px" label="用人单位">
          <export-company-index :innerWidth="256" ref="crptRef" @eventConfirm="eventCrptChange" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
        </el-form-item>
        <el-form-item label-width="70px" label="用工单位">
          <export-company-index :innerWidth="256" ref="workCrptIdRef" @eventConfirm="eventWorkChange" placeholder="请选择" :ifStrictly="true" clearable></export-company-index>
        </el-form-item>
        <el-form-item label-width="70px" label="体检套餐" prop="bhkschIdList">
          <!-- <ms-complex ref="complexTcRef" dataPyxNameFiled="pyxName" dataNameFiled="progName" dataCodeFiled="currentRid" dataUpCodeFiled="upRid" innerWidth="256" :ifCanSelectAll="true" :ifStrictly="false" @eventConfirm="getCheckTcDataList"></ms-complex> -->
          <HealthPackageChooseIndex :innerWidth="256" :crptIdList="crptIdList" @eventConfirm="chooseHealthPackage"></HealthPackageChooseIndex>
        </el-form-item>
        <!-- <el-form-item label-width="70px" label="部门">
          <organ-index ref="organSelect" :innerWidth="256" @eventInputContentChange="organChange" placeholder="请选择"></organ-index>
        </el-form-item> -->
        <el-form-item label-width="70px" label="部门">
          <el-input style="width: 256px !important" class="ms-input" v-model="msForm.orgName" placeholder="请输入" clearable></el-input>
        </el-form-item>
        <el-form-item label-width="70px" label="登记日期">
          <select-medical-date-index v-model="msForm.rcdDateArr"></select-medical-date-index>
        </el-form-item>
        <el-form-item label-width="70px" label="在岗状态" v-if="msForm.peType === 3">
          <wrksta-index ref="wrkstaRef" @eventWrkstaChange="eventWrkstaChange" :inner-width="256"></wrksta-index>
        </el-form-item>
        <el-form-item label-width="70px" label="备注">
          <el-input style="width: 256px !important" class="ms-input" v-model="msForm.rmk" placeholder="请输入" clearable></el-input>
        </el-form-item>
      </el-form>
      <div class="ms-assembly notice-management-synthetic-index-search-button">
        <el-button class="ms-button ms-button-operation-32" @click="getNoticeBhkList()">
          <i class="el-icon-search"></i>
          检索
        </el-button>
      </div>
    </div>
    <div class="notice-management-synthetic-index-table" :style="tableHeight">
      <el-table class="ms-table query-table" style="width: 100% !important;" height="calc(100% - 32px)" row-key="rid" :data="noticeBhkList" border stripe>
        <template slot="empty">
          <empty-index style="margin-top: 50px !important;" :type="1"></empty-index>
        </template>
        <el-table-column width="45" align="center" :resizable="false" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column prop="bhkCode" width="150" header-align="center" align="center" label="体检编号" show-overflow-tooltip :resizable="false"></el-table-column>
        <el-table-column prop="personName" header-align="center" align="center" label="人员姓名" show-overflow-tooltip :resizable="false"></el-table-column>
      </el-table>
      <el-pagination class="ms-pagination" @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="5" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
        <span>共 {{ total }} 条</span>
        <!--   -->
      </el-pagination>
    </div>
  </div>
</template>

<script>
import Tool from '../js/tool'
export default {
  name: 'NoticeManagementSyntheticIndex',
  components: {},
  props: {
    boxTabHeight: {
      type: Number,
      value: 0
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      msForm: {
        bhkCode: '',
        peType: null,
        // crptId: '',
        perCrptIds: '',
        workCrptIds: '',
        workState: '',
        bhkschIdList: [],
        rcdDateArr: {
          dateStart: '',
          dateEnd: ''
        },
        orgName: '',
        rmk: ''
      },
      ginsengInfo: {
        peType: null,
        perCrptIds: '',
        workState: ''
      },
      checked: [],
      checkList: [],
      allNoticeRids: [],
      noticeBhkList: [],
      searchHeight: 0,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      pageSize: 30,
      currentPage: 1,
      total: 0,
      size: 200,
      chgdhxDetail: {
        checkList: [],
        chgList: [],
        payCostUnitList: []
      },
      crptIdList: [] //用人单位&用工单位，用于套餐查询
    }
  },
  created() {},
  watch: {
    checkList(newValue) {
      if (!newValue.length) {
        this.chgdhxDetail.chgList = []
        this.chgdhxDetail.payCostUnitList = []
        this.$emit('selectCheckList', this.chgdhxDetail)
        return
      } else {
        // 列表全选查询
        Tool.noticeBhkListInfo(this)
      }
    },
    'msForm.peType'(newValue) {
      if (newValue !== 3) {
        this.msForm.workState = ''
        this.ginsengInfo.workState = ''
      }
      this.ginsengInfo.peType = newValue
    },
    'msForm.workState'(newValue) {
      this.ginsengInfo.workState = newValue
    }
  },
  computed: {
    searchIconSvg() {
      return `background: url(${require('@/assets/ico/ic_cz-search.svg')}) center center no-repeat`
    },
    tableHeight() {
      return `height: calc(100% - ${this.searchHeight + this.boxTabHeight + 1}px )`
    }
  },
  mounted() {
    // 获取操作栏宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('notice-management-synthetic-index-search'), (offsetWidth, offsetHeight) => (this.searchHeight = offsetHeight))
    Tool.searchNoticeBhkList(this, 1, true)
  },
  activated() {
    // Tool.searchNoticeBhkList(this, 1, true)
  },
  methods: {
    //选择体检套餐点击确认回调事件
    chooseHealthPackage(checkData) {
      this.msForm.bhkschIdList = checkData.map(i => i.rid)
    },
    organChange() {
      this.msForm.orgName = this.$refs.organSelect.getInput()
    },
    // 用人单位选择
    eventCrptChange() {
      const list = this.$refs.crptRef.getCheckDataList()
      this.msForm.perCrptIds = (list && list.map(e => e.rid).join(',')) || ''
      this.ginsengInfo.perCrptIds = this.msForm.perCrptIds
      this.msForm.orgName = ''
      this.mergeCompany()
    },
    //用工单位改变
    eventWorkChange() {
      const list = this.$refs.workCrptIdRef.getCheckDataList() || []
      this.msForm.workCrptIds = (list && list.map(it => it.rid).join(',')) || ''
      this.ginsengInfo.perCrptIds = this.msForm.workCrptIds
      this.mergeCompany()
    },
    mergeCompany() {
      let perCrptIdList = []
      let workCrptIdList = []
      if (this.msForm.perCrptIds) {
        perCrptIdList = this.msForm.perCrptIds.split(',')
      }
      if (this.msForm.workCrptIds) {
        workCrptIdList = this.msForm.workCrptIds.split(',')
      }
      this.crptIdList = perCrptIdList.concat(workCrptIdList)
    },
    //获取所选企业的套餐
    getCommonBhkschList() {
      this.$msSystem.postJson(
        this.api + '/npe/getBhkschTreeList-1',
        { crptIdList: this.msForm.workCrptIds ? this.msForm.workCrptIds.split(',') : this.msForm.perCrptIds ? this.msForm.perCrptIds.split(',') : [] },
        true,
        true,
        datax => {
          //处理数据，扁平化树形数据来符合组件要求
          const data = datax.bhkschList.map(item => {
            item.upRid = 'up' + item.rid
            item.currentRid = 'up' + item.rid
            item.progName = item.name
            if (item.subBhkschList) {
              item.subBhkschList.forEach(item2 => {
                item2.upRid = item.currentRid
                item2.currentRid = item2.rid
              })
            }
            return item
          })

          const result = []
          data.forEach(item => {
            result.push({
              name: item.name,
              title: item.title,
              rid: item.rid,
              pyxName: item.pyxName,
              progName: item.progName,
              upRid: item.upRid,
              currentRid: item.currentRid,
              isOut: true
            })
            if (item.subBhkschList) {
              item.subBhkschList.forEach(item2 => {
                result.push(item2)
              })
            }
          })
          this.$refs.complexTcRef?.setLinearDataList(result)
        },
        this.error
      )
    },
    //体检套餐选择事件
    getCheckTcDataList() {
      const list = this.$refs.complexTcRef.getCheckDataList()
      this.msForm.bhkschIdList = list.map(item => item.rid)
    },
    // 在岗状态回调
    eventWrkstaChange() {
      const wrksta = this.$refs.wrkstaRef.getWrksta()
      this.msForm.workState = wrksta ? wrksta.wrkstaCode : ''
    },
    // 列表查询
    getNoticeBhkList() {
      this.currentPage = 1
      Tool.searchNoticeBhkList(this, 1, true)
    },
    // 设置头部checkbox是否显示
    setShow(flag) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setShow(flag)
    },
    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      Tool.getCheckDataList(this)
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.noticeBhkList, checkType)
      Tool.getCheckDataList(this)
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      Tool.noticeBhkList(this)
    },
    // 分页
    getCurrentPageData(currentPage) {
      Tool.searchNoticeBhkList(this, currentPage, false)
    },
    // 清空
    clear() {
      this.checked = []
      this.checkList = []
      this.noticeBhkList = []
      this.$set(this.msForm, 'bhkCode', '')
      // this.$set(this.msForm, 'crptId', '')
      this.$set(this.msForm, 'perCrptIds', '')
      this.$set(this.msForm, 'workCrptIds', '')
      this.$refs.crptRef.setEchoCrptId('')
      this.$set(this.msForm, 'orgName', '')
      this.$refs['organSelect'].setInput('')
      this.$set(this.msForm, 'bhkschIdList', [])
      this.$refs.planRef.setPackageRid([])
      this.$set(this.msForm, 'peType', null)
      this.$refs.peTypeRef.setPeType(null)
      this.$set(this.msForm, 'workState', '')
      this.$refs.wrkstaRef && this.$refs.wrkstaRef.setEchoWrkstaCode('')
      this.$set(this.msForm, 'rmk', '')
      this.msForm.rcdDateArr.dateStart = ''
      this.msForm.rcdDateArr.dateEnd = ''
      this.$nextTick(() => {
        Tool.searchNoticeBhkList(this, 1, true)
      })
    }
  }
}
</script>

<style lang="less" scoped>
.notice-management-synthetic-index {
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

<style lang="less">
.uncheck-table .el-table__header-wrapper {
  display: none;
}
</style>
