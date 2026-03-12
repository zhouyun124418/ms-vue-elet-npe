<template>
  <!-- 图文复核 -->
  <div class="review-graphic-index">
    <!-- 头部 -->
    <div class="control-bar-index">
      <!--部门下拉-->
      <action-index
        :layoutActionList="layoutActionList"
        @chal="chal"
        @wjck="wjck"
        @cx="searchObj"
        @bc="save"
        @tg="
          $msSystem.throttle(() => {
            beforeReviewDgnComTag('1')
          }, 2000)
        "
        @th="openBackDialog"
        @chex="revoke"
        @lc="viewProcess"
        @zl="relatedData"
        @wz="historyWz(0)"
        @ls="historyWz(1)"
        @plcx="batchRevoke"
        @eventExit="eventExit"
      >
        <dropdown-index :dropdown="dropdown" @ks="deptChanged"></dropdown-index>
      </action-index>
      <dept-search-index-3 ref="deptSearchIndex" @eventTableCurrent="personSelected" :deptSearchModule="3" :deptSearchType="1" :deptId="dept.rid" :editing="ifEditing" :isReview="true">
        <template slot="rightSlot">
          <graphic-dept-index ref="graphicIndex" :ifReviewCanModify="ifReviewCanModify" :isReview="true"></graphic-dept-index>
        </template>
      </dept-search-index-3>
    </div>
    <!-- 流程弹框 -->
    <process-index :ref="processGraphic"></process-index>
    <!-- 资料弹框 -->
    <remind-bhk-index :ref="remindBhkGraphic"></remind-bhk-index>
    <!-- 问诊、历史问诊弹出框-->
    <history-index :deptCheck="dept" :ref="historyGraphic" :isReview="true"></history-index>
    <!-- 批量撤销弹框 -->
    <batch-revoke-index ref="batchRevokeRef" @close="closeBatchRevoke"></batch-revoke-index>
    <!-- 退回弹框 -->
    <el-dialog custom-class="ms-dialog" title="退回意见" width="600px" :visible.sync="backInspectionFrom.dialogVisible" :close-on-click-modal="false" @close="closeDialog" @open="reasondialogOpen">
      <el-form class="ms-form" key="backInspectionFrom" :rules="backInspectionFromRules" ref="backInspectionFrom" :model="backInspectionFrom" backInspectionFromlabel-position="right">
        <div class="ms-subtitle-exve-textarea">
          <el-form-item label-width="" label="" prop="exveRmk" :rules="backInspectionFromRules.exveRmk">
            <el-input class="ms-textarea" maxlength="500" style="width: 100%!important;" type="textarea" :rows="4" resize="none" v-model="backInspectionFrom.exveRmk" placeholder="请输入..." ref="backReasonRef"></el-input>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="backInspectionFrom.dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="beforeReviewDgnComTag('2')">确认</el-button>
      </span>
    </el-dialog>
    <QuestionnaireDialog ref="qustionnaireRef" :selectRow="bhk"></QuestionnaireDialog>
    <DeptChaDialog ref="deptChaDialog" :deptCheck="dept"></DeptChaDialog>
  </div>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'
import ToolsSelf from './js/tool.js'
import RemindBhkIndex from '../../dept_exam/components/remind_bhk/Index.vue'
import ProcessIndex from '../../dept_exam/components/process/Index.vue'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import BatchRevokeIndex from '../components/batch_revoke/Index'
import GraphicDeptIndex from './components/Index.vue'
import QuestionnaireDialog from '@/components/system/questionnaire/Index.vue'
import DeptChaDialog from '@/views/dept_exam/components/department_chal/Index.vue'

export default {
  name: 'ReviewGraphicIndex',
  components: {
    ProcessIndex,
    RemindBhkIndex,
    HistoryIndex,
    BatchRevokeIndex,
    GraphicDeptIndex,
    QuestionnaireDialog,
    DeptChaDialog
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      toolSelf: ToolsSelf,
      menuCode: '0ada811620b62857',
      processGraphic: 'processGraphic' + this.$msSystem.uuid(),
      remindBhkGraphic: 'remindBhkGraphic' + this.$msSystem.uuid(),
      historyGraphic: 'historyGraphic' + this.$msSystem.uuid(),
      visibleHistoryDialog: false,
      visibleHistoryRecord: false, // 历史记录
      dialogHistoryVisible: false,
      relatedDataVisible: false, // 资料
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tg', disabled: true },
        { name: 'th', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'lc', disabled: true },
        { name: 'zl', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'plcx', disabled: false },
        { name: 'wjck', disabled: true },
        { name: 'chal', disabled: false }
      ],
      dropdown: [
        {
          name: 'ks',
          reportName: '',
          ico: require('@/assets/ico/ic_tianjiakeshi.svg'),
          list: []
        }
      ],
      bhkId: '-1', // 流程弹框体检ID
      deptId: '-1', // 流程弹框科室ID
      indexKey: 1, // 右侧结果描述刷新
      getIndex: null, // 右侧结果描述选中数据ID
      getIndexList: [], // 右侧结果描述选中数据集合
      deptList: [], // 部门下拉列表
      dept: { rid: '', deptName: '' }, // 部门下拉选中数据
      bhk: { rid: '', fkByEmpId: { rid: '' }, ifSpecialPeType: false, ifFinishExmitmblas: false }, // 左侧人选选中数据
      empId: '',
      ifEditing: false,
      disabledEdit: false,
      specialButton: {},
      msForm: {
        rid: '',
        bhkitmName: '',
        mark: true,
        bhksubId: '',
        ifQualified: false,
        ifDelay: false,
        ifMissItem: false,
        ifFollow: false,
        ifALevel: false,
        ifBLevel: false,
        rslt: '',
        proSummary: '',
        sicknessList: [],
        picList: [],
        picArrList: [],
        recordList: [],
        itmrsltempList: []
      },
      msFormRecord: {},
      ifShowImg: true, //
      itemList: [], // 科室项目列表
      bhkitmPeTypeList: [], // 图文数据集合
      // 退回弹出框
      backInspectionFrom: {
        dialogVisible: false,
        exveRmk: ''
      },
      backInspectionFromRules: {
        exveRmk: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请填写退回意见')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      ifReviewCanModify: true
    }
  },
  watch: {},
  created() {},
  mounted() {
    // tabs将要移除事件
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    //判断配置是否可以修改
    this.$msApiCache.parameterCacheValue(this, 'IF_IMAGE_RECHECK_MODIFY', parameterValue => {
      this.ifReviewCanModify = parameterValue == '1' ? true : false
    })

    if (this.ifReviewCanModify) {
      this.layoutActionList = [
        { name: 'cx', disabled: false },
        { name: 'bc', disabled: true },
        { name: 'tg', disabled: true },
        { name: 'th', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'lc', disabled: true },
        { name: 'zl', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'plcx', disabled: false },
        { name: 'wjck', disabled: true },
        { name: 'chal', disabled: false }
      ]
    } else {
      this.layoutActionList = [
        { name: 'cx', disabled: false },
        { name: 'tg', disabled: true },
        { name: 'th', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'lc', disabled: true },
        { name: 'zl', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'plcx', disabled: false },
        { name: 'wjck', disabled: true },
        { name: 'chal', disabled: false }
      ]
    }

    // 科室
    this.initDeptOption()
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    packIconSvg() {
      return require('@/assets/ico/ic_wenjianjia.svg')
    },
    followIconSvg() {
      return `background: url(${require('@/assets/ico/ic_warning.svg')}) center center no-repeat`
    },
    empytIconSvg() {
      return require('@/assets/ico/ic_wushuju.svg')
    }
  },
  methods: {
    chal() {
      this.$refs.deptChaDialog.dialogVisible = true
    },
    wjck() {
      this.$refs.qustionnaireRef && this.$refs.qustionnaireRef.setShow()
    },
    reasondialogOpen() {
      this.$nextTick(() => {
        this.$refs.backReasonRef.focus()
      })
    },
    /**
     * 初始化科室选项
     */
    initDeptOption() {
      this.$msSystem.get(
        this.api + '/npe/getNeedReviewDeptList-1',
        { reviewType: 2 },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.deptList = data.deptList
            // 对下拉列表赋值
            this.dropdown[0].list = this.deptList.map(item => {
              const menuname = item.deptName
              this.$set(item, 'menuname', menuname)
              return item
            })
            // 默认选中第一个科室
            if (this.deptList.length > 0) {
              this.dept = this.deptList[0]
              this.$set(this.dropdown[0], 'reportName', this.deptList[0].deptName)
            } else {
              this.enableToolbar(['cx', 'plcx', 'chal'])
            }
            // 左侧人员方法
            this.$refs['deptSearchIndex'].setSearch()
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    /**
     * 流程弹框
     */
    viewProcess() {
      if (!this.bhk.rid) return this.$msSystem.message(`当前人员无流程信息`, 'error')
      this.$nextTick(() => {
        this.$refs[this.processGraphic] && this.$refs[this.processGraphic].setOpenProcessShow({ bhkId: this.bhk.rid, deptId: this.dept.rid })
      })
    },

    // 查询
    searchObj() {
      this.$refs['deptSearchIndex'].setSearch()
    },
    /**
     *  打开退回弹出框
     */
    openBackDialog() {
      this.backInspectionFrom.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.backInspectionFrom.clearValidate()
      })
    },
    /**
     *  复核通过（1）、退回（2）
     */
    beforeReviewDgnComTag(index) {
      let param = {}
      if (index == 1) {
        ToolsSelf.commitBhksub(this, false, this.tongguo)
      } else if (index == 2) {
        this.$refs.backInspectionFrom.validate(val => {
          if (val) {
            param = {
              bhkId: this.bhk.rid,
              deptId: this.dept.rid,
              reviewResult: 2,
              backReason: this.backInspectionFrom.exveRmk
            }
            this.backInspectionFrom.dialogVisible = false
            this.$msSystem.post(
              this.api + '/npe/saveFlwcntReviewInfo-1',
              param,
              true,
              true,
              data => {
                this.$store.commit('ROUTER_LOADING', false)
                if (data.type === '00') {
                  this.$msSystem.message(`${data.mess}`, 'success')
                  this.$refs['deptSearchIndex'].setSearch()
                } else if (data.type === '99') {
                  this.$router.push({ name: 'MsError', params: { mess: data.mess } })
                } else {
                  this.$msSystem.message(`${data.mess}`, 'error')
                }
              },
              this.error
            )
          }
        })
      }
    },

    tongguo() {
      let param = {}
      param = {
        bhkId: this.bhk.rid,
        deptId: this.dept.rid,
        reviewResult: 1
      }
      this.$msSystem.post(
        this.api + '/npe/saveFlwcntReviewInfo-1',
        param,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            this.$refs['deptSearchIndex'].setSearch()
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },

    // 弹窗关闭事件
    closeDialog() {
      this.backInspectionFrom.exveRmk = ''
    },
    /**
     * 撤销
     */
    revoke() {
      const data = {
        bhkId: this.bhk.rid,
        deptId: this.dept.rid
      }
      this.$msSystem.post(
        this.api + '/npe/revokeFlwcntReviewInfo-1',
        data,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.$msSystem.message(`${data.mess}`, 'success')
            this.$refs['deptSearchIndex'].setSearch()
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },

    // 保存
    save() {
      ToolsSelf.commitBhksub(this, false)
    },

    /**
     * 科室变化
     * @param item
     */
    deptChanged(index) {
      const deptCheck = this.dropdown[0].list[index]
      if (deptCheck.rid === this.dept.rid) {
        return
      }
      this.dept = deptCheck
      // 按钮文本赋值
      this.$set(this.dropdown[0], 'reportName', this.dept.deptName)
      this.$refs['deptSearchIndex'].setSearch()
    },

    // 图文详情
    changeGraphicData(itemList, ifEditing) {
      this.itemList = itemList
      this.ifEditing = ifEditing
      this.$nextTick(() => this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef']))
      // 控制按钮显示
      if (!itemList.length) ToolsSelf.btnAllDisabled(this)
    },

    personSelected(row) {
      // 弹框组件数据初始化
      this.$refs['graphicIndex'] && this.$refs['graphicIndex'].setInitData()
      this.bhk = { rid: '', fkByEmpId: { rid: '' }, ifSpecialPeType: false, ifFinishExmitmblas: false }
      if (row) {
        this.bhk = row
        // 获取图文详情
        ToolsSelf.getBhkitmList(this)
      } else {
        this.enableToolbar(['cx', 'plcx', 'chal'])
      }
    },

    /**
     * 问诊弹框
     */
    historyWz(tabType) {
      if (!this.bhk.fkByEmpId.rid) return
      this.$refs[this.historyGraphic] && this.$refs[this.historyGraphic].setShow(tabType, this.bhk.fkByEmpId.rid)
    },

    /**
     * 资料弹框
     */
    relatedData() {
      if (!this.bhkId) return
      this.$refs[this.remindBhkGraphic] && this.$refs[this.remindBhkGraphic].setShow(this.bhkId)
    },
    /**
     * 批量撤销
     */
    batchRevoke() {
      this.$refs.batchRevokeRef.setShow(this.dept.rid, 3, CodeEnum.GRAPHICDEPT.key)
    },
    /**
     * 关闭批量撤销弹出框
     */
    closeBatchRevoke() {
      this.$refs['deptSearchIndex'].setSearch()
    },
    eventExit() {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    },

    /**
     * 启用工具栏按钮
     */
    enableToolbar(enableButton) {
      this.layoutActionList.forEach(item => {
        if (item.name === 'wz') {
          this.$set(item, 'disabled', this.specialButton.enableWZ && enableButton.indexOf(item.name) >= 0 ? false : true)
        } else if (item.name === 'zl') {
          this.$set(item, 'disabled', this.specialButton.enableZL && enableButton.indexOf(item.name) >= 0 ? false : true)
        } else if (item.name === 'ls') {
          this.$set(item, 'disabled', this.specialButton.enableLS && enableButton.indexOf(item.name) >= 0 ? false : true)
        } else {
          this.$set(item, 'disabled', enableButton.indexOf(item.name) >= 0 ? false : true)
        }
      })
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.review-graphic-index {
  height: 100%;
  background: var(--pageBackGroundColor);
  .control-bar-index {
    height: 100%;
  }
  .review-graphic-index-box {
    height: 100%;
    > div {
      height: 100%;
    }
    &-tab {
      display: -webkit-box;
      align-items: center;
      overflow-x: auto;
      background: linear-gradient(180deg, #fff, #f2f7f9);
      box-shadow: 0 4px 13px -9px #c2d0df, 0 0 0 0 #c6cfde inset, 0 -1px 0 0 #c6cfde inset;
      &-li {
        height: 30px;
        padding: 0 20px;
        font-size: 12px;
        line-height: 30px;
        text-align: center;
        cursor: pointer;
        background: #eef2f7;
        border-right: 1px solid #c6cfde;
        border-bottom: 1px solid #c6cfde;
      }
      .active {
        font-weight: 600;
        color: #3953b3;
        background: linear-gradient(180deg, #fff, #f2f7f9);
      }
    }
    &-qualified-img {
      display: inline-block;
      width: 11px;
      height: 11px;
      margin-right: 8px;
      background-size: 100% 100% !important;
    }
    /deep/ .ms-table {
      // border-bottom: 1px solid #c6cfde !important;
    }
    .el-table tbody tr {
      pointer-events: none;
    }
  }
}
.review-graphic-index-layout {
  height: 100% !important;
  /deep/ .el-aside {
    height: 100% !important;
  }
  /deep/ .el-main {
    padding: 0 !important;
    overflow: hidden !important;
    border-right: 1px solid #c6cfde;
    border-left: 1px solid #c6cfde;
  }
  &-radio-group {
    margin-top: 7px;
    margin-bottom: 5px;
    /deep/ .el-checkbox .el-checkbox__label {
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
      color: #000;
    }
    /deep/ .el-checkbox .el-checkbox__inner {
      width: 16px;
      height: 16px;
      border: 1px solid #2683eb !important;
      border-radius: 50% !important;
    }
    /deep/ .el-checkbox .el-checkbox__inner::after {
      left: 5px;
      height: 8px;
    }
  }
  &-heard-line {
    margin: 8px 0;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    line-height: 12px;
    color: #202937;
    text-align: left;
  }
}
.el-form-item {
  width: 100%;
}
.collapsed {
  width: 23px;
  height: 100%;
  background: linear-gradient(90deg, #f2f7f9, #fff);
  .collapse-button {
    width: 100%;
    line-height: 28px;
    text-align: center;
  }

  /*  .collapsed-panel {
    width: 12px;
    margin: 0 5px;
    font-size: 12px;
    font-family: 'Harmony Bold', 'Microsoft YaHei', '微软雅黑';
    font-weight: 600;
    color: #22548c;
    line-height: 14px;
    text-align: center;
    position: absolute;
    top: calc(50% - 120px);
  } */
  .collapsed-panel {
    display: flex !important;
    align-items: center;
    justify-content: center;
    height: calc(100% - 60px) !important;
    padding-left: 7px !important;
    font-size: 12px !important;
    color: #22548c !important;
  }
}
.template-search {
  padding: 9px 12px;
  .ms-input {
    width: 100% !important;
  }
}
.disease-select {
  width: 98%;
  font-size: 12px;
  // padding: 10px 20px;
  // border-bottom: 1px#c6cfde solid;
  white-space: pre-line;
}
.errorItem {
  color: red !important;
}
.img-delete {
  position: absolute;
  top: 8px;
  right: 8px;
  font-size: 16px;
  color: #fff;
  cursor: pointer;
}
.img-check {
  position: absolute;
  bottom: 10px;
  left: 0;
  width: 100%;
  height: 25px;
  font-size: 12px;
  line-height: 25px;
  color: #fff;
  text-align: center;
  background: rgba(17, 170, 102, 0.5);
}
.imgSelected {
  border: 2px solid #46ac00;
  border-bottom: none;
}
.imgUnSelected {
  border: 2px solid rgba(0, 0, 0, 0);
  border-bottom: none;
}
.el-checkbox-l {
  padding: 0 9px;
  margin: unset !important;
  border: 1px solid #a8b6cd;
  border-top-left-radius: 4px;
  border-bottom-left-radius: 4px;
}
.el-checkbox-c {
  padding: 0 9px;
  margin: unset !important;
  border-top: 1px solid #a8b6cd;
  border-bottom: 1px solid #a8b6cd;
}
.el-checkbox-r {
  padding: 0 9px;
  margin: unset !important;
  border: 1px solid #a8b6cd;
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
}
.el-checkbox-all {
  padding: 0 9px;
  margin-left: 6px;
  border: 1px solid #a8b6cd;
  border-radius: 4px;
}
/deep/ .el-checkbox-all .el-checkbox__input.is-checked .el-checkbox__inner,
.el-checkbox__input.is-indeterminate .el-checkbox__inner {
  background: #de4b4b !important;
}
/deep/ .el-checkbox-all .el-checkbox__input.is-checked .el-checkbox__inner {
  border: 1px solid #de4b4b !important;
}
.ms-form .el-form-item {
  margin-bottom: 0 !important;
}
.img-div {
  margin: 8px 2% 0 0;
}
.img-div .el-form-item {
  margin-bottom: unset !important;
}
.control-bar-index {
  height: 100% !important;
}
.ms-subtitle-exve-textarea {
  padding: 13px 13px 5px;
  .el-form-item {
    width: 100%;
  }
}
.brief-summary-text {
  padding: 2px 20px;
  font-size: 12px;
  // border-bottom: 1px#c6cfde solid;
  white-space: pre-line;
}
</style>

<style lang="less">
.qualify-class {
  background: #ffebf0 !important;
}

// .el-table--striped .el-table__body tr.qualify-class td.el-table__cell {
//   background: unset !important;
// }
.template_class {
  background: #ffd479 !important;
}
.el-table--striped .el-table__body tr.template_class td.el-table__cell {
  background: unset !important;
}

// .ms-table .el-table__body tr.el-table__row--striped td {
//   box-shadow: unset !important;
// }
.el-checkbox__input.is-disabled.is-checked .el-checkbox__inner::after {
  border-color: #2683eb;
}
.el-checkbox-all .el-checkbox__input.is-disabled.is-checked .el-checkbox__inner::after {
  border-color: #fff;
}
.el-tooltip__popper {
  max-width: 800px;
}
</style>
