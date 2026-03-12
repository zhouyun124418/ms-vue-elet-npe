<template>
  <!-- 企业缴费进度统计 -->
  <div class="statis-medical-index">
    <!-- 顶部操作栏布局 -->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" :layoutList="[2]" @cx="cx(1)" @dc="dc" @eventExit="eventExit"></action-index>

    <div class="statis-medical-index-search">
      <ms-headline title="查询条件"></ms-headline>
      <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
        <el-row style="display:flex;flex-wrap:wrap;width:100%;">
          <!-- 统计模式 -->
          <el-col style="width:362px!important;">
            <el-form-item label="统计模式" style="width:100%;">
              <el-radio-group class="ms-radio-group" style="min-width:291px!important;" v-model="msForm.statisticsType">
                <el-radio class="ms-radio" :label="1" border>按年龄</el-radio>
                <el-radio class="ms-radio" :label="2" border>按性别</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <!-- 体检日期 -->
          <el-col style="width:362px!important;">
            <el-form-item label="体检日期" style="width:100%!important;">
              <ms-date-range ref="peDateChange" innerWidth="138" @eventDateChange="peDateChange"></ms-date-range>
            </el-form-item>
          </el-col>

          <!-- 体检类型 -->
          <el-col style="width:362px!important;">
            <el-form-item label="体检类型" style="width:100%;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.peTypeList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in peTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="width:100%;">
          <!-- 企业名称-->
          <el-col style="width:1086px!important;">
            <el-form-item label="企业名称" style="width:100%;">
              <!-- <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.crptIdList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in chgTypeList" :key="item.rid" :label="item.crptName" :value="item.rid"></el-option>
              </el-select> -->
              <ms-complex ref="complexRef" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" innerWidth="100%" :ifCanSelectAll="true" :ifStrictly="true" @eventConfirm="getCheckDataList"></ms-complex>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="width:100%;">
          <!-- 企业名称-->
          <el-col style="width:1086px!important;">
            <el-form-item label="疾病名称" style="width:100%;">
              <sickness-index innerWidth="100%" class="select-complex-change-style" ref="sicknessIndex" @eventConfirm="eventSicknessConfirm"></sickness-index>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="width:100%;">
          <!-- 体检类型-->
          <el-col style="width:300px!important;">
            <el-form-item label="性别" style="width:100%;">
              <ms-select-simple ref="sexRef" codeTypeCode="1001" clearable @eventSimpleCodeChange="sexChange" innerWidth="100%"></ms-select-simple>
            </el-form-item>
          </el-col>
          <!-- 体检机构 -->
          <el-col style="width:362px!important;">
            <el-form-item label="体检机构" style="width:100%;">
              <el-select class="ms-select ms-full-row-select" popper-class="ms-select-popper" v-model="msForm.insUnitUid" placeholder="请选择" style="width:100% !important" clearable>
                <el-option v-for="item in physicalDepartmentList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col style="width:424px!important;">
            <el-form-item label="人员标签" style="width:100%;">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.bhklabelList" placeholder="请选择" clearable multiple>
                <el-option v-for="item in personLabelList" :key="item.labelCode" :label="item.labelName" :value="item.labelCode"></el-option>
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
          <div style="width: calc(50% - 1px);height:100%;border-right: 1px solid #CED1D1;" v-show="this.msForm.statisticsType == 1">
            <el-table class="ms-table" ref="tableref" style="width: 100%;" height="100%" row-key="rid" highlight-current-row :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }" @row-click="showDetail">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column label="体检科室" prop="deptName" show-overflow-tooltip></el-table-column>
              <el-table-column label="疾病名称" prop="sicknesName" show-overflow-tooltip></el-table-column>
              <el-table-column label="0-30岁" v-if="this.msForm.statisticsType == 1">
                <el-table-column label="发病数" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[0].ageSegmentDetectionsNum }}</template>
                </el-table-column>
                <el-table-column label="检出率" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[0].ageSegmentDetectionsRatioStr }}</template>
                </el-table-column>
              </el-table-column>
              <el-table-column label="31-60岁" v-if="this.msForm.statisticsType == 1">
                <el-table-column label="发病数" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[1].ageSegmentDetectionsNum }}</template>
                </el-table-column>
                <el-table-column label="检出率" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[1].ageSegmentDetectionsRatioStr }}</template>
                </el-table-column>
              </el-table-column>
              <el-table-column label="61-80岁" v-if="this.msForm.statisticsType == 1">
                <el-table-column label="发病数" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[2].ageSegmentDetectionsNum }}</template>
                </el-table-column>
                <el-table-column label="检出率" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[2].ageSegmentDetectionsRatioStr }}</template>
                </el-table-column>
              </el-table-column>
              <el-table-column label="81岁以上" v-if="this.msForm.statisticsType == 1">
                <el-table-column label="发病数" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[3].ageSegmentDetectionsNum }}</template>
                </el-table-column>
                <el-table-column label="检出率" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[3].ageSegmentDetectionsRatioStr }}</template>
                </el-table-column>
              </el-table-column>
              <el-table-column label="检出人数" prop="totalDetectionsNum" show-overflow-tooltip></el-table-column>
              <el-table-column label="体检总人数" prop="totalNum" show-overflow-tooltip></el-table-column>
              <el-table-column label="检出率" prop="totalDetectionsNumRatioStr" show-overflow-tooltip></el-table-column>
            </el-table>
          </div>
          <div style="width: calc(50% - 1px);height:100%;border-right: 1px solid #CED1D1;" v-show="this.msForm.statisticsType == 2">
            <el-table class="ms-table" ref="tableref2" style="width: 100%;" height="100%" row-key="rid" :data="dataList" border stripe :header-cell-style="{ textAlign: 'center' }" @row-click="showDetail" highlight-current-row>
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column label="体检科室" prop="deptName" show-overflow-tooltip></el-table-column>
              <el-table-column label="疾病名称" prop="sicknesName" show-overflow-tooltip></el-table-column>
              <el-table-column label="男" v-if="this.msForm.statisticsType == 2">
                <el-table-column label="发病数" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[0].sexSegmentDetectionsNum }}</template>
                </el-table-column>
                <el-table-column label="检出率" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[0].sexSegmentDetectionsRatioStr }}</template>
                </el-table-column>
              </el-table-column>
              <el-table-column label="女" v-if="this.msForm.statisticsType == 2">
                <el-table-column label="发病数" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[1].sexSegmentDetectionsNum }}</template>
                </el-table-column>
                <el-table-column label="检出率" show-overflow-tooltip>
                  <template slot-scope="scope">{{ scope.row.segmentedStatisticsBoList[1].sexSegmentDetectionsRatioStr }}</template>
                </el-table-column>
              </el-table-column>
              <el-table-column label="检出人数" prop="totalDetectionsNum" show-overflow-tooltip></el-table-column>
              <el-table-column label="体检总人数" prop="totalNum" show-overflow-tooltip></el-table-column>
              <el-table-column label="检出率" prop="totalDetectionsNumRatioStr" show-overflow-tooltip></el-table-column>
            </el-table>
          </div>
          <div style="width: calc(50%);height:100%;">
            <el-table class="ms-table ms-tablex" ref="tableref3" style="width: 100%;" height="100%" row-key="rid" :data="detailList" border stripe :header-cell-style="{ textAlign: 'center' }">
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <el-table-column label="体检编号" prop="bhkCode" show-overflow-tooltip></el-table-column>
              <el-table-column label="用工单位" prop="crptName" show-overflow-tooltip></el-table-column>
              <el-table-column label="姓名" prop="personName" show-overflow-tooltip></el-table-column>
              <el-table-column label="性别" prop="sex" show-overflow-tooltip width="80px">
                <template slot-scope="scope">{{ scope.row.sex == '10010001' ? '男' : '女' }}</template>
              </el-table-column>
              <el-table-column label="证件号码" prop="idc" show-overflow-tooltip width="170px">
                <template slot-scope="scope">{{ scope.row.idc ? $msSm.sm4JsDecrypt(scope.row.idc) : '' }}</template>
              </el-table-column>
              <el-table-column label="联系电话" prop="mobileTel" show-overflow-tooltip width="140px">
                <template slot-scope="scope">{{ $msSm.sm4JsDecrypt(scope.row.mobileTel) }}</template>
              </el-table-column>
              <el-table-column label="体检类型" prop="peType" show-overflow-tooltip>
                <template slot-scope="scope">{{ scope.row.peType | perTypeFilter }}</template>
              </el-table-column>
              <el-table-column label="体检结果" prop="chkcsion" show-overflow-tooltip></el-table-column>
              <el-table-column label="主检结论" prop="mhkadv" show-overflow-tooltip></el-table-column>
            </el-table>
          </div>
        </div>
        <div class="page-box">
          <el-pagination background class="ms-pagination  ms-big-pagination" @current-change="getCurrentPageData" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
const perTypeList = [
  { key: 1, value: '从业体检' },
  { key: 2, value: '招工体检' },
  { key: 3, value: '职业体检' },
  { key: 4, value: '放射体检' },
  { key: 5, value: '公卫体检' },
  { key: 6, value: '福利体检' }
]
export default {
  name: 'StatisSicknessIndex',
  // 定义属性
  data() {
    return {
      menuCode: 'abe6ba74656962ac',
      api: this.$store.state.api,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'dc', disabled: false }
      ],
      msForm: {
        statisticsType: 1,
        peTypeList: [],
        sicknesCodeList: [],
        crptIdList: [],
        sex: '',
        currentPage: 1,
        insUnitUid: '',
        peDateStart: '',
        peDateEnd: '',
        bhklabelList: []
      },
      detailList: [],
      rules: {},
      physicalDepartmentList: [],
      chgTypeList: [], //企业名称
      peTypeList: [], //体检类型
      bhkitmList: [], //体检项目
      bhkitmAndChgitmList: [], //项目组合
      deptlsit: [], //体检科室
      // 列选项数组

      // 行数组
      dataList: [],
      commonBhkschList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      personLabelList: []
    }
  },
  filters: {
    perTypeFilter(key) {
      const result = perTypeList.find(item => item.key == key)
      return result ? result.value : ''
    }
  },
  // 方法集合
  methods: {
    showDetail(row) {
      this.detailList = row.tdTjBhkExpList || []
    },
    sexChange() {
      const result = this.$refs.sexRef.getSimpleCode()
      this.msForm.sex = result ? result.codeNo : ''
    },
    //疾病选择确认
    eventSicknessConfirm() {
      const data = this.$refs.sicknessIndex.getCheckDataList()
      this.msForm.sicknesCodeList = data.map(item => item.sicknesCode)
      // this.msForm.sicknesCodeList = this.$refs.sicknessIndex.getCheckDataList()
    },
    // 查询
    cx(currentPage) {
      if (currentPage) {
        this.msForm.currentPage = currentPage
      }
      // if (this.msForm.statisticsType == 2 && this.msForm.crptIdList.length == 0) {
      //   return this.$msSystem.message('按照体检缴费明细查询必须选择企业', 'error')
      // }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/sicknesStatistics-1',
        this.msForm,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)

          if (data.type !== '00') {
            return this.$msSystem.message(data.mess, 'error')
          }
          this.total = data.count

          this.dataList = this.msForm.statisticsType == 1 ? data.statisticsAgeList : data.statisticsSexList
          this.detailList = []
          this.$refs.tableref && this.$refs.tableref.setCurrentRow(null)
          this.$refs.tableref2 && this.$refs.tableref2.setCurrentRow(null)
          // this.getCurrentPageData()
        },
        this.error
      )
    },

    getLabelList() {
      this.$msApiCache.currencyCacheValue(this, '/npe/getAllLabelParameterList-1', true, CodeEnum.PARAMETER_TAG.key, 'labels', data => {
        this.personLabelList = data
          .filter(e => e.labelType == CodeEnum.BASIC_TAG_TYPE.key)
          .map(e => {
            if (e.upLabelCode === '-1') {
              e.upLabelCode = e.labelCode
            }
            return e
          })
      })
    },
    // 导出
    dc() {
      const formData = { ...this.msForm }
      delete formData.currentPage
      this.$store.commit('ROUTER_LOADING', true)
      // return
      this.$msSystem.postJson(
        this.api + '/npe/generateSicknesStatisticsExportUid-1',
        formData,
        true,
        true,
        data => {
          if (data.type !== '00') {
            this.$store.commit('ROUTER_LOADING', false)
            return this.$msSystem.message(data.mess, 'error')
          }
          setTimeout(() => {
            this.$store.commit('ROUTER_LOADING', false)
          }, 2000)
          let fileName = this.msForm.statisticsType == 1 ? '体检疾病统计（按年龄段）-' : '体检疾病统计（按性别）-'
          fileName = fileName + this.$msSystem.formatDate(new Date(), 'YYYYMMDD')
          this.$msSystem.downloadUrlFile(`${fileName}.xlsx`, this.api + '/npe/getSicknesStatisticsExportExcel-0?uid=' + data.uid)
        },
        this.error
      )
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
      // this.getCommonBhkschList()
    },

    getCheckTcDataList() {
      const list = this.$refs.complexTcRef.getCheckDataList()
      this.progIdList = list.map(item => item.rid)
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
      this.currentPage = val
      this.cx()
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
        this.currentPage = 1
        this.total = 0
        this.cx()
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
  async mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 获取通用套餐
    // this.getCommonBhkschList()
    // 获取体检机构
    this.getLabelList()
    // 获取企业名称
    this.getCrptList()
    // 获取体检科室
    // this.getDeptList()
    // 体检项目列表缓存
    // this.$msApiCache.currencyCacheValue(this, '/npe/getAllBhkitmList-0', false, CodeEnum.BHKITM_LIST.key, 'bhkitmList', res => {
    //   this.bhkitmList = res
    // })
    //获取项目组合
    // this.getBhkitmAndChgitmList()
    // 登记日期
    this.$refs.peDateChange.setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
    this.peDateChange()
    this.getPhysicalDepartmentList()
    // this.cx()
    // 表格列选项初始化
    // this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  beforeUpdate() {}
}
</script>

<style lang="less" scoped>
.ms-table.ms-tablex /deep/.el-table__body tr td:last-child .cell {
  overflow: hidden !important;
}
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
        display: flex;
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
