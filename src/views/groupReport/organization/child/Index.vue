<template>
  <div class="organization-child-index">
    <!-- 选择功能项 -->
    <action-index ref="actionIndexRef" :layoutActionList="layoutActionList" @chex="eventModelOut" @bc="save('1')" @tj="submit" @nextStep="nextStep" @preStep="preStep" @eventExit="eventModelOut" :layoutList="[2]">
      <template slot="right-left">
        <div class="action-annexed" v-show="activeIndex === 0">
          <span class="action-annexed-title">报告分析内容：</span>
          <div class="action-annexed-des">{{ reportAnnexedName }}</div>
          <el-dropdown :hide-on-click="false" class="ms-dropdown">
            <el-button class="ms-button ms-button-text-icon-28 el-dropdown-link" style="margin-left: 6px">
              <i class="action-annexed-button-add el-icon--left" />
              <span style="color:rgba(0, 0, 0, 1);">添加</span>
              <i class="action-annexed-button-down el-icon--right"></i>
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-for="item in reportAnalysisList" :key="item.key" :disabled="item.disabled">
                <el-checkbox class="ms-checkbox" v-model="item.checked" :key="item.key" :disabled="item.disabled">{{ item.label }}</el-checkbox>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </template>
    </action-index>
    <!-- 步骤条 -->
    <div class="organization-child-index-step">
      <div class="organization-child-index-step-item" v-for="(item, index) in stepList" :key="index" :class="{ default: activeIndex === index, active: activeIndex > index }">
        <div class="step-number">{{ index + 1 }}</div>
        <div class="step-tip">{{ item.stepName }}</div>
        <div class="step-line" v-if="index !== stepList.length - 1"></div>
      </div>
    </div>
    <div class="organization-child-index-wrap">
      <!-- 人员选择 -->
      <person-select-index ref="personelSelection" v-show="activeIndex === 0" @setAnaModule="setAnaModule"></person-select-index>
      <!-- 报告分析 -->
      <report-analysis-index ref="reportAnalysisRef" v-if="activeIndex === 1" :rid="rid" :saveSubmitIndex="saveSubmitIndex" @setSubmit="setSubmit"></report-analysis-index>
      <!-- 附表预览 -->
      <annexed-table-index ref="annexedTableRef" v-show="activeIndex === 2"></annexed-table-index>
    </div>
  </div>
</template>

<script>
import Tool from './js/tool'
import PersonSelectIndex from './components/PersonSelect.vue'
import ReportAnalysisIndex from './components/ReportAnalysis.vue'
import AnnexedTableIndex from './components/AnnexedTable.vue'
export default {
  name: 'GroupReportChild',
  components: { PersonSelectIndex, ReportAnalysisIndex, AnnexedTableIndex },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      commonActionList: [{ name: 'chex', chineseaname: '返回', ico: require('@/assets/ico/ic_chexiao.png') }],
      layoutActionList: [],
      stepList: [{ stepName: '人员导入' }, { stepName: '报告分析' }, { stepName: '附表预览' }],
      activeIndex: 0,
      boundaries: null,
      popoverVisible: false,
      reportAnalysisList: Tool.reportAnalysisList(),
      rid: '',
      selectRow: {},
      saveSubmitIndex: 0,
      anaModules: [],
      ridsbl: false,
      submitInterval: null,
      saveParams: {},
      anaModulesBl: {
        1: 'testedPopulationbl',
        2: 'packageAnalysisbl',
        3: 'positiveIndicationDistributionbl',
        4: 'comparisonofPreviousInspectionsbl'
      },
      testedPopulationbl: false,
      packageAnalysisbl: false,
      positiveIndicationDistributionbl: false,
      comparisonofPreviousInspectionsbl: false,
      isSave: '1' //1保存2提交3下一步
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    // 获取报告分析内容名称
    reportAnnexedName() {
      return this.reportAnalysisList
        .filter(e => e.checked)
        .map(e => e.label)
        .join('、')
    }
  },
  watch: {
    activeIndex: {
      handler(newValue) {
        switch (newValue) {
          case 0:
            this.layoutActionList = this.commonActionList.concat([{ name: 'bc' }, { name: 'nextStep' }])
            break
          case 1:
            this.layoutActionList = this.commonActionList.concat([{ name: 'tj' }, { name: 'bc' }, { name: 'preStep' }, { name: 'nextStep' }])
            break
          case 2:
            this.layoutActionList = this.commonActionList.concat([{ name: 'tj' }, { name: 'preStep' }])
            break
        }
      },
      immediate: true
    }
  },
  created() {},
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    this.$msLocalStorage.addLocalStorage('name', this.$route.path)
    if (this.$route.params.selectRow) {
      this.selectRow = JSON.parse(this.$route.params.selectRow)
      this.rid = this.selectRow.rid
      this.activeIndex = 1
      this.getGroupReport()
    }
  },
  methods: {
    getGroupReport() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getGroupReport-1', { rid: this.rid }, true, true, ({ type, anaModule }) => {
        if (type === '00') {
          this.reportAnalysisList.forEach(item => {
            if (anaModule.includes(Number(item.rid))) {
              item.checked = true
            } else {
              item.checked = false
            }
          })
          this.$nextTick(() => {
            this.$refs.reportAnalysisRef.setShowReview(this.reportAnalysisList)
            this.$store.commit('ROUTER_LOADING', false)
          })
        } else {
          this.$store.commit('ROUTER_LOADING', false)
        }
      })
    },
    //暂存
    temporaryGroupReport() {
      this.$msSystem.postJson(
        this.api + '/npe/temporaryGroupReport-1',
        {
          ...this.saveParams,
          rid: this.rid,
          queryParamsBo: {
            populationQueryParamsBo: this.saveParams?.populationQueryParamsBo,
            sicknesQueryParamsBo: this.saveParams?.sicknesQueryParamsBo,
            sicknesHisQueryParamsBo: this.saveParams?.sicknesHisQueryParamsBo,
            distributionDesc: this.saveParams?.groupReportEmpAnaExp?.empListDec,
            peDistributionDesc: this.saveParams?.groupReportProgAnaExp?.progCheckDec, //体检套餐说明
            sicknesDesc: this.saveParams?.sicknesQueryParamsBo?.sicknesDesc, //阳性指征
            sicknesHisDesc: this.saveParams?.groupReportHisAnaExp?.hisCheckDec
          }
        },
        true,
        true,
        res => {
          if (res.type == '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(res.mess, 'success')
          } else {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(res.mess, 'error')
          }
        }
      )
    },
    setSubmit(data) {
      if (data.testedPopulationbl) {
        this.testedPopulationbl = true
      } else if (data.packageAnalysisbl) {
        this.packageAnalysisbl = true
      } else if (data.positiveIndicationDistributionbl) {
        this.positiveIndicationDistributionbl = true
      } else if (data.comparisonofPreviousInspectionsbl) {
        this.comparisonofPreviousInspectionsbl = true
      }
      this.saveParams = {
        ...this.saveParams,
        ...data
      }
      if (this.testedPopulationbl && this.packageAnalysisbl && this.positiveIndicationDistributionbl && this.comparisonofPreviousInspectionsbl) {
        if (this.isSave == '1') {
          // this.$msSystem.message('保存成功', 'success')
          this.temporaryGroupReport()
        } else if (this.isSave == '2') {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/submitGroupReport-1',
            {
              ...this.saveParams,
              anaModules: this.anaModules,
              rid: this.rid,
              queryParamsBo: {
                populationQueryParamsBo: this.saveParams.populationQueryParamsBo,
                sicknesQueryParamsBo: this.saveParams.sicknesQueryParamsBo,
                sicknesHisQueryParamsBo: this.saveParams.sicknesHisQueryParamsBo
              }
            },
            true,
            true,
            res => {
              if (res.type == '00') {
                this.$msSystem.message(res.mess, 'success')
                this.$store.commit('ROUTER_LOADING', false)
                this.$router.push({
                  name: 'GroupReport',
                  params: { rid: this.rid, res: JSON.stringify(res) }
                })
              } else {
                this.$store.commit('ROUTER_LOADING', false)
                this.$msSystem.message(res.mess, 'error')
              }
            }
          )
        } else {
          if (this.activeIndex >= 2) return
          this.temporaryGroupReport()
          this.activeIndex = 2
          this.$nextTick(() => {
            this.$refs.annexedTableRef.setShowReview(this.rid)
          })
        }
      }
    },
    setAnaModule(arr = []) {
      this.reportAnalysisList.forEach(item => {
        if (arr.includes(item.rid - 0)) {
          item.checked = true
        } else {
          item.checked = false
        }
      })
    },
    // 上一步
    async preStep() {
      if (this.activeIndex === 0) return
      this.activeIndex--
      if (this.activeIndex === 0) {
        this.$refs.personelSelection.backStep()
      }
      if (this.activeIndex === 1) {
        this.$nextTick(() => {
          this.$refs.reportAnalysisRef.setShowReview(this.reportAnalysisList)
        })
      }
    },
    // 下一步
    async nextStep() {
      if (this.activeIndex === 0) {
        const result = await this.$refs.personelSelection.nextStep()
        if (result) {
          this.activeIndex++
          this.$nextTick(async () => {
            this.$refs.reportAnalysisRef.setShowReview(this.reportAnalysisList)
          })
        }
        return
      }
      if (this.activeIndex === 1) {
        this.$nextTick(async () => {
          this.$refs.reportAnalysisRef.setShowReview(this.reportAnalysisList)
          await this.save('3')
        })
        return
      }
      if (this.activeIndex === 2) {
        this.$nextTick(() => {
          this.$refs.annexedTableRef.setShowReview(this.rid)
        })
        return
      }
    },

    setRid(id) {
      this.rid = id
    },
    // 保存
    async save(isSave) {
      if (this.activeIndex === 0) {
        await this.$refs.personelSelection.nextStep()
      } else {
        //保存不跳转
        this.isSave = isSave
        this.anaModules = this.reportAnalysisList.filter(m => m.checked).map(item => item.rid)
        this.anaModules2 = this.reportAnalysisList.filter(m => !m.checked).map(item => item.rid)
        this.anaModules.map(item => {
          this[this.anaModulesBl[item]] = false
        })
        this.anaModules2.map(item => {
          this[this.anaModulesBl[item]] = true
        })
        this.saveSubmitIndex++
        this.$store.commit('ROUTER_LOADING', true)
        this.saveParams = {}
      }
    },
    // 提交
    submit() {
      this.$store.commit('ROUTER_LOADING', true)
      if (this.activeIndex == 1) {
        this.isSave = '2'
        this.anaModules = this.reportAnalysisList.filter(m => m.checked).map(item => item.rid)
        this.anaModules2 = this.reportAnalysisList.filter(m => !m.checked).map(item => item.rid)
        this.anaModules.map(item => {
          this[this.anaModulesBl[item]] = false
        })
        this.anaModules2.map(item => {
          this[this.anaModulesBl[item]] = true
        })
        this.saveSubmitIndex++
        this.saveParams = {}
      } else {
        this.$msSystem.postJson(
          this.api + '/npe/submitGroupReport-1',
          {
            ...this.saveParams,
            anaModules: this.anaModules,
            rid: this.rid,
            queryParamsBo: {
              populationQueryParamsBo: this.saveParams.populationQueryParamsBo,
              sicknesQueryParamsBo: this.saveParams.sicknesQueryParamsBo,
              sicknesHisQueryParamsBo: this.saveParams.sicknesHisQueryParamsBo
            }
          },
          true,
          true,
          res => {
            if (res.type == '00') {
              this.$msSystem.message(res.mess, 'success')
              this.$store.commit('ROUTER_LOADING', false)
              this.$router.push({
                name: 'GroupReport',
                params: { rid: this.rid, res: JSON.stringify(res) }
              })
            } else {
              this.$store.commit('ROUTER_LOADING', false)
              this.$msSystem.message(res.mess, 'error')
            }
          }
        )
      }
    },
    // 退出当前模块，返回上级列表页
    eventModelOut() {
      this.$router.replace({ name: 'GroupReport', params: { fresh: true } })
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.organization-child-index {
  height: 100%;
  background-color: #f2f7f9;
  &-step {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 68px;
    &-item {
      display: flex;
      align-items: center;
      height: 50px;
      &.default {
        .step-number {
          color: #1ca06a;
        }
        .step-tip {
          color: #007f4c;
        }
      }
      &.active {
        .step-number {
          color: #fff;
          background: #1ca06a;
        }
        .step-tip {
          color: #007f4c;
        }
        .step-line {
          background: #007f4c;
        }
      }
      .step-number {
        width: 28px;
        height: 28px;
        margin-right: 6px;
        font-family: HelveticaNeue, HelveticaNeue-Bold;
        font-size: 15px;
        font-weight: 700;
        line-height: 26px;
        color: #c6d1e0;
        text-align: center;
        border: 1px solid;
        border-radius: 50%;
      }
      .step-tip {
        font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
        font-size: 14px;
        font-weight: 500;
        color: #99adc5;
      }
      .step-line {
        width: 83px;
        height: 2px;
        margin: 0 6px;
        background: #c6d1e0;
        border-radius: 1px;
      }
    }
  }
  &-wrap {
    height: calc(100% - 122px);
  }
}
.action-annexed {
  display: flex;
  justify-content: flex-end;
  min-width: 580px;
  height: 28px;
  margin-right: 10px;
  font-size: 12px;
  line-height: 30px;
  text-align: right;
  &-title {
    font-size: 12px;
    color: rgba(20, 40, 93, 1);
  }
  &-des {
    color: rgba(28, 40, 73, 1);
  }
  &-button-add {
    display: inline-block;
    width: 16px;
    height: 16px;
    margin-right: 4px;
    vertical-align: bottom;
    content: url('../../../../assets/images/basic/add.svg');
  }
  &-button-down {
    display: inline-block;
    width: 12px;
    height: 6px;
    margin-left: 4px;
    content: url('../../../../assets/images/inspection/down.svg');
  }
}
</style>
<style lang="less"></style>
