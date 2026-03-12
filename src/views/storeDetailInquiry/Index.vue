<template>
  <!-- 学校体检情况汇总 -->
  <div class="statis-doctors-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @dc="dc" @qddc="qddc" @yl="eventBtnClick(2)" @pdfdc="eventBtnClick(3)" @eventExit="eventExit"></action-index>
    <div class="statis-doctors-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-form-item label-width="70px" label="账户状态">
          <el-checkbox-group v-model="msForm.status">
            <el-checkbox class="ms-checkbox" label="1">正常</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2">欠费</el-checkbox>
            <el-checkbox class="ms-checkbox" label="0">停用</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <!-- 学校名称-->
        <el-form-item label="企业名称" label-width="70px" prop="accountIdList">
          <ms-select-business-multiple ref="unitRef" dataPyxNameFiled="pyxName" dataKeyField="rid" dataLabelField="crptName" :innerWidth="256" @eventChange="eventCrptChange"></ms-select-business-multiple>
        </el-form-item>
        <!-- 检查日期 -->
        <el-form-item label="消费时间" label-width="70px">
          <ms-date-range ref="eventDateChange" innerWidth="47%" @eventDateChange="eventDateChange"></ms-date-range>
        </el-form-item>
      </el-form>
    </div>
    <div class="statis-doctors-index-result">
      <ms-headline title="查询结果"></ms-headline>
      <ms-tab-more ref="msTabMore" :contentList="tabList" @eventActive="tabEventActive" :active="activeIndex"></ms-tab-more>
      <div class="statis-doctors-index-result-table">
        <empty-index v-if="!dataList.length" style="margin-top:50px !important;" :type="2"></empty-index>
        <template v-for="item in dataList">
          <div class="tableBox" v-show="activeIndex == 0">
            <el-table class="ms-table" :key="item.rid" ref="tableref" style="width: 100%;" :data="item.chgExpList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                <template slot-scope="scope">
                  <template v-if="header.prop === 'billType'">{{ scope.row.billType == 1 ? '发票' : '收据' }}</template>
                  <template v-else-if="header.prop === 'billState'">{{ scope.row.billState == 0 ? '已收费' : '已作废' }}</template>
                  <template v-else-if="header.prop === 'billUrl'">
                    <a href="javascript:void(0)" @click="toFp(scope.row.billUrl)">{{ scope.row.billUrl ? '查看发票' : '' }}</a>
                  </template>
                  <template v-else>
                    {{ scope.row[header.prop] }}
                  </template>
                </template>
              </el-table-column>
            </el-table>
            <!-- <ms-table-sort :ref="`tableSortRef_${item.rid}`" @eventHeaderSave="$msSystem.tableHeaderSort($refs[`tableSortRef_${item.rid}`], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort> -->
            <!-- 合计消费 -->
            <div class="flex">
              <div class="flex-crptName">{{ item.crptName }}</div>
              <div>
                <span>合计消费：</span>
                <span class="flex-money">￥{{ item.totalAmount }}</span>
              </div>
            </div>
          </div>
          <div class="tableBox" v-show="activeIndex == 1">
            <el-table class="ms-table" ref="tableref1" style="width: 100%;" :data="item.rechargeExpList" border stripe>
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderList1" :key="tableKey1 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                <template slot-scope="scope">
                  <template v-if="header.prop === 'billType'">{{ scope.row.billType == 1 ? '发票' : '收据' }}</template>
                  <template v-else-if="header.prop === 'billState'">{{ scope.row.billState == 0 ? '已收费' : '已作废' }}</template>
                  <template v-else-if="header.prop === 'billUrl'">
                    <a href="javascript:void(0)" @click="toFp(scope.row.billUrl)">{{ scope.row.billUrl ? '查看发票' : '' }}</a>
                  </template>
                  <template v-else>
                    {{ scope.row[header.prop] }}
                  </template>
                </template>
              </el-table-column>
            </el-table>
            <!-- <ms-table-sort :ref="`tableSortRef1_${item.rid}`" @eventHeaderSave="$msSystem.tableHeaderSort($refs[`tableSortRef1_${item.rid}`], tableHeaderList1, () => (tableKey1 = $msSystem.uuid()))"></ms-table-sort> -->
            <!-- 合计消费 -->
            <div class="flex">
              <div class="flex-crptName">{{ item.crptName }}</div>
              <div>
                <span>累计充值：</span>
                <span class="flex-money">￥{{ item.rechargeTotal }}</span>
                <el-divider direction="vertical"></el-divider>
                <span>余额：</span>
                <span class="flex-money">￥{{ item.accountBalance }}</span>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'StoreDetailInquiryIndex',
  // 定义属性
  data() {
    return {
      menuCode: '74604a74bb338424',
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'qddc', disabled: false },
        { name: 'dc', chineseaname: '导出', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false }
      ],
      msForm: {
        accountIdList: [],
        chgDateStart: '',
        chgDateEnd: '',
        status: []
      },
      rules: {
        accountIdList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择企业名称')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      storedaccountList: [],
      activeIndex: 0,
      tabList: ['消费明细', '充值/退费明细'],
      chgTypeList: [],
      // 表格
      // tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // tableSortRef1: 'tableSort_' + this.$msSystem.uuid(),
      tableKey1: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'chgitmNames', label: '收费项目', width: '200', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'billType', label: '票据类型', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'payTitle', label: '缴费单位', width: '250', minWidth: '250', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'chgAmo', label: '收费金额', width: '90', minWidth: '90', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'chgTime', label: '收费日期', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'chgPer', label: '收费人员', width: '90', minWidth: '90', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'billState', label: '票据状态', width: '90', minWidth: '90', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgTypeName', label: '收费方式', width: '90', minWidth: '90', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'refundTypeName', label: '退款方式', width: '90', minWidth: '90', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'refundPer', label: '作废人', width: '90', minWidth: '90', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'refundTime', label: '作废时间', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rmk', label: '备注', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'billUrl', label: '操作', minWidth: '100', headerAlign: 'left', align: 'left', resizable: true }
      ],
      tableHeaderList1: [
        { prop: 'chgNo', label: '票据号码', width: '120', minWidth: '120', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'billType', label: '票据类型', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'chargeUnitName', label: '缴费单位', width: '250', minWidth: '250', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'chgAmo', label: '收费金额', width: '90', minWidth: '90', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'chgTime', label: '收费日期', width: '150', minWidth: '150', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'chgPer', label: '收费人员', width: '90', minWidth: '90', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'billState', label: '票据状态', width: '90', minWidth: '90', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'chgTypeName', label: '收费方式', width: '90', minWidth: '90', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'refundTypeName', label: '退款方式', width: '90', minWidth: '90', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'refundPer', label: '作废人', width: '90', minWidth: '90', headerAlign: 'center', align: 'center', resizable: true, initShow: true },
        { prop: 'refundTime', label: '作废时间', width: '150', minWidth: '150', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rmk', label: '备注', width: '100', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'billUrl', label: '操作', minWidth: '100', headerAlign: 'left', align: 'left', resizable: true }
      ],
      // 行数组
      dataList: []
    }
  },
  // 监控data中的数据变化
  watch: {
    // 账户状态变化 1正常 0停用 2欠费
    'msForm.status': {
      handler(newV) {
        let normalArr = [],
          enableNoArr = [],
          arrearageArr = []
        // 过滤账户 正常
        if (newV.includes('1')) {
          normalArr = this.storedaccountList.filter(e => e.ifEnable && e.accountBalance >= 0)
        }
        // 停用
        if (newV.includes('0')) {
          enableNoArr = this.storedaccountList.filter(e => !e.ifEnable)
        }
        // 欠费
        if (newV.includes('2')) {
          arrearageArr = this.storedaccountList.filter(e => e.ifEnable && e.accountBalance < 0)
        }
        const filterStoredaccountList = !newV || (newV && !newV.length) ? this.storedaccountList || [] : [...normalArr, ...enableNoArr, ...arrearageArr]
        // 设置组件显示
        this.$nextTick(() => {
          this.$refs.unitRef && this.$refs.unitRef.setDataList(filterStoredaccountList)
          this.$refs.unitRef && this.$refs.unitRef.setEchoDataKeyList([])
          this.msForm.accountIdList = []
          // const arr = filterStoredaccountList.map(e => e.rid)
          // const commonArr = this.findCommonElements(arr || [], this.msForm.accountIdList || [])
          // this.msForm.accountIdList = [...commonArr]
          // // 设置回显
          // setTimeout(() => {
          //   this.$refs.unitRef && this.$refs.unitRef.setEchoDataKeyList(commonArr)
          // }, 500)
        })
      }
    }
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // this.$refs.eventDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 0, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
    // this.eventDateChange()
    // 获取储值账户企业
    this.getTjStoredaccountList()
  },
  // 方法集合
  methods: {
    toFp(billUrl) {
      window.open(billUrl)
    },
    // 查找数组中共同的元素
    findCommonElements(arr1, arr2) {
      const set1 = new Set(arr1)
      const set2 = new Set(arr2)
      const commonElements = [...set1].filter(item => set2.has(item))
      return commonElements
    },
    // 获取储值账户企业
    getTjStoredaccountList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getTjStoredaccountListAll-1',
        { ifNoEnable: true },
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
    // 账户选择
    eventCrptChange() {
      const accountIdList = this.$refs.unitRef && this.$refs.unitRef.getDataList()
      this.msForm.accountIdList = (accountIdList && accountIdList.map(e => e.rid)) || []
    },
    // 消费日期
    eventDateChange() {
      this.msForm.chgDateStart = this.$refs.eventDateChange.getDateStart()
      this.msForm.chgDateEnd = this.$refs.eventDateChange.getDateEnd()
    },
    // 查询
    cx() {
      this.$refs.msForm.validate(valid => {
        if (valid) {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/getCzChgAndRechargeList-1',
            {
              accountIdList: this.msForm.accountIdList,
              chgDateStart: this.msForm.chgDateStart,
              chgDateEnd: this.msForm.chgDateEnd
            },
            true,
            true,
            data => {
              this.$store.commit('ROUTER_LOADING', false)
              if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
              this.dataList = data.tjStoredaccountList || []
            },
            this.error
          )
        }
      })
    },
    // 导出excel
    dc() {
      this.$refs.msForm.validate(valid => {
        if (valid) {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/generateAccountDetailExportUid-1',
            {
              accountIdList: this.msForm.accountIdList,
              chgDateStart: this.msForm.chgDateStart,
              chgDateEnd: this.msForm.chgDateEnd
            },
            true,
            true,
            data => {
              this.$store.commit('ROUTER_LOADING', false)
              if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
              this.$msSystem.downloadUrlFile(`储值账户明细导出-${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, this.api + `/npe/generateAccountDetailExportExcel-0?uid=${data.uid}`)
            },
            this.error
          )
        }
      })
    },
    // 清单导出
    qddc() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/generateStoredaccountExportUid-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          this.$msSystem.downloadUrlFile(`储值账户清单-${this.$msSystem.formatDate(new Date(), 'MMDD')}.xlsx`, this.api + `/npe/generateStoredaccountExportExcel-0?uid=${data.uid}`)
        },
        this.error
      )
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    tabEventActive(value) {
      this.activeIndex = value
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {}
}
</script>

<style lang="less" scoped>
.statis-doctors-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-search {
    .formstyle {
      padding-top: 10px;
      .ms-input {
        width: 100% !important;
      }
      .ms-date-picker {
        width: 100% !important;
      }
      .ms-select {
        width: 100% !important;
      }
    }
  }
  &-result {
    flex: 1;
    height: 0;
    &-table {
      height: calc(100% - 60px);
      overflow-y: auto;
    }
  }
  .flex {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 12px;
    border-bottom: 1px solid #e3e7ed;
    &-crptName {
      font-size: 14px;
      color: #3953b3;
    }
    &-money {
      color: #ef6820;
    }
  }
}
</style>
