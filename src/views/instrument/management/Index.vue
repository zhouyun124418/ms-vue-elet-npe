<template>
  <!-- 票据管理 -->
  <div class="instrument-management-index">
    <action-index :layoutActionList="layoutActionList" :layoutList="[3]" @zf="zuofei" @eventExit="eventExit" @cx="search(1)" @xg="xg"></action-index>
    <div class="instrument-management">
      <!-- 检索条件 -->
      <div class="instrument-management-search">
        <div class="instrument-management-search-box">
          <el-form class="ms-form" ref="msForm" label-width="64px" label-position="right" :model="msForm" :inline="true">
            <ms-headline title="检索条件"></ms-headline>
            <div style="display:flex;flex-direction:column;margin-top:8px;">
              <!-- 票据号码 -->
              <el-form-item label="票据号码">
                <div class="instrument-management-search-box-item">
                  <el-input class="ms-input " v-model="msForm.chgNo" placeholder="" clearable></el-input>
                </div>
              </el-form-item>
              <!-- 体检编号 -->
              <el-form-item label="体检编号">
                <div class="instrument-management-search-box-item">
                  <el-input class="ms-input " v-model="msForm.bhkCode" placeholder="" clearable></el-input>
                </div>
              </el-form-item>
              <!-- 通知单号 -->
              <el-form-item label="通知单号">
                <div class="instrument-management-search-box-item">
                  <el-input class="ms-input " v-model="msForm.chgdhxCode" placeholder="" clearable></el-input>
                </div>
              </el-form-item>
              <!-- 收费人员 -->
              <el-form-item label="收费人员">
                <div class="instrument-management-search-box-item">
                  <el-select class="ms-select" style="width:256px!important;" popper-class="ms-select-popper" v-model="msForm.chgPerUid" placeholder="请选择" clearable>
                    <el-option v-for="item in chgPerList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
                  </el-select>
                </div>
              </el-form-item>
              <!-- 收费日期 -->
              <el-form-item label="收费日期">
                <ms-date-range ref="chgDate" @eventDateChange="eventDateChange"></ms-date-range>
              </el-form-item>
              <!-- 缴费单位 -->
              <el-form-item label="缴费单位">
                <div class="instrument-management-search-box-item">
                  <el-input class="ms-input " v-model="msForm.payTitleLike" placeholder="" clearable></el-input>
                </div>
              </el-form-item>
              <!-- 收费方式 -->
              <el-form-item label="收费方式">
                <div class="instrument-management-search-box-item">
                  <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.chgTypeList" multiple placeholder="请选择">
                    <el-option v-for="item in chgTypeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
                  </el-select>
                </div>
              </el-form-item>
              <!-- 企业名称多选 -->
              <el-form-item label="企业名称" v-if="msForm.chgTypeList.includes(codeEnum.SAVINGS_ACCOUNT.key)">
                <div class="instrument-management-search-box-item">
                  <ms-select-business-multiple ref="unitRef" dataPyxNameFiled="pyxName" dataKeyField="rid" dataLabelField="crptName" :innerWidth="256" @eventChange="eventCrptChange"></ms-select-business-multiple>
                  <!-- <unit-index ref="unitRef" :innerWidth="256"></unit-index> -->
                </div>
              </el-form-item>
              <!-- 票据状态 -->
              <el-form-item label="票据状态">
                <div class="instrument-management-search-box-item">
                  <el-radio-group v-model="msForm.billState">
                    <el-radio class="ms-radio" :label="0">已收费</el-radio>
                    <el-radio class="ms-radio" :label="1">已作废</el-radio>
                  </el-radio-group>
                </div>
              </el-form-item>

              <el-form-item>
                <div class="instrument-management-search-box-item search-button">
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
      <!-- 右侧表格 -->
      <div class="instrument-management-table">
        <ms-headline title="检索结果"></ms-headline>

        <div class="tablebox">
          <div class="tablebox-container">
            <el-table class="ms-table" ref="instrumentTable" style="width: 100%;" height="100%" row-key="rid" :data="tableList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row @row-click="rowclick">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="true">
                <template slot-scope="scope">
                  <template v-if="header.prop === 'chgNo'">{{ scope.row.chgNo }}</template>
                  <template v-if="header.prop === 'billType'">{{ scope.row.billType == 1 ? '发票' : '收据' }}</template>
                  <template v-if="header.prop === 'payTitle'">{{ scope.row.payTitle }}</template>
                  <template v-if="header.prop === 'chgAmo'">{{ scope.row.chgAmo }}</template>
                  <template v-if="header.prop === 'chgTime'">{{ scope.row.chgTime && scope.row.chgTime.slice(0, 10) }}</template>
                  <template v-if="header.prop === 'chgPer'">{{ scope.row.chgPer }}</template>
                  <template v-if="header.prop === 'billState'">{{ scope.row.billState == 0 ? '已收费' : '已作废' }}</template>
                  <template v-if="header.prop === 'chgTypeName'">{{ scope.row.chgTypeName }}</template>
                  <template v-if="header.prop === 'refundTypeName'">{{ scope.row.refundTypeName }}</template>
                  <template v-if="header.prop === 'refundPer'">{{ scope.row.refundPer }}</template>
                  <template v-if="header.prop === 'refundTime'">{{ scope.row.refundTime && scope.row.refundTime.slice(0, 10) }}</template>
                  <template v-if="header.prop === 'rmk'">{{ scope.row.rmk }}</template>
                  <template v-if="header.prop === 'billUrl'">
                    <a href="javascript:void(0)" @click="toFp(scope.row.billUrl)">{{ scope.row.billUrl ? '下载' : '' }}</a>
                  </template>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          </div>
        </div>
        <!-- 分页 -->
        <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
          <span>查询到 {{ total }} 条记录</span>
        </el-pagination>
      </div>
    </div>
    <!-- 作废收据&发票 -->
    <el-dialog class="dialog" custom-class="ms-dialog" :title="'作废' + title" width="530px" :visible.sync="itemVisible" :close-on-click-modal="false" :append-to-body="false" :modal-append-to-body="false" @close="closeDialog">
      <el-container>
        <el-aside width="100%" style="border-right:1px solid #C6CFDE">
          <el-form class="ms-form" ref="dialogForm" label-width="64px" label-position="right" :model="dialogForm" :inline="true">
            <div style="margin-top:8px;">
              <!-- 作废 -->
              <el-form-item v-if="title == '发票'" label="作废" prop="invalidType">
                <div class="instrument-management-search-box-item">
                  <el-radio-group v-model="dialogForm.invalidType">
                    <el-radio class="ms-radio" :label="2">作废{{ title }}，并退款</el-radio>
                    <!-- <el-radio class="ms-radio" :label="1">仅作废{{ title }}</el-radio> -->
                  </el-radio-group>
                </div>
              </el-form-item>

              <!-- 退款方式 -->
              <el-form-item
                label="退款方式"
                prop="refundType"
                :rules="[
                  {
                    required: dialogForm.invalidType == 2,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请选择退款方式')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-select class="ms-select" style="height:30px!important;" :style="title == '发票' ? '' : 'width:442px!important;'" popper-class="ms-select-popper" v-model="dialogForm.refundType" placeholder="请选择退款方式" clearable :disabled="dialogForm.refundType == codeEnum.SAVINGS_ACCOUNT.key">
                  <el-option v-for="item in typeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <!-- 备注 -->
            <el-form-item label="备注" prop="rmk">
              <el-input class="ms-textarea" type="textarea" :autosize="{ minRows: 2 }" v-model="dialogForm.rmk" maxlength="500" placeholder="请输入内容"></el-input>
            </el-form-item>
          </el-form>
        </el-aside>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="bhkItmCancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="bhkItmConfirm">确认</el-button>
      </span>
    </el-dialog>
    <!-- 修改 -->
    <el-dialog class="dialog" custom-class="ms-dialog" :title="title + '信息修改'" width="600px" :visible.sync="itenVisible" :close-on-click-modal="false" :append-to-body="false" :modal-append-to-body="false" @close="closeDialog2">
      <el-container>
        <el-aside width="100%" style="border-right:1px solid #C6CFDE">
          <el-form class="ms-form" ref="dialogmxForm" label-width="64px" label-position="right" :model="msForm2" :inline="true">
            <div style="margin-top:8px;">
              <!-- 票据号码 -->
              <el-form-item
                label="票据号码"
                prop="chgNo"
                label-width="70px"
                :rules="[
                  {
                    required: true,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入票据号码')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <div class="instrument-management-search-box-item">
                  <el-input class="ms-input" :disabled="msForm2.billType == 2" v-model="msForm2.chgNo" placeholder="" clearable></el-input>
                </div>
              </el-form-item>
              <el-form-item
                label-width="70px"
                label="付款方式"
                prop="chgType"
                :rules="[
                  {
                    required: true,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请选择付款方式')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-select class="ms-select select-payType-select" popper-class="ms-select-popper select-payType-select-popper" v-model="msForm2.chgType" placeholder="">
                  <el-option v-for="(item, index) in getPayType()" :key="index" :label="item.codeName" :value="item.codeNo">
                    <span style="float: left">{{ item.codeName }}</span>
                  </el-option>
                </el-select>
              </el-form-item>
            </div>
            <el-form-item
              label-width="70px"
              label="缴费单位"
              prop="payTitle"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请选择缴费单位')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <ms-select-business-input ref="selectBusinessInputRef" :innerWidth="496" :hideSearch="true" @eventInputContentChange="payCostUnitChange" dataNameFiled="crptName" clearable></ms-select-business-input>
            </el-form-item>
            <el-form-item label="税号" prop="invalidType" label-width="70px">
              <div class="instrument-management-search-box-item">
                <el-input class="ms-input" style="width:496px !important" v-model="msForm2.dutyParagraph" placeholder="" clearable></el-input>
              </div>
            </el-form-item>
          </el-form>
        </el-aside>
      </el-container>

      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="Cancel">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="modifyRoleMenuBtnAuthState()">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'InstrumentManagementIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: 'de8ac22706a1ea42',
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      codeEnum: CodeEnum,
      // 列选项数组
      tableHeaderList: [
        { prop: 'chgNo', label: '票据号码', width: '200', minWidth: '200', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'billType', label: '票据类型', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'payTitle', label: '缴费单位', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgAmo', label: '收费金额', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgTime', label: '收费日期', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgPer', label: '收费人员', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'billState', label: '票据状态', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgTypeName', label: '收费方式', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'refundTypeName', label: '退款方式', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'refundPer', label: '作废人', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'refundTime', label: '作废时间', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rmk', label: '备注', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'billUrl', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'zf', disabled: true },
        { name: 'xg', disabled: true }
      ],
      msForm: {
        chgNo: '',
        chgPerUid: '',
        chgDateStart: '',
        chgDateEnd: '',
        payTitleLike: '',
        billState: 0,
        billStateList: [],
        chgTypeList: [],
        currentPage: 1,
        bhkCode: '',
        chgdhxCode: '',
        accountIdList: []
      },
      tax: '',
      msForm2: {
        billState: '',
        rid: '',
        chgType: '',
        payTitle: '',
        chgNo: '',
        dutyParagraph: '',
        billType: '',
        empName: '',
        perCrptName: ''
      },
      payTypeList: [],
      payCostUnitList: [],
      chgPerList: [], //收费人员
      chgTypeList: [], //收费方式
      tableList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      itenVisible: false,
      itemVisible: false,
      dialogForm: {
        rid: '',
        invalidType: 2,
        refundType: '',
        rmk: ''
      },
      title: '',
      typeList: [],
      selectRow: null,
      storedaccountList: []
    }
  },
  methods: {
    toFp(billUrl) {
      window.open(billUrl)
    },
    modifyRoleMenuBtnAuthState() {
      this.$refs.dialogmxForm.validate(val => {
        if (val) {
          const data = {
            ...this.msForm2
          }
          this.$msSystem.postJson(this.api + '/npe/addOrModifyChg-1', data, true, true, this.authSuccess, this.error)
        }
      })
    },
    authSuccess(data) {
      if (data.type === '00') {
        this.itenVisible = false
        this.$msSystem.message(`修改成功`, 'success')
        this.search(1)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },

    initPayTypeList(data) {
      this.payTypeList = data
    },
    fSearchNoticeCode() {
      this.$msSystem.get(
        this.api + '/npe/getChgdhxReliefList-1',
        {
          currentPage: 1,
          chgdhxcod: this.chgdhxcod
        },
        true,
        true,
        result => {
          this.$parent.chgdhxcod = ''
          if (result.type !== '00') {
            return this.$msSystem.message(result.mess, 'error')
          }
          if (result.ifSett) {
            return this.$msSystem.message('该通知单已经收费', 'warning')
          }
          if (result.chgdhxReliefCount > 0) {
            this.$msSystem.get(
              this.api + '/npe/getReliefDetail-1',
              {
                ifInReview: false,
                crpdrt: 2,
                chgdhxId: result.chgdhxReliefList[0].rid
              },
              true,
              true,
              res => {
                if (res.type !== '00') {
                  return this.$msSystem.message(res.mess, 'error')
                }
                this.$emit('getInfo', result.chgdhxReliefList[0], res.reliefDetail)
              }
            )
          } else {
            this.$msSystem.message('未查询到通知单信息', 'warning')
          }
        }
      )
    },
    // 缴费单位
    payCostUnitChange() {
      this.msForm2.payTitle = this.$refs.selectBusinessInputRef.getInput()
      if (this.tax) return
      const res = this.payCostUnitList.find(e => e.crptName === this.msForm2.payTitle && e.ifCrpt)
      if (res && res.dutyParagraph) {
        this.$set(this.msForm2, 'dutyParagraph', res.dutyParagraph)
      } else {
        this.$set(this.msForm2, 'dutyParagraph', '')
      }
    },
    // 付款方式
    getPayType() {
      const payTypeList = []
      if (!this.verifyIsBlank(this.payTypeList)) {
        this.payTypeList.forEach(item => {
          if (item.codeNo === item.codeLevelNo) {
            return
          }
          // 预付费及时到账
          if (this.settMethod === '2' && this.tabType === '1') {
            if (item.codeLevelNo.startsWith(CodeEnum.TIMELY_ARRIVAL.key)) {
              payTypeList.push(item)
            }
          } else {
            payTypeList.push(item)
          }
        })
      }
      if (!this.msForm2.chgType) {
        const index = payTypeList.findIndex(item => {
          return item.codeNo === CodeEnum.DEFAULT_PAYTYPE.key
        })
        if (index >= 0) {
          this.$set(this.msForm2, 'chgType', payTypeList[index].codeNo)
        }
      }
      return payTypeList
    },
    // 验证值是否为空
    verifyIsBlank: function(value) {
      if (value === undefined || value === null || value.length === 0 || typeof value === 'undefined') {
        return true
      }
      return false
    },
    initPersonPayCostUnit(bhk) {
      this.payCostUnitList = []
      if (!bhk.perCrptName) {
        this.payCostUnitList.push({
          ifCrpt: false,
          crptName: bhk.empName || bhk.payTitle
        })
      } else {
        this.payCostUnitList.push({ crptName: bhk.empName, ifCrpt: false }, { crptName: bhk.perCrptName, ifCrpt: true, dutyParagraph: bhk.dutyParagraph || '' }, { crptName: bhk.empName + '(' + bhk.perCrptName + ')', ifCrpt: false }, { crptName: '(' + bhk.perCrptName + ')' + bhk.empName, ifCrpt: false })
      }
      this.$nextTick(() => {
        this.$refs.selectBusinessInputRef.setDataList(this.payCostUnitList)
        this.$refs.selectBusinessInputRef.setInput(this.msForm2.payTitle || '')
      })
    },
    // 修改
    xg() {
      this.msForm2 = JSON.parse(JSON.stringify(this.selectRow))
      this.setDeptSearchInfo({ rid: this.msForm2.rid })
    },
    zuofei() {
      this.itemVisible = true
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 日期组件回调修改
    eventDateChange() {
      this.msForm.chgDateStart = this.$refs.chgDate.getDateStart()
      this.msForm.chgDateEnd = this.$refs.chgDate.getDateEnd()
    },
    // 查询
    search(currentPage) {
      this.$refs.instrumentTable.setCurrentRow(-1)
      // 按钮置灰
      this.layoutActionList[1].disabled = true
      this.layoutActionList[2].disabled = true
      this.currentPage = currentPage
      this.msForm.currentPage = currentPage
      this.msForm.billStateList = [this.msForm.billState]
      this.msForm.accountIdList = this.$refs.unitRef && this.$refs.unitRef.getDataList().map(e => e.rid)
      this.$msSystem.postJson(this.api + '/npe/findChgList-1', this.msForm, true, true, this.setSearchData, this.onError)
    },
    setSearchData(data) {
      if (data.type === '00') {
        this.total = data.chgCount
        this.tableList = data.chgList
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 点击表格行
    rowclick(row) {
      if (row.billState == 1 || row.billState == 2) {
        this.layoutActionList[1].disabled = true
        this.layoutActionList[2].disabled = true
      } else {
        this.layoutActionList[1].disabled = false
        this.layoutActionList[2].disabled = false
      }
      this.dialogForm.rid = row.rid
      this.selectRow = row
      this.msForm2 = JSON.parse(JSON.stringify(this.selectRow))
      this.tax = this.selectRow.dutyParagraph || ''
      this.title = row.billType == 1 ? '发票' : '收据'
      const arr = this.typeList.filter(obj => {
        return obj.codeName == row.chgTypeName
      })
      if (arr.length > 0) {
        this.dialogForm.refundType = arr[0].codeNo
      } else {
        this.dialogForm.refundType = ''
      }
    },
    // 当前页
    currentChange(currentPage) {
      this.currentPage = currentPage
      this.search(currentPage)
    },
    // 取消
    bhkItmCancel() {
      this.itemVisible = false
    },
    // 取消
    Cancel() {
      this.itenVisible = false
    },
    // 获取收费信息
    setDeptSearchInfo(row) {
      this.$store.commit('ROUTER_LOADING', true)
      if (row === undefined || row === null) return
      // 查询条件
      const data = {
        rid: row.rid
      }
      this.$msSystem.get(this.api + '/npe/getChg-1', data, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type === '00') {
          this.itenVisible = true
          this.$set(this.msForm2, 'billType', res.chg.billType)
          this.initPersonPayCostUnit(res.chg)
        }
      })
    },
    // 确认
    bhkItmConfirm() {
      this.$refs.dialogForm.validate(val => {
        if (val) {
          this.$msSystem.postJson(
            this.api + '/npe/invalidChg-1',
            this.dialogForm,
            true,
            true,
            data => {
              if (data.type === '00') {
                this.itemVisible = false
                this.search(1)
                this.layoutActionList[1].disabled = true
              } else {
                this.$msSystem.message(`${data.mess}`, 'error')
              }
            },
            this.onError
          )
        }
      })
    },
    // 弹窗关闭事件
    closeDialog() {
      this.$refs.dialogForm && this.$refs.dialogForm.resetFields()
    },
    closeDialog2() {
      this.itenVisible = false
      this.$nextTick(() => {
        this.$refs.dialogmxForm && this.$refs.dialogmxForm.resetFields()
      })
    },
    // 获取储值账户企业
    getTjStoredaccountList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getTjStoredaccountListAll-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.storedaccountList = data.tjStoredaccountList || []
            // 设置组件显示
            this.$nextTick(() => {
              this.$refs.unitRef && this.$refs.unitRef.setDataList(this.storedaccountList)
            })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.onError
      )
    },
    eventCrptChange() {
      const accountIdList = this.$refs.unitRef && this.$refs.unitRef.getDataList()
      this.msForm.accountIdList = (accountIdList && accountIdList.map(e => e.rid)) || []
    }
  },
  watch: {
    'msForm.chgTypeList'(newValue, oldValue) {
      if (newValue.includes(CodeEnum.SAVINGS_ACCOUNT.key) && !this.storedaccountList.length) {
        // 获取储值账户对应的企业
        this.getTjStoredaccountList()
      } else if (newValue.includes(CodeEnum.SAVINGS_ACCOUNT.key) && !oldValue.includes(CodeEnum.SAVINGS_ACCOUNT.key) && this.storedaccountList.length) {
        // 设置组件显示
        this.$nextTick(() => {
          this.$refs.unitRef && this.$refs.unitRef.setDataList(this.storedaccountList)
          this.$refs.unitRef && this.$refs.unitRef.setEchoDataKeyList(this.msForm.accountIdList || [])
        })
      } else if (!newValue.includes(CodeEnum.SAVINGS_ACCOUNT.key)) {
        this.msForm.accountIdList = []
      }
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PAY_TYPE.key, this.initPayTypeList)
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
    // 获取收费人员
    this.$msSystem.get(
      this.api + '/systematic/getUnitAllUserInfoListByUserTypes-1',
      { userTypes: 1 },
      true,
      true,
      data => {
        this.chgPerList = data.userInfoList
      },
      this.onError
    )
    // 获取收费方式
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_PAY_TYPE.key, success => {
      const arr = []
      const list = []
      let codeNo = ''
      // 收费方式
      success.forEach(obj => {
        if (obj.codeLevelNo !== obj.codeNo) {
          arr.push(obj)
        }
        if (obj.codeName == '即时到账') {
          codeNo = obj.codeNo
        }
      })
      //退款方式
      arr.forEach(obj => {
        if (obj.codeLevelNo.indexOf(codeNo) !== -1) {
          list.push(obj)
        }
      })
      this.chgTypeList = arr
      this.typeList = list
      this.search(1)
    })
  },
  beforeUpdate() {
    this.$nextTick(() => {
      this.$refs.instrumentTable.doLayout()
    })
  }
}
</script>

<style lang="less" scoped>
/deep/.el-table .cell {
  white-space: nowrap;
}
/deep/.el-table__body {
  overflow: hidden !important;
}
/deep/.ms-table .el-table__body tr td:last-child .cell {
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}
.instrument-management-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .instrument-management {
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
        flex: 1;
        height: 0;
        &-container {
          position: absolute;
          width: 100% !important;
          height: 100% !important;
        }
      }
    }
  }
  .ms-textarea {
    width: 442px !important;
  }
}
</style>
