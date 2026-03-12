<template>
  <div class="basic-unit-index">
    <div class="basic-unit-index-toolbar">
      <action-index :layoutActionList="layoutActionList" @xz="eventOperateClick(0)" @xg="eventOperateClick(1)" :layoutList="[2]" @eventExit="eventExit" @sc="eventDelete" @dc="eventExport" @cx="eventSearch"></action-index>
    </div>
    <div class="basic-unit-index-main">
      <div class="basic-unit-index-main-aside">
        <ms-headline title="检索条件"></ms-headline>
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" style="padding-top:8px">
          <el-form-item label-width="83px" label="企业名称" prop="crptName">
            <el-input style="width:250px !important" class="ms-input" v-model="msForm.crptName" clearable placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item label-width="83px" label="社会信用代码" prop="socialCode">
            <el-input class="ms-input" style="width:250px !important" v-model="msForm.socialCode" clearable placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item label-width="83px" label="业务类型" prop="socialCode">
            <el-select multiple collapse-tags class="ms-select" style="width:250px !important" popper-class="ms-select-popper" v-model="msForm.peTypes" placeholder="请选择" clearable>
              <el-option v-for="item in peTypeList" :key="item.key" :label="item.value" :value="item.key">
                <span style="float: left">{{ item.value }}</span>
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label-width="83px" label="客户经理" prop="accountManagerUid">
            <el-select class="ms-select" style="width:250px !important" popper-class="ms-select-popper" v-model="msForm.accountManagerUid" placeholder="请选择" clearable>
              <el-option v-for="item in userInfoList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label-width="83px" label="行业分类" prop="induClas">
            <el-cascader ref="cascaderRef" class="ms-cascader" popper-class="ms-cascader-popper" :options="typeCodeLists" :props="typeProps" :clearable="true" v-model="msForm.induClas" @change="cascaderChange" filterable></el-cascader>
          </el-form-item>
          <el-form-item label-width="83px" label="所属地区" prop="crptZone12">
            <ms-cascader-area ref="msCascaderAreaRef" zoneCode12From="000000000000" zoneTypeMax="1" zoneTypeMin="4" :clearable="true" :disabled="false" placeholder="请选择" @change="eventAreaChange"></ms-cascader-area>
          </el-form-item>
          <el-form-item label-width="83px" label="上级企业" prop="upCrptId">
            <unit-index ref="companySelect" :innerWidth="250" placeholder="请选择" @eventCrptChange="eventCompanySelect"></unit-index>
          </el-form-item>
          <el-form-item label-width="83px" label="是否制单" prop="ifPrepared" style="margin-bottom:0 !important">
            <el-checkbox-group v-model="msForm.ifPrepared">
              <el-checkbox class="ms-checkbox" :label="1">已制单</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="0">未制单</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label-width="83px" label="客户单位" prop="upCrptId" style="margin-bottom:0 !important">
            <el-checkbox-group v-model="msForm.ifClientUnit">
              <el-checkbox class="ms-checkbox" :label="1">是</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="0">否</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label-width="83px" label="状态" prop="ifEnable">
            <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="null">全部</el-radio>
            <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="1">启用</el-radio>
            <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="0">停用</el-radio>
          </el-form-item>
          <div style="text-align:center">
            <el-button class="ms-button ms-button-text-icon-28 search" style="width:290px !important" @click="eventCompanySearch">
              <i class="iconfont icon_op-Search-F"></i>
              <span style="color:#000;">
                检索
              </span>
            </el-button>
          </div>
        </el-form>
      </div>
      <div class="basic-unit-index-main-section">
        <ms-headline title="检索结果"></ms-headline>
        <div class="tablebox">
          <el-table class="ms-table" ref="msTableRef" style="width: 100%;" row-key="rid" height="100%" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }" highlight-current-row @current-change="eventTableChange" @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
            <template slot="empty">
              <empty-index style="margin-top: 100px !important;" :type="2"></empty-index>
            </template>
            <el-table-column width="54" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
              <template slot-scope="scope">
                <template v-if="header.prop === 'ifClientUnit'">{{ scope.row.ifClientUnit ? '是' : '否' }}</template>
                <template v-else-if="header.prop === 'crptName'">
                  <div style="display:flex;align-items: center;">
                    {{ scope.row[header.prop] }}
                    <ms-sign style="margin-left: 10px;line-height: 16px;" v-if="!scope.row.ifPrepared" innerBgColor="#e75d55">未制单</ms-sign>
                  </div>
                </template>
                <template v-else>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
        </div>
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
    <company-info-index-2 v-if="showWindow" ref="companyInfoIndexRef" :typeCodeList="typeCodeList" :userInfoList="userInfoList" :econList="econList"></company-info-index-2>
    <delete-fail ref="deleteFailRef" :failList="errorList"></delete-fail>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import Tool from '@/views/basic/unit/js/tool.js'
import { CodeEnum } from '@/assets/js/enum.js'
import DeleteFail from '@/views/basic/unit/components/DeleteFail.vue'
import CompanyInfoIndex2 from '@/views/basic/unit/components/CompanyInfoIndex2'
export default {
  name: 'BasicUnitIndex',
  components: {
    CompanyInfoIndex2,
    DeleteFail
  },
  data() {
    return {
      api: this.$store.state.api,
      menuCode: '52371e5ecfd02116',
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      typeProps: {
        checkStrictly: true,
        expandTrigger: 'hover'
      },
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: true },
        { name: 'sc', disabled: true },
        { name: 'dc', disabled: true }
      ],
      // 列选项数组
      tableHeaderList: [
        { prop: 'crptName', label: '企业名称', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptAbb', label: '企业简称', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'socialCode', label: '社会信用代码', width: '170', minWidth: '170', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'peTypeNames', label: '业务类型', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'induClasName', label: '行业分类', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'enteScaleName', label: '企业规模', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'econTypeName', label: '经济类型', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptZoneName', label: '所属地区', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'crptAddr', label: '企业地址', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'ifClientUnit', label: '是否客户单位', headerAlign: 'center', align: 'center', resizable: true }
      ],
      msForm: {
        crptName: '',
        currentPage: 1,
        rid: '',
        socialCode: '',
        peTypes: [],
        accountManagerUid: '',
        induClas: [],
        crptZone12: '',
        upCrptId: '',
        ifClientUnit: [],
        ifPrepared: [],
        ifEnable: 1
      },
      rules: {},
      total: 0,
      pageSize: 18,
      dataList: [],
      peTypeList: [],
      userInfoList: [],
      codeTypeCodeCategory: CodeEnum.CODE_CATEGORY.key,
      selectRowList: [], //选中行
      selectRow: null,
      typeCodeList: [],
      econList: [],
      errorList: [],
      showWindow: false
    }
  },
  beforeCreate() {},
  created() {},
  watch: {
    selectRow: {
      handler(val) {
        if (!val) {
          this.layoutActionList[2].disabled = true
          return
        }
        this.layoutActionList[2].disabled = false
      },
      deep: true
    },
    selectRowList: {
      handler(list) {
        if (list.length > 0) {
          this.layoutActionList[3].disabled = false
          this.layoutActionList[4].disabled = false
        } else {
          this.layoutActionList[3].disabled = true
          this.layoutActionList[4].disabled = true
        }
        // if (list.length === 1) {
        //   this.layoutActionList[1].disabled = false
        // } else {
        //   this.layoutActionList[1].disabled = true
        // }
      },
      deep: true
    }
  },
  mounted() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    //地区信息初始化
    this.$nextTick(() => this.$refs['msCascaderAreaRef'] && this.$refs['msCascaderAreaRef'].initSearch())
    this.getUnitUserList()
    this.eventCompanySearch()
    //获取行业类别
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_CATEGORY.key, this.getTypeCodeList)
    //经济类型
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_ECON_TYPE.key, this.getEconList)
  },
  computed: {
    typeCodeLists() {
      return Tool.generateSimpleCodeOptions(this.typeCodeList)
    }
  },
  methods: {
    eventSearch() {
      this.eventCompanySearch()
    },
    //企业选中
    eventCrptChange() {
      const crpt = this.$refs.unitindex.getCrpt()
      this.msForm.rid = crpt ? crpt.rid : ''
    },
    //获取行业类别
    getTypeCodeList(res) {
      this.typeCodeList = res
    },
    //经济类型
    getEconList(val) {
      this.econList = val
    },
    //获取机构下人员列表
    getUnitUserList() {
      this.$msSystem.get(this.api + '/npe/getUserInfoListByUnitUid-1', {}, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.userInfoList = res.userInfoList
      })
    },
    //新增、修改
    eventOperateClick(type) {
      this.showWindow = true
      this.$nextTick(() => {
        //新增
        if (type) {
          this.$refs.companyInfoIndexRef.selectRow = JSON.parse(JSON.stringify(this.selectRow))
        }
        this.$refs.companyInfoIndexRef.dialogVisible = true
      })
    },
    //检索查询企业
    eventCompanySearch(clear = true) {
      if (clear) {
        this.msForm.currentPage = 1
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCrptMaintainList-1',
        {
          ...this.msForm,
          peTypes: this.msForm.peTypes.length ? this.msForm.peTypes.join(',') : null,
          ifClientUnit: this.msForm.ifClientUnit.length === 2 || this.msForm.ifClientUnit.length === 0 ? null : this.msForm.ifClientUnit[0],
          induClas: this.msForm.induClas.length ? this.msForm.induClas.join('.') : null,
          ifPrepared: this.msForm.ifPrepared.length === 2 || this.msForm.ifPrepared.length === 0 ? null : this.msForm.ifPrepared[0]
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, res.crptList, res.crptCount, clear)
          this.total = res.crptCount
          this.$refs.msTableRef.setCurrentRow()
        }
      )
    },
    //删除
    async eventDelete() {
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('是否删除？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .catch(err => err)
      if (res !== 'confirm') return

      const ridArr = this.selectRowList.map(it => it.rid)
      // let str = ridArr.length === 1 ? ridArr[0] : ridArr.join(',')
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/deleteCrpt-1', { crptIdList: ridArr }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type == '00') {
          this.$msSystem.message(res.mess, 'success')
          this.eventCompanySearch()
          if (res.errorList && res.errorList.length > 0) {
            this.errorList = JSON.parse(JSON.stringify(res.errorList))
            this.$refs.deleteFailRef.combVisible = true
          }
          return
        }
        if (res.errorList && res.errorList.length > 0) {
          this.errorList = JSON.parse(JSON.stringify(res.errorList))
          this.$refs.deleteFailRef.combVisible = true
        }
        this.$msSystem.message(res.mess, 'error')
        this.eventCompanySearch()
      })
    },
    //导出
    eventExport() {
      const ridArr = this.selectRowList.map(it => it.rid)
      this.$msSystem.postJson(this.api + '/npe/generateCrptExportUid-1', { crptIdList: ridArr }, true, true, data => {
        if (data.type == '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
          this.$msSystem.downloadUrlFile(`${time}.xls`, this.api + '/npe/getCrptExportExcel-0?uid=' + data.uid)
        }
      })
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
          peTypes: this.msForm.peTypes.length ? this.msForm.peTypes.join(',') : null,
          ifClientUnit: this.msForm.ifClientUnit.length === 2 || this.msForm.ifClientUnit.length === 0 ? null : this.msForm.ifClientUnit[0],
          ifPrepared: this.msForm.ifPrepared.length === 2 || this.msForm.ifPrepared.length === 0 ? null : this.msForm.ifPrepared[0]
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
    //当前页码改变
    currentChange(val) {
      this.msForm.currentPage = val
      this.eventCompanySearch(false)
    },
    //选中当前行
    eventTableChange(currentRow) {
      this.selectRow = currentRow
    },
    //企业选择
    eventCompanySelect() {
      const obj = this.$refs.companySelect.getCrpt()
      this.msForm.upCrptId = obj ? obj.rid : ''
    },
    //地区选中改变
    eventAreaChange() {
      const obj = this.$refs.msCascaderAreaRef.getChooseArea()
      this.msForm.crptZone12 = obj ? obj.zoneCode12 : ''
    },
    //行业类别选中
    eventSimpleCodeChange() {
      const obj = this.$refs.categoryRef.getSimpleCode()
      this.msForm.upCrptId = obj ? obj.codeLevelNo : ''
    },

    cascaderChange(val) {
      this.$refs.cascaderRef.dropDownVisible = false
      if (val.length === 0) {
        this.msForm.induClas = []
        return
      }
      this.msForm.induClas = val
    },

    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.basic-unit-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    height: 0;
    &-aside {
      width: 346px;
      border-right: 1px solid rgba(209, 214, 223, 1);
      /deep/.ms-cascader-area .ms-input {
        width: 250px !important;
      }
      /deep/ .ms-cascader {
        line-height: 28px !important;
        .el-input__inner {
          height: 28px !important;
          padding: 0 26px 0 8px !important;
          font-size: 12px !important;
          font-weight: 400 !important;
          line-height: 26px !important;
          color: #202937 !important;
          background: #fcfdff !important;
          border: 1px solid #a8b6cd !important;
          border-radius: 4px !important;
          &:hover {
            border-color: #2683eb !important;
          }
        }
        .el-input__suffix {
          right: 0 !important;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 26px !important;
          height: 28px !important;
          transform: rotate(180deg);
          .el-icon-arrow-down {
            &::before {
              font-size: 15px !important;
              color: #9caac2 !important;
              content: '' !important;
            }
          }
          .el-icon-circle-close {
            color: #9caac2 !important;
            &::before {
              // content: '' !important;
              // font-size: 15px !important;
              color: #9caac2 !important;
            }
          }
        }
        .el-input {
          width: 250px !important;
        }
      }
    }
    &-section {
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      height: 100%;
      .tablebox {
        flex: 1;
        height: 0;
        /deep/ .el-table__body tr:last-child td {
          // border-bottom: 1px solid #c6cfde !important;
        }
      }
      .pagebox {
        border-top: 1px solid rgba(209, 214, 223, 1);
      }
    }
  }
}
</style>
<style lang="less">
.ms-cascader-popper {
  .el-radio {
    position: absolute;
    z-index: 10;
    width: 100%;
    height: 100%;
  }
  .el-radio__input {
    visibility: hidden; //隐藏单选框，不隐藏就不用设置
  }
  .in-checked-path {
    span {
      color: #3953b3 !important;
    }
  }
  .el-cascader-node,
  .el-cascader__suggestion-item,
  .el-cascader__empty-text {
    height: 28px !important;
    padding: 0 8px !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    line-height: 28px !important;
    color: #202937 !important;
  }
}
</style>
