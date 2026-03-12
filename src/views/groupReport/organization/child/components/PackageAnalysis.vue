<template>
  <div class="components-package-analysis-index">
    <el-form class="ruleForm" style="padding: 0 !important;" ref="msForm" :model="msForm" label-position="right" :rules="rules">
      <ms-subtitle title="套餐选择统计说明 "></ms-subtitle>
      <div class="components-package-analysis-index-content">
        <el-form-item label-width="" label="" style="width: 100% !important;margin-bottom: 0 !important;" prop="progCheckDes">
          <el-input class="ms-textarea" style="width: 100% !important;" type="textarea" v-model="msForm.progCheckDes" maxLength="500" :autosize="{ minRows: 3, maxRows: 6 }"></el-input>
        </el-form-item>
      </div>
      <ms-subtitle title="套餐选择统计表"></ms-subtitle>
      <div class="components-package-analysis-index-content">
        <el-table class="ms-table" style="width: 100% !important; height: 100%;" :row-key="key" :data="msForm.progCheckPic" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderTodayList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row>
          <template slot="empty">
            <empty-index style="margin: 30px auto 30px -70px !important;" v-if="true" :type="2"></empty-index>
          </template>
          <el-table-column v-for="(header, index) in tableHeaderProgList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" show-overflow-tooltip>
            <template slot-scope="scope">
              <template v-if="header.prop === 'totalCount'">
                <span>{{ totalCountStatic(scope.row) }}</span>
              </template>
              <template v-else>{{ scope.row[header.prop] }}</template>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderTodayList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      <ms-subtitle title="套餐选择统计图"></ms-subtitle>
      <div class="components-package-analysis-index-content" style="height: 336px;">
        <PublicEcharts v-if="womanData.length || manData.length" :ref="publicecharts" id="packageStaticsReport"></PublicEcharts>
        <empty-index v-else style="margin: 30px auto !important;" :type="2"></empty-index>
      </div>
    </el-form>
    <!-- 套餐选择统计图-团体报告-出报告 -->
    <div class="public-echarts" style="height: 336px;" id="progCheckPic">
      <PublicEcharts class="public-echarts-reports" v-if="womanData.length || manData.length" :ref="publicEchartsReport" id="packageStatics"></PublicEcharts>
    </div>
  </div>
</template>

<script>
import Tool from '../js/tool.js'
import PublicEcharts from '@/components/layout/home/widget/publicecharts/Index'
import domtoimage from 'dom-to-image'

export default {
  name: 'PackageAnalysis',
  props: { rid: {}, saveSubmitIndex: {} },
  components: { PublicEcharts },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      publicecharts: 'publicecharts' + this.$msSystem.uuid(),
      publicEchartsReport: 'publicEchartsReport' + this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderProgList: Tool.tableHeaderPackageList(),
      key: this.$msSystem.uuid(),
      msForm: {
        progCheckDes: '',
        progCheckPic: []
      },
      progGatherData: [],
      option: {},
      xData: [],
      womanData: [],
      manData: [],
      maxNum: '',
      rules: {
        progCheckDes: [{ required: true, message: '请填写套餐选择统计说明', trigger: 'blur' }]
      }
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    // 获取列表人数显示
    totalCountStatic() {
      return obj => {
        let viewNum = obj.totalCount
        if (obj.totalManCount && obj.totalWomenCount) {
          viewNum = `${viewNum}（男${obj.totalManCount} 女${obj.totalWomenCount}）`
        } else if (obj.totalManCount) {
          viewNum = `${viewNum}（男${obj.totalManCount}）`
        } else if (obj.totalWomenCount) {
          viewNum = `${viewNum}（女${obj.totalWomenCount}）`
        }
        return viewNum
      }
    }
  },
  watch: {
    rid: {
      handler() {
        this.getGroupReport()
      },
      immediate: true
    },
    saveSubmitIndex: {
      handler() {
        this.$refs['msForm'].validate(async valid => {
          if (valid) {
            this.$emit('setSubmit', {
              groupReportProgAnaExp: {
                progCheckDec: this.msForm.progCheckDes,
                progCheckPic: await this.createImage('progCheckPic')
              },
              packageAnalysisbl: true
            })
          } else {
            this.$store.commit('ROUTER_LOADING', false)
          }
        })
      }
    }
  },
  created() {},
  async mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderProgList', () => (this.tableKey = this.$msSystem.uuid()))
    await this.$nextTick()
    // echarts表格初始化
    Tool.initEcharts(this)
    // echarts report表格初始化
    Tool.initEchartsReport(this)
  },
  methods: {
    getGroupReport() {
      this.$msSystem.get(this.api + '/npe/getGroupReport-1', { rid: this.rid }, true, true, res => {
        if (res.type === '00') {
          if (res.queryParamsBo && Object.keys(res?.queryParamsBo).length > 0) {
            this.msForm.progCheckDes = res?.queryParamsBo?.peDistributionDesc
          }
          this.getPackageList()
        }
      })
    },
    async createImage(id) {
      const node = document.getElementById(id)
      const fileData = await domtoimage.toPng(node, { bgcolor: '#fff' })
      return new Promise((resolve, reject) => {
        this.$msSystem.postJson(
          this.api + '/npe/uploadPdfOrPicBase64Data-1',
          [
            {
              fileName: '1',
              fileData
            }
          ],
          true,
          true,
          data => {
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            const fileList = data?.filePathList[0]
            resolve(fileList)
          }
        )
      })
    },
    // 获取套餐数据
    getPackageList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getPeStatistics-1', { rid: this.rid }, true, true, data => this.getPackageListSuccess(data))
    },
    getPackageListSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type == '00') {
        // 团体报告套餐统计说明
        this.msForm.progCheckDes = this.msForm.progCheckDes == '' ? data.distributionDesc : this.msForm.progCheckDes
        // table列表 人数
        this.msForm.progCheckPic = data.peStatisticsData || []
        // 套餐统计图 套餐名称
        const list = data.progGatherData?.progGatherInfoList || []
        this.xData = list.map(e => e.progName)
        this.womanData = list.map(e => e.totalWomenCount)
        this.manData = list.map(e => e.totalManCount)
        // 求出最大值
        this.maxNum = data.progGatherData?.manEmpCount > data.progGatherData?.womenEmpCount ? data.progGatherData?.manEmpCount : data.progGatherData?.womenEmpCount
        // echarts表格初始化
        this.$nextTick(() => {
          Tool.initEcharts(this)
          Tool.initEchartsReport(this)
        })
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  destroy() {}
}
</script>

<style lang="less" scoped>
.components-package-analysis-index {
  margin-bottom: 14px;
  &-content {
    box-sizing: border-box;
    width: 100%;
    padding: 20px;
    background: #fff;
  }
  /deep/.ms-table thead tr th {
    color: #145d4d !important;
    background: #e7f7f6 !important;
  }
  /deep/.ms-table td,
  /deep/.ms-table th {
    border: none !important;
  }
  /deep/.ms-table .el-table__body tr td .cell {
    height: 44px !important;
    line-height: 44px !important;
  }
  /deep/.ms-table .el-table__body tr td:last-child .cell {
    overflow: hidden !important;
  }
  .public-echarts {
    position: absolute;
    top: 0;
    left: 0;
    z-index: -200;
    background: #fff;
    &-reports {
      width: 1060px;
      height: 400px;
    }
  }
}
/deep/ .el-form-item.is-error .el-textarea__inner {
  border-color: red !important;
}
</style>
<style lang="less"></style>
