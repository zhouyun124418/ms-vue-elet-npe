<template>
  <!-- 职业主检问诊情况 -->
  <div class="consultation-occu-index" ref="occuHeight">
    <ms-headline title="科室情况"></ms-headline>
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
    <!-- <ms-headline title="科室结论"></ms-headline> -->
    <div class="ms-subtitle-organSummary">
      <el-table class="ms-table" style="width: 100%;" row-key="rid" :row-style="organSummaryRowStyle" :data="flwcntConcDetailList" border @row-dblclick="showDeptDetail">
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
        <el-table-column prop="" label="操作" align="center" width="60" v-if="!isReivew">
          <template slot-scope="scope">
            <el-button class="ms-button ms-button-text-26" type="text" v-if="scope.row.isRevoke" @click="handleRevoke(scope.row)" :disabled="isReivew" style="padding: 0 !important;font-size: 12px !important;">撤销</el-button>
          </template>
        </el-table-column>
        <template slot="empty">
          <empty-index v-if="flwcntConcDetailList.length === 0" style="height: 150px !important;" :type="2"></empty-index>
        </template>
      </el-table>
    </div>

    <div style="position: fixed;top: 1px;left: 1px;z-index: 999;width: 500px;" ref="fixBoxTwo" class="ksjl" v-show="ksjlShow">
      <div class="drag-head" @mousedown.stop="dragMousedown">
        <span>科室详情</span>
        <span style="color: #2683eb;" @click="ksjlShow = false">收起</span>
      </div>
      <el-table class="ms-table" row-key="deptId" :data="allConcDetailListDetail" border stripe style="width: 500px" :header-cell-style="{ textAlign: 'center' }" :cell-style="cellStyle" :max-height="detailHeight" :key="tableIndex">
        <el-table-column prop="fkByBhkitmId.bhkitmName" label="项目名称" width="100"></el-table-column>
        <el-table-column prop="rslt" label="检查结果">
          <template slot-scope="scope">
            <span>
              <span>
                {{ scope.row.rslt && scope.row.judgMode == 2 && scope.row.symbolMark ? scope.row.symbolMark : '' }}
              </span>
              {{ scope.row.rslt || '' }}
              <span v-if="scope.row.rslt && scope.row.hlFlag" style="margin-left:3px;color:red">{{ scope.row.hlFlag == 1 ? '↑' : '↓' }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="参考值" min-width="80">
          <template slot-scope="scope">
            <!-- {{ scope.row.stnd + ' ' + (scope.row.unitMeasure || '') }} -->
            {{ scope.row.judgMode == 2 ? scope.row.stnd + ' ' + scope.row.unitMeasure : scope.row.stnd }}
          </template>
        </el-table-column>
        <template slot="empty">
          <empty-index v-if="allConcDetailListDetail.length === 0" style="height: 200px !important;" :type="2"></empty-index>
        </template>
      </el-table>
    </div>

    <el-dialog custom-class="ms-dialog" title="选择打印页数" width="400px" append-to-body :visible.sync="confirmVisible" :close-on-click-modal="false">
      <div style="display:flex;align-items: center;height:100px;padding: 0 20px;">
        是否确认清空改科室已录入结论？
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="confirmVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmRevoke(false)">确认不清空</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmRevoke(true)">确认并清空</el-button>
      </span>
    </el-dialog>
    <!-- 撤销弹窗 -->
    <el-dialog custom-class="ms-dialog" title="信息提示" width="420px" :append-to-body="false" :modal-append-to-body="false" :visible.sync="tipVisible" :close-on-click-modal="false" @close="tipClsoe">
      <div class="tip-box">
        <i class="iconfont icon_td-Reconfirm-F" style="margin-right:5px;font-size:40px"></i>
        撤销是否清空结果？
        <el-radio style="margin-left: 10px !important;" class="ms-radio" v-model="tipRes" :label="1">是</el-radio>
        <el-radio class="ms-radio" v-model="tipRes" :label="2">否</el-radio>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="tipVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="revoke">确认</el-button>
      </span>
    </el-dialog>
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
    },
    isReivew: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      tipVisible: false,
      tipRes: 2,
      tableIndex: 0,
      api: this.$store.state.api,
      users: this.$store.state.users,
      peTypeParam: null,
      bhkIdParam: null,
      exmhstNames: '',
      exmhstJobNames: '',
      ptnsymrcdList: [],
      flwcntConcDetailList: [],
      allConcDetailListDetail: [],
      ksjlShow: false,
      detailHeight: '400px',
      confirmVisible: false,
      currentRevokeRow: {},
      tipSelect: {}
    }
  },
  created() {},
  mounted() {
    this.detailHeight = document.body.clientHeight - 200 + 'px'
  },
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
    tipClsoe() {
      this.tipRes = 2
    },
    confirmRevoke(isClear) {
      //this.currentRevokeRow.isRevoke = false
      // this.$store.commit('ROUTER_LOADING', true)
      // const data = {
      //   bhkId: this.bhkIdParam,
      //   deptId: this.currentRevokeRow.deptId,
      //   ifClean: isClear
      // }
      // this.$msSystem.postJson(this.api + '/npe/dgbRevokeDept-1', data, true, true, data => {
      //   this.$store.commit('ROUTER_LOADING', false)
      //   if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
      //   this.$msSystem.message(data.mess, 'success')
      //   this.currentRevokeRow.isRevoke = false
      // })
    },
    showDeptDetail(row) {
      this.$msSystem.get(
        this.api + '/npe/getBhkRecordFlwcntInfo-1',
        { deptId: row.deptId, bhkId: this.bhkIdParam },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.allConcDetailListDetail = data.flwcntConc.bhksubExpList
            this.ksjlShow = true
            this.tableIndex++
          }
        },
        () => {
          this.$msSystem.message(`数据查询失败`, 'error')
        }
      )
    },
    dragMousedown(event) {
      const mousedownY = event.clientY
      const mousedownX = event.clientX
      const top = this.$refs.fixBoxTwo.style.top.slice(0, -2)
      const left = this.$refs.fixBoxTwo.style.left.slice(0, -2)
      document.onmousemove = event => {
        const mousemoveY = event.clientY
        const mousemoveX = event.clientX
        this.$refs.fixBoxTwo.style.top = Number(top) + (mousemoveY - mousedownY) + 'px'
        this.$refs.fixBoxTwo.style.left = Number(left) + (mousemoveX - mousedownX) + 'px'
      }
      document.onmouseup = () => {
        document.onmousemove = null
        document.onmouseup = null
      }
      event.stopPropagation()
      event.preventDefault()
    },
    cellStyle({ row }) {
      if (!row.ifQualified && !row.ifMissItem) {
        return 'color:red !important'
      }
    },
    //撤销
    handleRevoke(row) {
      this.tipVisible = true
      this.tipSelect = { ...row }
    },
    revoke() {
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        bhkId: this.bhkIdParam,
        deptId: this.tipSelect.deptId,
        ifClean: this.tipRes == 1 ? true : false
      }
      this.$msSystem.postJson(this.api + '/npe/dgbRevokeDept-1', data, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        this.$msSystem.message(data.mess, 'success')
        this.tipVisible = false
        this.flwcntConcDetailList.find(it => it.deptId == this.tipSelect.deptId).isRevoke = false
      })
    },
    initConsultation() {
      if (!this.bhkIdParam || !this.peTypeParam) return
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
            this.flwcntConcDetailList = data.flwcntConcDetailList.map(item => {
              return {
                ...item,
                isRevoke: true
              }
            })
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
    border-bottom: 1px solid #cfd7e3;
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
.ksjl {
  font-size: 12px;
  border: 1px solid #d1d6df;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.2);
  .drag-head {
    display: flex;
    justify-content: space-between;
    height: 30px;
    padding: 0 10px;
    line-height: 30px;
    cursor: all-scroll;
    background: #f2f7f9;
    border-bottom: 1px solid #dcdfe6;
    span:nth-child(2) {
      cursor: pointer;
    }
  }
  .dept-1 {
    height: 30px;
    padding: 0 10px;
    line-height: 30px;
    background: #fff;
    border-bottom: 1px solid #dcdfe6;
    &:hover {
      background: #f2f7f9;
    }
  }
}
.tip-box {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
}
</style>

<style lang="less"></style>
