<template>
  <!-- 预约复检 -->
  <div class="register-dialog-recheck-index">
    <el-dialog custom-class="ms-dialog" title="预约&复检信息" width="60%" :visible.sync="visible" :close-on-click-modal="false" :before-close="handleClose" :modal-append-to-body="true">
      <div class="register-dialog-recheck-infoBox">
        <div class="register-dialog-recheck-infoBox-key">
          人员姓名：
          <span class="register-dialog-recheck-infoBox-value">{{ msForm.personName }}</span>
          <i class="iconfont icon_td-Woman-L" v-if="msForm.sex == codeSexWoman"></i>
          <i class="iconfont icon_td-Man-L" v-else></i>
        </div>
        <div class="register-dialog-recheck-infoBox-key">
          {{ cardTypeName }}：
          <span class="register-dialog-recheck-infoBox-value">{{ msForm.idc }}</span>
        </div>
      </div>
      <el-divider></el-divider>
      <div class="register-dialog-recheck-infoBox-title">预约信息</div>
      <el-divider></el-divider>
      <!--  height="100" -->
      <el-table class="ms-table" width="100%" row-key="rid" :data="beBhkList" border stripe @row-dblclick="dbrowClick" @row-click="rowClick" :cell-style="selectedHighlight" highlight-current-row @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef1], tableHeaderBeBhkList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef1] && $refs[tableSortRef1].eventShowTh(event)">
        <el-table-column label="选择" width="55" header-align="center" align="center">
          <template slot-scope="scope">
            <el-button class="ms-button ms-button-sign-direction-20"><i class="iconfont icon_op-FillUp-L" @click="dbrowClick(scope.row)"></i></el-button>
          </template>
        </el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderBeBhkList" :key="tableKey1 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.showTooltip">
          <template slot-scope="scope">
            <template v-if="header.prop === 'appoPeDate'">
              {{ $msSystem.formatDate(scope.row.appoPeDate, 'YYYY-MM-DD') }}
            </template>
            <template v-else-if="header.prop === 'peType'">
              {{ commonJs.workInfoListFormatter(scope.row.workInfoList) }}
            </template>
            <template v-else-if="header.prop === 'bhkschList'">
              {{ commonJs.progListFormatter(scope.row.bhkschList) }}
            </template>
            <template v-else>
              <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef1" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef1], tableHeaderBeBhkList, () => (tableKey1 = $msSystem.uuid()))"></ms-table-sort>
      <div class="register-dialog-recheck-infoBox-title">复检信息</div>
      <el-divider></el-divider>
      <el-table class="ms-table" width="100%" row-key="rhkId" :data="rhkList" border stripe @row-dblclick="dbrowClick" @row-click="rowClick" :cell-style="selectedHighlight" :key="timeStamp" highlight-current-row @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef2], tableHeaderBhkList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef2] && $refs[tableSortRef2].eventShowTh(event)">
        <el-table-column label="选择" width="55" header-align="center" align="center">
          <template slot-scope="scope">
            <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @click.native.prevent="changeRecheck(scope.row)"></el-checkbox>
          </template>
        </el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderBhkList" :key="tableKey2 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.showTooltip">
          <template slot-scope="scope">
            <template v-if="header.prop === 'peDate'">
              {{ $msSystem.formatDate(scope.row.peDate, 'YYYY-MM-DD') }}
            </template>
            <template v-else-if="header.prop === 'peType'">
              {{ commonJs.workInfoListFormatter(scope.row.workInfoList) }}
            </template>
            <template v-else-if="header.prop === 'bhkitmcombiList'">
              {{ tool.bhkitmcombiList(scope.row.bhkitmcombiList) }}
            </template>
            <template v-else>
              <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef2" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef2], tableSortRef2, () => (tableKey2 = $msSystem.uuid()))"></ms-table-sort>
      <div class="register-dialog-recheck-infoBox-title">延期信息</div>
      <el-divider></el-divider>
      <el-table class="ms-table" width="100%" row-key="delayId" :data="delayList" border stripe @row-dblclick="dbrowClick" @row-click="rowClick" :cell-style="selectedHighlight" highlight-current-row @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef3], tableHeaderDelayList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef3] && $refs[tableSortRef3].eventShowTh(event)">
        <el-table-column label="选择" width="55" header-align="center" align="center">
          <template slot-scope="scope">
            <el-button class="ms-button ms-button-sign-direction-20"><i class="iconfont icon_op-FillUp-L" @click="dbrowClick(scope.row)"></i></el-button>
          </template>
        </el-table-column>
        <el-table-column v-for="(header, index) in tableHeaderDelayList" :key="tableKey1 + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :show-overflow-tooltip="header.showTooltip">
          <template slot-scope="scope">
            <template v-if="header.prop === 'peDate'">
              {{ $msSystem.formatDate(scope.row.peDate, 'YYYY-MM-DD') }}
            </template>
            <template v-else-if="header.prop === 'peType'">
              {{ commonJs.workInfoListFormatter(scope.row.workInfoList) }}
            </template>
            <template v-else-if="header.prop === 'bhkitmcombiList'">
              {{ tool.bhkitmcombiList(scope.row.bhkitmcombiList) }}
            </template>
            <template v-else>
              <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ scope.row[header.prop] }}</div>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <ms-table-sort :ref="tableSortRef3" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef3], tableSortRef3, () => (tableKey3 = $msSystem.uuid()))"></ms-table-sort>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="handleClose()">取 消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirmSelect()">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import Tool from './js/tool'
import ToolsR from '../../../../js/tool.js'
import CommonJs from '@/views/medical/js/common.js'
export default {
  name: 'RegisterDialogRecheckIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeSexWoman: CodeEnum.CODE_SEX_WOMAN.key,
      tools: Tools,
      tool: Tool,
      toolsR: ToolsR,
      commonJs: CommonJs,
      visible: false,
      tableSortRef1: 'tableSort_' + this.$msSystem.uuid(),
      tableKey1: this.$msSystem.uuid(),
      tableSortRef2: 'tableSort_' + this.$msSystem.uuid(),
      tableKey2: this.$msSystem.uuid(),
      tableSortRef3: 'tableSort_' + this.$msSystem.uuid(),
      tableKey3: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderBeBhkList: Tool.tableHeaderBeBhkList(),
      tableHeaderBhkList: Tool.tableHeaderBhkList(),
      tableHeaderDelayList: Tool.tableHeaderDelayList(),
      cardTypeList: [],
      timeStamp: '0',
      remindMess: '',
      msForm: {
        personName: '',
        sex: '',
        cardType: '',
        idc: '',
        idcPhotoPath: ''
      },
      rhkList: [], // 复检
      beBhkList: [], // 预约
      delayList: [], // 延期
      selectRid: '',
      // selectDelayRid: '',
      selectRow: {},
      // selectDelayRow: {},
      rhkCheckedList: [],
      dialogHeight: 0
    }
  },
  created() {},
  mounted() {
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef1, 'tableHeaderBeBhkList', () => (this.tableKey1 = this.$msSystem.uuid()))
    this.$msSystem.tableHeaderInit(this, this.tableSortRef2, 'tableHeaderBhkList', () => (this.tableKey2 = this.$msSystem.uuid()))
    this.$msSystem.tableHeaderInit(this, this.tableSortRef3, 'tableHeaderDelayList', () => (this.tableKey3 = this.$msSystem.uuid()))
    // 监听弹框高度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('ms-dialog'), (offsetWidth, offsetHeight) => {
      this.dialogHeight = offsetHeight
    })
    this.$msBases.listenDocumentWH(document.getElementsByClassName('ms-dialog'), (offsetWidth, offsetHeight) => {
      this.dialogHeight = offsetHeight
    })
    this.$msBases.listenDocumentWH(document.getElementsByClassName('ms-dialog'), (offsetWidth, offsetHeight) => {
      this.dialogHeight = offsetHeight
    })
    this.getCardTypeList()
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    cardTypeName() {
      let result = {}
      if (this.cardTypeList.length && this.msForm.cardType) {
        result = this.cardTypeList.find(item => item.codeNo === this.msForm.cardType)
      }
      return result.codeName || '--'
    },
    // 预约、复检列表高度
    beBhkMaxHeight() {
      return `max-height:  calc((80vh - 184) / 2)px`
    }
  },
  methods: {
    // 获取证件类型码表数据
    getCardTypeList() {
      // 从本地磁盘没有获取到在码表配置时，请求在线参数的接口数据
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_TYPE_CERTIFICATE.key, data => {
        this.cardTypeList = data
      })
    },
    // 双击选中、点击确定按钮、左侧选择按钮
    dbrowClick(row) {
      this.selectRid = row.rhkId ? row.rhkId : row.delayId ? row.delayId : row.rid
      this.visible = false
      // 定义一个变量differenceType 1: 预约信息bebhkId，2:复检信息rhkId 3:延期信息delayId
      const differenceType = row.rhkId ? 2 : row.delayId ? 3 : 1
      const recheckInfo = row ? { ...row, differenceType, idcPhotoPath: this.msForm.idcPhotoPath } : { ...this.selectRow, differenceType, idcPhotoPath: this.msForm.idcPhotoPath }
      if (differenceType === 2) {
        const obj = row ? row : this.selectRow
        recheckInfo.rhkList = []
        recheckInfo.rhkList.push(obj)
      }
      this.$emit('eventRecheck', recheckInfo)
    },
    // 确认
    confirmSelect() {
      this.visible = false
      Tool.handlerCheckDataList(this)
      const differenceType = this.rhkCheckedList.length ? 2 : this.selectRow?.delayId ? 3 : 1
      const recheckInfo = { ...this.selectRow, differenceType, idcPhotoPath: this.msForm.idcPhotoPath }
      if (differenceType === 2) {
        recheckInfo.rhkList = [...this.rhkCheckedList]
        // recheckInfo.delayId = this.selectDelayRid || ''
      }
      this.$emit('eventRecheck', recheckInfo)
    },
    // 复检信息列表多选
    changeRecheck(row) {
      // 复检信息列表多选（互斥）
      Tool.checkedControl(this, row)
    },
    // 单击列表行选中
    rowClick(row) {
      this.selectRow = row
      this.selectRid = row.rhkId ? row.rhkId : row.delayId ? row.delayId : row.rid
      if (row.rhkId) return
      // 清除复检选择
      this.rhkList.map(e => {
        this.$set(e, 'checked', false)
      })
      // 预约体检和延期体检互斥
      // if (!row.rhkId) {
      //   this.selectDelayRid = ''
      //   this.selectDelayRow = {}
      // }
    },
    // 单击延期列表行选中
    rowDelayClick(row) {
      this.selectRid = ''
      this.selectRow = {}
      this.selectDelayRow = row
      this.selectDelayRid = row.delayId || ''
      // 延期信息和复检信息（互斥）
      Tool.checkedDelayControl(this, row)
    },
    // table列表行选中颜色
    selectedHighlight({ row, rowIndex }) {
      const rid = row.rhkId ? row.rhkId : row.delayId ? row.delayId : row.rid
      if (this.selectRid == rid) {
        return {
          'background-color': '#ffd479 !important'
        }
      }
    },
    // 延期列表行选中颜色
    selectedDelayHighlight({ row, rowIndex }) {
      if (this.selectDelayRid == row.delayId) {
        return {
          'background-color': '#ffd479 !important'
        }
      }
    },
    // 关闭弹框
    handleClose() {
      this.visible = false
      // 调用父组件关于历史人员信息的赋值
      this.$emit('eventHistoryInfo', this.remindMess)
    },
    // 父组件调用，给msForm赋值
    setDialogShow(obj) {
      this.msForm = obj.empInfo
      this.msForm.idc = this.$msSm.sm4JsDecrypt(this.msForm.idc)
      this.msForm.idcPhotoPath = obj?.idcPhotoPath || ''
      this.remindMess = obj?.remindMess || ''
      this.rhkList = obj?.rhkList || []
      this.beBhkList = obj?.beBhkList || []
      this.delayList = obj?.delayList || []
      // 没有预约和复检信息 默认不展示弹框-调用父组件关于历史人员信息的赋值
      if (!this.rhkList.length && !this.beBhkList.length && !this.delayList.length) return this.$emit('eventHistoryInfo', this.remindMess)
      this.visible = true
      // 默认选中第一条预约信息、默认选择第一条复检信息、默认选择第一条延期信息
      if (this.beBhkList.length > 0) {
        // 预约
        this.rowClick(this.beBhkList[0])
      } else if (!this.beBhkList.length && this.rhkList.length > 0) {
        // 复检
        this.rowClick(this.rhkList[0])
        this.$set(this.rhkList[0], 'checked', true)
      } else if (!this.beBhkList.length && !this.rhkList.length && this.delayList.length > 0) {
        // 延期
        this.rowClick(this.delayList[0])
      }
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
/deep/.el-table__body tr.current-row > td.el-table__cell {
  background-color: transparent !important;
}
.register-dialog-recheck-index {
  .el-divider--horizontal {
    margin: 0 !important;
  }
  /deep/.el-dialog.ms-dialog {
    position: absolute !important;
    top: 50% !important;
    left: 50% !important;
    width: 60vw !important;
    min-width: 800px !important;
    max-height: 90vh;
    margin-top: 0 !important;
    transform: translate(-50%, -50%) !important;
  }
  /deep/.el-dialog__body {
    max-height: 500px;
    padding: 0 !important;
    overflow: auto;
    // .ms-table {
    //   max-height: calc((80vh - 214px) / 3);
    // }
    .ms-table .el-table__body tr td:last-child .cell {
      overflow: hidden !important;
    }
    .register-dialog-recheck-infoBox {
      display: flex;
      height: 40px;
      padding-left: 19px;
      line-height: 40px;
      &-key {
        display: flex;
        align-items: center;
        margin-right: 40px;
        font-size: 12px;
        color: #7f7f7f;
        .icon_td-Woman-L {
          color: #ff3ec9;
        }
        .icon_td-Man-L {
          color: #2683eb;
        }
      }
      &-value {
        font-size: 12px;
        color: #202937;
      }
      &-title {
        height: 30px;
        padding-left: 12px;
        font-size: 12px;
        line-height: 30px;
        color: #000;
      }
    }
    .icon_op-FillUp-L {
      color: #2683eb !important;
    }
  }
  &-hidden {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>

<style lang="less"></style>
