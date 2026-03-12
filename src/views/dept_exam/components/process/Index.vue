<template>
  <!-- 体检流程弹框 -->
  <div class="graphic-result-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="流程" width="960px" :visible.sync="processDialog" :close-on-click-modal="false" v-el-drag top="5vh">
      <div class="container">
        <div class="aside" style="width:40%">
          <!-- 流程情况 -->
          <ms-headline title="流程情况"></ms-headline>
          <div style="flex:1;height:0">
            <el-table class="ms-table process-table" ref="processTable" row-key="rid" :data="processList" height="100%" @row-click="openProcess" :row-class-name="tableRowClassName" border stripe>
              <el-table-column prop="userNo" label="体检科室" min-width="75%" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <span v-if="scope.row.collectionMark">
                    <span style="margin-left:21px"></span>
                    <span>{{ scope.row.collTypeName }}</span>
                  </span>
                  <span v-else>
                    <img v-if="scope.row.followMark" :src="focusOn" width="14.09px" height="14.09px" style="margin-right: 5px;vertical-align:middle;" />
                    <span v-else style="margin-left:21px"></span>
                    <span>{{ scope.row.fkByDeptId.deptName }}</span>
                    <img v-if="scope.row.ifFollow" :src="danger" width="14px" height="14px" style="margin-bottom: 2px;margin-left:5px;vertical-align:middle" />
                    <img v-else-if="!scope.row.ifQualified" :src="normal_danger" width="14px" height="14px" style="margin-bottom: 2px;margin-left:5px;vertical-align:middle" />
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="requestIp" label="状态" min-width="25%" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <span v-if="scope.row.processStatus == '1'">
                    <el-tooltip class="item" content="待检查" placement="bottom">
                      <img src="../../../../assets/images/graphic_result/img_daijiancha.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
                    </el-tooltip>
                  </span>
                  <span v-if="scope.row.processStatus == '2'">
                    <el-tooltip class="item" content="已检查" placement="bottom">
                      <img src="../../../../assets/images/graphic_result/img_yijiancha.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
                    </el-tooltip>
                  </span>
                  <span v-if="scope.row.processStatus == '3'">
                    <el-tooltip class="item" content="延期" placement="bottom">
                      <img src="../../../../assets/images/graphic_result/img_yanqi.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
                    </el-tooltip>
                  </span>
                  <span v-if="scope.row.processStatus == '4'">
                    <el-tooltip class="item" content="缺项" placement="bottom">
                      <img src="../../../../assets/images/graphic_result/img_quexiang.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
                    </el-tooltip>
                  </span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
        <div style="display:flex;flex:1;  flex-direction: column;width:0;height:100%;border-left: 1px solid #d9e3ed;">
          <div style="display:flex;  flex-direction: column;height:70%;">
            <!-- 检查结果 -->
            <ms-headline title="检查结果"></ms-headline>
            <div v-if="!collectionMark && !inquiryMark" style="flex:1;height:0">
              <el-table v-if="resultList && resultList.length" class="ms-table" style="width: 100%;" ref="resultTable" height="100%" row-key="rid" :data="resultList" :cell-style="tableStyle" border stripe>
                <el-table-column prop="userNo" label="体检项目" min-width="100" header-align="center" align="left" :resizable="false">
                  <template slot-scope="scope">
                    <span>{{ scope.row.fkByBhkitmId.bhkitmName || '--' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="requestIp" label="本次结果值" min-width="120" header-align="center" align="left" :resizable="false" show-overflow-tooltip>
                  <template slot-scope="scope">
                    <div style="overflow:hidden;text-overflow: ellipsis;white-space: nowrap;" :style="scope.row.ifQualified !== undefined && !scope.row.ifQualified ? 'color:red' : ''">
                      {{ scope.row.rslt && scope.row.symbolMark ? scope.row.symbolMark : '' }}
                      {{ scope.row.rslt || '--' }}
                      {{ scope.row.rslt && scope.row.unitMeasure ? scope.row.unitMeasure : '' }}
                      <span v-if="scope.row.rslt && scope.row.hlFlag" style="margin-left:3px;color:red">{{ scope.row.hlFlag == 1 ? '↑' : '↓' }}</span>
                    </div>
                  </template>
                </el-table-column>
              </el-table>
              <div v-else>
                <el-empty :image="empytIconSvg"></el-empty>
              </div>
            </div>
            <div style="flex:1;height:0;margin-top:150px;text-align: center" v-else>
              <div v-if="inquiryMark">
                <div><img :src="inquiryIconSvg" width="120px" height="60px" style="vertical-align:middle " /></div>
                <div style="margin-top:10px;font-size:14px;font-weight:bold;">已完成</div>
              </div>
              <div v-else>
                <!-- 1、待检查，2、已检查 -->
                <div v-if="rowData.processStatus == 1">
                  <div><img src="../../../../assets/images/graphic_result/img_weicaiji.png" width="120px" height="60px" style="vertical-align:middle " /></div>
                  <div style="margin-top:10px;font-size:14px;font-weight:bold;">未采集</div>
                </div>
                <div v-else-if="rowData.processStatus == 2">
                  <div><img src="../../../../assets/images/graphic_result/img_yicaiji.png" width="120px" height="60px" style="vertical-align:middle " /></div>
                  <div style="margin-top:10px;font-size:14px;font-weight:bold;">已采样</div>
                </div>
                <div class="dept">{{ rowData.collTypeDeptNames || '' }}</div>
              </div>
            </div>
          </div>
          <div style="display:flex;  flex-direction: column;height:30%;" v-if="!collectionMark && !inquiryMark">
            <ms-headline title="科室小结"></ms-headline>
            <div class="footer-font">
              <span style="font-size:12px;color:#202937 !important;white-space: pre-wrap">
                {{ proSummary || '' }}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <div class="desc">
          <div>
            <span>标“</span>
            <img :src="focusOn" width="14.27px" height="14.09px" style="vertical-align:middle " />
            <span>”为关注科室；</span>
          </div>
          <div>
            <span>“</span>
            <img src="../../../../assets/images/graphic_result/img_daijiancha.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
            <span>”为待检查；</span>
          </div>
          <div>
            <span>“</span>
            <img src="../../../../assets/images/graphic_result/img_yijiancha.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
            <span>”为已检查；</span>
          </div>
          <!--          <div>
            <span>“</span>
            <img src="../../../../assets/images/graphic_result/img_yanqi.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
            <span>”为延期；</span>
          </div>
          <div>
            <span>“</span>
            <img src="../../../../assets/images/graphic_result/img_quexiang.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
            <span>”为缺项；</span>
          </div>-->
          <div>
            <span>“</span>
            <img :src="danger" width="15.27px" height="15.09px" style="vertical-align:middle " />
            <span>”为存在重大异常的项目；</span>
          </div>
          <div>
            <span>“</span>
            <img :src="normal_danger" width="15.27px" height="15.09px" style="vertical-align:middle " />
            <span>”为存在普通异常的项目；</span>
          </div>
        </div>
        <el-button class="ms-button ms-button-secondary-28" @click="closeProcessDialog()">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'processIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      bhkId: '',
      deptId: '',
      // 流程情况
      processList: [],
      // 检查结果
      resultList: [],
      // 科室小结
      proSummary: '',
      // 是否显示采集类型标识
      collectionMark: false,
      // 当前操作的行
      rowData: null,
      // 当前操作的下标
      rowIndex: -1,
      // 问诊标记
      inquiryMark: false,
      // 弹框标记
      processDialog: false
    }
  },
  created() {},
  mounted() {},
  watch: {
    processList: {
      handler(newV) {
        this.$nextTick(() => {
          this.$refs.processTable.setCurrentRow(newV[0])
          this.openProcess(newV[0])
        })
      },
      deep: true
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    empytIconSvg() {
      return require('@/assets/ico/ic_wushuju.svg')
    },
    inquiryIconSvg() {
      return require('@/assets/images/inspection/img_yiwancheng.svg')
    },
    focusOn() {
      return require('@/assets/images/graphic_result/img_guanzhukeshi.png')
    },
    danger() {
      return require('@/assets/images/graphic_result/img_danger.png')
    },
    normal_danger() {
      return require('@/assets/images/graphic_result/img_normaldanger.svg')
    }
  },
  methods: {
    tableStyle({ row }) {
      if (row.ifFollow !== undefined && row.ifFollow) {
        return 'background:rgb(249,193,206) !important;'
      }
    },
    // 打开弹窗
    setOpenProcessShow({ bhkId, deptId }) {
      this.processDialog = true
      this.collectionMark = false
      this.bhkId = bhkId || ''
      this.deptId = deptId || ''
      this.flwcntList()
    },
    // 关闭流程弹框
    closeProcessDialog() {
      this.processDialog = false
      this.proSummary = ''
    },
    // 获取体检流程列表
    flwcntList() {
      if (!this.bhkId) return
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        // 体检信息id
        bhkId: this.bhkId,
        // 部门id
        deptId: this.deptId || null
      }
      this.$msSystem.get(this.api + '/npe/getFlwcntListByBhkId-1', data, true, true, this.flwcntListSuccess, this.error)
    },
    flwcntListSuccess(data) {
      if (data.type === '00') {
        this.processList = data.flwcntList
        this.$nextTick(() => {
          this.$refs.processTable.setCurrentRow(this.processList[0])
        })
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 流程情况table单击事件
    openProcess(data) {
      this.rowIndex = data.index
      this.resultList = data.bhksubExpList
      this.proSummary = ''
      this.proSummary = data.flwcntConc ? (data.flwcntConc.flwcntConcDetailList && data.flwcntConc.flwcntConcDetailList.length ? data.flwcntConc.flwcntConcDetailList[0].organSummary : '') : ''
      this.collectionMark = data.collectionMark
      this.rowData = data
      this.inquiryMark = data.fkByDeptId.deptName == '问诊' && data.ifExve
    },
    //把每一行的索引放进row
    tableRowClassName({ row, rowIndex }) {
      row.index = rowIndex
      if (this.rowIndex === rowIndex) {
        return 'template_class1'
      }
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
/deep/.el-main {
  padding: 0;
}
/deep/.el-footer {
  height: 100px !important;
  padding: 0;
  overflow: auto;
  font-size: 12px;
  color: #45484e;
}
/deep/.footer-font {
  box-sizing: border-box;
  flex: 1;
  padding: 5px 10px;
  overflow: auto;
}
/deep/.dept {
  font-size: 12px;
  line-height: 24px;
  color: #595959;
}
/deep/.desc {
  display: inline-block;
  float: left;
  padding-left: 20px;
  font-size: 12px;
  line-height: 24px;
  color: #45484e;
}
/deep/.select-row {
  background-color: #ffd479 !important;
}
/deep/.template_class1 {
  background: #ffd479 !important;
}
/deep/.el-table--striped .el-table__body tr.template_class1 td.el-table__cell {
  background: transparent !important;
}
/deep/.qualify-class {
  background: #ffebf0 !important;
}
/deep/.desc div {
  display: inline-block;
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 500px;
}
</style>
