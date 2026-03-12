<template>
  <div class="basic-unit-index">
    <div class="basic-unit-index-toolbar">
      <action-index :layoutActionList="layoutActionList" @xz="eventOperateClick(0)" @xg="eventOperateClick(1)" :layoutList="[2]" @eventExit="eventExit" @sc="eventDelete" @cx="eventSearch"></action-index>
    </div>
    <div class="basic-unit-index-main">
      <div class="basic-unit-index-main-aside">
        <ms-headline title="检索条件"></ms-headline>
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" style="padding-top:8px">
          <el-form-item label-width="83px" label="企业名称" prop="crptName">
            <el-input style="width:250px !important" class="ms-input" v-model="msForm.crptName" clearable placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item label-width="83px" label="协议年份">
            <div style="display:flex;align-items:center;justify-content:space-between;width:250px ">
              <span><el-date-picker class="ms-date-picker" style="width: 115px!important;" popper-class="ms-date-picker-popper" v-model="msForm.searchBeginYear" format="yyyy" value-format="yyyy" type="year" placement="bottom-start" placeholder="" clearable></el-date-picker></span>
              <div class="whiffletree"></div>
              <span><el-date-picker class="ms-date-picker" style="width: 115px!important;" popper-class="ms-date-picker-popper" v-model="msForm.searchEndYear" format="yyyy" value-format="yyyy" type="year" placement="bottom-start" placeholder="" clearable></el-date-picker></span>
            </div>
          </el-form-item>
          <el-form-item label-width="83px" label="所属地区" prop="zoneCode12">
            <ms-cascader-area ref="msCascaderAreaRef" zoneCode12From="000000000000" zoneTypeMax="1" zoneTypeMin="4" :clearable="true" :disabled="false" placeholder="请选择" @change="eventAreaChange"></ms-cascader-area>
          </el-form-item>
          <el-form-item label-width="83px" label="客户经理" prop="accountManagerUid">
            <el-select class="ms-select" style="width:250px !important" popper-class="ms-select-popper" v-model="msForm.accountManagerUid" placeholder="请选择" clearable @change="accountManagerChange" filterable>
              <el-option v-for="item in userInfoList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label-width="83px" label="维护状态" prop="ifMaintained">
            <el-checkbox-group v-model="msForm.ifMaintained">
              <el-checkbox class="ms-checkbox" :label="1">已维护</el-checkbox>
              <el-checkbox class="ms-checkbox" :label="0">待维护</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label-width="83px" label="状态" prop="state">
            <el-radio class="ms-radio" v-model="msForm.state" :label="1">全部</el-radio>
            <el-radio class="ms-radio" v-model="msForm.state" :label="3">生效中</el-radio>
            <el-radio class="ms-radio" v-model="msForm.state" :label="4">已到期</el-radio>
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
                <template v-if="header.prop === 'xyFjPath' || header.prop === 'jcReportPath'">
                  <div class="preview" style="text-align:center" v-if="scope.row[header.prop]"><span @click="preview(scope.row[header.prop])">预览</span></div>
                </template>
                <template v-else-if="header.prop === 'crptName'">
                  <div style="display:flex;align-items: center;">
                    {{ scope.row[header.prop] }}
                    <ms-sign style="margin-left: 10px;line-height: 16px;" v-if="!scope.row.ifMaintained" innerBgColor="#e75d55">待维护</ms-sign>
                  </div>
                </template>
                <template v-else-if="header.prop === 'state'">
                  {{ stateName(scope.row.state) }}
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
    <company-info-index v-if="showWindow" :ifEntagree="ifEntagree" ref="companyInfoIndexRef" :form="selectRow" @update="eventCompanySearch"></company-info-index>
    <pdf-printer ref="printer" uid="" @closedialog="closedialog" :showleft="false" :showHead="false"></pdf-printer>
  </div>
</template>
<script>
import Tools from '@/assets/js/tools.js'
import Tool from '@/views/layout/trust/js/tool.js'
import { CodeEnum } from '@/assets/js/enum.js'
import CompanyInfoIndex from '@/views/layout/trust/components/CompanyInfoIndex'
export default {
  name: 'BasicUnitIndex',
  components: {
    CompanyInfoIndex
    // DeleteFail
  },
  data() {
    return {
      api: this.$store.state.api,
      menuCode: '0085f797be259c2d',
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
        { name: 'sc', disabled: true }
      ],
      selectRow: {},
      // 删除
      errorList: [],
      // 列选项数组
      tableHeaderList: [
        { prop: 'xyYear', label: '协议年份', width: '80', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'crptName', label: '企业名称', width: '200', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'socialCode', label: '社会信用代码', width: '170', minWidth: '170', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'state', label: '状态', width: '80', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'zoneName', label: '所属地区', width: '300', minWidth: '300', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'accountManager', width: '120', minWidth: '200', label: '客户经理', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'xyFjPath', label: '协议附件', width: '80', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'jcReportPath', label: '检测报告', width: '80', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true }
      ],
      userInfoList: [],
      msForm: {
        crptName: null,
        currentPage: 1,
        zoneCode12: null,
        state: 1,
        accountManagerUid: null,
        searchBeginYear: null,
        searchEndYear: null,
        ifMaintained: []
      },
      rules: {},
      total: 0,
      pageSize: 18,
      dataList: [],
      peTypeList: [],
      codeTypeCodeCategory: CodeEnum.CODE_CATEGORY.key,
      selectRowList: [], //选中行
      showWindow: false,
      ifEntagree: false
    }
  },
  beforeCreate() {},
  created() {
    this.init()
  },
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
        if (list.length == 1) {
          this.layoutActionList[3].disabled = false
        } else if (list.length > 1) {
          this.layoutActionList[3].disabled = false
        } else {
          this.layoutActionList[3].disabled = true
        }
      },
      deep: true
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    //地区信息初始化
    this.$nextTick(() => this.$refs['msCascaderAreaRef'] && this.$refs['msCascaderAreaRef'].initSearch())
    this.getUnitUserList()
    this.eventCompanySearch()
    this.$msApiCache.parameterCacheValue(this, 'IF_ENTAGREE_MODIFY_BYSELF', value => {
      this.ifEntagree = value == 1 ? true : false
    })
    //获取同行业类别
    // this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_CATEGORY.key, this.getTypeCodeList)
  },
  computed: {
    typeCodeLists() {
      return Tool.generateSimpleCodeOptions(this.typeCodeList)
    }
  },
  methods: {
    stateName(state) {
      let name = ''
      if (state == 1) {
        name = '全部'
      } else if (state == 2) {
        name = '未生效'
      } else if (state == 3) {
        name = '已生效'
      } else if (state == 4) {
        name = '已到期'
      } else {
        name = ''
      }
      return name
    },
    // 关闭打印弹窗触发
    closedialog() {},
    preview(path) {
      this.$refs.printer.showpreview({
        dataList: [
          {
            filepath: path
          }
        ]
      })
    },
    eventSearch() {
      this.eventCompanySearch()
    },
    //企业选中方法
    eventCrptChange() {
      const crpt = this.$refs.unitindex.getCrpt()
      this.msForm.rid = crpt ? crpt.rid : ''
    },
    //获取机构下人员列表
    getUnitUserList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getUserInfoListByUnitUid-1', {}, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.userInfoList = res.userInfoList
      })
    },
    //新增、修改
    eventOperateClick(type) {
      this.showWindow = true
      this.$nextTick(() => {
        this.$refs.companyInfoIndexRef.dialogVisible = true
      })
      // 新增
      if (!type) return
      // 修改
      this.$nextTick(() => {
        this.$refs.companyInfoIndexRef.selectRow = this.selectRow
      })
    },
    //检索查询企业
    eventCompanySearch(clear = true) {
      if (clear) {
        this.msForm.currentPage = 1
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCrptentagreeList-1',
        {
          ...this.msForm,
          ifMaintained: this.msForm.ifMaintained.length === 2 || this.msForm.ifMaintained.length === 0 ? null : this.msForm.ifMaintained[0]
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, res.crptentagreeList, res.crptentagreeCount, clear)
          this.total = res.crptentagreeCount
          this.$refs.msTableRef.setCurrentRow()
        }
      )
    },
    //客户经理改变
    accountManagerChange(val) {
      if (!val) return
      const obj = this.userInfoList.find(it => it.uid === val)
      this.msForm.accountManager = obj.userName
    },
    //删除方法
    async eventDelete() {
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('是否删除？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .catch(err => err)
      if (res !== 'confirm') return
      const params = []
      this.selectRowList.forEach(item => {
        params.push({
          rid: item.rid,
          fkByCrptconinfoId: {
            rid: item.fkByCrptconinfoId.rid
          }
        })
      })
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/deleteCrptentagree-1', { delCrptentagreeList: params }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type == '00') {
          this.$msSystem.message(res.mess, 'success')
          this.dataList.forEach(item => {
            this.checkboxChange(item, false)
          })
          this.selectRowList = []
          this.eventCompanySearch()
          if (res.errorList && res.errorList.length > 0) {
            this.errorList = JSON.parse(JSON.stringify(res.errorList))
            this.$refs.deleteFailRef.combVisible = true
          }
          return
        }
        this.$msSystem.message(res.mess, 'error')
        this.eventCompanySearch()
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
        this.api + '/npe/getCrptentagreeList-1',
        {
          ...this.msForm,
          ifMaintained: this.msForm.ifMaintained.length === 2 || this.msForm.ifMaintained.length === 0 ? null : this.msForm.ifMaintained[0]
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, res.crptentagreeList)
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
      this.msForm.zoneCode12 = obj ? obj.zoneCode12 : ''
    },
    //行业类别选中
    eventSimpleCodeChange() {
      const obj = this.$refs.categoryRef.getSimpleCode()
      this.msForm.upCrptId = obj ? obj.codeLevelNo : ''
    },
    //初始化地区
    init() {
      this.$set(this.msForm, 'searchBeginYear', this.$msSystem.formatDate(Date.now(), 'YYYY'))
    },
    // 退出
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
<style scoped lang="less">
.whiffletree {
  width: 8px;
  height: 0.8px;
  background-color: rgb(32, 41, 55);
}
.preview {
  color: #409eff;
  & > span {
    cursor: pointer;
  }
}
</style>
