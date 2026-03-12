<template>
  <!-- 职业主检问诊情况 -->
  <div class="consultation-occu-index">
    <ms-subtitle title="问诊情况"></ms-subtitle>
    <div class="ms-subtitle-consultation">
      <div class="ms-subtitle-consultation-symptom" v-if="ptnsymrcdList && ptnsymrcdList.length > 0">
        <div :class="symptom.ifSign ? 'item abnormal' : 'item'" v-bind:key="symptom.symName" v-for="symptom in ptnsymrcdList">
          {{ symptom.symName || symptom.othsym }}
        </div>
      </div>
      <div class="ms-subtitle-consultation-situation">
        <div class="situation-line">
          <div>既往病史：</div>
          <div>
            {{ exmhstNames || '无' }}
          </div>
        </div>
        <div class="situation-line">
          <div>职业病史：</div>
          <div>
            {{ exmhstJobNames || '无' }}
          </div>
        </div>
      </div>
    </div>
    <ms-subtitle title="科室结论"></ms-subtitle>
    <div class="ms-subtitle-organSummary">
      <el-table class="ms-table" style="width: 100%;" row-key="rid" :row-style="organSummaryRowStyle" :data="flwcntConcDetailList" border>
        <el-table-column prop="" width="138" label="体检科室" header-align="center" :resizable="true" align="left">
          <template slot-scope="scope">
            {{ scope.row.deptName }}
          </template>
        </el-table-column>
        <el-table-column prop="organSummary" label="科室结论" header-align="center" align="left">
          <template slot-scope="scope">
            <span :style="scope.row.ifQualified !== undefined && !scope.row.ifQualified ? 'color:rgba(255, 64, 79, 1)' : ''">
              {{ scope.row.organSummary }}
            </span>
          </template>
        </el-table-column>
        <template slot="empty">
          <empty-index v-if="flwcntConcDetailList.length === 0" style="height: 150px !important;" :type="2"></empty-index>
        </template>
      </el-table>
    </div>
  </div>
</template>

<script>
export default {
  name: 'consultationOccuIndex',
  components: {},
  props: {
    person: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      peTypeParam: null,
      bhkIdParam: null,
      exmhstNames: '',
      exmhstJobNames: '',
      ptnsymrcdList: [],
      flwcntConcDetailList: []
    }
  },
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  watch: {
    person: {
      handler(newV) {
        this.bhkIdParam = newV.bhkId
        this.peTypeParam = newV.peType
        this.initConsultation()
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    initConsultation() {
      const param = {
        bhkId: this.bhkIdParam,
        peType: this.peTypeParam
      }
      this.ptnsymrcdList = []
      this.flwcntConcDetailList = []
      this.exmhstNames = ''
      this.exmhstJobNames = ''
      this.$msSystem.get(
        this.api + '/npe/findExmitmblasAndFlwcntConc-1',
        param,
        true,
        true,
        data => {
          if (data.type === '00') {
            const exmitmblas = data.exmitmblas
            this.ptnsymrcdList = exmitmblas.ptnsymrcdList
            this.exmhstNames = exmitmblas.exmhstNames
            this.exmhstJobNames = exmitmblas.exmhstJobNames
            this.flwcntConcDetailList = data.flwcntConcDetailList
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 科室结论行样式
    organSummaryRowStyle({ row, rowIndex }) {
      let styleJson = {}
      if (row.ifFollow) {
        styleJson = {
          'background-color': 'rgb(249,193,206)'
        }
      }
      return styleJson
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.consultation-occu-index {
  // height: 100%;
  background: #f2f7f9;
  .ms-subtitle-consultation {
    background: rgba(255, 255, 255, 1);
    &-symptom {
      padding-bottom: 6px;
      border-bottom: 1px #c6cfde solid;
      .item {
        display: inline-block;
        width: auto;
        min-width: 63px;
        height: 22px;
        padding: 2px 6px;
        margin-top: 6px;
        margin-left: 10px;
        font-size: 12px;
        color: rgba(28, 35, 41, 1);
        text-align: center;
        background: rgba(255, 255, 255, 1);
        border: 1px solid rgba(189, 66, 66, 0.25);
        border-radius: 3.14px;
      }
      .abnormal {
        background-image: url('../../../../assets/images/inspection/abnormal.svg');
        background-repeat: no-repeat;
        border-top-left-radius: 3.14px;
      }
    }
    &-situation {
      padding: 10px 7px 1px;
      font-size: 12px;
      color: rgba(56, 56, 56, 1);
      .situation-line {
        display: flex;
        margin-bottom: 7px;
        > div:first-child {
          width: 65px;
          white-space: nowrap;
        }
      }
    }
  }
  /deep/ .ms-subtitle-organSummary {
    .ms-table .el-table__body tr td {
      background-color: unset !important;
    }
  }
}
.el-tooltip__popper {
  max-width: 400px;
  line-height: 20px;
}
</style>

<style lang="less"></style>
