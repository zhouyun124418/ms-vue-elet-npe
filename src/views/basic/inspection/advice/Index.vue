<template>
  <div class="inspection-advice-index">
    <!-- 操作栏 -->
    <action-index :layoutList="[2]" :layoutActionList="layoutActionList" @xg="editInspectAdvice" @qx="undoAdvice" @bc="saveInspectAdvice" @eventExit="eventExit"></action-index>
    <div class="inspection-advice-index-main">
      <!-- 左侧 -->
      <div class="inspection-advice-index-main-aside">
        <ms-headline title="结论模板维护" class="ms-headline" style="border-right: 1px solid #c6cfde;"></ms-headline>
        <!-- 左侧树形结构组件 -->
        <config-search-index ref="configSearch" :show-switch="true" onlyKey="rid" @eventSelectChange="selectChange"></config-search-index>
      </div>
      <!-- 右侧 -->
      <div class="inspection-advice-index-main-content" :style="contentWidth">
        <ms-headline title="主检结论" class="ms-headline"></ms-headline>
        <!-- :style="{ height: tableHeight }" -->
        <ms-scrollbar-y ref="msScrollbarY" style="width: 100%; height: calc(100% - 30px);">
          <el-form class="ms-form" style="width: 100%" key="msForm" ref="msForm" :model="msForm" :rules="rules" @submit.native.prevent>
            <div class="inspection-advice-index-main-content-form">
              <el-form-item label-width="65px" label="在岗状态" prop="workStateList">
                <el-checkbox-group v-model="msForm.workStateList" @change="changeWorkList">
                  <!-- 职业/放射 -->
                  <el-checkbox class="ms-checkbox" v-for="item in workInfoStateList" :key="`${item.pyxName}${item.wrkstaCode}`" :label="item.wrkstaCode" :value="item.wrkstaCode" :disabled="isEdit">{{ item.wrksta }}</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
              <br />
              <!-- 结论模板 -->
              <el-table class="ms-table" style="width: 100%;" key="workStateMhkadv" row-key="uid" :data="msForm.workStateMhkadv" border stripe>
                <template slot="empty">
                  <empty-index style="height: 150px !important;" :type="2"></empty-index>
                </template>
                <el-table-column label="在岗状态" width="120" header-align="center" align="center" :resizable="false">
                  <template slot-scope="scope">
                    {{ tools.workStateValue(scope.row.workState) }}
                  </template>
                </el-table-column>
                <el-table-column label="结论模板" min-width="100" header-align="center" align="left" :resizable="false">
                  <template slot-scope="scope">
                    <el-form-item style="width: 100%; margin: 6px auto !important;" label-width="" label="" :prop="'workStateMhkadv.' + scope.$index + '.mhkadv'" :rules="rules.mhkadv">
                      <el-input class="ms-textarea" style="width:100% !important;" type="textarea" v-model="scope.row.mhkadv" resize="none" :autosize="{ minRows: 2 }" maxLength="200" placeholder="请输入内容" :disabled="isEdit" @blur="blurEvent"></el-input>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="插入变量" width="150" header-align="center" align="left" :resizable="false">
                  <template slot-scope="scope">
                    <insert-index ref="insert" :disabled="isEdit" style="margin-left:13px;" @eventChange="eventInsertChange($event, scope.$index, true)"></insert-index>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <!-- 处理建议 -->
            <div class="inspection-advice-index-main-content-c" style="width: 100%;overflow-x: auto;">
              <ms-headline title="处理建议" class="ms-headline" :style="headerWidth">
                <span v-if="!isEdit" class="icon-btn" style="margin-right: 6px !important;" @click="dealAdvice(true)">
                  <i class="iconfont icon_op-AddLine-F"></i>
                  增加
                </span>
              </ms-headline>
              <!-- 处理建议 -->
              <!-- 表头 -->
              <div class="inspection-advice-index-main-content-header">
                <ul class="inspection-advice-index-main-content-ul">
                  <li class="content-li" style="min-width: 48px;">操作</li>
                  <li class="content-li" style="min-width: 70px;">序号</li>
                  <li class="content-li content-common" :style="widthCom">处理建议简称</li>
                  <li class="content-li" style="min-width: 100px;">职业相关异常</li>
                  <li class="content-li" style="min-width: 100px;">用于复检人员</li>
                  <li class="content-li" style="min-width: 100px;">严重级别</li>
                  <li class="content-li" style="min-width: 90px;">发放健康证</li>
                  <li class="content-li" style="min-width: 100px;" v-if="!conclusion.ifRadiate">特殊处理建议</li>
                  <li class="content-li" style="min-width: 70px;">复检建议</li>
                  <li class="content-li" style="min-width: 80px;">复检次数</li>
                  <li class="content-li" style="min-width: 80px;">间隔天数</li>
                </ul>
              </div>
              <!-- 建议 -->
              <!-- 空状态 -->
              <empty-index style="height: 150px !important;" v-if="!msForm.parameterDgnadvList.length" :type="2"></empty-index>
              <!-- 内容 -->
              <div class="inspection-advice-index-main-content-wrap" v-for="(item, index) in msForm.parameterDgnadvList" :key="item.uid">
                <div class="inspection-advice-index-main-content-wrap-left">
                  <div>
                    <el-button class="ms-button ms-button-sign-plus-20" icon="el-icon-circle-plus-outline" @click="dealAdvice(true, index)"></el-button>
                    <el-button class="ms-button ms-button-sign-remove-20" style="margin-left: 0 !important;" icon="el-icon-remove-outline" @click="dealAdvice(false, index)"></el-button>
                  </div>
                </div>
                <div class="inspection-advice-index-main-content-wrap-right" :style="overflowWidth">
                  <div :style="overflowWidth">
                    <div class="table-column table-column-border-bottom" style="width: 70px !important;">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'parameterDgnadvList.' + index + '.num'" :rules="rules.num">
                        <el-input style="width: 100% !important;" class="ms-input" v-model="item.num" maxLength="100" clearable :disabled="isEdit" @input="$msValidate.number($data['msForm']['parameterDgnadvList'][index], 'num', 3, 0, 0)"></el-input>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" :style="widthInput">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'parameterDgnadvList.' + index + '.dgnadvabb'" :rules="rules.dgnadvabb">
                        <el-tooltip :content="item.dgnadvabb" placement="top-start" :disabled="!isEdit || item.dgnadvabb === undefined || item.dgnadvabb === null || item.dgnadvabb.trim() === ''">
                          <el-input style="width: 100% !important;" class="ms-input" v-model="item.dgnadvabb" maxLength="200" clearable :disabled="isEdit"></el-input>
                        </el-tooltip>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 100px !important;">
                      <el-form-item label-width="0px" label="" :prop="'parameterDgnadvList.' + index + '.ifSuggAbno'">
                        <el-checkbox class="ms-checkbox" :value="true" v-model="item.ifSuggAbno" :disabled="isEdit"></el-checkbox>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 100px !important;">
                      <el-form-item label-width="0px" label="" :prop="'parameterDgnadvList.' + index + '.ifOnlyRhk'">
                        <el-checkbox class="ms-checkbox" :value="true" v-model="item.ifOnlyRhk" :disabled="isEdit"></el-checkbox>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 100px !important;">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'parameterDgnadvList.' + index + '.seveLevel'">
                        <el-select class="ms-select" style="width: 90px !important" popper-class="ms-select-popper" v-model="item.seveLevel" placeholder="请选择" clearable :disabled="isEdit">
                          <el-option label="重大异常" :value="1">重大异常</el-option>
                          <el-option label="一般异常" :value="2">一般异常</el-option>
                        </el-select>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 90px !important;">
                      <el-form-item label-width="0px" label="" :prop="'parameterDgnadvList.' + index + '.ifGrantJkz'">
                        <el-checkbox class="ms-checkbox" :value="true" v-model="item.ifGrantJkz" :disabled="isEdit"></el-checkbox>
                      </el-form-item>
                    </div>
                    <!-- 放射不显示 -->
                    <div v-if="!conclusion.ifRadiate" class="table-column table-column-border-bottom" style="width: 100px !important;">
                      <el-form-item label-width="0px" label="" :prop="'parameterDgnadvList.' + index + '.ifSpe'">
                        <el-checkbox class="ms-checkbox" :value="true" v-model="item.ifSpe" :disabled="isEdit"></el-checkbox>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 70px !important;">
                      <el-form-item label-width="0px" label="" :prop="'parameterDgnadvList.' + index + '.ifRhk'">
                        <el-checkbox class="ms-checkbox" :value="true" v-model="item.ifRhk" :disabled="isEdit"></el-checkbox>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 80px !important;">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'parameterDgnadvList.' + index + '.rhkFreq'">
                        <el-input style="width: 100% !important;" class="ms-input" v-model="item.rhkFreq" @input="$msValidate.number($data['msForm']['parameterDgnadvList'][index], 'rhkFreq', 3, 0, 0)" placeholder="" clearable :disabled="isEdit || !item.ifRhk"></el-input>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 76px !important; border-right: none;">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'parameterDgnadvList.' + index + '.rhkIntDay'">
                        <el-input style="width: calc(100% - 8px) !important;" class="ms-input" v-model="item.rhkIntDay" @input="$msValidate.number($data['msForm']['parameterDgnadvList'][index], 'rhkIntDay', 3, 0, 0)" placeholder="" clearable :disabled="isEdit || !item.ifRhk"></el-input>
                      </el-form-item>
                    </div>
                  </div>
                  <br />
                  <div class="table-column" :style="solutWidth">
                    <el-form-item style="width: calc(100% - 10px) !important" label-width="64px" label="建议全称" :prop="'parameterDgnadvList.' + index + '.dgnadvfull'" :rules="rules.dgnadvfull">
                      <el-tooltip :content="item.dgnadvfull" placement="top-start" :disabled="!isEdit || item.dgnadvfull === undefined || item.dgnadvfull === null || item.dgnadvfull.trim() === ''">
                        <el-input style="width: 100% !important;" class="ms-input" v-model="item.dgnadvfull" maxLength="200" placeholder="" :disabled="isEdit" clearable></el-input>
                      </el-tooltip>
                    </el-form-item>
                  </div>
                  <div class="table-column" style="width: 270px !important;">
                    <el-form-item label-width="60px" label="在岗状态" :prop="'parameterDgnadvList.' + index + '.workStateList'" :rules="rules.workStateList">
                      <!-- <el-tooltip :content="item.states" placement="top-start" :disabled="!isEdit || item.states === undefined || item.states === null || item.states.trim() === ''"> -->
                      <ms-select-business-multiple :ref="`selectWorkStats${index}`" dataPyxNameFiled="pyxName" dataKeyField="wrkstaCode" dataLabelField="wrksta" :innerWidth="184" :disabled="isEdit" clearable @eventChange="eventWorkStatesChange(index)"></ms-select-business-multiple>
                      <!-- </el-tooltip> -->
                    </el-form-item>
                  </div>
                  <div class="table-column" style="width: calc(100% - 103px) !important; padding-right: 12px !important;">
                    <el-form-item style="width: calc(100% - 10px) !important" label-width="64px" label="建议模板" :prop="'parameterDgnadvList.' + index + '.dgnadv'" :rules="rules.dgnadv">
                      <el-tooltip :content="item.dgnadv" placement="top-start" :disabled="!isEdit || item.dgnadv === undefined || item.dgnadv === null || item.dgnadv.trim() === ''">
                        <el-input class="ms-textarea" style="width:100% !important;" type="textarea" resize="none" v-model="item.dgnadv" maxLength="200" clearable placeholder="请输入内容" :disabled="isEdit" :autosize="{ minRows: 2, maxRows: 4 }" @blur="blurEvent"></el-input>
                      </el-tooltip>
                    </el-form-item>
                  </div>
                  <div class="table-column" style="width: 94px !important;">
                    <el-form-item label-width="0" label="" style="margin-left: -6px;">
                      <insert-index :ref="`insert${index}`" :disabled="isEdit" @eventChange="eventInsertChange($event, index)"></insert-index>
                    </el-form-item>
                  </div>
                  <!-- 危害因素 -->
                  <template v-if="item.ifSpe">
                    <div class="table-column" :style="solutSpecialWidth">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="64px" label="危害因素" :prop="'parameterDgnadvList.' + index + '.parameterBadrsnList'" :rules="item.parameterBhkitmcombiList.length > 0 ? [{ required: false }] : rules.parameterBadrsnList">
                        <el-tooltip :content="item.badrsn" placement="top-start" :disabled="!isEdit || item.badrsn === undefined || item.badrsn === null || item.badrsn.trim() === ''">
                          <hazard-index :ref="`hazardIndex${index}`" :innerWidth="hazardWidth" @eventConfirm="eventHazardConfirm(index)" :disabled="isEdit"></hazard-index>
                        </el-tooltip>
                      </el-form-item>
                    </div>
                    <!-- 项目组合 -->
                    <div class="table-column" :style="solutSpecialWidth">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="64px" label="项目组合" :prop="'parameterDgnadvList.' + index + '.parameterBhkitmcombiList'" :rules="item.parameterBadrsnList.length > 0 ? [{ required: false }] : rules.parameterBhkitmcombiList">
                        <el-tooltip :content="item.bhkits" placement="top-start" :disabled="!isEdit || item.bhkits === undefined || item.bhkits === null || item.bhkits.trim() === ''">
                          <comb-index :ref="`combIndex${index}`" :innerWidth="hazardWidth" @eventConfirm="eventCombConfirm(index)" :disabled="isEdit"></comb-index>
                        </el-tooltip>
                      </el-form-item>
                    </div>
                  </template>
                </div>
              </div>
            </div>
          </el-form>
        </ms-scrollbar-y>
      </div>
    </div>
  </div>
</template>

<script>
import InsertIndex from './components/insert/Index.vue'
import CombIndex from './components/comb/Index.vue'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import Tool from './js/tool'
export default {
  name: 'BasicInspectionAdviceIndex',
  components: { InsertIndex, CombIndex },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '58bed6d1e517dfb9',
      codeEnum: CodeEnum,
      tools: Tools,
      tool: Tool,
      layoutActionList: [
        { name: 'xg', disabled: false },
        { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false },
        { name: 'bc', disabled: false }
      ],
      isEdit: false,
      conclusion: {},
      conclusionList: [],
      templateValue: '',
      blurIndex: null,
      contenWidth: 0,
      solutionWidth: 0,
      asideWidth: 0,
      workInfoList: [],
      allStateList: [],
      msForm: {
        mhkadvType: '',
        mhkadv: '',
        workStateList: [],
        parameterDgnadvList: [],
        workStateMhkadv: []
      },
      rules: {
        mhkadv: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入结论模板')
            },
            trigger: ['change', 'blur']
          }
        ],
        num: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入序号')
            },
            trigger: ['change', 'blur']
          }
        ],
        dgnadvabb: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入处理建议简称')
            },
            trigger: ['change', 'blur']
          }
        ],
        dgnadvfull: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入建议全称')
            },
            trigger: ['change', 'blur']
          }
        ],
        workStateList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择在岗状态')
            },
            trigger: ['change', 'blur']
          }
        ],
        dgnadv: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入建议模板')
            },
            trigger: ['change', 'blur']
          }
        ],
        parameterBadrsnList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择危害因素')
            },
            trigger: ['change', 'blur']
          }
        ],
        parameterBhkitmcombiList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择项目组合')
            },
            trigger: ['change', 'blur']
          }
        ]
      }
    }
  },
  watch: {
    // 修改
    isEdit(newValue) {
      // 修改按钮禁用/取消
      this.layoutActionList[0].disabled = !newValue ? true : false
      this.layoutActionList[1].disabled = newValue ? true : false
      this.layoutActionList[2].disabled = newValue ? true : false
    },
    // 监听在岗状态选择
    'msForm.workStateList': {
      handler(newValue, oldValue) {
        // 清空结论模板
        if (!newValue.length) return (this.msForm.workStateMhkadv = [])
        // 修改后
        Tool.modifyWorkStateList(this, newValue, oldValue)
      },
      deep: true
    },
    // 监听数组中是否复检的变化
    'msForm.parameterDgnadvList': {
      handler(v) {
        v.map(e => {
          if (!e.ifRhk) {
            // 复检次数、间隔天数清空
            this.$set(e, 'rhkFreq', '')
            this.$set(e, 'rhkIntDay', '')
          }
          if (!e.ifSpe) {
            if (e.parameterBadrsnList.length === 0 && e.parameterBhkitmcombiList.length === 0) return
            // 清除危害因素、项目组合
            e.parameterBadrsnList = []
            e.parameterBhkitmcombiList = []
          }
        })
      },
      immediate: true,
      deep: true
    }
  },
  computed: {
    // 加载
    routerLoading() {
      return this.$store.state.routerLoading
    },
    // 在岗状态
    workInfoStateList() {
      // 放射
      if (this.conclusion && this.conclusion.ifRadiate) return Tool.filterWrkstaList(this, CodeEnum.PE_RADIATION.key)
      // 职业
      return Tool.filterWrkstaList(this, CodeEnum.PE_PROFESSIONAL.key)
    },
    // 右侧内容宽度
    contentWidth() {
      return `width: calc(100% - ${this.asideWidth}px);`
    },
    headerWidth() {
      return `width: ${this.solutionWidth}px;`
    },
    solutSpecialWidth() {
      return `width: ${(this.solutionWidth - 64) / 2}px; padding-right: 12px !important;`
    },
    overflowWidth() {
      return `width: ${this.solutionWidth - 50}px;`
    },
    solutWidth() {
      const width = this.solutionWidth - 322
      return `width: ${width}px !important; padding-right: 12px !important`
    },
    // 处理建议简称header宽度设定
    widthCom() {
      const width = this.conclusion.ifRadiate ? 738 : 838
      return `min-width: 100px;width: calc(100% - ${width}px);`
    },
    // 处理建议简称输入框宽度设定
    widthInput() {
      const width = this.conclusion.ifRadiate ? 690 : 789
      return `min-width: 100px;width: calc(100% - ${width}px) !important;`
    },
    // 危害因素宽度
    hazardWidth() {
      const width = new BigNumber(this.solutionWidth)
        .minus(214)
        .div(2)
        .toFormat()
      return ~~width
    }
  },
  async created() {
    // 获取是否外出体检(获取接口参数)
    const ifOut = await Tools.getIfOut(this)
    // 外出体检禁用 新增、修改、取消、保存、删除按钮
    if (ifOut) return Tools.disabledLayoutActionBtn(this.layoutActionList)
  },
  async mounted() {
    // 获取左侧高度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('inspection-advice-index-main-aside'), (offsetWidth, offsetHeight) => (this.asideWidth = offsetWidth))
    // 获取模板内容的高度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('inspection-advice-index-main-content'), this.electricHeight)
    // 获取处理建议宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('content-common'), (offsetWidth, offsetHeight) => {
      this.solutionWidth = 0
      const classArr = document.getElementsByClassName('content-li')
      for (let i = 0; i < classArr.length; i++) {
        this.solutionWidth += classArr[i].offsetWidth
      }
    })
    // 获取所有在岗状态
    await Tool.getAllStateList(this)
    // 获取左侧结论模板数据
    await Tool.paramterConfigList(this)
    // tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit
  },
  methods: {
    changeWorkList(newValue) {
      // 设置在岗状态组件下拉数据动态赋值
      Tool.assignWorkInfoList(this, newValue)
      // 清除选中的在岗状态
      Tool.clearWorkStatesLis(this)
    },
    // 获取模板内容的高度/宽度
    electricHeight(offsetWidth, offsetHeight) {
      this.contenWidth = offsetWidth
    },
    // 选中结论模板进行修改
    selectChange(data, flag = false) {
      // 弹框提示 保存当前结论模板信息
      if (!this.isEdit && !flag && !Tool.compareParameterConfig(this)) return Tool.bouncedPromptInfo(this, data)
      // 赋值
      Tool.switchSetData(this, data)
    },
    // 获取光标指定的位置blurIndex
    blurEvent(e) {
      this.blurIndex = e.srcElement.selectionStart
    },
    // 插入变量
    eventInsertChange(value, index, flag) {
      if (this.isEdit) return
      Tool.insertContentHanle(this, index, `<${value}>`, flag)
    },
    // 在岗状态发生变化
    eventWorkStatesChange(index) {
      const data = this.$refs[`selectWorkStats${index}`] && this.$refs[`selectWorkStats${index}`][0].getDataList()
      // 赋值
      this.msForm.parameterDgnadvList[index].workStateList = data && data.map(e => e.wrkstaCode)
      // 在岗状态toolTips 显示
      this.msForm.parameterDgnadvList[index].states = data && data.map(e => e.wrksta).join('、')
    },
    // 危害因素
    eventHazardConfirm(index) {
      // 职业、放射危害因素类别
      Tool.expoHazards(this, index)
    },
    // 项目组合
    eventCombConfirm(index) {
      // 项目组合
      Tool.portfolio(this, index)
    },
    // 处理建议操作
    dealAdvice(ifAdd, index) {
      // 如果已经提交了，不允许操作
      if (this.isEdit) return
      // 在最下面新增一条
      if (ifAdd && index === undefined) {
        this.msForm.parameterDgnadvList.push(Tool.initParameterDgnadvInfo(this))
        // 设置在岗状态下拉数据列表展示
        this.$nextTick(() => {
          const idx = this.msForm.parameterDgnadvList.length - 1
          this.$refs[`selectWorkStats${idx}`] && this.$refs[`selectWorkStats${idx}`][0].setDataList(this.workInfoList)
        })
        return
      }
      // 在某一行上面新增一条
      if (ifAdd && index !== undefined) {
        this.msForm.parameterDgnadvList.splice(index, 0, Tool.initParameterDgnadvInfo(this))
        // 设置在岗状态下拉数据列表展示
        this.$nextTick(() => {
          this.$refs[`selectWorkStats${index}`] && this.$refs[`selectWorkStats${index}`][0].setDataList(this.workInfoList)
        })
        return
      }
      // 删除某一行数据
      if (!ifAdd && index !== undefined) return this.msForm.parameterDgnadvList.splice(index, 1)
    },
    // 修改
    editInspectAdvice() {
      this.isEdit = false
    },
    // 取消修改
    undoAdvice() {
      // 刷新页面
      Tool.switchSetData(this, this.conclusion)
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
    // 网络连接错误
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  }
}
</script>

<style lang="less" scoped>
.inspection-advice-index {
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
      /deep/.config-search-index-left {
        height: calc(100% - 30px) !important;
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
      flex-direction: column;
      .ms-headline {
        border-top: 1px solid #d3dce6;
      }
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
      /deep/.ms-textarea .el-textarea__inner {
        overflow-y: auto !important;
      }
      &-header {
        border-bottom: 1px solid #c6cfde !important;
      }
      &-ul {
        display: flex;
        & > li {
          height: 28px;
          padding: 0 10px;
          font-size: 12px;
          line-height: 28px;
          color: #14285d;
          text-align: center;
          background: #dee6ee;
          border-right: 1px solid #c6cfde;
        }
      }
      &-wrap {
        display: flex;
        height: 100%;
        border-bottom: 1px solid #c6cfde !important;
        &-left {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          width: 47px;
        }
        &-right {
          box-sizing: border-box;
          padding-bottom: 5px;
          border-left: 1px solid #c6cfde;
        }
      }
      /deep/.ms-table {
        thead tr > th {
          border-top: 1px solid #e3e7ed !important;
        }
      }
      .table-column {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        float: left;
        width: 100%;
        padding-top: 5px;
        /deep/.el-form-item {
          margin-bottom: 0 !important;
        }
        &.table-column-border-bottom {
          box-sizing: border-box;
          padding-bottom: 5px;
          border-right: 1px solid #c6cfde;
          border-bottom: 1px solid #c6cfde;
        }
      }
    }
  }
}
</style>

<style lang="less"></style>
