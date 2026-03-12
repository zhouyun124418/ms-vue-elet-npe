<template>
  <!-- 职业主检判断 -->
  <div class="inspection-occu-index">
    <!-- fastreport 导出pdf并上传-->
    <action-index ref="actionIndex" :layoutActionList="layoutActionList" @dcttp="dcttp" @jbpp="jbpp" @yl="yl" @bctp="previewPic" @bctj="eventQueryDetail" @chal="eventChaL" @cx="query" @tj="$msSystem.throttle(submit, 2000)" @chex="revoke" @bc="saveAction" @plhg="batchSubmit" @zl="relatedData" @wz="historyBar(0)" @ls="historyBar(1)" @eventExit="eventExit" :layoutList="[0, 2]">
      <!-- <template slot="right-left">
        <div class="joint-doctor"></div>
      </template> -->
      <template slot="btn-right">
        <el-button style="  padding: 0 12px;background: none;border: none;" :disabled="picDisabled" @click="previewPic">
          <div style="display: flex;flex-direction: column;align-items: center;">
            <img src="~@/assets/ico/ic_yulan.png" style="height: 26px;" />
            <span style="height: 12px; margin-top: 4px; font-size: 12px; line-height: 12px; color: rgb(95, 99, 105);">本次图片</span>
          </div>
        </el-button>
      </template>
    </action-index>
    <dept-search-index-7 ref="deptSearchIndex" @eventTableCurrent="changeBhkPerson" :deptSearchModule="7" @eventTableMultipleChoice="multipleChoice" :editing="editingMark" @seteditingMark="seteditingMark" @changeLock="changeLock" @eventIfPanelShow="handleIfPanelShow">
      <template slot="rightSlot" v-if="deptSearchState != 4">
        <right-part ref="searchResult" @setMessageList="setMessageList" @changeBtnStatus="changeBtnStatus" @setSearch="setSearch" @changeEditingMark="changeEditingMark" @getDctId="getDctId" @staticRefresh="staticRefresh"></right-part>
      </template>
      <template slot="rightSlot" v-if="deptSearchState == 4">
        <OccuDetail ref="searchResult" @setMessageList="setMessageList" @changeBtnStatus="changeBtnStatus" @setSearch="setSearch" @changeEditingMark="changeEditingMark" @getDctId="getDctId"></OccuDetail>
      </template>
    </dept-search-index-7>
    <!-- 体检详情 -->
    <info-detail-index ref="infoDetailRef" :select-row="selectRow" :onlyInfo="true"></info-detail-index>
    <dct-index ref="dctDataRef" :select-row="selectRow"></dct-index>
    <!-- <ms-fastreport :ref="msFastreport"></ms-fastreport> -->
    <npe-fastreport :ref="msFastreport"></npe-fastreport>
    <!-- 主检撤销保留主检日期弹框提示 -->
    <revoke-index ref="revokeRef" @confirm="revokeConfirm"></revoke-index>
    <ChaDialog ref="chaDialogRef"></ChaDialog>
  </div>
</template>

<script>
import RightPart from './RightPart.vue'
import OccuDetail from './OccuDetail.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from './js/tool'
import InfoDetailIndex from '@/views/statis/condition/components/InfoDetailIndex'
import DctIndex from '@/views/inspection/components/dctdata/Index'
import RevokeIndex from '../components/revoke/Index'
import ChaDialog from '@/views/management/medical/components/ChaDialog.vue'

export default {
  name: 'InspectionOccuIndex',
  components: {
    RightPart,
    InfoDetailIndex,
    RevokeIndex,
    DctIndex,
    OccuDetail,
    ChaDialog
  },
  data() {
    return {
      visible: true,
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'plhg', disabled: true },
        { name: 'zl', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'bctj', disabled: true },
        { name: 'jbpp', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'dcttp', disabled: true },
        { name: 'chal', disabled: false }
      ],
      remindBhkRef: 'remindBhkOccRef' + this.$msSystem.uuid(),
      historyOcc: 'historyOcc' + this.$msSystem.uuid(),
      ifConnect: false,
      ifBatch: false,
      boundaries: null,
      // 历史记录弹框
      histooryMark: false,
      menuCode: '4bc9a7a28d87fde1',
      submitDisabled: false,
      revokeDisabled: false,
      zyActive: 0,
      // 选中的人员
      bhkPerson: {},
      // 提供给主检下面查询问诊信息的查询条件
      bhkPeTypeData: {
        bhkId: null,
        peType: null
      },
      // 性别
      sex: '',
      // 辅助主检集合
      assistInspectList: [],
      visable: false,

      // 判断前端人员主检查数据是否发生改变标记
      editingMark: false,
      // 缓存数据（初始）
      cacheMsForm: {},
      // 是否开启监听标记
      ifWatchMark: false,
      keyName: 'codeName',
      startDatePicker: {
        disabledDate: time => {
          return new Date().getTime() > time.getTime()
        }
      },
      selectRow: {},
      parameterPrintList: [],
      msFastreport: 'frprint' + this.$msSystem.uuid(),
      dctId: '',
      deptSearchState: 1
    }
  },

  created() {
    this.getPrintModelList()
  },
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    // 缓存数据初始化
    Tool.initCacheMsForm(this)
    // 主窗口tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
    // 职业、放射建议模板
    Tool.getDgnrecpraList(this)
  },
  computed: {
    picDisabled() {
      return this.selectRow.rid == undefined
    },
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  watch: {},
  methods: {
    eventChaL() {
      this.$refs.chaDialogRef.dialogVisible = true
    },
    getDctId(id) {
      this.dctId = id
    },
    dcttp() {
      this.$refs.dctDataRef.dialogVisible = true
    },
    jbpp() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDgnSickByBhkId-1',
        {
          bhkId: this.selectRow.rid,
          peType: this.selectRow.peType
        },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message('疾病匹配成功', 'success')
            this.$refs.searchResult.jbpp(data.deptSickList, data.simpleCodeList)
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        }
      )
    },
    setMessageList(remindMessList) {
      this.$refs.actionIndex.setMessageList(remindMessList, false)
    },
    changeLock(dgnLock, comTag) {
      this.$refs.searchResult && this.$refs.searchResult.changeButtonDisabled(comTag, dgnLock)
    },
    yl() {
      let arr = _.filter(this.parameterPrintList, ['peType', this.selectRow.peType]) ?? []
      if (this.selectRow.ifRhk) {
        arr = arr.filter(o => o.ifRecheck)
      }
      if (arr.length == 0) {
        return this.$msSystem.message(`请配置模板`, 'error')
      }
      const { rid, peType } = this.selectRow
      const occworkInfoList = this.$store.state.occworkInfoList[0] ?? {}
      const params = { printId: arr[0].rid, printTag: 2, peType, ifSeal: false, rid, workInfoId: occworkInfoList?.rid }
      this.$msSystem.postJson(this.api + '/npe/getBhkReportPrint-1', params, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        const { reportCode, reportFilePath, versionNumber } = data.report
        this.$refs[this.msFastreport] && this.$refs[this.msFastreport].rpt1(reportCode, this.file + reportFilePath, versionNumber, data.rptDatas, data.RptDataRefs, '0')
      })
    },
    getPrintModelList() {
      this.$msSystem.get(this.api + '/npe/getParameterPrintList-1', {}, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
        this.parameterPrintList = _.filter(data.parameterPrintList, o => o.ifDefault && o.ifPrint && o.peType)
        console.log('this.parameterPrintList', this.parameterPrintList)
      })
    },
    previewPic() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBhksubpicById-1',
        {
          bhkId: this.selectRow.rid
        },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            if (data.annexList.length == 0) return this.$msSystem.message(`本次体检无图片`, 'error')
            const arr = data.annexList.map(item => {
              if (item.split(',').length > 1) {
                return item
                  .split(',')
                  .map(it => `${process.env.VUE_APP_FILE}${it}`)
                  .join(',')
              }
              return `${process.env.VUE_APP_FILE}${item}`
            })
            this.$msSystem.windowTop()['imagePreview'](arr, 0)
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        }
      )
    },
    eventQueryDetail() {
      this.$refs.infoDetailRef.dialogVisible = true
    },
    //组件传过来的判断是否编辑过
    changeEditingMark(e) {
      this.editingMark = e
    },
    setSearch() {
      this.$refs['deptSearchIndex'].setSearch(1, true)
    },
    /**
     * 静态刷新且跳转下一条
     */
    staticRefresh() {
      return this.$refs['deptSearchIndex'].refreshTable()
    },
    //改变btn禁用状态
    changeBtnStatus(data, isJbppDisabled) {
      this.layoutActionList = data
      if (this.selectRow.rid) {
        this.layoutActionList.forEach(item => {
          if (item.name == 'bctj' || item.name == 'yl' || item.name == 'jbpp') {
            item.disabled = false
          }
          if (item.name == 'jbpp' && isJbppDisabled) {
            item.disabled = true
          } else if (item.name == 'jbpp' && !isJbppDisabled) {
            item.disabled = false
          }
        })
      }
    },

    // 主检结束生成pdf上传
    async callbackCommit(operate, reportName, uploadUrl) {
      // pdf上传-保存成功
      Tool.uploadPdfFile(this, uploadUrl)
    },
    // 判断服务是否连接成功
    connect(connect) {
      if (connect && !this.ifConnect && !this.ifBatch) return this.saveAction(true)
      if (connect && !this.ifConnect && this.ifBatch) return this.batchSubmitList()
    },
    seteditingMark() {
      this.editingMark = false
    },
    /**
     *切换人员事件
     */
    changeBhkPerson(row, index, ifBhkCodeSearch, deptSearchState) {
      this.deptSearchState = deptSearchState
      this.selectRow = { ...row }
      this.$nextTick(() => {
        this.$refs.searchResult.changeBhkPerson(row, index, ifBhkCodeSearch)
      })
    },

    /**
     * 多选
     */
    multipleChoice(rowList) {
      this.$nextTick(() => {
        this.$refs.searchResult.multipleChoice(rowList)
      })
    },

    /**
     * 缓存历史数据
     */
    cacheOldFormData() {
      this.editingMark = Tool.compareParameterModify(this)
    },

    /**
     * 查询
     */
    query() {
      this.$refs['deptSearchIndex'].getListByTab()
    },

    /**
     * 提交
     */
    submit() {
      this.$refs.searchResult.submit()
    },

    /**
     * 保存方法
     * ifSubmit是否提交
     */
    async saveAction(ifSubmit) {
      this.$refs.searchResult.saveAction(ifSubmit)
    },

    /**
     * 批量合格
     */
    batchSubmit() {
      this.$refs.searchResult.batchSubmit()
      // this.ifConnect = false
      // this.ifBatch = true
      // this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
    },

    /**
     * 撤销
     */
    revoke() {
      this.$refs.revokeRef.setShow()
    },

    // 确认撤销(保留主检日期)
    revokeConfirm(type) {
      this.$refs.searchResult.revoke(type)
    },

    /**
     * 提醒资料
     */
    relatedData() {
      this.$refs.searchResult.relatedData()
    },
    /**
     * 顶部历史记录弹框
     */
    historyBar(data) {
      this.$refs.searchResult.historyBar(data)
      // if (!this.inspectionOccuForm.empId) return
      // this.$refs[this.historyOcc] && this.$refs[this.historyOcc].setShow(data, this.inspectionOccuForm.empId)
    },
    // tab关闭
    eventExit() {
      if (this.editingMark) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', {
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
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    //左侧人员列表折叠展开事件
    handleIfPanelShow(e) {
      if (!e) {
        //折叠
        this.$refs.searchResult && this.$refs.searchResult.handlePersonInfoCard(true)
      } else {
        //展开
        this.$refs.searchResult && this.$refs.searchResult.handlePersonInfoCard(false)
      }
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.inspection-occu-index {
  height: 100%;
  background: var(--pageBackGroundColor);
}
.occ-right-main {
  height: 100%;
  border-left: 1px solid #c6cfde;
}
.joint-doctor {
  // position: absolute;
  // right: 70px;
  // top: 13px;
  display: flex;
  align-items: center;
  min-width: 110px;
  height: 28px;
  margin-right: 10px;
  font-size: 12px;
  line-height: 30px;
  .lable {
    color: rgba(20, 40, 93, 1);
  }
  .value {
    color: rgba(34, 84, 140, 1);
  }
  .more-doctor {
    max-width: 200px;
    overflow: hidden;
    color: rgba(28, 40, 73, 1);
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }
}
.joint-doctor-popover-main {
  border-bottom: 1px #c6cfde solid;
  /deep/ .el-table__body-wrapper {
    background-color: white;
  }
}
.joint-doctor-popover-bottom {
  height: 39px;
  padding: 5px;
  text-align: right;
}
.joint-doctor-popover-button-add {
  float: left;
  width: 16px;
  height: 16px;
  margin-right: 4px;
  content: url('../../../assets/images/basic/add.svg');
}
.joint-doctor-popover-button-down {
  float: right;
  width: 12px;
  height: 6px;
  margin-top: 7px;
  margin-left: 4px;
  content: url('../../../assets/images/inspection/down.svg');
}
.inspection-layout {
  height: 100%;
  /deep/ .el-aside {
    height: 100%;
    border-right: 1px #c6cfde solid;
    box-shadow: 0 0 8px 1px rgba(92, 107, 131, 0.26), 1px -1px 0 0 #c6cfde inset, 0 1px 0 0 #c6cfde inset;
  }
  /deep/ .el-main {
    padding: 0;
  }
}
.inspection-rmk-line {
  display: flex;
  padding: 5px;
  font-size: 12px;
  color: #004bc7;
  user-select: none;
  background: #f4f9ff;
  border-bottom: 1px #c6cfde solid;
  &-icon {
    width: 16px;
    height: 16px;
    margin-right: 6px;
    margin-left: 10px;
    content: url('../../../assets/images/inspection/info.svg');
  }
}
.ms-subtitle-button {
  margin-left: 9px;
  .el-button {
    padding: 0;
    font-size: 12px;
    color: rgba(0, 0, 0, 1);
    i {
      float: left;
      width: 12px;
      height: 12px;
      margin-right: 4px;
    }
  }
  &-recovery {
    width: 14px;
    height: 10px;
    content: url('../../../assets/images/inspection/recovery.svg');
  }
  &-qualified {
    content: url('../../../assets/images/inspection/qualified.svg');
  }
  &-import {
    content: url('../../../assets/images/inspection/import.svg');
  }
  &-update {
    content: url('../../../assets/images/inspection/ic_update.svg');
  }
  &-select {
    content: url('../../../assets/images/inspection/select.svg');
  }
}
.ms-subtitle-checkbox {
  position: absolute;
  right: 15px;
}
.ms-subtitle-textarea {
  padding: 13px 13px 5px;
  background: white;
  /deep/ .el-textarea__inner {
    overflow: auto !important;
  }
  .el-form-item {
    width: 100%;
  }
}
.ms-subtitle-tab {
  position: relative;
  border-top: 1px #c6cfde solid;
  &-button {
    position: absolute;
    top: 2px;
    right: 30px;
    height: 24px !important;
    border-radius: 14px !important;
  }
  &-main-fc-row {
    margin-top: 10px;
    margin-right: 5px;
    margin-bottom: 10px;
    white-space: nowrap;
  }
  &-main {
    background-color: white;
    .el-table {
      /deep/ tbody tr {
        height: 44px;
      }
      /deep/ .el-form-item {
        margin-bottom: 0 !important;
      }
      /deep/ .ms-date-picker {
        width: 115px !important;
        margin-right: 10px;
      }
    }
    .no-abnormal-row {
      width: 12px;
      height: 1px;
      margin: auto;
      border-bottom: 1px solid rgba(32, 41, 55, 1);
    }
  }
  .shine-type {
    height: 30px;
    padding: 6px 13px;
    font-size: 12px;
    color: rgba(56, 56, 56, 1);
    user-select: none;
    background: rgba(255, 255, 255, 1);
    border-bottom: 1px #c6cfde solid;
  }
  .abnormal-item-title {
    height: 30px;
    padding: 6px 13px;
    font-size: 12px;
    color: rgba(20, 40, 93, 1);
    text-align: center;
    user-select: none;
    background: rgba(222, 230, 238, 1);
    border-bottom: 1px #c6cfde solid;
  }
  .abnormal-item-main {
    padding: 8px 12px;
    .el-form-item {
      width: 100%;
    }
  }
}
.reminder-image {
  float: right;
  margin-top: 4px;
  margin-left: 3px;
  cursor: pointer;
}
.select-more {
  width: 100% !important;
}
.ms-custom-select.ms-select-popper.el-select-dropdown .el-select-dropdown__list .el-select-dropdown__item {
  height: 50px !important;
  line-height: unset !important;
}
.dgnadv-line-div {
  > div:first-child {
    display: flex;
    padding: 5px 0;
    font-size: 14px;
    font-weight: bold;
    color: rgba(0, 0, 0, 1);
  }
  > div:last-child {
    max-width: 300px;
    overflow: hidden;
    font-size: 12px;
    color: rgba(135, 135, 135, 1);
    text-overflow: ellipsis;
  }
  .mhkadv-type-style {
    height: 18px;
    padding: 0 4px;
    margin-top: 2px;
    margin-left: 4px;
    font-size: 10px;
    text-align: center;
    letter-spacing: 1px;
  }
}
.common-words-bottom-line {
  height: 1px !important;
  background: #d8d8d8 !important;
}
/deep/ .joint-doctor-popover {
  > .el-popover {
    top: 40px !important;
    right: 0 !important;
    padding: 0 !important;
    background-color: white;
  }
}
.showOverTooltip {
  display: -webkit-box;
  overflow: hidden;
  text-overflow: ellipsis;

  /* 这里是3行 */
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

/* 辅助主检样式 */
.assist-inspection-main {
  padding: 12px 18px;
  margin-right: 1px;
  background: rgba(227, 246, 254, 1);
  border: 1px solid rgba(135, 206, 253, 1);
  .assist-inspection-line {
    padding: 6px 0;
  }
  .assist-inspection-line:not(:last-child) {
    border-bottom: 1px dashed rgba(157, 215, 253, 1);
  }
  .assist-inspection-item {
    padding: 5px !important;
    font-size: 12px;
    &-left {
      display: flex;
      font-size: 12px;
      user-select: none;
      .inspection-tips {
        min-width: 94px;
        height: 20px;
        padding: 0 4px;
        margin-right: 12px;
        text-align: center;
        border-radius: 2px;
      }
      .inspection-text {
        position: relative;
        width: calc(100% - 120px);
        line-height: 20px;
        > span {
          color: #005ac2;
        }
        > img {
          position: relative;
          top: 2px;
          margin: 0 8px;
        }
      }
    }
    &-right {
      padding-right: 12px;
      text-align: right;
    }
    &-add {
      color: rgba(34, 84, 140, 1) !important;
      cursor: pointer;
    }
    &-btn {
      position: relative;
      top: 2px;
      content: url('../../../assets/images/inspection/add_hover.svg');
    }
  }
  .assist-inspection-item:hover {
    background: rgba(255, 255, 255, 1);
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(170, 215, 240, 1);
    .assist-inspection-item-add {
      color: rgba(0, 119, 255, 1) !important;
    }
    .assist-inspection-item-btn {
      content: url('../../../assets/images/inspection/add.svg');
    }
  }
}
/deep/ .ms-complex-table {
  width: unset !important;
}
</style>

<style lang="less">
.el-tooltip__popper {
  float: right;
  max-width: 800px;
  line-height: 20px;
}
.popover-class-doctor {
  box-sizing: border-box;
  padding: 0 !important;
}
.ms-custom-select.ms-select-popper .el-select-dropdown__wrap {
  max-height: 273px !important;
}
/deep/ .ms-form .el-form-item.is-error .el-form-item__error {
  position: absolute !important;
}
.btn-group {
  align-items: center !important;
}
// .is-disabled {
//   opacity: 0.5;
// }
</style>
