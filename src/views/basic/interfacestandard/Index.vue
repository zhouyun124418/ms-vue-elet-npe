<template>
  <!-- 接口标准配置 -->
  <div class="interface-standard-index">
    <!-- 工具栏 -->
    <action-index :layoutList="[2]" :layoutActionList="layoutActionList" @xzpt="add" @xg="xg" @xzpz="xzpz" @dr="dr" @dc="dc" @sc="sc" @xmpz="xmpz" @eventExit="eventExit"></action-index>
    <div class="interface-standard-index-container">
      <!-- 左侧 -->
      <div class="interface-standard-index-container-left">
        <ms-headline title="对接平台"></ms-headline>
        <config-search-index ref="configSearchIndex" :onlyKey="onlyKey" :defaultExpandAll="defaultExpandAll" @eventSelectChange="selectChange" :default-props="defaultProps" :show-switch="true"></config-search-index>
      </div>
      <!-- 右侧 -->
      <div class="interface-standard-index-container-right">
        <!-- <ms-headline title="接口标准配置"></ms-headline> -->
        <ms-tab-more ref="tabRef" :contentList="contentList" @eventActive="eventActive" :active="activeIndex" style="flex-shrink:0"></ms-tab-more>
        <div class="content" v-show="activeIndex == 0">
          <div class="searchitem">
            <el-input class="ms-input ms-input-append-button searchbtn" v-model="codeTypeName" placeholder="关键词检索" clearable>
              <el-button slot="append" icon="el-icon-search" @click="searchList"></el-button>
            </el-input>
          </div>
          <!-- 表格 -->
          <div class="tablebox">
            <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="dataList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" height="100%">
              <template slot="empty">
                <empty-index :type="2"></empty-index>
              </template>
              <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" show-overflow-tooltip>
                <template slot-scope="scope">
                  <template v-if="header.prop === 'operation'">
                    <i class="el-icon-edit" style="padding-right:15px;color:#000;cursor:pointer;" @click.prevent="editBhkItmRow(scope.row)"></i>
                    <i class="el-icon-delete" style="color:#000;cursor:pointer;" @click.prevent="deleteBhkItmRow(scope.row)"></i>
                  </template>
                  <template v-else>{{ scope.row[header.prop] }}</template>
                </template>
              </el-table-column>
            </el-table>
            <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
          </div>
          <el-pagination class="ms-pagination ms-big-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
            <span>查询到 {{ total }} 条记录</span>
          </el-pagination>
        </div>
        <div class="echart-box" v-show="activeIndex == 1">
          <!-- <ms-scrollbar-x style="width: 100%;" ref="scrollXRef"> -->
          <div class="card-box">
            <div class="card-box-item" :class="{ _isactive: selectCard.rid == item.rid }" v-for="(item, index) in cardList" :key="index" @click="cardClick(item)">
              <div class="top">
                <img src="~@/assets/images/home/completed_number.svg" />
                <span class="title" :title="item.busDesc">{{ item.busDesc }}</span>
              </div>
              <div class="desc" :title="item.cron">{{ item.cron }}</div>
              <div class="bottom">
                <span class="right">
                  <span v-if="item.lastTime">最后上传时间：</span>
                  <span class="time">{{ item.lastTime }}</span>
                </span>
                <span class="left">
                  <span>启用状态：</span>
                  <el-switch v-model="item.ifEnable" active-color="#744EEC" disabled />
                </span>
              </div>
              <i class="el-icon-edit edit" style="cursor:pointer;" @click.stop="editEditCard(item)"></i>
            </div>
          </div>
          <!-- </ms-scrollbar-x> -->
          <ms-headline title="调度报表">
            请选择时间：
            <ms-date-range ref="dateRangeRef" placeholderStart="请选择" placeholderEnd="请选择"></ms-date-range>
            <el-button class="ms-button ms-button-primary-28" style="height:24px !important;margin:3px 0 0 5px" type="primary" @click="eventQuery">查询</el-button>
          </ms-headline>
          <div class="card-pancel" :style="{ zoom: 1 / zoom }">
            <div class="card-pancel-left" id="left"></div>
            <div class="card-pancel-right" id="right"></div>
          </div>
        </div>
      </div>
    </div>
    <PlatformMaintenance ref="platformmaintenanceref" @getDockpfList="getDockpfList"></PlatformMaintenance>
    <StandardconFiguration ref="standardconfigurationref" @selectChange="selectChange"></StandardconFiguration>
    <ImportDialog ref="importdialog" @importSuccess="importSuccess"></ImportDialog>
    <ProjectConfiguration ref="projectconfigurationref"></ProjectConfiguration>
    <CardEditDialog ref="cardEditRef" @getDockpfList="getDockpfList"></CardEditDialog>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import PlatformMaintenance from './components/platformmaintenance.vue'
import StandardconFiguration from './components/standardconfiguration.vue'
import ImportDialog from './components/importdialog.vue'
import ProjectConfiguration from './components/projectconfiguration.vue'
import CardEditDialog from './components/CardEditDialog.vue'
export default {
  name: 'BasicInterfacestandardIndex',
  components: {
    PlatformMaintenance,
    StandardconFiguration,
    ImportDialog,
    ProjectConfiguration,
    CardEditDialog
  },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: 'b3a337e1c73e534a',
      layoutActionList: [
        { name: 'xzpt', disabled: false },
        { name: 'xg', disabled: false },
        { name: 'xzpz', disabled: false },
        { name: 'dr', disabled: false },
        { name: 'dc', disabled: false },
        { name: 'sc', disabled: false },
        { name: 'xmpz', disabled: false }
      ],
      onlyKey: 'uid',
      defaultExpandAll: false,
      defaultProps: {
        label: 'dockpfName'
      },
      checkedRid: '',
      codeTypeName: '',
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: [
        { prop: 'contTypeName', label: '对照类型', width: '200', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'typeCode', label: '类别编码', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'codeTypeName', label: '对照业务', width: '500', minWidth: '100', headerAlign: 'center', align: 'left', resizable: true },
        { prop: 'operation', label: '操作', width: '100', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true }
      ],
      contentList: ['对接平台', '业务类别'],
      // 行数组
      dataList: [],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      activeIndex: 0,
      zoom: 1,
      lineChart: null,
      pieChart: null,
      selectData: {},
      selectCard: {}
    }
  },
  // 方法集合
  methods: {
    editEditCard(item) {
      this.$refs.cardEditRef.setShow(item || {})
    },
    eventQuery() {
      const params = {
        delClass: this.selectCard.dealClass,
        startTime: this.$refs.dateRangeRef && this.$refs.dateRangeRef.getDateStart(),
        endTime: this.$refs.dateRangeRef && this.$refs.dateRangeRef.getDateEnd(),
        busType: this.selectCard.busType,
        dockpfUid: this.checkedUid
      }

      if (!params.endTime || !params.startTime) {
        return this.$msSystem.message('请选择时间范围', 'error')
      }

      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDockpfBusTypeAnalysis-1',
        { ...params },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.pieChartInit(data)
            this.lineChartInit(data)
            this.onResize()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    eventActive(idx) {
      this.activeIndex = idx
      if (this.activeIndex == 1 && this.cardList.length > 0) {
        this.selectCard = { ...this.cardList[0] }
        this.eventQuery()
      }
    },
    cardClick(item) {
      if (this.selectCard.rid == item.rid) {
        return
      }
      this.selectCard = { ...item }
      this.eventQuery()
    },
    pieChartInit(content) {
      const option = {
        title: {
          text: '成功比例图',
          x: 'center'
        },
        tooltip: {
          trigger: 'item',
          formatter: '{b} : {c} ({d}%)'
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          data: ['成功', '失败', '进行中']
        },
        series: [
          {
            //name: '分布比例',
            type: 'pie',
            radius: '55%',
            center: ['50%', '60%'],
            data: [
              {
                name: '成功',
                value: content.content.triggerCountSucTotal
              },
              {
                name: '失败',
                value: content.content.triggerCountFailTotal
              },
              {
                name: '进行中',
                value: content.content.triggerCountRunningTotal
              }
            ],
            itemStyle: {
              emphasis: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            }
          }
        ],
        color: ['#00A65A', '#c23632', '#F39C12']
      }
      // this.pieChart.clear()
      this.pieChart.setOption(option)
    },
    lineChartInit(content) {
      const option = {
        title: {
          text: '日期分布图'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
            label: {
              backgroundColor: '#6a7985'
            }
          }
        },
        legend: {
          data: ['成功', '失败', '进行中']
        },
        toolbox: {
          feature: {
            /*saveAsImage: {}*/
          }
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: [
          {
            type: 'category',
            boundaryGap: false,
            data: content.content.triggerDayList
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: [
          {
            name: '成功',
            type: 'line',
            stack: 'Total',
            areaStyle: { color: 'rgb(0,173,94)', opacity: '0.7' },
            data: content.content.triggerDayCountSucList
          },
          {
            name: '失败',
            type: 'line',
            stack: 'Total',
            label: {
              normal: {
                show: true,
                position: 'top'
              }
            },
            areaStyle: { color: 'rgb(194,54,50)', opacity: '0.7' },
            data: content.content.triggerDayCountFailList
          },
          {
            name: '进行中',
            type: 'line',
            stack: 'Total',
            areaStyle: { color: '#f39c12', opacity: '0.7' },
            data: content.content.triggerDayCountRunningList
          }
        ],
        color: ['#00A65A', '#c23632', '#F39C12']
      }
      // this.lineChart.clear()
      this.lineChart.setOption(option)
    },

    onResize() {
      this.$nextTick(() => {
        this.lineChart && this.lineChart.resize()
        this.pieChart && this.pieChart.resize()
      })
    },
    // 获取对接平台列表
    //type:0查询，1新增，2修改，3删除
    getDockpfList(type) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/systematic/getDockpfList1-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            data.dockpfList.forEach(obj => {
              obj.pyxName = this.$msBases.pyCamelChars(obj.dockpfName)
            })
            this.$refs.configSearchIndex.setDataList(data.dockpfList)
            if (data.dockpfList.length > 0) {
              if (type === 0 || type === 1 || type === 3) {
                const enableobj = data.dockpfList.find(obj => {
                  return obj.ifEnable
                })
                enableobj && this.$refs.configSearchIndex.setCurrentNode(enableobj.uid)
                enableobj && this.selectChange(enableobj)
                return
              }
              if (type === 2) {
                const obj = data.dockpfList.find(obj => {
                  return obj.rid === this.checkedRid
                })
                this.$refs.configSearchIndex.setCurrentNode(obj)
                this.selectChange(obj)
              }
            } else {
              this.selectData = {}
              this.layoutActionList = [
                { name: 'xzpt', disabled: false },
                { name: 'xg', disabled: true },
                { name: 'xzpz', disabled: true },
                { name: 'dr', disabled: false },
                { name: 'dc', disabled: true },
                { name: 'sc', disabled: true },
                { name: 'xmpz', disabled: false }
              ]
            }
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 新增平台
    add() {
      // this.$refs.platformmaintenanceref.dialogVisible = true
      // this.$refs.platformmaintenanceref.getDockIdentList()
      this.$refs.platformmaintenanceref.setShow()
    },
    // 修改平台
    xg() {
      // this.$refs.platformmaintenanceref.dialogVisible = true
      // this.$refs.platformmaintenanceref.getDockIdentList()
      // this.$refs.platformmaintenanceref.getDockpf(this.checkedRid)
      this.$refs.platformmaintenanceref.setShow(this.checkedRid)
    },
    // 删除平台
    sc() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('是否确认删除', '删除对接平台', {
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
            this.api + '/systematic/deleteDockpf-1',
            { rid: this.checkedRid },
            true,
            true,
            data => {
              if (data.type === '00') {
                this.checkedRid = null
                this.checkedUid = null
                this.getDockpfList(3)
              }
              this.$store.commit('ROUTER_LOADING', false)
            },
            this.onError
          )
        })
        .catch(() => {})
    },
    // 导入
    dr() {
      this.$refs.importdialog.dialogVisible = true
    },
    // 导入成功-更新列表
    importSuccess() {
      this.getDockpfContList()
    },
    // 导出
    dc() {
      const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
      this.$msSystem.downloadUrlFile(`接口标准配置${time}.xlsx`, this.api + '/npe/getDockpfContExportExcel-0?dockpfId=' + this.checkedRid)
    },

    // 退出
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },
    // 获取接口标准配置标准
    getDockpfContList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDockpfContList-1',
        { dockpfId: this.checkedRid, codeTypeName: this.codeTypeName, currentPage: this.currentPage },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.dataList = data.dockpfContList
            this.total = data.dockpfContCount
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.onError
      )
    },
    // 项目配置
    xmpz() {
      this.$refs.projectconfigurationref.setData(this.checkedUid)
    },
    // 点击树节点
    selectChange(data) {
      this.selectCard = {}
      this.pieChart && this.pieChart.clear()
      this.lineChart && this.lineChart.clear()
      this.selectData = { ...data }
      this.checkedRid = data?.rid || this.checkedRid
      this.checkedUid = data?.uid || this.checkedUid
      if (this.checkedRid) {
        this.layoutActionList = [
          { name: 'xzpt', disabled: false },
          { name: 'xg', disabled: false },
          { name: 'xzpz', disabled: false },
          { name: 'dr', disabled: false },
          { name: 'dc', disabled: false },
          { name: 'sc', disabled: false },
          { name: 'xmpz', disabled: false }
        ]
      }
      this.getDockpfContList()
      // this.activeIndex = this.cardList.length > 0 ? this.activeIndex : 0
      this.activeIndex = 0
      this.$refs['tabRef']?.setActiveIndex(this.activeIndex)
      if (this.cardList.length > 0) {
        this.selectCard = { ...this.cardList[0] }
        this.eventQuery()
      }
    },
    // 关键词检索
    searchList() {
      this.currentPage = 1
      this.getDockpfContList()
    },
    // 切换分页
    currentChange(currentpage) {
      this.currentPage = currentpage
      this.getDockpfContList()
    },
    // 新增接口标准配置
    xzpz() {
      this.$refs.standardconfigurationref.setData({ ifAdd: 0, dockpfId: this.checkedRid, contType: '', typeCode: null })
    },
    // 编辑接口标准配置
    editBhkItmRow(row) {
      this.$refs.standardconfigurationref.setData({ ifAdd: 1, dockpfId: this.checkedRid, contType: row.contType + '', typeCode: row.typeCode })
    },
    // 删除接口标准配置
    deleteBhkItmRow(row) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('是否确认删除', '删除接口标准配置', {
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
            this.api + '/npe/deleteDockpfCont-1',
            { dockpfId: this.checkedRid, typeCode: row.typeCode, contType: row.contType },
            true,
            true,
            data => {
              if (data.type === '00') {
                this.selectChange()
              }
              this.$store.commit('ROUTER_LOADING', false)
            },
            this.onError
          )
        })
        .catch(() => {})
    },
    onError() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    cardList() {
      return this.selectData.tsDockpfBustypeList || []
    }
  },
  // 监控data中的数据变化
  watch: {
    selectData: {
      handler(newV) {
        if (newV.tsDockpfBustypeList && newV.tsDockpfBustypeList.length > 0) {
          this.contentList = ['对接平台', '业务类别']
        } else {
          this.contentList = ['对接平台']
        }
      },
      deep: true
    },
    checkedRid: {
      handler(newV) {
        if (!newV) {
          this.dataList = []
          this.layoutActionList = [
            { name: 'xzpt', disabled: false },
            { name: 'xg', disabled: true },
            { name: 'xzpz', disabled: true },
            { name: 'dr', disabled: false },
            { name: 'dc', disabled: true },
            { name: 'sc', disabled: true },
            { name: 'xmpz', disabled: false }
          ]
        }
      },
      immediate: true
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  async mounted() {
    await this.$nextTick()
    const electronZoomLevel = await this.$msJsStore.getJsStore('ZOOM_LEVEL')
    const zoomLevel = electronZoomLevel ? electronZoomLevel : 0
    this.zoom = zoomLevel == 0 ? 1.0 : zoomLevel == 1 ? 14 / 12 : 16 / 12
    this.$msSystem.zoomObserver(this.$data, 'zoom')

    const leftchartDom = document.getElementById('left')
    const rightchartDom = document.getElementById('right')
    this.lineChart = echarts.init(leftchartDom, null, { devicePixelRatio: 2 })
    this.pieChart = echarts.init(rightchartDom, null, { devicePixelRatio: 2 })
    // 自适应
    window.addEventListener('resize', this.onResize)

    window['eventTabsWillRemove'] = this.eventExit
    this.getDockpfList(0)
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))

    this.$refs['dateRangeRef'] && this.$refs['dateRangeRef'].setDate(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD', 30, 'days'), this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {
    this.lineChart = null
    this.pieChart = null
    window.removeEventListener('resize', this.onResize)
  }, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.interface-standard-index {
  /deep/.config-search-index {
    background: transparent;
  }
  /deep/ .el-tree {
    background: transparent;
  }

  width: 100%;
  height: 100%;
  &-container {
    display: flex;
    height: 100%;
    &-left {
      width: 260px;
      height: calc(100% - 85px);
    }
    &-right {
      display: flex;
      flex-direction: column;
      width: calc(100% - 260px);
      height: calc(100% - 60px);
      .content {
        // display: flex;
        // height: calc(100% - 100px);
        flex: 1;
        // flex-direction: column;
        flex-shrink: 1;
        width: 100%;
        overflow: auto;
        .searchitem {
          border-bottom: 1px solid #d1d6df;
          .searchbtn {
            width: 466px !important;
            margin: 8px 0 8px 12px;
          }
        }
        .tablebox {
          height: calc(100% - 80px);
        }
      }
      .echart-box {
        flex: 1 1 82px;
        overflow: auto;
        .card-box {
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          width: 100%;
          padding: 20px;
          .card-box-item {
            position: relative;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            flex-shrink: 0;
            width: 414px;
            height: 146px;
            padding: 15px;
            cursor: pointer;
            background: #fff;
            border: 1px solid transparent;
            border-radius: 6px;
            box-shadow: 0 1px 5px 0 rgba(38, 38, 38, 0.1);
            .top {
              display: flex;
              align-items: center;
              .title {
                height: 26px;
                margin-left: 8px;
                overflow: hidden;
                font-size: 18px;
                font-weight: bold;
                line-height: 26px;
                color: #1f1f1f;
                text-overflow: ellipsis;
                white-space: nowrap;
              }
            }
            .desc {
              display: -webkit-box;
              // margin-top: 14px;
              overflow: hidden;
              font-size: 14px;
              line-height: 22px;
              color: #8c939b;
              text-overflow: ellipsis;
              -webkit-box-orient: vertical;
              -webkit-line-clamp: 2;
            }
            .bottom {
              position: absolute;
              bottom: 5px;
              left: 0;
              display: flex;
              align-items: center;
              justify-content: space-between;
              width: 100%;
              padding: 0 15px;
              font-size: 14px;
            }
            .edit {
              position: absolute;
              top: 10px;
              right: 10px;
              font-size: 16px;
              color: #409eff;
              cursor: pointer;
            }
            &:hover,
            &._isactive {
              border: 1px solid #4a75f5;
            }
          }
        }
        .card-pancel {
          box-sizing: border-box;
          display: flex;
          gap: 15px;
          width: 100%;
          height: 350px;
          padding: 15px;
          &-left {
            flex: 3;
            height: 350px;
            padding: 5px;
            background: #fff;
            border-radius: 8px;
          }
          &-right {
            flex: 1;
            height: 350px;
            padding: 5px;
            background: #fff;
            border-radius: 8px;
          }
        }
      }
    }
  }
}
</style>
