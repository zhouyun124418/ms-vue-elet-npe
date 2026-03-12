<template>
  <div class="basic-conclusion-index">
    <div class="basic-conclusion-index-top">
      <action-index :layoutList="[2]" :layoutActionList="layoutActionList" @xz="add" @xg="edit" @qx="undoAdvice" @bc="save" @sc="delet" @eventExit="eventExit"></action-index>
    </div>
    <div class="basic-conclusion-index-main">
      <div class="basic-conclusion-index-main-aside">
        <ms-headline title="结论模板维护" class="ms-headline" style="border-right: 1px solid #c6cfde;"></ms-headline>
        <config-search-index ref="configSearch" :show-switch="true" only-key="rid" @eventSelectChange="selectChange"></config-search-index>
      </div>
      <div class="basic-conclusion-index-main-content">
        <ms-headline title="模板内容" class="ms-headline"></ms-headline>
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" @submit.native.prevent>
          <div class="basic-conclusion-index-main-content-form">
            <el-form-item label-width="65px" label="模板类型" prop="concType">
              <el-select class="ms-select" ref="concType" popper-class="ms-select-popper" v-model="msForm.concType" :disabled="isEdit">
                <el-option v-for="item in templateTypeList" :key="item.key" :value="item.key" :label="item.value">{{ item.value }}</el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="65px" label="模板名称" prop="concName">
              <el-input class="ms-input" style="width: 300px !important;" ref="concName" v-model.trim="msForm.concName" clearable :disabled="isEdit"></el-input>
            </el-form-item>
            <el-form-item label-width="65px" label="一般科室" prop="fkByDeptId.rid" v-if="msForm.concType == codeEnum.BASIC_NORMAL.key">
              <el-select class="ms-select" ref="deptId" popper-class="ms-select-popper" v-model="msForm.fkByDeptId.rid" :disabled="isEdit" filterable>
                <el-option v-for="item in deptList" :key="item.rid" :value="item.rid" :label="item.deptName">{{ item.deptName }}</el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="40px" label="状态" prop="ifEnable">
              <el-radio-group class="ms-radio-group" v-model="msForm.ifEnable" :disabled="isEdit">
                <el-radio class="ms-radio" :label="true">启用</el-radio>
                <el-radio class="ms-radio" :label="false">停用</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label-width="90px" label="适用危害因素" v-if="msForm.concType == codeEnum.BASIC_ELECTRIC.key">
              <el-tooltip :content="badrsn" placement="top-start" :disabled="badrsn === undefined || badrsn === null || badrsn.trim() === ''">
                <hazard-index ref="hazardIndex" :innerWidth="500" @eventConfirm="eventHazardConfirm" :disabled="isEdit"></hazard-index>
              </el-tooltip>
            </el-form-item>
          </div>
          <!-- 结论脚本 -->
          <div class="basic-conclusion-index-main-content-title" style="display:flex;align-items:center;">
            结论脚本
            <div v-show="!isEdit && msForm.concJb" style="display:flex;align-items:center;height:100%;padding-left:10px;font-size:12px;cursor: pointer" @click="testScript">
              <span class="icon select"></span>
              <span>运行</span>
            </div>
          </div>
          <div class="basic-conclusion-index-main-content-wrap">
            <div class="basic-conclusion-index-main-content-wrap-left">
              <ms-scrollbar-y v-if="isEdit" :style="scrollbarHeight">
                <div>
                  <pre><code v-el-hight-light  class="javascript language-javascript" id="js_code" v-html="msForm.concJb"></code></pre>
                </div>
              </ms-scrollbar-y>
              <el-form-item prop="concJb" style="width: 100%" v-if="!isEdit">
                <el-input ref="msTextarea" class="ms-textarea" style="width: 100% !important;" type="textarea" :rows="maxRows" resize="none" v-model="msForm.concJb" placeholder="请输入内容" :disabled="isEdit" @blur="blurEvent"></el-input>
              </el-form-item>
            </div>
            <div class="basic-conclusion-index-main-content-wrap-right">
              <ms-scrollbar-y style="width: 100%;height:100%">
                <el-table class="ms-table" style="width: 100%;" row-key="bhkitmCode" :data="sameList" border stripe :show-header="false" :row-class-name="ifQualifiedRow" @row-dblclick="rowDbClick">
                  <!-- 空状态 -->
                  <template slot="empty">
                    <empty-index style="margin-top: 50px !important;" v-if="true" :type="1"></empty-index>
                  </template>
                  <el-table-column prop="bhkitmName" min-width="100" align="left" show-overflow-tooltip></el-table-column>
                </el-table>
              </ms-scrollbar-y>
            </div>
          </div>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import Tool from './js/tool'
import 'highlight.js/styles/solarized-light.css'
export default {
  name: 'BasicConclusionIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: 'f2a91dc8956da463',
      codeEnum: CodeEnum,
      layoutActionList: [
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: false },
        { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false },
        { name: 'bc', disabled: false },
        { name: 'sc', disabled: false }
      ],
      templateTypeList: [CodeEnum.BASIC_ELECTRIC, CodeEnum.BASIC_LUNG, CodeEnum.BASIC_REPORT, CodeEnum.BASIC_NORMAL],
      conclusionList: [],
      conclusion: {},
      conclusionBack: [], // 备份
      electricList: [], // 电测听
      lungFuncList: [], // 肺功能
      summaryReportList: [], // 总结报告
      sameList: [],
      textareaHeight: 0,
      rowIndex: null,
      isEdit: false,
      isAdd: false,
      blurIndex: null, // 记录光标位置
      badrsn: '',
      msForm: {
        concType: CodeEnum.BASIC_ELECTRIC.key,
        concName: '',
        concJb: '',
        ifEnable: true,
        hazardsCodeList: [],
        fkByDeptId: {
          rid: ''
        }
      },
      deptList: [],
      rules: {
        concType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择模板类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        concName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入模板名称')
            },
            trigger: ['blur', 'change']
          }
        ],
        ifEnable: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择是否启用')
            },
            trigger: ['blur', 'change']
          }
        ],
        concJb: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入脚本')
            },
            trigger: ['blur', 'change']
          }
        ],
        'fkByDeptId.rid': [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择科室')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      ifOut: false
    }
  },
  watch: {
    // 新增
    isAdd(newValue) {
      // 外出体检禁用 新增、修改、取消、保存、删除按钮
      if (this.ifOut) return Tools.disabledLayoutActionBtn(this.layoutActionList)
      if (newValue) {
        // 修改、删除按钮禁用
        this.layoutActionList[0].disabled = true
        this.layoutActionList[1].disabled = true
        this.layoutActionList[4].disabled = true
      } else {
        // 修改、删除按钮取消禁用
        this.layoutActionList[0].disabled = false
        this.layoutActionList[1].disabled = false
        this.layoutActionList[4].disabled = false
      }
    },
    // 修改
    isEdit(newValue) {
      // 外出体检禁用 新增、修改、取消、保存、删除按钮
      if (this.ifOut) return Tools.disabledLayoutActionBtn(this.layoutActionList)
      // 修改按钮禁用/取消
      this.layoutActionList[1].disabled = !newValue ? true : false
      this.layoutActionList[2].disabled = newValue ? true : false
      this.layoutActionList[3].disabled = newValue ? true : false
    },
    // 监听模板选择
    'msForm.concType': {
      handler(newValue) {
        this.rowIndex = null
        // 电测听
        if (~~newValue === CodeEnum.BASIC_ELECTRIC.key && this.electricList.length) {
          // this.msForm.fkByDeptId.rid = ''
          this.sameList = this.electricList
          return
        }
        // 肺功能
        if (~~newValue === CodeEnum.BASIC_LUNG.key && this.lungFuncList.length) {
          // this.msForm.fkByDeptId.rid = ''
          this.sameList = this.lungFuncList
          return
        }
        // 总结报告
        if (~~newValue === CodeEnum.BASIC_REPORT.key && this.summaryReportList.length) {
          // this.msForm.fkByDeptId.rid = ''
          this.sameList = this.summaryReportList
          return
        }
        // 一般科室
        if (~~newValue === CodeEnum.BASIC_NORMAL.key && !this.msForm.fkByDeptId.rid) return (this.sameList = [])
        // 根据科室特殊职能获取体检项目列表
        Tool.bhkitmListByDeptSpec(this, newValue)
      },
      immediate: true
    },
    // 监听模板选择
    'msForm.fkByDeptId.rid': {
      handler(newValue) {
        if (newValue) {
          Tool.bhkitmListByDeptSpec(this, this.msForm.concType)
        }
      },
      immediate: true
    }
  },
  computed: {
    // 计算行数
    maxRows() {
      return parseInt(this.textareaHeight / 18)
    },
    // 格式化代码高度
    scrollbarHeight() {
      return `height: ${this.textareaHeight + 20}px`
    },
    // 加载
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
    this.getDeptList()
  },
  mounted() {
    // 获取模板内容的高度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('basic-conclusion-index-main-content-wrap-left'), this.electricHeight)
    // 获取左侧结论模板数据
    Tool.getParameterConfigList(this)
    // tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
  },
  methods: {
    getDeptList() {
      this.$msSystem.get(
        this.api + '/npe/getSelectDeptList-1',
        { ifPower: false },
        true,
        true,
        res => {
          if (res.type == '00') {
            this.deptList = res.deptList
          }
        },
        this.error
      )
    },
    // 获取模板内容的高度
    electricHeight(offsetWidth, offsetHeight) {
      this.textareaHeight = offsetHeight - 44
    },
    // 选中结论模板进行修改
    selectChange(data, flag = false) {
      if (this.conclusion.name === data.name) {
        return
      }
      // 弹框提示 保存当前结论模板信息
      if (!flag && !Tool.compareParameterConfig(this)) return Tool.bouncedPromptInfo(this, data, 1)
      // 赋值
      Tool.switchSetData(this, data)
    },
    // 取消修改
    undoAdvice() {
      // 刷新页面
      const data = this.isAdd ? this.conclusionBack : this.conclusion
      Tool.switchSetData(this, data)
    },
    // 获取光标指定的位置blurIndex
    blurEvent(e) {
      this.blurIndex = e.srcElement.selectionStart
    },
    // 双击获取电测听
    rowDbClick(row) {
      if (this.isEdit || !row.bhkitmName || !row.bhkitmName.length) return
      this.rowIndex = row.index
      // 电测听、肺功能、总结报告
      const str = !row.bhkitmCode ? `「${row.bhkitmName}」` : `「${row.bhkitmName}:${row.bhkitmCode}」`
      Tool.insertContentHanle(this, str)
    },
    // 获取危害因素
    eventHazardConfirm() {
      const resList = this.$refs.hazardIndex && this.$refs.hazardIndex.getCheckDataList()
      this.msForm.hazardsCodeList = resList.map(e => e.badrsnCode)
    },
    // 新增
    add() {
      if (!this.isEdit && !Tool.compareParameterConfig(this)) return Tool.bouncedPromptInfo(this, null, 3)
      // 新增模板
      Tool.addConfigInfo(this)
    },
    // 修改
    edit() {
      this.isEdit = false
    },
    // 保存
    save() {
      this.$refs.msForm.validate(valid => {
        if (valid) {
          try {
            if (~~this.msForm.concType === CodeEnum.BASIC_REPORT.key) return Tool.addParameterConfig(this)
            // 脚本替换处理
            const scriptStr = Tool.handlerScriptReplace(this)
            if (!scriptStr && this.msForm.concJb) return this.$msSystem.message('结论脚本运行报错！', 'error')
            this.$msBases.scriptStr({}, scriptStr)
            // 提交
            Tool.addParameterConfig(this)
          } catch (error) {
            return this.$msSystem.message('运行报错！', 'error')
          }
        }
      })
    },
    // 删除
    delet() {
      Tool.bouncedPromptInfo(this, null, 2)
    },
    // 测试脚本运行
    testScript() {
      if (~~this.msForm.concType === CodeEnum.BASIC_REPORT.key) return
      // 脚本替换处理
      const scriptStr = Tool.handlerScriptReplace(this)
      if (!scriptStr && this.msForm.concJb) return this.$msSystem.message('结论脚本运行报错！', 'error')
      try {
        this.$msBases.scriptStr({}, scriptStr)
        this.$msSystem.message('结论脚本运行成功！', 'success')
      } catch (error) {
        this.$msSystem.message('结论脚本运行报错！', 'error')
      }
    },
    // 选中行显示背景色
    ifQualifiedRow({ row, rowIndex }) {
      row.index = rowIndex
      return this.rowIndex !== rowIndex ? '' : 'qualify-class'
    },
    // 退出
    eventExit() {
      // 弹框提示 保存当前结论模板信息
      if (!Tool.compareParameterConfig(this)) {
        Tool.bouncedPromptInfo(this, null, 4)
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.basic-conclusion-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .icon {
    display: inline-block;
    width: 17px;
    height: 17px;
    margin-right: 3px;
    vertical-align: -1px;
    &.select {
      background: url('../../../assets/ico/ic_order.svg') center center no-repeat;
    }
  }
  &-main {
    display: flex;
    flex: 1;
    width: 100%;
    height: 0;
    &-aside {
      /deep/.config-search-index {
        height: calc(100% - 30px) !important;
        background: transparent;
      }
      /deep/ .el-tree {
        background: transparent;
      }
      /deep/.search-box {
        display: none;
      }
    }
    &-content {
      position: relative;
      display: flex;
      flex: 1;
      flex-direction: column;
      width: 0;
      .ms-form {
        height: calc(100% - 30px);
      }
      &-form {
        box-sizing: border-box;
        padding-top: 8px;
      }
      &-title {
        box-sizing: border-box;
        width: 100%;
        padding: 0 12px;
        font-size: 12px;
        line-height: 28px;
        background: rgba(222, 230, 238, 1);
      }
      &-wrap {
        display: flex;
        height: calc(100% - 73px);
        &-left {
          box-sizing: border-box;
          flex: 1;
          width: calc(100% - 200px);
          padding: 12px;
          /deep/.ms-textarea .el-textarea__inner {
            overflow-y: auto !important;
          }
        }
        &-right {
          width: 200px;
          height: 100%;
          border-left: 1px solid #c6cfde;
          /deep/.ms-table {
            .el-table__body tr {
              &.qualify-class,
              &.el-table__row--striped.qualify-class td {
                background-color: #ffd479 !important;
              }
            }
          }
        }
      }
    }
  }
}
</style>
