<template>
  <!-- 企业缴费进度统计 -->
  <div class="statis-medical-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx" @dc="dc" @eventExit="eventExit"></action-index>

    <div class="statis-medical-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-row style="display:flex;flex-wrap:wrap;width:100%;">
          <!-- 统计模式 -->
          <el-col style="width:362px!important;">
            <el-form-item label="统计模式" style="width:100%;">
              <el-radio-group class="ms-radio-group" style="min-width:291px!important;" v-model="msForm.statisticsType">
                <el-radio class="ms-radio" :label="1" border>按企业缴费统计</el-radio>
                <el-radio class="ms-radio" :label="2" border>按体检缴费明细</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <!-- 体检日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="体检日期" style="width:100%!important;">
              <ms-date-range ref="peDateChange" innerWidth="138" @eventDateChange="peDateChange"></ms-date-range>
            </el-form-item>
          </el-col>
          <!-- 登记日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="登记日期" style="width:100%!important;">
              <ms-date-range ref="rcdDateChange" innerWidth="138" @eventDateChange="rcdDateChange"></ms-date-range>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="width:100%;">
          <!-- 体检类型-->
          <el-col style="width:724px!important;">
            <el-form-item label="体检类型" style="width:100%;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.peTypeList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in peTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 付费方式-->
          <el-col style="width:355px!important;">
            <el-form-item label="付费方式" style="width:100%;">
              <el-radio class="ms-radio" v-model="msForm.settMethod" :label="0">全部</el-radio>
              <el-radio class="ms-radio" v-model="msForm.settMethod" :label="2">预付费</el-radio>
              <el-radio class="ms-radio" v-model="msForm.settMethod" :label="1">后付费</el-radio>
            </el-form-item>
          </el-col>
          <!-- 企业名称-->
          <el-col style="width:100%;">
            <el-form-item label="企业名称" style="width:100%;">
              <!-- <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.crptIdList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in chgTypeList" :key="item.rid" :label="item.crptName" :value="item.rid"></el-option>
              </el-select> -->
              <ms-complex ref="complexRef" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" innerWidth="100%" :ifCanSelectAll="true" :ifStrictly="true" @eventConfirm="getCheckDataList"></ms-complex>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="width:100%;" v-show="[2].indexOf(msForm.statisticsType) !== -1">
          <!-- 体检套餐 -->
          <el-col style="width:1086px!important;">
            <el-form-item label="体检套餐" style="width:100%;">
              <!-- <el-select class="ms-select ms-full-row-select" popper-class="ms-select-popper" v-model="msForm.insUnitUid" placeholder="请选择" style="width:100% !important">
                <el-option v-for="item in physicalDepartmentList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
              </el-select> -->
              <ms-complex ref="complexTcRef" dataPyxNameFiled="pyxName" dataNameFiled="progName" dataCodeFiled="currentRid" dataUpCodeFiled="upRid" innerWidth="100%" :ifCanSelectAll="true" :ifStrictly="false" @eventConfirm="getCheckTcDataList"></ms-complex>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row v-show="[2].indexOf(msForm.statisticsType) !== -1" style="width:100%;">
          <!-- 结算状态 -->
          <el-col :span="12">
            <el-form-item label="结算状态" style="width:100%!important;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.settStatsList" placeholder="请选择" clearable multiple filterable>
                <el-option label="未结算" value="0"></el-option>
                <el-option label="已结算" value="2"></el-option>
                <el-option label="部分结算" value="1"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <!-- 登记方式 -->
          <el-col :span="12">
            <el-form-item label="登记方式" style="width:100%!important;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.peModeList" placeholder="请选择" clearable multiple filterable>
                <el-option label="现场登记" value="1"></el-option>
                <el-option label="批量登记" value="2"></el-option>
                <el-option label="自助机登记" value="3"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <div class="statis-medical-index-result">
      <ms-headline title="查询结果"></ms-headline>
      <div class="statis-medical-index-result-table">
        <div class="tableBox">
          <!-- <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth, column.label)" @header-contextmenu="$refs[tableSortRef] && $refs[tableSortRef].eventShowTh()">
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
              <template v-if="header.child">
                <el-table-column v-for="(header1, index1) in header.child" :key="tableKey + index + index1" :index="index1" :label="header1.label" :width="header1.width" :min-width="header1.minWidth" :header-align="header1.headerAlign" :align="header1.align" :resizable="header1.resizable" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <template v-if="header.label == '异常率' && scope.row.deptName == '问诊'">-</template>
                    <template v-else>{{ scope.row[header1.prop] }}</template>
                  </template>
                </el-table-column>
              </template>
              <template slot-scope="scope">
                <template>{{ scope.row[header.prop] }}</template>
              </template>
            </el-table-column>
          </el-table>
          <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort> -->
          <Table1 ref="table1" v-show="msForm.statisticsType == 1" :tableHeaderList="tableHeaderList1" :dataList="dataList" />
          <Table3 ref="table3" v-show="msForm.statisticsType == 2" :tableHeaderList="tableHeaderList3" :dataList="dataList" />
        </div>
        <div class="page-box">
          <el-pagination background class="ms-pagination  ms-big-pagination" @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="msForm.currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import Table1 from './components/table.vue'
import Table3 from './components/table.vue'
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'StatisPaymentIndex',
  components: { Table1, Table3 },
  // 定义属性
  data() {
    return {
      menuCode: '1d6b5bbbed9a932d',
      api: this.$store.state.api,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: false }
      ],
      msForm: {
        statisticsType: 1,
        peTypeList: [],
        progIdList: [], //套餐集合
        settStatsList: [], //结算状态
        crptIdList: [],
        peModeList: [], //登记方式
        currentPage: 1,
        settMethod: 0 // 付费方式
      },
      rules: {},
      physicalDepartmentList: [],
      chgTypeList: [], //企业名称
      peTypeList: [], //体检类型
      bhkitmList: [], //体检项目
      bhkitmAndChgitmList: [], //项目组合
      deptlsit: [], //体检科室
      // 列选项数组
      tableHeaderList1: [
        { prop: 'crptName', label: '企业名称', width: '', minWidth: '200', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'rcdCount', label: '体检登记人数', width: '', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'dgnCount', label: '体检完成人数', width: '', minWidth: '140', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ifArrearaged', label: '是否欠费', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'benchPrice', label: '原价', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'progAgreeAmount', label: '协议金额', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'outPackagePrice', label: '套餐外费用', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'amoutReceivable', label: '应收金额', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'paidInReceived', label: '实收金额', width: '', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'unbilledAmount', label: '未开票金额', width: '', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        {
          prop: 'allCount1',
          label: '已开票金额',
          width: '100',
          minWidth: '100',
          headerAlign: 'center',
          align: 'center',
          resizable: true,
          child: [
            { prop: 'receivedAmount', label: '已到账', width: '', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
            { prop: 'unreceivedAmount', label: '未到账', width: '', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true }
          ]
        }
      ],
      tableHeaderList3: [
        { prop: 'bhkCode', label: '体检编号', width: '', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true, initShow: true },
        { prop: 'personName', label: '姓名', width: '', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'sex', label: '性别', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'age', label: '年龄', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'rcdDate', label: '登记日期', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peDate', label: '体检日期', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peTypes', label: '体检类型', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'settStats', label: '结算状态', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'peMode', label: '登记方式', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'crptName', label: '企业名称', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'progName', label: '体检套餐', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'benchPrice', label: '原价', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'progAgreeAmount', label: '协议金额', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'outPackagePrice', label: '套餐外金额', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'amoutReceivable', label: '应收金额', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'paidInReceived', label: '实收金额', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ifArrearaged', label: '是否欠费', width: '', minWidth: '60', headerAlign: 'center', align: 'center', resizable: true }
      ],
      // 行数组
      dataList: [],
      commonBhkschList: [],
      pageSize: 18,
      total: 0
    }
  },
  // 方法集合
  methods: {
    // tableHeaderWidth(ref, list, index, width, label) {
    //   list.some((obj, ind) => {
    //     if (obj.label == label) {
    //       ref && ref.eventSetWidth(list[index].prop, width)
    //       return true
    //     } else if (obj.child) {
    //       return obj.child.some(item => {
    //         if (item.label == label) {
    //           ref && ref.eventSetWidth(list[ind].child[index].prop, width)
    //           return true
    //         }
    //       })
    //     }
    //   })
    // },
    // 查询
    cx(flage = true) {
      if (this.msForm.statisticsType == 2 && this.msForm.crptIdList.length == 0) {
        return this.$msSystem.message('按照体检缴费明细查询必须选择企业', 'error')
      }
      if (flage) {
        this.msForm.currentPage = 1
      }
      const params = { ...this.msForm }
      switch (params.settMethod) {
        case 0:
          params.settMethodList = [2, 1]
          delete params.settMethod
          break
        case 2:
          params.settMethodList = [2]
          delete params.settMethod
          break
        case 1:
          params.settMethodList = [1]
          delete params.settMethod
          break
        default:
          break
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/queryCrptChgInfoList-1',
        params,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)

          if (data.type !== '00') {
            return this.$msSystem.message(data.mess, 'error')
          }
          this.total = data.crptChgCount
          this.dataList = data.crptChgList
          // this.getCurrentPageData()
        },
        this.error
      )
    },
    // 导出
    dc() {
      if (this.msForm.statisticsType == 2 && this.msForm.crptIdList.length == 0) {
        return this.$msSystem.message('按照体检缴费明细导出必须选择企业', 'error')
      }
      const params = { ...this.msForm }
      switch (params.settMethod) {
        case 0:
          params.settMethodList = [2, 1]
          delete params.settMethod
          break
        case 2:
          params.settMethodList = [2]
          delete params.settMethod
          break
        case 1:
          params.settMethodList = [1]
          delete params.settMethod
          break
        default:
          break
      }
      delete params.currentPage
      this.$msSystem.postJson(this.api + '/npe/generateCrptChgInfoExportUid-1', params, true, true, data => {
        if (data.type == '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'YYYY年MM月DD日')
          const fileName = this.msForm.statisticsType == 1 ? '企业缴费统计-' : '体检缴费明细-'
          this.$msSystem.downloadUrlFile(`${fileName}${time}.xlsx`, this.api + '/npe/crptChgExport-0?uid=' + data.uid)
        }
      })
    },
    downloadFilex(data, filename) {
      // 创建一个 Blob 对象，将 MIME 类型的数据转换为文件
      // const blob = new Blob([data], { type: mimeType })

      // 创建一个URL对象，用于生成文件下载链接
      const url = window.URL.createObjectURL(data)

      // 创建一个a标签
      const a = document.createElement('a')

      // 设置a标签的href属性为URL对象的值
      a.href = url

      // 设置a标签的download属性为文件名
      a.download = filename

      // 将a标签添加到body中
      document.body.appendChild(a)

      // 模拟点击a标签进行下载
      a.click()

      // 下载完成后移除a标签
      document.body.removeChild(a)

      // 释放URL对象
      window.URL.revokeObjectURL(url)
    },
    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 体检日期
    peDateChange() {
      this.msForm.peDateStart = this.$refs.peDateChange.getDateStart()
      this.msForm.peDateEnd = this.$refs.peDateChange.getDateEnd()
    },
    //登记日期
    rcdDateChange() {
      this.msForm.rcdDateStart = this.$refs.rcdDateChange.getDateStart()
      this.msForm.rcdDateEnd = this.$refs.rcdDateChange.getDateEnd()
    },
    // 获取体检机构
    getPhysicalDepartmentList() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.physicalDepartmentList = res.unitList
        this.physicalDepartmentList.forEach(obj => {
          if (this.users.fkByUnitId?.uid == obj.uid) {
            this.msForm.insUnitUid = obj.uid
          }
        })
        this.cx()
      })
    },

    //获取所选企业的套餐
    getCommonBhkschList() {
      this.$msSystem.postJson(
        this.api + '/npe/getBhkschTreeList-1',
        { crptIdList: this.msForm.crptIdList },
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
                item2.pyxName = item2.pyxName || this.$msBases.pyCamelChars(item2.progName)
                result.push(item2)
              })
            }
          })
          this.$refs.complexTcRef?.setLinearDataList(result)
        },
        this.error
      )
    },

    // 获取企业名称
    getCrptList() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.chgTypeList = res.crptList
        this.$nextTick(() => {
          const crptList = res.crptList.map(e => {
            e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
            return e
          })
          this.$refs.complexRef?.setLinearDataList(crptList)
        })
      })
    },
    getCheckDataList() {
      this.msForm.crptIdList = []
      const list = this.$refs.complexRef.getCheckDataList()
      if (list.length > 0) {
        list.forEach(obj => {
          this.msForm.crptIdList.push(obj.rid)
        })
      }
      this.getCommonBhkschList()
    },

    getCheckTcDataList() {
      const list = this.$refs.complexTcRef.getCheckDataList()
      this.msForm.progIdList = list.map(item => item.rid)
    },
    // 获取项目组合
    getBhkitmAndChgitmList() {
      this.$store.commit('ROUTER_LOADING', true)

      this.$msSystem.get(
        this.api + '/npe/getBhkitmAndChgitmList-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') {
            return this.$msSystem.message(data.mess, 'error')
          }
          this.bhkitmAndChgitmList = data.bhkitmcombiList
        },
        this.onError
      )
    },
    // 获取体检科室
    getDeptList() {
      this.$msSystem.get(this.api + '/npe/getDeptLeftList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.deptlsit = res.deptList
      })
    },
    // 分页查询
    getCurrentPageData(val) {
      this.msForm.currentPage = val
      this.cx(false)
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {
    dataList: {
      handler(newV) {
        if (newV.length > 0) {
          this.layoutActionList[1].disabled = false
        } else {
          this.layoutActionList[1].disabled = true
        }
      }
    },
    'msForm.statisticsType': {
      handler(newV) {
        this.dataList = []
        this.msForm.currentPage = 1
        this.total = 0
        if (newV == 1) {
          this.cx()
        }
      }
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 获取通用套餐
    this.getCommonBhkschList()
    // 获取体检机构
    // this.getPhysicalDepartmentList()

    // 获取企业名称
    this.getCrptList()
    // 获取体检科室
    this.getDeptList()
    // 体检项目列表缓存
    this.$msApiCache.currencyCacheValue(this, '/npe/getAllBhkitmList-0', false, CodeEnum.BHKITM_LIST.key, 'bhkitmList', res => {
      this.bhkitmList = res
    })
    //获取项目组合
    this.getBhkitmAndChgitmList()
    // 登记日期
    this.$refs.rcdDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
    this.rcdDateChange()
    this.cx()
    // 表格列选项初始化
    // this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  beforeUpdate() {}
}
</script>

<style lang="less" scoped>
.statis-medical-index {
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
    display: flex !important;
    flex: 1;
    flex-direction: column !important;
    &-table {
      position: relative;
      flex: 1;
      height: 0;
      .tableBox {
        position: absolute;
        width: 100%;
        height: calc(100% - 32px);
      }
    }
  }
  .page-box {
    position: fixed;
    bottom: 0;
    width: 100%;
  }
}
</style>
