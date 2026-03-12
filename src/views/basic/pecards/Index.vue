<template>
  <div class="basic-pecards-index">
    <action-index
      ref="actionIndexRef"
      :layoutActionList="layoutActionList"
      @cx="eventSearch"
      @plchax="showBatchSearch"
      @zk="showProduct"
      @sc="eventDelete"
      @fk="showDistribution"
      @tk="eventRefund"
      @dc="eventExport"
      @dy="
        $msSystem.debounce(() => {
          eventType1(1)
        })
      "
      @yl="eventType1(2)"
      @tjkmbpz="eventType1(3)"
      @bd="bd"
      @bkfp="eventType2(3)"
      @mbpz="mbpz"
    >
      <div slot="btn-right">
        <el-checkbox class="ms-checkbox" style="margin: 15px 0 0 18px;" v-model="ifPreviewBeforePrint">打印前预览</el-checkbox>
      </div>
    </action-index>
    <div class="basic-pecards-index-content">
      <!-- 左侧信息 -->
      <div class="basic-pecards-index-content-left">
        <ms-headline title="检索条件" class="ms-headline"></ms-headline>
        <SearchParametersIndex ref="SearchParametersIndexRef" @eventSearch="eventSearch"></SearchParametersIndex>
        <ms-headline title="体检卡统计" class="ms-headline">
          <i class="arrow iconfont icon_fr-DoubleDown-L" v-show="showStatisticsIndex" @click="showStatisticsIndex = false" />
          <i class="arrow iconfont icon_fr-DoubleUp-L" v-show="!showStatisticsIndex" @click="showStatisticsIndex = true" />
        </ms-headline>
        <StatisticsIndex v-show="showStatisticsIndex"></StatisticsIndex>
      </div>
      <!-- 右侧信息 -->
      <div class="basic-pecards-index-content-right">
        <ms-headline title="检索结果" class="ms-headline" slotLayout="right">
          <div style="width: 100%;">
            <el-checkbox class="ms-checkbox" style="margin-left:10px" v-model="ifSelectCurrentPage">全选当前页</el-checkbox>
          </div>
        </ms-headline>
        <SearchResultIndex ref="SearchResultIndexRef" @changeRow="changeRow" :ifSelectCurrentPage.sync="ifSelectCurrentPage" @eventChecked="eventChecked"></SearchResultIndex>
      </div>
    </div>
    <!-- 批量查询 -->
    <BatchQueryIndex ref="BatchQueryIndexRef" @eventSearch="eventBatchSearch"></BatchQueryIndex>
    <!-- 制卡 -->
    <ProductIndex ref="ProductIndexRef" @refresh="eventSearch" @fail="handleFail"></ProductIndex>
    <!-- 失败展示 -->
    <FailureIndex ref="FailureIndexRef" @refresh="eventSearch"></FailureIndex>
    <!-- 发卡 -->
    <DistributionIndex ref="DistributionIndexRef" :selectList="selectList" @refresh="eventSearch" @distributeSuccess="handleDistributeSuccess"></DistributionIndex>
    <!-- 退款 -->
    <RefundIndex ref="RefundIndexRef" :selectList="selectList" @refresh="eventSearch" @distributeSuccess="handleDistributeSuccess"></RefundIndex>
    <!-- 选择模板 -->
    <SelectPrintModelIndex ref="SelectPrintModelIndexRef" :printModelList="printModelList" @confirm="mbConfirm"></SelectPrintModelIndex>
    <frprint :ref="frprint" @returnPrintType="returnPrintType" :num="num"></frprint>
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 补打发票&收据、补开发票 -->
    <ReplenishIndex ref="ReplenishIndexRef" @print="handlePrint"></ReplenishIndex>
  </div>
</template>

<script>
import tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import SearchParametersIndex from './components/SearchParameters'
import SearchResultIndex from './components/SearchResult'
import StatisticsIndex from './components/Statistics'
import BatchQueryIndex from './components/BatchQuery'
import ProductIndex from './components/Product'
import FailureIndex from './components/Failure'
import DistributionIndex from './components/Distribution'
import RefundIndex from './components/Refund'
import SelectPrintModelIndex from './components/SelectPrintModel'
import ReplenishIndex from './components/Replenish'
export default {
  name: 'BasicPecardsIndex',
  components: {
    SearchParametersIndex,
    SearchResultIndex,
    StatisticsIndex,
    BatchQueryIndex,
    ProductIndex,
    FailureIndex,
    DistributionIndex,
    RefundIndex,
    SelectPrintModelIndex,
    ReplenishIndex
  },
  data() {
    return {
      api: this.$store.state.api,
      menuCode: 'c11579947329cb18',
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'plchax', disabled: false },
        { name: 'zk', disabled: false },
        { name: 'sc', disabled: true },
        { name: 'fk', disabled: true },
        { name: 'tk', disabled: true },
        { name: 'dc', disabled: true },
        { name: 'dy', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'tjkmbpz', chineseaname: '体检卡模板设计', ico: require('@/assets/ico/ic_peizhi.png'), disabled: true },
        {
          name: 'bd',
          ico: require('@/assets/ico/ic_bukaifapiao.png'),
          reportName: '补打',
          disabled: false,
          list: [
            { menuname: '补打发票', ico: require('@/assets/ico/small/ic_bukaifapiao.png') },
            { menuname: '补打收据', ico: require('@/assets/ico/small/ic_bukaifapiao.png') }
          ]
        },
        { name: 'bkfp', disabled: false },
        {
          name: 'mbpz',
          ico: require('@/assets/ico/ic_peizhi.png'),
          reportName: '模板配置',
          disabled: false,
          list: [
            { menuname: '发票', ico: require('@/assets/ico/ic_xinzengpeizhi.svg') },
            { menuname: '收据', ico: require('@/assets/ico/ic_xinzengpeizhi.svg') }
          ]
        }
      ],
      showStatisticsIndex: true,
      selectRow: null,
      selectList: [],
      ifSelectCurrentPage: false,
      printModelList: [],
      currentType: null, //1打印、2预览、3设计
      num: 1,
      frprint: 'frprint' + this.$msSystem.uuid(),
      msFastreport: 'fastreport' + this.$msSystem.uuid(),
      ifPreviewBeforePrint: false
    }
  },
  watch: {
    selectRow: {
      handler(v) {
        const action = this.layoutActionList.find(e => e.name === 'tjkmbpz')
        if (action && v?.rid) {
          action.disabled = false
        } else {
          action.disabled = true
        }
      },
      immediate: true
    },
    selectList: {
      handler(v) {
        this.layoutActionList.forEach(el => {
          if (['sc', 'fk', 'tk', 'dc', 'dy', 'yl'].includes(el.name)) {
            this.$set(el, 'disabled', v.length === 0)
          }
        })
      },
      immediate: true,
      deep: true
    }
  },
  computed: {},
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    this.getPrintModelList()
  },
  methods: {
    // 获取打印模板列表
    getPrintModelList() {
      this.printModelList = []
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getParameterPrintList-1', { reportTypes: '55' }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type === '00') {
          this.printModelList = res.parameterPrintList || []
        } else {
          this.$msSystem.message(`${res.mess}`, 'error')
        }
      })
    },
    // 当前选中行变更
    changeRow(row) {
      this.selectRow = row
    },
    // 获取选中的数据
    eventChecked(data) {
      this.selectList = data
    },
    // 查询
    eventSearch() {
      const searchData = this.$refs.SearchParametersIndexRef?.getSearchData()
      this.$refs.SearchResultIndexRef?.getSearchResult(searchData)
    },
    // 打开批量查询弹框
    showBatchSearch() {
      this.$refs.BatchQueryIndexRef?.setShow()
    },
    // 批量查询
    eventBatchSearch(list) {
      this.$refs.SearchResultIndexRef?.getSearchResult({ cardNoList: list })
    },
    // 打开制卡弹框
    showProduct() {
      this.$refs.ProductIndexRef?.setShow()
    },
    // 制卡失败回调
    handleFail(list) {
      const tableData = list.map(item => {
        return {
          cardNo: item,
          reason: '卡号重复'
        }
      })
      this.$refs.FailureIndexRef?.setShow({
        title: '制卡失败',
        desc: `以下${tableData.length}张体检卡制卡失败`,
        columnList: [
          {
            label: '卡号',
            prop: 'cardNo',
            minWidth: 150
          },
          {
            label: '失败原因',
            prop: 'reason',
            minWidth: 150
          }
        ],
        tableData: tableData
      })
    },
    // 删除
    eventDelete() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('确定删除体检卡吗？', '信息提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/deleteTjExamCard-1',
            { ridList: this.selectList.map(e => e.rid) },
            true,
            true,
            res => {
              this.$store.commit('ROUTER_LOADING', false)
              if (res.type == '00') {
                this.eventSearch()
              } else {
                this.$msSystem.message(`${res.mess}`, 'error')
              }
            },
            this.error
          )
        })
        .catch(() => {})
    },
    // 打开发卡弹框
    showDistribution() {
      this.$refs.DistributionIndexRef?.setShow()
    },
    // 发卡成功回调
    handleDistributeSuccess(dataInfo, reportType) {
      this.eventSearch()
      this.$refs[this.frprint].printFr(dataInfo, reportType, 1)
    },
    // 打开退款弹框
    eventRefund() {
      this.$refs.RefundIndexRef?.setShow()
    },
    // 导出
    eventExport() {
      const sortData = this.$refs.SearchResultIndexRef?.sortData || {}
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/examCardExportUid-1',
        { ridList: this.selectList.map(e => e.rid), ...sortData },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type == '00') {
            // 导出
            this.$msSystem.downloadUrlFile(`体检卡信息_${this.$msSystem.formatDate(new Date(), 'YYYYMMDD')}.xlsx`, this.api + `/npe/examCardExportExcel-0?uid=${res.uid}`)
          } else {
            this.$msSystem.message(`${res.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 打印1预览2设计3
    eventType1(type) {
      this.currentType = type
      if (this.printModelList.length > 1) {
        this.$refs.SelectPrintModelIndexRef?.setShow()
      } else {
        const printModelId = this.printModelList[0]?.rid
        if (printModelId) {
          this.mbConfirm(printModelId)
        }
      }
    },
    // 体检卡模板确认
    mbConfirm(printModelId) {
      switch (this.currentType) {
        case 1:
          // 打印
          this.$refs[this.frprint].noshowpreview({
            reportType: CodeEnum.REPORT_TYPE_55.key,
            requestmode: 'postJson',
            api: '/npe/printExamCard-1',
            dataList: this.selectList.map(item => {
              return { filepath: '', fileName: `${item.cardNo}`, params: { rid: item.rid, printId: printModelId } }
            })
          })
          break
        case 2:
          // 预览
          this.$refs[this.frprint].showpreview({
            reportType: CodeEnum.REPORT_TYPE_55.key,
            requestmode: 'postJson',
            api: '/npe/printExamCard-1',
            dataList: this.selectList.map(item => {
              return { filepath: '', fileName: '', params: { rid: item.rid, printId: printModelId } }
            })
          })
          break
        case 3:
          // 设计
          tools.setFsPrintContTemplate(this, this.msFastreport, {
            requestmode: 'postJson',
            api: '/npe/printExamCard-1',
            params: { rid: this.selectRow.rid, printId: printModelId }
          })
          break
        default:
          break
      }
    },
    // 打印回调
    returnPrintType(val) {
      console.log(val)
      const ridList = []
      if (val.type === 1 && val.list?.length) {
        val.list.forEach(item => {
          if (item.params?.rid) {
            ridList.push(item.params?.rid)
          }
        })
      }
      if (ridList.length > 0) {
        this.$msSystem.postJson(this.api + '/npe/updateExamCardPrint-1', { ridList }, true, true, () => {
          this.eventSearch()
        })
      }
      this.num = 1
    },
    // 体检卡模板设计提交
    callbackCommit(operate, reportName, uploadUrl) {
      tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 补打
    bd(index) {
      this.eventType2(index + 1)
    },
    // 1、补打发票 2、补打收据 3、补开发票
    eventType2(noType) {
      this.$refs.ReplenishIndexRef?.setShow(noType)
    },
    // 发票收据回调打印
    handlePrint(dataInfo, reportType) {
      if (this.ifPreviewBeforePrint) {
        this.$refs[this.frprint].printFr(dataInfo, reportType)
      } else {
        this.$refs[this.frprint].printFr(dataInfo, reportType, 1)
      }
    },
    // 发票收据模板配置
    mbpz(index) {
      tools.setFsPrintContTemplate(this, this.msFastreport, {
        requestmode: 'postJson',
        api: '/npe/printExamCardSendByNo-1',
        params: { noType: index === 0 ? 1 : 2 }
      })
    },
    // 接口获取错误返回
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.basic-pecards-index {
  height: 100%;
  background: rgba(242, 247, 249, 1);
  &-content {
    display: flex;
    width: 100%;
    height: calc(100% - 60px);
    &-left {
      position: relative;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: 346px !important;
      height: 100%;
      border-right: 4px solid #d1d6df;
      .ms-headline {
        .arrow {
          color: #22548c !important;
          cursor: pointer;
        }
      }
    }
    &-right {
      width: calc(100% - 346px);
    }
  }
}
</style>
