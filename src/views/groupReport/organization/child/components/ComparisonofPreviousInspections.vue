<template>
  <div class="comparisonof-revious-inspections">
    <el-form class="ruleForm" style="padding: 0 !important;" ref="msForm" :model="msForm" label-position="right" label-width="100px" :rules="rules">
      <div class="comparisonof-revious-inspections-content">
        <div class="condition">
          <el-checkbox-group v-model="msForm.allSelect" class="ms-el-checkbox-group">
            <el-checkbox class="ms-checkbox" label="1" border @click.native.prevent="clickEventAll('1')">全部</el-checkbox>
            <el-checkbox class="ms-checkbox" label="2" border @click.native.prevent="clickEventAll('2')">检出率前10位</el-checkbox>
            <el-checkbox class="ms-checkbox specical-checkbox" label="3" border @click.native.prevent="clickEventAll('3')">
              自选指征统计
              <el-button class="ms-button ms-button-operation-32 specical-btn" @click.stop="chooseAllDistribution" :disabled="msForm.allSelect[0] != '3'">
                选择
              </el-button>
            </el-checkbox>
          </el-checkbox-group>
          <!-- <el-divider direction="vertical" style="margin: 0 20px;"></el-divider>
          <span style="font-size: 12px;color: #202937;">开始年份：</span>
          <el-date-picker class="ms-date-picker" v-model="startYear" type="year" placeholder="选择年" :picker-options="yearsEndOptions"></el-date-picker> -->
          <el-button
            class="ms-button ms-button-primary-28"
            type="primary"
            style="margin-left: 30px;"
            @click="
              () => {
                this.istempSave = true
                this.analyse()
              }
            "
          >
            分析
          </el-button>
        </div>
      </div>
      <ms-subtitle title="历次检查对比说明"></ms-subtitle>
      <div class="comparisonof-revious-inspections-content">
        <el-form-item prop="sicknesHisDesc" label-width="0">
          <el-input class="ms-textarea" style="width: 100% !important;" type="textarea" v-model="msForm.sicknesHisDesc" maxLength="500" :autosize="{ minRows: 3, maxRows: 6 }"></el-input>
        </el-form-item>
      </div>
      <ms-subtitle title="历次检查对比表"></ms-subtitle>
      <div class="comparisonof-revious-inspections-content">
        <el-table class="ms-table ms-table1" style="width: 100%;" border row-key="rid" :data="sicknesDataHisTable" stripe>
          <template slot="empty">
            <empty-index style="margin: 30px auto 30px -70px !important;" :type="2"></empty-index>
          </template>
          <el-table-column prop="sicknesName" label="排名" header-align="center" align="center" width="80">
            <template slot-scope="scope">
              <span style=" font-weight: 700;color: #F46666;" v-if="scope.$index == 0">{{ scope.$index + 1 }}</span>
              <span style=" font-weight: 700;color: #FF9D00;" v-if="scope.$index == 1 || scope.$index == 2">{{ scope.$index + 1 }}</span>
              <span style=" font-weight: 700;color: #5E76EF;" v-if="scope.$index > 2">{{ scope.$index + 1 }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="sicknesName" label="阳性指征" header-align="left" align="center" min-width="120">
            <template slot-scope="scope">
              <div class="colunm-value-special">
                <div>{{ scope.row.sicknesName }}</div>
                <div class="serious" v-if="scope.row.seveLevel == '1'">严重</div>
                <img src="@/assets/images/group_report/ic_male.png" class="people" v-if="scope.row.sicknesSex == '10010001'" />
                <img src="@/assets/images/group_report/ic_female.png" class="people" v-if="scope.row.sicknesSex == '10010002'" />
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="tendency" label="趋势" header-align="left" align="center" width="100">
            <template slot-scope="scope">
              <div class="colunm-value-special">
                <img src="@/assets/images/group_report/ic_xiajiang.png" height="18" width="30" v-if="scope.row.tendency == '2'" />
                <img src="@/assets/images/group_report/ic_chiping.png" height="18" width="30" v-if="scope.row.tendency == '3'" />
                <img src="@/assets/images/group_report/ic_shangsheng.png" height="18" width="30" v-if="scope.row.tendency == '1'" />
              </div>
            </template>
          </el-table-column>
          <el-table-column v-for="(header, index) in tableHeaderProgList" min-width="110" :key="tableKey + index" :index="index" :label="header.label" :header-align="header.headerAlign" align="center" :prop="header.prop" :show-overflow-tooltip="header.showTooltip">
            <template slot-scope="scope">
              <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop].totalNum }}（{{ scope.row[header.prop].totalNumRatioStr }}）</div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <ms-subtitle title="历次检查对比图"></ms-subtitle>
      <div class="comparisonof-revious-inspections-content" style="height: 400px;">
        <PublicEcharts v-if="sicknesDataHisTable1.length" :ref="publiceComparEcharts" id="comparStaticsReport"></PublicEcharts>
        <empty-index v-else style="margin: 30px auto !important;" :type="2"></empty-index>
      </div>
    </el-form>
    <!-- 历次检查对比图-团体报告-出报告 -->
    <div class="comparisonof-revious-inspections-content" style="position: absolute;top: 0;left: 0;z-index: -200; width: 1070px; height: 460px; background: #fff;" id="hisCheckPic">
      <PublicEcharts class="public-echarts-reports" v-if="sicknesDataHisTable1.length" :ref="publicCompareEchartsReport" id="comparStatics"></PublicEcharts>
    </div>
    <SelfIndications :selfvisible="selfvisible" @handleClose="selfvisible = false" :rid="rid" @eventConfirm="eventConfirm"></SelfIndications>
  </div>
</template>

<script>
import dayjs from 'dayjs'
import Tool from '../js/tool.js'
import PublicEcharts from '@/components/layout/home/widget/publicecharts/Index'
import SelfIndications from './SelfIndications.vue'
import domtoimage from 'dom-to-image'

export default {
  name: 'ComparisonofPreviousInspections',
  components: { PublicEcharts, SelfIndications },
  props: { rid: {}, saveSubmitIndex: {} },
  data() {
    return {
      yearList: [],
      colors: ['#faae33', '#72d2ff', '#6beb8f', '#ffea5c', '#a386d2', '#eb7e65', '#7585a2', '#83d0ef'],
      yearsEndOptions: {
        disabledDate: time => {
          return new Date().getFullYear() < time.getFullYear()
        }
      },
      startYear: dayjs().subtract(2, 'year').$d,
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      publiceComparEcharts: 'publiceComparecharts' + this.$msSystem.uuid(),
      publicCompareEchartsReport: 'publicCompareEchartsReport' + this.$msSystem.uuid(),
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderProgList: [],
      sicknesDataHisTable: [],
      sicknesDataHisTable1: [],
      sourceDataList1: [],
      sourceDataList2: [],
      sourceDataList3: [],
      msForm: {
        allSelect: ['2'],
        sicknesHisDesc: ''
      },
      rules: {
        sicknesHisDesc: [{ required: true, message: '请填写历次检查对比说明', trigger: 'blur' }]
      },
      selfvisible: false,
      sicknesList: [],
      sicknesTop10: true,
      istempSave: false //是否需要自执行分析
    }
  },
  async mounted() {
    await this.$nextTick()
    // echarts表格初始化
    Tool.initCompareEcharts(this)
    // echarts report表格初始化
    Tool.initCompareEchartsReport(this)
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
              groupReportHisAnaExp: {
                hisCheckDec: this.msForm.sicknesHisDesc,
                hisCheckPic: await this.createImage('hisCheckPic')
              },
              sicknesHisQueryParamsBo: {
                startYear: Number(dayjs(this.startYear).year()),
                sicknesList: this.sicknesList,
                sicknesTop10: this.sicknesTop10
              },
              comparisonofPreviousInspectionsbl: true
            })
          } else {
            this.$store.commit('ROUTER_LOADING', false)
          }
        })
      }
    }
  },
  methods: {
    getGroupReport() {
      this.$msSystem.get(this.api + '/npe/getGroupReport-1', { rid: this.rid }, true, true, res => {
        if (res.type === '00') {
          if (res.queryParamsBo && Object.keys(res?.queryParamsBo).length > 0) {
            this.msForm = {
              ...this.msForm,
              sicknesHisDesc: res?.queryParamsBo?.sicknesHisDesc
            }
            // this.startYear = new Date(`${res?.queryParamsBo?.sicknesHisQueryParamsBo.startYear}` + '-01-01')
            this.sicknesList = res?.queryParamsBo?.sicknesHisQueryParamsBo.sicknesList ?? []
            this.sicknesTop10 = res?.queryParamsBo?.sicknesHisQueryParamsBo.sicknesTop10
            if (this.sicknesTop10 == true) {
              this.msForm.allSelect = ['2']
            } else {
              if (this.sicknesList.length > 0) {
                this.msForm.allSelect = ['3']
              } else {
                this.msForm.allSelect = ['1']
              }
            }
          } else {
            this.istempSave = true
          }
          this.getSicknesStatisticsHis()
        }
      })
    },
    async createImage(id) {
      const node = document.getElementById(id)
      const fileData = await domtoimage.toPng(node, { bgcolor: '#fff' })
      return new Promise(resolve => {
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
    eventConfirm(arr) {
      this.sicknesList = arr
    },
    analyse() {
      this.getSicknesStatisticsHis()
    },
    getSicknesStatisticsHis() {
      this.$msSystem.postJson(this.api + '/npe/getSicknesStatisticsHis-1', { rid: this.rid, startYear: dayjs(this.startYear).year(), sicknesList: this.sicknesList, sicknesTop10: this.sicknesTop10 }, true, true, res => {
        if (res.type == '00') {
          this.msForm.sicknesHisDesc = this.istempSave ? res.sicknesHisDesc : this.msForm.sicknesHisDesc
          this.sicknesDataHisTable = res.sicknesDataHisTable
          this.sicknesDataHisTable1 = res.sicknesDataHisGraph && res.sicknesDataHisGraph.length && res.sicknesDataHisGraph.slice(0, 10)
          this.yearList = []
          this.tableHeaderProgList = []
          res.yearSegmentedData.map(item => {
            this.yearList.push(item.substring(0, 4))
            this.tableHeaderProgList.push({ prop: `year${item}`, label: item, headerAlign: 'center', resizable: true, showTooltip: true })
          })
          this.xData = this.sicknesDataHisTable1.map(e => e.sicknesName)
          this.sourceDataList1 = []
          this.sourceDataList2 = []
          this.sourceDataList3 = []
          this.sicknesDataHisTable1.map(e => {
            e.segmentedStatisticsList.map((e1, index) => {
              if (index === 0) {
                this.sourceDataList1.push(e1.totalNumRatio)
              } else if (index === 1) {
                this.sourceDataList2.push(e1.totalNumRatio)
              } else {
                this.sourceDataList3.push(e1.totalNumRatio)
              }
            })
          })
          // echarts表格初始化
          this.$nextTick(() => {
            Tool.initCompareEcharts(this)
            Tool.initCompareEchartsReport(this)
          })
        }
      })
    },
    clickEventAll(value) {
      this.msForm.allSelect = [value]
      if (value == '1') {
        this.sicknesList = []
        this.sicknesTop10 = false
      } else if (value == '2') {
        this.sicknesList = []
        this.sicknesTop10 = true
      } else if (value == '3') {
        this.sicknesTop10 = false
      }
    },
    //所有人阳性指针
    chooseAllDistribution() {
      this.selfvisible = true
    }
  }
}
</script>

<style lang="less" scoped>
.comparisonof-revious-inspections {
  background: #fff;
  &-content {
    box-sizing: border-box;
    width: 100%;
    padding: 20px;
    .legend {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      .box {
        display: flex;
        align-items: center;
        margin-right: 6px;
        margin-bottom: 16px;
        font-size: 14px;
        font-weight: 400;
        color: #191919;
      }
      .box1 {
        display: flex;
        align-items: center;
        width: 160px;
        margin-right: 20px;
        margin-bottom: 26px;
        font-size: 22px;
        font-weight: 400;
        color: #191919;
      }
      .square {
        display: inline-block;
        width: 8px;
        height: 8px;
        margin-right: 6px;
      }
      .square1 {
        display: inline-block;
        width: 12px;
        height: 12px;
        margin-right: 6px;
      }
    }
    .condition {
      display: flex;
      align-items: center;
      width: 100%;
    }
  }
  /deep/.ms-table1 thead tr th {
    height: 44px;
    line-height: 44px;
    color: #145d4d !important;
    background: #e7f7f6 !important;
    border: none !important;
  }
  /deep/.ms-table1 td,
  /deep/.ms-table1 th {
    border: none !important;
  }
  /deep/.ms-table .el-table__body tr.el-table__row--striped td {
    background-color: #f9fafa !important;
  }
  /deep/.ms-checkbox.is-bordered .el-checkbox__input > .el-checkbox__inner {
    border-color: #2683eb !important;
  }
  /deep/.ms-checkbox.is-bordered .el-checkbox__input.is-checked > .el-checkbox__inner {
    background-color: #2683eb !important;
  }
  /deep/ .el-form-item__content {
    display: flex !important;
  }
  .specical-checkbox {
    padding-right: 0 !important;
  }
  .specical-btn {
    height: 25px !important;
    margin-left: 5px;
    line-height: 26px !important;
    border: none !important;
    border-left: 1px solid #c6cfde !important;
    border-radius: 0 4px 4px 0 !important;
  }
  .specical-btn:hover {
    background: none !important;
  }
  .colunm-value-special {
    display: flex;
    align-items: center;
    height: 44px;
    .serious {
      width: 32px;
      height: 18px;
      margin-left: 15px;
      line-height: 18px;
      color: #e75d55;
      text-align: center;
      background: #fce8e8;
      border: 1px dashed #fad7d7;
      border-radius: 2px;
    }
    .people {
      display: block;
      width: 10px;
      height: 16px;
      margin-left: 15px;
    }
  }
  .colunm-value-bg {
    width: 100%;
    height: 100%;
    background: #e8f6ff;
  }
  .bar {
    position: relative;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    margin-bottom: 8px;
    color: #fff;
    &:last-child {
      margin-bottom: 0;
    }
    .barColor1 {
      height: 10px;
    }
    .barColor2 {
      position: absolute;
      width: 50px;
      height: 10px;
      margin-left: 12px;
      font-size: 14px;
      font-weight: 400;
      line-height: 10px;
      color: #191919;
    }
  }
}
/deep/.ms-table2 .cell {
  height: 44px !important;
  font-size: 18px;
  line-height: 44px !important;
}
/deep/.ms-table1 .cell {
  height: 44px !important;
  line-height: 44px !important;
}
/deep/.ms-table1 .el-table__body tr td .cell {
  height: 44px !important;
  line-height: 44px !important;
}
/deep/ .ms-table1 .el-table__body tr td.jcl .cell {
  height: auto !important;
}
/deep/.ms-table1 .el-table__body tr td {
  border: none !important;
}
/deep/.ms-table1 td,
/deep/.ms-table1 th {
  border: none !important;
}
/deep/ .el-progress-bar {
  padding-right: 100px;
  margin-right: -100px;
}
/deep/ .el-form-item.is-error .el-textarea__inner {
  border-color: red !important;
}
</style>
