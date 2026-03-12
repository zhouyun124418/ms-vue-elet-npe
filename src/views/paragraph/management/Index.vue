<template>
  <!-- 到款管理 -->
  <div class="management-index">
    <action-index :layoutActionList="layoutActionList" @cx="search(1)" @tj="submit" @chex="revoke" @bc="save" @dc="exp" @eventExit="eventExit" :layoutList="layoutList"></action-index>
    <div class="finance-charges-box-tab">
      <div class="finance-charges-box-tab-li" :class="{ active: tab === 1 }" @click="tabFul(1)">体检收费</div>
      <div class="finance-charges-box-tab-li" :class="{ active: tab === 2 }" @click="tabFul(2)">储值收费</div>
    </div>
    <div class="management-content">
      <!-- 检索条件 -->
      <div class="management-content-search">
        <div class="management-content-search-box">
          <el-form class="ms-form" ref="msForm" label-width="64px" label-position="right" :model="msForm" :inline="true">
            <ms-headline title="检索条件"></ms-headline>
            <div style="display:flex;flex-direction:column;margin-top:8px;">
              <el-form-item label="收费日期">
                <ms-date-range ref="chgDate"></ms-date-range>
              </el-form-item>
              <el-form-item label="到款日期">
                <ms-date-range ref="arrivalDate"></ms-date-range>
              </el-form-item>
              <el-form-item label="企业名称" prop="payTitleLike">
                <div class="management-content-search-box-item">
                  <unit-input-index ref="payTitleLike" :innerWidth="256"></unit-input-index>
                </div>
              </el-form-item>

              <el-form-item label="发票号码">
                <div class="management-content-search-box-item">
                  <el-input class="ms-input " v-model="msForm.chgNo" placeholder="" clearable></el-input>
                </div>
              </el-form-item>

              <el-form-item label="状态">
                <el-radio-group v-model="msForm.ifArrival">
                  <el-radio class="ms-radio" :label="false">未到款</el-radio>
                  <el-radio class="ms-radio" :label="true">已到款</el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item>
                <div class="management-content-search-box-item search-button">
                  <el-button class="ms-button ms-button-text-icon-28 search" @click="search(1)">
                    <i class="iconfont icon_op-Search-F"></i>
                    <span style="color:#000;">
                      检索
                    </span>
                  </el-button>
                </div>
              </el-form-item>
            </div>
          </el-form>
        </div>
      </div>
      <!-- 到款信息 -->
      <div class="management-content-table">
        <ms-headline title="检索结果"></ms-headline>
        <div class="tablebox">
          <div>
            <el-form class="ms-form" ref="tbForm" :model="tbForm" style="height:100%;">
              <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :key="key" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" :row-style="{ height: '36px' }" highlight-current-row>
                <template slot="empty">
                  <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                </template>
                <!-- 'rid'，集合中的唯一字段名称，默认rid -->
                <!-- 'checked'，集合中表示选中的字段名称，默认checked -->
                <el-table-column label="操作" width="48" header-align="center" align="center" :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'rid', 'checked', { eventCheckboxChange, eventAllDataList })" :resizable="false">
                  <template slot-scope="scope">
                    <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope.row, scope.row.checked)"></el-checkbox>
                  </template>
                </el-table-column>
                <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <template v-if="header.prop === 'chgTime'">{{ scope.row.chgTime && scope.row.chgTime.substring(0, 10) }}</template>
                    <template v-else-if="header.prop === 'ifArrival'">{{ scope.row.ifArrival ? '已到款' : '未到款' }}</template>
                    <template v-else-if="header.prop === 'arrivalTime'">
                      <el-form-item
                        :prop="'dataList.' + scope.$index + '.arrivalTime'"
                        :rules="[
                          {
                            validator: validatorArrivalTime(scope.row),
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <el-date-picker v-if="!scope.row.ifArrival && scope.row.checked" class="ms-date-picker" :ref="'datepicker' + scope.row.userNo" popper-class="ms-date-picker-popper" v-model="scope.row.arrivalTime" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" style="width:110px!important;" @input="timeDetailClick(scope)" clearable></el-date-picker>
                        <span v-else style="font-size: 12px;">{{ scope.row.arrivalTime && scope.row.arrivalTime.substring(0, 10) }}</span>
                      </el-form-item>
                    </template>
                    <template v-else-if="header.prop === 'arrivalRmk'">
                      <el-input v-if="!scope.row.ifArrival && scope.row.checked" class="ms-input" style="width:181px!important;" v-model="scope.row.arrivalRmk" placeholder="" @input="inputChange(scope.row)" clearable></el-input>
                      <span v-else style="padding-left:8px;">{{ scope.row.arrivalRmk }}</span>
                    </template>
                    <template v-else-if="header.prop === 'arrivalPer'">
                      {{ !scope.row.ifArrival ? '' : scope.row.arrivalPer }}
                    </template>
                    <template v-else>{{ scope.row[header.prop] }}</template>
                  </template>
                </el-table-column>
              </el-table>
              <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
            </el-form>
          </div>
        </div>
        <!-- 分页 -->
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
      <!-- 批量处理弹窗 -->
      <el-dialog class="dialog" custom-class="ms-dialog" :title="'批量' + title" width="530px" :visible.sync="itemVisible" :close-on-click-modal="false">
        <div class="batch-submit-waiting">
          <div>
            <img v-if="progressType == 0" src="@/assets/images/dept_exam/img_waiting.svg" width="100" height="100" />
            <img v-if="progressType == 1" src="@/assets/images/dept_exam/img_finish.svg" width="50" height="50" />
          </div>
          <div v-if="progressType == 0">处理中 ({{ 1 }}/{{ checkedArr.length }}) …</div>
          <div v-if="progressType == 1">批量{{ title }}成功 ({{ checkedLength }}/{{ checkedLength }})</div>
          <div>
            <el-progress :percentage="percentage" :stroke-width="10" :show-text="false"></el-progress>
            <el-button v-if="progressType == 1" class="ms-button ms-button-secondary-28" @click="closeBatchSubmitDialog">关闭</el-button>
          </div>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ParagraphManagementIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      checkboxRef: 'checkboxRef_' + this.$msSystem.uuid(),
      menuCode: '11aae34d5e8c403a',
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'dc', disabled: true, btncode: 'dedd5b9c73c702b7' }
      ],
      isIndeterminate: false,
      msForm: {
        chgDateStart: '',
        chgDateEnd: '',
        arrivalDateStart: '',
        arrivalDateEnd: '',
        payTitleLike: '',
        chgNo: '',
        ifArrival: false
      },
      key: '',
      tbForm: {},
      rules: {
        payTitleLike: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入报告编号')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      layoutList: [2],
      dataList: [],
      sourceData: '',
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'chgTime', label: '收费日期', width: '140', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'payTitle', label: '缴费单位', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'ifArrival', label: '状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgNo', label: '发票号码', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'chgAmo', label: '金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'arrivalTime', label: '到款日期', width: '140', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'arrivalRmk', label: '到款备注', width: '210', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'arrivalPer', label: '到款登记人', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true }
      ],
      rightAllChecked: false,
      indeterminate: false,
      currentPage: 1,
      pageSize: 18,
      total: 0,
      checkedArr: [], //选中的行
      itemVisible: false,
      progressType: 0,
      percentage: 0,
      checkedLength: 0,
      title: '',
      tab: 1
    }
  },
  computed: {},
  watch: {
    checkedArr: {
      handler(newValue) {
        if (newValue.length > 0) {
          if (this.msForm.ifArrival) {
            this.layoutActionList = [
              { name: 'cx', disabled: false },
              { name: 'tj', disabled: true },
              { name: 'chex', disabled: false },
              { name: 'bc', disabled: true },
              { name: 'dc', disabled: false, btncode: 'dedd5b9c73c702b7' }
            ]
          } else {
            this.layoutActionList = [
              { name: 'cx', disabled: false },
              { name: 'tj', disabled: false },
              { name: 'chex', disabled: true },
              { name: 'bc', disabled: false },
              { name: 'dc', disabled: false, btncode: 'dedd5b9c73c702b7' }
            ]
          }
        } else {
          this.layoutActionList = [
            { name: 'cx', disabled: false },
            { name: 'tj', disabled: true },
            { name: 'chex', disabled: true },
            { name: 'bc', disabled: true },
            { name: 'dc', disabled: true, btncode: 'dedd5b9c73c702b7' }
          ]
        }
      }
    }
  },
  methods: {
    tabFul(val) {
      if (this.tab === val) {
        return
      }
      this.tab = val
      this.msForm = {
        chgDateStart: '',
        chgDateEnd: '',
        arrivalDateStart: '',
        arrivalDateEnd: '',
        payTitleLike: '',
        chgNo: '',
        ifArrival: false
      }
      this.$refs.chgDate.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss'))
      this.search(1)
    },
    // 检索
    search(clear = true) {
      this.currentPage = 1
      this.msForm.chgDateStart = this.$refs.chgDate.getDateStart()
      this.msForm.chgDateEnd = this.$refs.chgDate.getDateEnd()
      this.msForm.arrivalDateStart = this.$refs.arrivalDate.getDateStart()
      this.msForm.arrivalDateEnd = this.$refs.arrivalDate.getDateEnd()
      this.msForm.payTitleLike = this.$refs.payTitleLike.getInput()
      this.layoutActionList = [
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'dc', disabled: true, btncode: 'dedd5b9c73c702b7' }
      ]
      // this.key = this.$msSystem.uuid()
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.get(this.api + '/npe/getChgList-1', { ...this.msForm, currentPage: this.currentPage, arrivalType: this.tab }, true, true, this.getTableList, this.onError, { clear })
        }
      })
    },
    // 获取table数据
    getTableList(data, clear) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type === '00') {
        this.total = data.chgCount
        this.pageSize = data.pageSize
        this.tbForm = {
          dataList: data.chgList
        }
        this.dataList = data.chgList
        this.dataList.forEach(obj => {
          this.$set(obj, 'checked', false)
          this.$set(obj, 'arrivalTime', obj.arrivalTime)
          this.$set(obj, 'arrivalRmk', obj.arrivalRmk)
          this.$set(obj, 'oldarrivalTime', obj.arrivalTime)
          this.$set(obj, 'oldarrivalRmk', obj.arrivalRmk)
        })
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.tableDataList, data.bebhkList, data.bebhkCount, clear)
        this.sourceData = this.getSourceData()
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    getSourceData() {
      const arr = this.dataList.map(item => {
        return {
          arrivalTime: item.arrivalTime,
          arrivalRmk: item.arrivalRmk
        }
      })
      return this.$msSm.md5(JSON.stringify(arr))
    },
    // 提交
    submit() {
      this.$refs.tbForm.validate(val => {
        if (val) {
          this.itemVisible = true
          this.progressType = 0
          this.title = '提交'
          this.submitRevokeSave(1)
        } else {
          // this.$msSystem.message('请输入到款时间', 'error')
        }
      })
    },
    // 撤销
    revoke() {
      this.itemVisible = true
      this.progressType = 0
      this.title = '撤销'
      this.submitRevokeSave(3)
    },
    // 保存
    save() {
      this.submitRevokeSave(2)
      this.layoutActionList[2].disabled = false
    },
    submitRevokeSave(modifyType) {
      //设置参数
      const params = this.checkedArr.map(item => {
        return {
          rid: item.rid,
          arrivalTime: item.arrivalTime,
          arrivalRmk: item.arrivalRmk
        }
      })
      this.$msSystem.postJson(
        this.api + '/npe/chgArrivalModify-1',
        { chgList: params, modifyType, arrivalType: this.tab },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.progressType = 1
            this.percentage = 100
            this.checkedLength = this.checkedArr.length
            this.search(1)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.onError
      )
    },
    //导出
    exp() {
      //获取导出UID
      const ridList = []
      this.checkedArr.forEach(obj => {
        ridList.push(obj.rid)
      })
      this.$msSystem.get(
        this.api + '/npe/getChgExportUid-1',
        { ridList: ridList.join(','), arrivalType: this.tab },
        true,
        true,
        data => {
          if (data.type === '00') {
            // 导出文件
            const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
            this.$msSystem.downloadUrlFile(`到款管理${time}.xls`, this.api + '/npe/getChgExport-0?uid=' + data.uid)
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.onError
      )
    },

    eventExit() {
      const str = this.getSourceData()
      if (str !== this.sourceData) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    //点击行
    rowclick(row) {},
    timeDetailClick(scope) {
      if (scope.row.checked) {
        this.checkedArr.forEach(obj => {
          if (obj.rid == scope.row.rid) {
            obj.arrivalTime = scope.row.arrivalTime
          }
        })
      }
      this.$nextTick(() => {})
    },
    inputChange(row) {
      if (row.checked) {
        this.checkedArr.forEach(obj => {
          if (obj.rid == row.rid) {
            obj.arrivalRmk = row.arrivalRmk
          }
        })
      }
    },
    validatorArrivalTime(row) {
      return (rule, value, callback) => {
        if (row.checked && !value) {
          return callback(new Error('请选择到款时间'))
        }
        return callback()
      }
    },

    // 行checkbox点击改变选中事件
    checkboxChange(row, checked) {
      if (!checked) {
        row.arrivalTime = row.oldarrivalTime || ''
        row.arrivalRmk = row.oldarrivalRmk || ''
      }
      this.validatorArrivalTime(row)
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setRowCheckboxChange(row, checked)
      this.getCheckDataList()
      if (this.checkedArr.length == this.dataList.length) {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, 2)
      }
    },
    // 头部checkbox点击改变选中事件
    eventCheckboxChange(checkType) {
      this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setHeadCheckboxChange(this.total, this.dataList, checkType)
      this.getCheckDataList()
    },
    // 全选查询全部数据集合事件
    eventAllDataList() {
      this.searchAllTableList()
    },
    // 获取指定页码的数据集合
    currentChange(currentPage) {
      this.currentPage = currentPage
      this.searchTableList(currentPage, false)
    },
    // clear表示是否重新查询
    searchTableList(currentPage, clear) {
      this.$store.commit('ROUTER_LOADING', true)
      this.currentPage = currentPage
      this.$msSystem.get(this.api + '/npe/getChgList-1', { ...this.msForm, currentPage: this.currentPage, arrivalType: this.tab }, true, true, this.searchTableListSuccess, this.error, { clear })
    },
    searchTableListSuccess(data, { clear }) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setDataList(this.dataList, data.chgList, data.tableCount, clear)
        this.pageSize = data.pageSize
        this.total = data.chgCount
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
      this.$msSystem.get(this.api + '/npe/getChgList-1', { ...this.msForm, arrivalType: this.tab }, true, true, this.searchAllTableListSuccess, this.error)
    },
    searchAllTableListSuccess(data) {
      if (data.type === '00') {
        this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].setAllDataList(this.dataList, data.chgList)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 获取选中数据集合
    getCheckDataList() {
      this.checkedArr = this.$refs[this.checkboxRef] && this.$refs[this.checkboxRef].getCheckDataList()
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    closeBatchSubmitDialog() {
      this.itemVisible = false
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    this.$refs.chgDate.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD HH:mm:ss'))
    this.search(1)
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  }
}
</script>

<style lang="less" scoped>
.management-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .finance-charges-box-tab {
    display: flex;
    align-items: center;
    height: 30px;
    background: linear-gradient(180deg, #fff, #f2f7f9);
    box-shadow: 0 4px 13px -9px #c2d0df, 0 0 0 0 #c6cfde inset, 0 -1px 0 0 #c6cfde inset;
    &-li {
      width: 88px;
      height: 30px;
      font-size: 12px;
      line-height: 30px;
      text-align: center;
      cursor: pointer;
      background: #eef2f7;
      border-right: 1px solid #c6cfde;
      border-bottom: 1px solid #c6cfde;
    }
    .active {
      font-weight: 600;
      color: #3953b3;
      background: linear-gradient(180deg, #fff, #f2f7f9);
    }
  }
  .management-content {
    display: flex;
    flex: 1;
    &-search {
      width: 334px;
      &-box {
        width: 334px;
        height: 100%;
        border-right: 4px solid #d1d6df;
        &-item {
          /deep/.el-input {
            width: 256px !important;
          }
        }
        .search-button {
          margin-left: 12px;
          .search {
            width: 308px;
          }
        }
      }
    }
    &-table {
      display: flex;
      flex: 1;
      flex-direction: column;
      justify-content: space-between;
      .tablebox {
        position: relative;
        // overflow: scroll;
        height: 100%;
        > div {
          position: absolute;
          width: 100%;
          height: 100%;
        }
      }
      /deep/.ms-date-picker .el-input__inner,
      /deep/.ms-input .el-input__inner {
        // height: 20px !important;
      }
      /deep/.el-checkbox__inner {
        width: 16px;
        height: 16px;
        border: 1px solid #2683eb !important;
        &::after {
          top: 2px;
          left: 5px;
        }
      }
      /deep/ .is-checked .el-checkbox__inner,
      /deep/ .is-indeterminate .el-checkbox__inner {
        background: #2683eb !important;
      }
      /deep/.ms-date-picker .el-input__inner,
      /deep/.ms-input.el-input--suffix .el-input__inner {
        // height: 20px !important;
        background: #fcfdff !important;
        border-radius: 2px !important;
        // border: none !important;
        box-shadow: 0 1px 1px 0 rgba(199, 212, 233, 0.8), 0 1px 2px 0 rgba(49, 94, 168, 0.3) inset !important;
        // padding: 0 8px !important;
      }
      // /deep/.el-icon-date:before {
      //   content: '';
      // }
    }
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
    /deep/ .el-progress-bar__inner {
      background: linear-gradient(270deg, rgba(39, 183, 158, 1) 0%, rgba(65, 182, 120, 1) 100%);
    }
    > button {
      position: absolute;
      bottom: 16px;
      left: 228px;
    }
  }
}
</style>
<style>
.el-tooltip__popper {
  max-width: 50%;
}
</style>
