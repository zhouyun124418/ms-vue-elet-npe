<template>
  <div class="layout-parameter-index">
    <!-- 操作栏 -->
    <action-index :layoutList="[2]" :layoutActionList="layoutActionList" @xg="editInspectAdvice" @chex="undoAdvice" @bc="saveInspectAdvice" @eventExit="eventExit"></action-index>
    <!-- 左侧 -->
    <div class="layout-parameter-index-main">
      <div class="layout-parameter-index-main-aside">
        <!-- 左侧树形结构组件 -->
        <config-search-index ref="configSearch" :ifNoSearch="true" :show-switch="true" only-key="rid" :default-props="{ children: 'children', label: 'menuTitle' }" @eventSelectChange="selectChange" @eventSearch="eventSearch"></config-search-index>
      </div>
      <div class="layout-parameter-index-main-content">
        <ms-headline title="参数设置" class="ms-headline">
          <!-- <span v-if="!isEdit" class="icon-btn" style="margin-right: 6px !important;" @click="addParam()">
            <i class="iconfont icon_op-AddLine-F"></i>
            增加
          </span> -->
        </ms-headline>
        <el-form class="ms-form" style="width: 100%" key="msForm" ref="msForm" :model="msForm" :rules="rules" @submit.native.prevent>
          <!-- 列表 -->
          <el-table class="ms-table" style="width: 100%" :height="tabHeight" key="parameterList" row-key="uid" :data="msForm.parameterList" border stripe>
            <template slot="empty">
              <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
            </template>
            <el-table-column label="参数名称" width="250" header-align="center" align="left" :resizable="false" show-overflow-tooltip prop="parameterKey"></el-table-column>
            <el-table-column label="设置内容" width="400" header-align="center" align="left" :resizable="false">
              <template slot-scope="scope">
                <el-form-item style="width: 100%; margin: 4px auto !important" label-width="" label="" :prop="'parameterList.' + scope.$index + '.parameterValue'" :rules="noRequestList.includes(scope.row.parameterKey) ? [{ required: false }] : rules.parameterValue">
                  <el-tooltip :content="~~scope.row.parameterType !== 1 ? scope.row.bhkits : scope.row.parameterValue" placement="top-start" :disabled="!isEdit || ~~scope.row.parameterType === 2 || ~~scope.row.parameterType === 3">
                    <!-- 普通文本 -->
                    <el-input v-if="~~scope.row.parameterType === 1 && scope.row.parameterKey !== 'REGISTER_RMK_NUM' && scope.row.parameterKey !== 'FS_AGE_LIMIT' && scope.row.parameterKey !== 'ZY_AGE_LIMIT'" class="ms-input" style="width:100% !important;" v-model.trim="scope.row.parameterValue" @input="validateInputValue(scope.row)" placeholder="" clearable :disabled="isEdit" :maxlength="500"></el-input>
                    <el-input v-if="~~scope.row.parameterType === 1 && scope.row.parameterKey === 'REGISTER_RMK_NUM'" class="ms-input" style="width:100% !important;" v-model.trim="scope.row.parameterValue" @input="$msValidate.number(scope.row, 'parameterValue', 1, 0, 1, 5)" placeholder="" clearable :disabled="isEdit" :maxlength="500"></el-input>
                    <el-input v-if="~~scope.row.parameterType === 1 && (scope.row.parameterKey === 'FS_AGE_LIMIT' || scope.row.parameterKey === 'ZY_AGE_LIMIT')" class="ms-input" style="width:100% !important;" v-model.trim="scope.row.parameterValue" @input="$msValidate.positiveInteger(scope.row, 'parameterValue')" placeholder="" clearable :disabled="isEdit" :maxlength="3"></el-input>
                    <el-input
                      v-else-if="~~scope.row.parameterType === 14"
                      @keydown.native="
                        scope.row.parameterValue = ''
                        keys = []
                      "
                      @keyup.native="e => captureShortcut(e, scope.row)"
                      class="ms-input"
                      style="width: 100% !important"
                      v-model.trim="scope.row.parameterValue"
                      placeholder=""
                      clearable
                      :disabled="isEdit"
                      :maxlength="500"
                    ></el-input>
                    <!-- 布尔值 -->
                    <el-radio-group v-else-if="~~scope.row.parameterType === 2" class="ms-radio-group" v-model="scope.row.parameterValue" :disabled="isEdit">
                      <el-radio class="ms-radio" label="1">是</el-radio>
                      <el-radio class="ms-radio" label="0">否</el-radio>
                    </el-radio-group>
                    <!-- 日期 -->
                    <el-date-picker v-else-if="~~scope.row.parameterType === 3" class="ms-date-picker" popper-class="ms-date-picker-popper" style="width: 100% !important" v-model="scope.row.parameterValue" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :disabled="isEdit"></el-date-picker>
                    <!-- 体检项目编码单选、多选 -->
                    <comb-index innerWidth="372" v-else-if="(~~scope.row.parameterType === 4 || ~~scope.row.parameterType === 5) && scope.row.parameterKey !== 'SPECIAL_INDUSTRIES' && scope.row.parameterKey !== 'GRAPHIC_INSTRUMENTS_TYPE'" :ref="`combRef${scope.$index}`" :maxSelectCount="~~scope.row.parameterType === 4 ? 1 : 0" @eventConfirm="eventCombConfirm(scope.$index)" :disabled="isEdit"></comb-index>
                    <!-- 特殊行业 行业分类多选-->
                    <ms-select-business-multiple style="width: 100% !important" v-else-if="~~scope.row.parameterType === 5 && scope.row.parameterKey === 'SPECIAL_INDUSTRIES'" :ref="`specialIndustryRef${scope.$index}`" dataKeyField="codeNo" dataLabelField="codeName" :clearable="true" filterable :disabled="isEdit" @eventChange="specialIndustryChange(scope.$index)"></ms-select-business-multiple>
                    <!-- 收费项目编码单选、多选 -->
                    <charg-index style="width: 100% !important" v-else-if="~~scope.row.parameterType === 6 || ~~scope.row.parameterType === 7" :ref="`chargRef${scope.$index}`" :maxSelectCount="~~scope.row.parameterType === 6 ? 1 : 0" @eventConfirm="eventchargfirm(scope.$index)" :disabled="isEdit"></charg-index>
                    <!-- 体检科室编码单选 -->
                    <ms-select-business style="width: 100% !important" v-else-if="~~scope.row.parameterType === 8" :ref="`deptRef${scope.$index}`" @eventChange="changeDept(scope.$index)" dataPyxNameFiled="pyxName" dataKeyField="deptCode" dataLabelField="deptName" clearable :disabled="isEdit"></ms-select-business>
                    <!-- 职业/放射问诊无症状编码单选 -->
                    <ms-select-business style="width: 100% !important" v-else-if="~~scope.row.parameterType === 9" :ref="`symptomRef${scope.$index}`" @eventChange="changeSymptom(scope.$index)" dataPyxNameFiled="symptomName" dataKeyField="symptomCode" dataLabelField="symptomName" clearable :disabled="isEdit"></ms-select-business>
                    <!-- 人资行业 行业分类单选-->
                    <el-cascader style="width: 100% !important" v-else-if="~~scope.row.parameterType === 10" :ref="`IndustryRef${scope.$index}`" class="ms-cascader" popper-class="ms-cascader-popper" :options="IndustryOptions" :props="IndustryProps" :clearable="true" v-model="scope.row.parameterValue" filterable :disabled="isEdit"></el-cascader>
                    <!-- 定性转定量的体检项目-->
                    <el-select :class="['ms-select', 'special-multiple-select', isEdit ? 'disabled' : '']" :disabled="isEdit" style="width: 100% !important" v-else-if="~~scope.row.parameterType === 11" popper-class="ms-select-popper" v-model="scope.row.parameterValue" placeholder="请选择" multiple @change="list => qualitativeExamListChange(list, scope.row)" filterable>
                      <el-option v-for="item in qualitativeExamList" :key="item.bhkitmCode" :label="item.bhkitmName" :value="item.bhkitmCode"></el-option>
                    </el-select>
                    <!-- <ms-select-business-input style="width: 100% !important;" v-else-if="~~scope.row.parameterType === 11" ref="qualitativeExamListRef" dataPyxNameFiled="pyxName" dataNameFiled="bhkitmName" :multiple="true" @eventInputContentChange="qualitativeExamListChange(list)"></ms-select-business-input> -->
                    <!-- 科室查询默认体检日期 &科室查询默认登记日期 -->
                    <el-select :class="['ms-select', 'special-multiple-select', isEdit ? 'disabled' : '']" :disabled="isEdit" style="width: 100% !important" v-if="scope.row.parameterType === 12" popper-class="ms-select-popper" v-model="scope.row.parameterValue" placeholder="请选择" clearable>
                      <el-option label="当天" value="1"></el-option>
                      <el-option label="往前7天" value="2"></el-option>
                      <el-option label="往前30天" value="3"></el-option>
                    </el-select>
                    <!-- 登记可打折用户-->
                    <ms-select-business-multiple style="width: 100% !important" v-else-if="~~scope.row.parameterType === 13 && (scope.row.parameterKey === 'REGISTRATION_USER' || scope.row.parameterKey === 'WX_DEFAULT_REJECT_USER')" :ref="`registerUserRef${scope.$index}`" dataKeyField="rid" dataLabelField="userName" :clearable="true" filterable :disabled="isEdit" @eventChange="registerUserChange(scope.$index)"></ms-select-business-multiple>
                    <!-- 科室检查-图文录入可选到仪器类型 -->
                    <ms-select-simple-multiple style="width: 100% !important" v-else-if="~~scope.row.parameterType === 4 && scope.row.parameterKey === 'GRAPHIC_INSTRUMENTS_TYPE'" :ref="`instrumentRef${scope.$index}`" codeTypeCode="1037" :defaultCodeNo="msForm.instType" @eventSimpleCodeListChange="changeInstrumentRef(scope.$index)" clearable :disabled="isEdit"></ms-select-simple-multiple>
                    <!-- 体检类型-->
                    <el-select :class="['ms-select', isEdit ? 'disabled' : '']" :disabled="isEdit" style="width: 100% !important" v-else-if="~~scope.row.parameterType === 15" popper-class="ms-select-popper" v-model="scope.row.parameterValue" placeholder="请选择" multiple>
                      <el-option v-for="item in peTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
                    </el-select>
                    <!-- 用户单选-->
                    <el-select :class="['ms-select', isEdit ? 'disabled' : '']" :disabled="isEdit" style="width: 100% !important" v-else-if="~~scope.row.parameterType === 16" popper-class="ms-select-popper" v-model="scope.row.parameterValue" placeholder="请选择" filterable>
                      <el-option v-for="item in userList" :key="item.rid" :label="item.userName" :value="item.rid"></el-option>
                    </el-select>
                    <!-- 噪声危害因素多选 -->
                    <hazard-index v-else-if="~~scope.row.parameterType === 17" :ref="`hazardRef${scope.$index}`" innerWidth="100%" :disabled="isEdit" @eventConfirmCustom="hazardConfirmCustom(scope.$index)" :needConfirmCustom="true"></hazard-index>
                    <!-- 行政科室单选-->
                    <el-select :class="['ms-select', isEdit ? 'disabled' : '']" :disabled="isEdit" style="width: 100% !important" v-else-if="~~scope.row.parameterType === 18" popper-class="ms-select-popper" v-model="scope.row.parameterValue" placeholder="请选择" filterable>
                      <el-option v-for="item in adminDeptList" :key="item.uid" :label="item.organName" :value="item.uid"></el-option>
                    </el-select>
                  </el-tooltip>
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column label="参数描述" min-width="160" header-align="center" align="left" :resizable="false" prop="parameterDescription">
              <template slot-scope="scope">
                <el-form-item style="width: 100%; margin: 4px auto !important" label-width="" label="" :prop="'parameterList.' + scope.$index + '.parameterDescription'" :rules="rules.parameterDescription">
                  <el-tooltip :content="scope.row.parameterDescription" placement="top-start" :disabled="!isEdit || scope.row.parameterDescription === undefined || scope.row.parameterDescription === null || scope.row.parameterDescription.trim() === ''">
                    <el-input class="ms-input" style="width: 100% !important" ref="parameterDescription" v-model.trim="scope.row.parameterDescription" clearable :disabled="isEdit" :maxlength="500"></el-input>
                  </el-tooltip>
                </el-form-item>
              </template>
            </el-table-column>
          </el-table>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script>
import CombIndex from './components/comb/Index.vue'
import ChargIndex from './components/charg/Index.vue'
import ConfigSearchIndex from './components/config/search/Index'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'

import Tool from './js/tool'
export default {
  name: 'ParameterIndex',
  components: { CombIndex, ChargIndex, ConfigSearchIndex },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: 'f7ac0fa8cddc2c12',
      codeEnum: CodeEnum,
      tool: Tool,
      layoutActionList: [
        { name: 'xg', disabled: false },
        {
          name: 'chex',
          chineseaname: '取消',
          ico: require('@/assets/ico/ic_chexiao.png'),
          disabled: false
        },
        { name: 'bc', disabled: false }
      ],
      IndustryProps: {
        checkStrictly: true,
        expandTrigger: 'hover'
      },
      specialIndustryProps: {
        checkStrictly: false,
        expandTrigger: 'hover',
        multiple: true
      },
      noRequestList: ['IMAGE_TEXT_SHORTCUT_KEY', 'DEPT_SHORTCUT_KEY', 'DEPT_DEFAULT_RCD_DATE', 'DEPT_DEFAULT_PE_DATE', 'DENTITION_ITEM', 'LENS_DISPLAY_ITEM', 'ZG_PE_TYPE_CODE', 'GW_PE_TYPE_CODE', 'FL_PE_TYPE_CODE', 'CY_PE_TYPE_CODE', 'FS_PE_TYPE_CODE', 'ZY_PE_TYPE_CODE', 'PE_TYPE_SORT', 'REGISTRATION_USER', 'PULMONARY_FVC/FEV_ITEM', 'PULMONARY_FVC_ITEM', 'PULMONARY_FEV_ITEM', 'GMD_ZZ_ITEM', 'GMD_TZ_ITEM', 'GRAPHIC_INSTRUMENTS_TYPE', 'LIS_IGNORED_ITEM', 'VISION_ITEM_LIST', 'PETYPE_MARITAL_MUST', 'PETYPE_PHONE_MUST', 'FL_DGN_DEFAULT_RCD_DATE', 'FL_DGN_DEFAULT_PE_DATE', 'ZY_DGN_DEFAULT_RCD_DATE', 'ZY_DGN_DEFAULT_PE_DATE', 'FL_QUALIFIED_FALSE_DEPT_CONCLUSION', 'CY_QUALIFIED_FALSE_DEPT_CONCLUSION', 'ZG_QUALIFIED_FALSE_DEPT_CONCLUSION', 'GW_QUALIFIED_FALSE_DEPT_CONCLUSION', 'ZY_QUALIFIED_FALSE_DEPT_CONCLUSION', 'FS_QUALIFIED_FALSE_DEPT_CONCLUSION', 'CHARGE_DEFAULT_RCD_DATE', 'NOISE_HAZARD_FACTORS', 'CONSULTATION_DIABETES_CORRELATION', 'CONSULTATION_HYPERTENSION_CORRELATION'],
      validateInputList: ['ZG_PE_TYPE_CODE', 'GW_PE_TYPE_CODE', 'FL_PE_TYPE_CODE', 'CY_PE_TYPE_CODE', 'FS_PE_TYPE_CODE', 'ZY_PE_TYPE_CODE'],
      isEdit: false,
      menuAllList: [],
      menuInfo: {},
      menuList: [],
      chagitmList: [], // 收费项目
      bhkitmList: [], // 项目组合
      deptList: [], // 体检科室
      symptomList: [], // 无症状列表
      IndustryOptions: [], //行业类别
      specicalIndustryOptions: [], //行业类别
      qualitativeExamList: [], //定性转定量的体检项目
      userList: [], //所有用户
      adminDeptList: [], //行政科室
      tabHeight: 0,
      showTimeout1: null,
      showTimeout2: null,
      showTimeout3: null,
      msForm: {
        parameterList: []
      },
      rules: {
        parameterValue: [
          {
            required: true,
            validator: Tool.validateParameterValue1,
            trigger: ['change', 'blur']
          }
        ],
        parameterDescription: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入参数描述')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      shortTransfer: {
        Delete: 'del',
        Backspace: 'backspace',
        Insert: 'insert',
        NumLock: 'numlock',
        CapsLock: 'capslock',
        Pause: 'pause',
        ContextMenu: 'contextmenu',
        ScrollLock: 'scrolllock',
        BrowserHome: 'browserhome',
        MediaSelect: 'mediaselect',
        Shift: 'shift',
        Control: 'ctrl',
        Alt: 'alt',
        'Alt Graph': 'altgraph',
        'Super (Windows or Mac Cmd)': 'meta',
        'Arrow Up': 'arrowup',
        'Arrow Down': 'arrowdown',
        'Arrow Left': 'arrowleft',
        'Arrow Right': 'arrowright',
        Enter: 'enter',
        Escape: 'esc',
        Tab: 'tab',
        Space: 'space',
        'Page Up': 'pageup',
        'Page Down': 'pagedown',
        Home: 'home',
        End: 'end'
      },
      keys: [],
      keyWords: '', // 关键词搜索
      peTypeList: []
    }
  },
  watch: {
    keys() {},
    // 修改
    isEdit(newValue) {
      // 修改按钮禁用/取消
      this.layoutActionList[0].disabled = !newValue ? true : false
      this.layoutActionList[1].disabled = newValue ? true : false
      this.layoutActionList[2].disabled = newValue ? true : false
    },
    'addForm.parameterType'() {
      this.addForm.parameterValue = ''
      this.$refs['addForm'].clearValidate('parameterValue')
    }
  },
  created() {
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
  },
  computed: {
    // 加载
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  async mounted() {
    Tool.setThat(this)
    //定性转定量的体检项目
    Tool.getQualitativeExamList(this)
    // 获取科室列表
    Tool.deptList(this)
    // 获取收费项目
    Tool.getChgitmList(this)
    // 获取项目组合
    Tool.getBhkitmList(this)
    // 获取无症状列表
    Tool.getSignSymptomList(this)
    // 获取行业类别
    Tool.getIndustryList(this)
    // 获取所有用户
    Tool.getAllUser(this)
    // 获取行政科室
    Tool.getAdminDeptList(this)
    // 获取左侧高度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('layout-parameter-index-main-content'), this.electricHeight)
    // 获取左侧权限菜单数据
    await Tool.paramterMenuList(this)
  },
  methods: {
    captureShortcut(event, row) {
      // 捕获用户按下的按键
      this.keys.unshift(this.shortTransfer[event.key] ?? event.key)
      row.parameterValue = this.keys.join('+')
    },
    // 获取模板内容的高度/宽度
    electricHeight(offsetWidth, offsetHeight) {
      this.tabHeight = offsetHeight - 32
    },
    // 校验输入框文字输入
    validateInputValue(row) {
      if (!this.validateInputList.includes(row.parameterKey)) return
      this.$msValidate.capitalizationNumbers(row, 'parameterValue')
    },
    // 列表获取体检项目单选、多选
    eventCombConfirm(index) {
      Tool.portfolio(this, index, 'combRef', 'rid', 'name')
    },
    // 列表获取收费项目单选、多选
    eventchargfirm(index) {
      Tool.portfolio(this, index, 'chargRef', 'rid', 'chgitmName')
    },
    // 获取列表体检科室
    changeDept(index) {
      Tool.deptInfo(this, index)
    },
    // 获取无症状
    changeSymptom(index) {
      Tool.signSymptom(this, index)
    },

    // 获取特殊行业分类
    specialIndustryChange(index) {
      Tool.portfolio(this, index, 'specialIndustryRef', 'codeNo', 'codeName')
    },

    //获取选中用户
    registerUserChange(index) {
      Tool.portfolio(this, index, 'registerUserRef', 'rid', 'userName')
    },

    // 获取仪器类型
    changeInstrumentRef(index) {
      Tool.portfolio(this, index, 'instrumentRef', 'codeNo', 'codeName')
    },
    // 获取危害因素
    hazardConfirmCustom(index) {
      Tool.portfolio(this, index, 'hazardRef', 'badrsnCode', 'badrsnName')
    },

    // 选中菜单进行修改
    selectChange(data, flag = false) {
      // 弹框提示 保存菜单模块信息
      if (!this.isEdit && !flag && !Tool.compareParameterConfig(this)) return Tool.bouncedPromptInfo(this, data)
      // 赋值
      Tool.switchSetData(this, data)
    },
    // 搜索
    eventSearch(value) {
      this.keyWords = value
      Tool.getValueSearch(this)
    },
    qualitativeExamListChange(list, item) {
      const tempArray = []
      if (list.length > 0) {
        this.qualitativeExamList.forEach(item2 => {
          if (list.includes(item2.bhkitmCode)) {
            tempArray.push(item2.bhkitmName)
          }
        })
        item.bhkits = tempArray.join('，')
      }
    },
    // 修改
    editInspectAdvice() {
      this.isEdit = false
    },
    // 取消修改
    undoAdvice() {
      // 刷新页面
      Tool.switchSetData(this, this.menuInfo)
    },
    // 保存
    saveInspectAdvice() {
      // 必填校验
      this.$refs.msForm.validate(valid => {
        if (valid) {
          // 提交
          Tool.addParameterTemplate(this)
        }
      })
    },
    eventExit() {
      // 弹框提示 保存当前结论模板信息
      if (!this.isEdit && !Tool.compareParameterConfig(this)) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('当前人员未提交，请确认是否关闭', '信息提示', {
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
    // 网络连接错误
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {
    // 销毁时候释放
    Tool.setClearTimeout1(this)
    Tool.setClearTimeout2(this)
    Tool.setClearTimeout3(this)
  }
}
</script>

<style lang="less" scoped>
.layout-parameter-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-main {
    display: flex;
    flex: 1;
    width: 100%;
    height: 0;
    &-aside {
      /deep/.config-search-index {
        background: transparent;
      }
      /deep/ .el-tree {
        background: transparent;
      }
    }
    &-content {
      width: calc(100% - 260px);
      .icon-btn {
        display: flex !important;
        align-items: center !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        cursor: pointer !important;
        .iconfont {
          font-size: 16px !important;
          color: #2683eb !important;
          &::before {
            margin-right: 2px !important;
          }
        }
      }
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
      /deep/ tbody > tr:last-child > td {
        border-bottom: 1px #c6cfde solid !important;
      }
    }
    /deep/ .ms-cascader {
      line-height: 28px !important;
      .el-input__inner {
        height: 28px !important;
        padding: 0 26px 0 8px !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        line-height: 26px !important;
        color: #202937 !important;
        border: 1px solid #a8b6cd !important;
        border-radius: 4px !important;
        &:hover {
          border-color: #2683eb !important;
        }
      }
      &.is-disabled {
        .el-input__inner {
          padding: 0 8px !important;
          background: #f2f7f9 !important;
          border: 1px solid #c6cfde !important;
          &:hover,
          &:focus {
            padding: 0 8px !important;
          }
        }
      }
      .el-input__suffix {
        right: 0 !important;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 26px !important;
        height: 28px !important;
        transform: rotate(180deg);
        .el-icon-arrow-down {
          &::before {
            font-size: 15px !important;
            color: #9caac2 !important;
            content: '' !important;
          }
        }
        .el-icon-circle-close {
          color: #9caac2 !important;
          &::before {
            color: #9caac2 !important;
          }
        }
      }
      .el-input {
        width: 220px !important;
      }
    }
  }
  .special-multiple-select /deep/ .el-select__tags > span {
    display: flex !important;
    max-width: 240px;
    overflow: hidden;
  }
  .special-multiple-select.disabled /deep/ .el-select__tags > span {
    display: contents !important;
    width: auto !important;
    overflow: none;
  }
}
</style>

<style lang="less">
.ms-cascader-popper {
  .el-radio {
    position: absolute;
    z-index: 10;
    width: 100%;
    height: 100%;
  }
  .el-radio__input {
    visibility: hidden; //隐藏单选框，不隐藏就不用设置
  }
  .in-checked-path {
    span {
      color: #3953b3 !important;
    }
  }
  .el-cascader-node,
  .el-cascader__suggestion-item,
  .el-cascader__empty-text {
    height: 28px !important;
    padding: 0 8px !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    line-height: 28px !important;
    color: #202937 !important;
  }
}
.el-form-item__content {
  .my-input {
    position: relative;
    padding: 0 8px;
    font-size: 12px;
    color: #202937;
    background: #fff;
    border: 1px solid #c6cfde;
    border-radius: 4px;
    box-shadow: 0 -1px 0 0 #e3e7ed;
    &.disbled {
      background: #f2f7f9;
    }
    &:hover {
      border-color: #2683eb;
    }
  }
}
</style>
