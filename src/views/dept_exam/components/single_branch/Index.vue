<template>
  <!-- 单科录入公用组件 -->
  <div class="single-branch-index">
    <el-form class="ms-form" key="singleBranchForm" :ref="singleBranchIndexRef" :model="singleBranchForm" label-position="right">
      <ms-headline title="检查结果">
        <div v-if="ifDentition">
          <span>录入角度：</span>
          <el-radio-group class="ms-radio-group ms-rslt-radio" v-model="dentitionIptAngle" :disabled="!ifEdit" @change="iptAngleRadioChange">
            <el-radio label="patient" class="ms-radio">受检者角度</el-radio>
            <el-radio label="doctor" class="ms-radio">录入者角度</el-radio>
          </el-radio-group>
        </div>
      </ms-headline>
      <!--存在齿列的项目组合展示-->
      <div v-if="ifDentition" style="width: 100%" @click="dentitionComponentClick">
        <dentition-index ref="dentitionIndex" :disabled="!ifEdit"></dentition-index>
      </div>
      <!-- 晶状体画布 -->
      <div v-if="ifLens" class="lens-container">
        <el-row type="flex" class="row-bg" justify="space-around" style="width: 100%;">
          <el-col :span="12">
            <div class="lens-container-main">
              <div class="lens-container-title">右眼</div>
              <div class="lens-container-content">
                <div @click="crstalComponentClick(5)">
                  <crstal-index ref="rightCrstalIndex" :key="leftCrstalKey" :type="crstalMark" :imageurl="tongKong" />
                </div>
              </div>
              <div class="lens-container-right-line"></div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="lens-container-main">
              <div class="lens-container-title">左眼</div>
              <div class="lens-container-content">
                <div @click="crstalComponentClick(4)">
                  <crstal-index ref="leftCrstalIndex" :key="rightCrstalKey" :type="crstalMark" :imageurl="tongKong" />
                </div>
              </div>
            </div>
          </el-col>
        </el-row>
        <div class="lens-container-footer">
          <el-button class="ms-button ms-button-text-icon-28" :class="{ 'operate-btn': crstalMark === 1 }" @click="crstalMark = 1" :disabled="!ifEdit">
            <i class="iconfont icon_op-point-F" style="color:#000"></i>
            <span style="color:#000">描点</span>
          </el-button>
          <el-button class="ms-button ms-button-text-icon-28" @click="crstalMark = 2" :disabled="!ifEdit" :class="{ 'operate-btn': crstalMark === 2 }">
            <i class="iconfont icon_op-eraser-F" style="color:#000"></i>
            <span style="color:#000">擦除</span>
          </el-button>
        </div>
      </div>
      <!-- 裂隙灯 -->
      <div class="slit-lamp-index" v-if="ifSlitLampRight || ifSlitLampLeft">
        <div class="slit-lamp-box">
          <div class="title">右眼</div>
          <template v-if="slitLampRightImgList.length > 0">
            <img class="img" v-for="item in slitLampRightImgList" :key="item.rid" :src="file + item.annexPath" />
          </template>
          <empty-index v-else style="min-height: 200px !important;" :type="2"></empty-index>
        </div>
        <div class="slit-lamp-line" v-if="ifSlitLampRight && ifSlitLampLeft"></div>
        <div class="slit-lamp-box">
          <div class="title">左眼</div>
          <template v-if="slitLampLeftImgList.length > 0">
            <img class="img" v-for="item in slitLampLeftImgList" :key="item.rid" :src="file + item.annexPath" />
          </template>
          <empty-index v-else style="min-height: 200px !important;" :type="2"></empty-index>
        </div>
      </div>
      <div class="ms-table-main">
        <!-- 肺功能特殊项目展示 -->
        <div v-if="ifLungDept && singleBranchForm.spebhkitmList.length > 0" class="spe-bhkitm">
          <span v-for="(item, index) in singleBranchForm.spebhkitmList" :key="item.rid">
            {{ item.bhkitmName }}：
            <span>{{ item.rslt || '--' }} {{ item.unitMeasure }}</span>
            <el-divider v-if="index === 0" direction="vertical"></el-divider>
          </span>
        </div>
        <!--体检项目-->
        <el-table class="ms-table ms-stripe-table" ref="singleBhkSubTable" style="width: 100% !important;" row-key="rid" :row-class-name="hideRow" :cell-style="msTableCellStyle" @cell-click="bhkitmTableCell" :data="singleBranchForm.bhksubList" border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)" highlight-current-row>
          <el-table-column v-for="(header, index) in tableHeaderList" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable" :prop="header.prop" :show-overflow-tooltip="header.show">
            <template slot-scope="scope">
              <template v-if="header.prop === 'bhkitmName'">
                <span>{{ scope.row.bhkitm.bhkitmName }}</span>
                <!-- <el-popover popper-class="popover-danger" placement="bottom-start" width="400" trigger="hover" :popper-options="boundaries"> -->
                <div style="display:inline-block" v-show="bigjudgeAbnormalItm(scope.row.bhkitm.rid) || !scope.row.ifSett || !!scope.row.bhkitm.inputReminder || smalljudgeAbnormalItm(scope.row.bhkitm.rid)">
                  <img v-if="bigjudgeAbnormalItm(scope.row.bhkitm.rid)" :src="danger" width="14px" class="tip-icon-danger" height="14px" title="存在历史重大异常信息" />
                  <img v-else-if="smalljudgeAbnormalItm(scope.row.bhkitm.rid)" :src="normalDanger" width="14px" class="tip-icon-danger" height="14px" title="存在历史异常信息" />
                  <img v-else-if="!scope.row.ifSett" :src="weishoufei" width="14px" class="tip-icon-danger" height="14px" title="该项目未付费" />
                  <img v-else-if="!!scope.row.bhkitm.inputReminder" :src="lurutishi" width="14px" class="tip-icon-danger" height="14px" :title="scope.row.bhkitm.inputReminder" />
                </div>
                <!-- </el-popover> -->
              </template>
              <template v-else-if="header.prop === 'rslt'">
                <el-form-item
                  :prop="'bhksubList.' + scope.$index + '.rslt'"
                  fixed
                  style="width:100% !important"
                  :rules="[
                    {
                      required: true,
                      validator: (rule, value, callback) => {
                        validatorRslt(rule, value, callback, scope.row)
                      },
                      trigger: ['change', 'blur']
                    }
                  ]"
                >
                  <!-- 缺项、延期 默认说面 -->
                  <div v-if="scope.row.ifMissItem || scope.row.ifDelay">
                    <el-input class="ms-input" :class="{ worddanger: scope.row.ifQualified !== undefined && !scope.row.ifQualified }" :ref="'input' + scope.$index" clearable style="width: 100%!important;" v-model="scope.row.rslt" @keydown.native.up.prevent @keydown.native.down.prevent @keyup.enter.native="nextFocus(scope.$index, $event)" @keyup.down.native="nextFocus(scope.$index, $event)" @keyup.up.native="preFocus(scope.$index, $event)" @change="changeRslt(scope.row)" :disabled="scope.row.disabled || !ifEdit || !scope.row.ifSett" :readonly="scope.row.bhkitm.itmrsldscList && scope.row.bhkitm.itmrsldscList.length > 0" :title="scope.row.rslt"></el-input>
                  </div>
                  <!-- 合格、重大异常 -->
                  <template v-else>
                    <!--定性输入框-->
                    <div v-if="scope.row.bhkitm.judgMode === 1 && !scope.row.bhkitm.ifCin">
                      <!-- <el-input class="ms-input" :class="{ worddanger: scope.row.ifQualified !== undefined && !scope.row.ifQualified }" :ref="'input' + scope.$index" clearable style="width: 100%!important;" v-model="scope.row.rslt" @keydown.native.up.prevent @keydown.native.down.prevent @keyup.enter.native="nextFocus(scope.$index, $event)" @keyup.down.native="nextFocus(scope.$index, $event)" @keyup.up.native="preFocus(scope.$index, $event)" @change="changeRslt(scope.row)" :disabled="scope.row.disabled || !ifEdit || !scope.row.ifSett" :title="scope.row.rslt" :readonly="scope.row.bhkitm.itmrsldscList && scope.row.bhkitm.itmrsldscList.length > 0"></el-input> -->
                      <ms-select-business-input :class="{ worddanger: scope.row.ifQualified !== undefined && !scope.row.ifQualified }" :ref="'selectBusinessInput_' + scope.$index" dataPyxNameFiled="pyxName" dataNameFiled="resultDesc" :otherFiled="otherFiled" multiple style="width: 100%!important;" @eventInputContentChange="selectBusinessInputChange(scope.row, scope.$index)" :disabled="scope.row.disabled || !ifEdit || !scope.row.ifSett">
                        <template slot-scope="scope">
                          <ms-sign style="margin-left:5px;line-height: 16px !important;" v-if="scope.content.ifALevel" innerBgColor="#41b678">A 类</ms-sign>
                          <ms-sign style="margin-left:5px;line-height: 16px !important;" v-if="scope.content.ifBLevel" innerBgColor="#41b678">B 类</ms-sign>
                        </template>
                      </ms-select-business-input>
                    </div>
                    <!--定性单选框-->
                    <div v-else-if="scope.row.bhkitm.judgMode === 1 && scope.row.bhkitm.ifCin && scope.row.bhkitm.ifSingle">
                      <el-radio-group class="ms-radio-group ms-rslt-radio" v-model="scope.row.radioValue" @change="rsltRadioChange(scope.row, scope.$index)" :disabled="scope.row.disabled || !ifEdit || !scope.row.ifSett">
                        <el-radio v-for="itmrsld in scope.row.bhkitm.itmrsldscList" class="ms-radio" :key="itmrsld.resultDesc" :label="itmrsld.resultDesc">
                          {{ itmrsld.resultDesc }}
                        </el-radio>
                      </el-radio-group>
                    </div>
                    <!--定性多选框-->
                    <div v-else-if="scope.row.bhkitm.judgMode === 1 && scope.row.bhkitm.ifCin && !scope.row.bhkitm.ifSingle">
                      <el-checkbox-group class="ms-checkbox-group ms-rslt-check" v-model="scope.row.checkValues" @change="rsltCheckboxChange(scope.row, scope.$index)" :disabled="scope.row.disabled || !ifEdit || !scope.row.ifSett">
                        <el-checkbox v-for="itmrsld in scope.row.bhkitm.itmrsldscList" :key="itmrsld.resultDesc" class="ms-checkbox" :label="itmrsld.resultDesc">{{ itmrsld.resultDesc }}</el-checkbox>
                      </el-checkbox-group>
                    </div>
                    <!--定量输入框-->
                    <div v-else-if="scope.row.bhkitm.judgMode === 2">
                      <el-input
                        :class="{ worddanger: scope.row.ifQualified !== undefined && !scope.row.ifQualified }"
                        class="ms-input ms-input-composite composite-select--prepend"
                        :ref="'input' + scope.$index"
                        v-model="scope.row.rslt"
                        @keydown.native.up.prevent
                        @keydown.native.down.prevent
                        @keyup.enter.native="nextFocus(scope.$index, $event)"
                        @keyup.down.native="nextFocus(scope.$index, $event)"
                        @keyup.up.native="preFocus(scope.$index, $event)"
                        :disabled="!ifEdit || scope.row.disabled || !!scope.row.bhkitm.calcFormula || !scope.row.ifSett"
                        placeholder=""
                        clearable
                        style="width:100% !important"
                        @blur="piPeiJiBin(scope.row)"
                        @change="sizeCal(scope.row)"
                        @input="
                          $msSystem.debounce(() => {
                            sizeCal(scope.row)
                          }, 500)
                        "
                        type="number"
                      >
                        <el-select class="ms-select" popper-class="ms-select-popper" style="width: 44px !important;" slot="prepend" placeholder="" v-model="scope.row.symbol" :disabled="scope.row.disabled || !ifEdit || !!scope.row.bhkitm.calcFormula || !scope.row.ifSett" clearable>
                          <template v-for="item in symbolList">
                            <el-option v-if="scope.row.bhkitm.ifNoMax && (item.value === '2' || item.value === '5')" :key="item.value" :label="item.lable" :value="item.value"></el-option>
                            <el-option v-else-if="scope.row.bhkitm.ifNoMin && (item.value === '3' || item.value === '4')" :key="item.value" :label="item.lable" :value="item.value"></el-option>
                            <el-option v-else :key="item.value" :label="item.lable" :value="item.value"></el-option>
                          </template>
                        </el-select>
                      </el-input>
                    </div>
                  </template>
                </el-form-item>
                <!--定性项目选其他的备注-->
                <el-form-item v-if="!scope.row.ifMissItem && !scope.row.ifDelay && scope.row.bhkitm.ifCin && scope.row.ifShowRmk" :prop="'bhksubList.' + scope.$index + '.rsltOther'" fixed style="width:100% !important;margin-bottom: 5px!important;" :rules="singleBranchFormRules.rsltOther">
                  <el-input class="ms-input" :ref="'rsltOther' + scope.$index" clearable style="width: 100%!important;" v-model="scope.row.rsltOther" @input="rsltOtherInput(scope.row)" @keyup.enter.native="nextFocus(scope.$index, $event)" @keydown.native.up.prevent @keydown.native.down.prevent @keyup.down.native="nextFocus(scope.$index, $event)" @keyup.up.native="preFocus(scope.$index, $event)" :disabled="scope.row.disabled || !ifEdit || !scope.row.ifSett" :title="scope.row.rsltOther"></el-input>
                </el-form-item>
              </template>
              <template v-else-if="header.prop === 'stnd'">
                <span>{{ scope.row.bhkitm.stnd || '' }} {{ scope.row.bhkitm.unitMeasure || '' }}</span>
              </template>
              <template v-else-if="header.prop === 'ifQualified'">
                <el-form-item :prop="'bhksubList.' + scope.$index + '.ifQualified'">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.ifQualified" @change="checkMutually(scope.row, 1)" :disabled="!ifEdit || !scope.row.ifSett"></el-checkbox>
                </el-form-item>
              </template>
              <template v-else-if="header.prop === 'ifMissItem'">
                <el-form-item :prop="'bhksubList.' + scope.$index + '.ifMissItem'">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.ifMissItem" @change="checkMutually(scope.row, 2, scope.$index)" :disabled="!ifEdit || !scope.row.ifSett"></el-checkbox>
                </el-form-item>
              </template>
              <template v-else-if="header.prop === 'ifDelay'">
                <el-form-item :prop="'bhksubList.' + scope.$index + '.ifDelay'">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.ifDelay" @change="checkMutually(scope.row, 3, scope.$index)" :disabled="!ifEdit || !scope.row.ifSett"></el-checkbox>
                </el-form-item>
              </template>
              <template v-else-if="header.prop === 'ifALevel'">
                <el-form-item :prop="'bhksubList.' + scope.$index + '.ifALevel'">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.ifALevel" @change="checkMutually(scope.row, 5, scope.$index)" :disabled="!ifEdit || !scope.row.ifSett"></el-checkbox>
                </el-form-item>
              </template>
              <template v-else-if="header.prop === 'ifBLevel'">
                <el-form-item :prop="'bhksubList.' + scope.$index + '.ifBLevel'">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.ifBLevel" @change="checkMutually(scope.row, 6, scope.$index)" :disabled="!ifEdit || !scope.row.ifSett"></el-checkbox>
                </el-form-item>
              </template>
              <template v-else-if="header.prop === 'ifFollow'">
                <el-form-item :prop="'bhksubList.' + scope.$index + '.ifFollow'">
                  <el-checkbox class="ms-checkbox" v-model="scope.row.ifFollow" @change="checkMutually(scope.row, 4, scope.$index)" :disabled="!ifEdit || !scope.row.ifSett"></el-checkbox>
                </el-form-item>
              </template>
              <template v-else-if="header.prop === 'rmk'">
                <div style="white-space: nowrap">
                  <!--延期日期 :rules="scope.row.ifDelay ? singleBranchFormRules.delayDate : []"-->
                  <el-form-item v-if="scope.row.ifDelay" :prop="'bhksubList.' + scope.$index + '.delayDate'">
                    <el-date-picker class="ms-date-picker" style="width: 120px!important;margin-right: 5px" popper-class="ms-date-picker-popper" v-model="scope.row.delayDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" :picker-options="startDatePicker" :disabled="!scope.row.ifDelay || !ifEdit || !scope.row.ifSett" placement="bottom-start" placeholder="延期日期" clearable></el-date-picker>
                  </el-form-item>
                  <!--备注-->
                  <el-form-item :prop="'bhksubList.' + scope.$index + '.rmk'" :style="scope.row.ifDelay ? 'width: calc(100% - 127px)' : 'width:100%'">
                    <el-input class="ms-input" v-model="scope.row.rmk" clearable style="width: 100%!important;" :disabled="!ifEdit || !scope.row.ifSett"></el-input>
                  </el-form-item>
                </div>
              </template>
              <template v-else>
                <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                  {{ scope.row[header.prop] }}
                </div>
              </template>
            </template>
          </el-table-column>
        </el-table>
        <ms-table-sort :ref="tableSortRef" @eventHeaderSave="$msSystem.tableHeaderSort($refs[tableSortRef], tableHeaderList, () => (tableKey = $msSystem.uuid()))"></ms-table-sort>
      </div>
      <!-- <ms-headline title="疾病选择" slotLayout="left">
        <template v-if="ifEdit && !disableSickness">
          <div @click="matchSickness" style="margin-left:10px; font-size: 12px;color:#000;cursor: pointer;">
            <i class="ms-subtitle-button-import"></i>
            疾病匹配
          </div>
          <div style="margin-left:10px; font-size: 12px;color: #ff8d1a;" v-if="rematch && !firstMatch">
            项目结果已发生变化，请重新匹配
          </div>
        </template>
      </ms-headline>
      <div style="padding: 8px 12px">
        <sickness-index class="select-complex-change-style" ref="sicknessIndex" :innerWidth="990" :disabled="!ifEdit || disableSickness" @eventConfirm="eventConfirm"></sickness-index>
      </div> -->
      <!--科室结论-按体检类型区分-->
      <div v-for="(item, index) in singleBranchForm.organSummaryList" :key="index">
        <ms-headline slotLayout="left" :title="singleBranchForm.deptInfo.deptName + '检查小结（' + item.peTypeName + ')'">
          <div class="ms-subtitle-button" v-if="isShowCommon">
            <el-button type="text" :disabled="!ifEdit" @click="selectCommonPhrases(index)">
              <i class="ms-subtitle-button-select" />
              选择
            </el-button>
          </div>
        </ms-headline>
        <div style="padding: 8px 12px 0">
          <el-form-item style="width: 100%" :prop="'organSummaryList.' + index + '.organSummary'" :rules="singleBranchFormRules.organSummary">
            <el-input style="width: 100%!important;" class="ms-textarea" type="textarea" @input="inputOrganSummary(item)" :autosize="{ minRows: 1 }" v-model="item.organSummary" placeholder="请输入科室结论" :disabled="!ifEdit"></el-input>
          </el-form-item>
        </div>
      </div>
      <!-- 图片 -->
      <ms-subtitle title="图像" v-if="fileList.length"></ms-subtitle>
      <div class="img-div" v-if="fileList.length">
        <el-form-item label-width="20px">
          <div class="ms-image-view">
            <el-image v-for="(item, index) in fileList" :key="'col' + '_' + index" :src="file + item" class="imgSelected" @click="showImgList(index)"></el-image>
          </div>
        </el-form-item>
      </div>
    </el-form>
    <CommonPhrasesIndex ref="selectCommonPhrasesIndex" title="常用语" keyName="conclusion" @comfirmWords="comfirmWords"></CommonPhrasesIndex>
  </div>
</template>
<script>
import CrstalIndex from '@/components/layout/crystal/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from './js/tool'
import Tools from '@/assets/js/tools.js'
import * as _ from 'lodash'
import BigNumber from 'bignumber.js'

export default {
  name: 'singleBranchIndex',
  components: {
    CrstalIndex
  },
  props: {
    // 是否显示常用语按钮
    isShowCommon: {
      type: Boolean,
      default: true
    },
    // 是否初始化默认值
    isDefault: {
      type: Boolean,
      default: true
    },
    // 是否默认值选中第一行
    ifCurrentRow: {
      type: Boolean,
      default: true
    },
    // 是批量初始化默认值
    isBatch: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      dentitionIptAngle: 'patient', // 齿列录入角度：patient 患者角度，doctor 医生角度
      rematch: false,
      firstMatch: true,
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      singleBranchIndexRef: 'singleBranchIndex_' + this.$msSystem.uuid(),
      codeEnum: CodeEnum,
      tableSortRef: 'tableSort_' + this.$msSystem.uuid(),
      tableKey: this.$msSystem.uuid(),
      // 列选项数组
      tableHeaderList: Tool.tableHeaderList(),
      missDelayDefaultDes: null,
      boundaries: null,
      oldDataText: '',
      // 是否开启监听
      ifWatch: false,
      // 是否页面可编辑
      ifEdit: true,
      disableSickness: false,
      // 是否显示齿列组件
      ifDentition: false,
      dentitionArr: [],
      // 是否显示晶状体组件
      ifLens: false,
      // 晶状体画布标记：0、禁用，1、描点，2、擦除
      crstalMark: 1,
      rightCrstalKey: 0,
      leftCrstalKey: 0,
      // 是否显示裂隙灯右眼
      ifSlitLampRight: false,
      // 裂隙灯右眼图片
      slitLampRightImgList: [],
      // 是否显示裂隙灯左眼
      ifSlitLampLeft: false,
      // 裂隙灯左眼图片
      slitLampLeftImgList: [],
      // 是否肺功能科室
      ifLungDept: false,
      // 肺功能科室结论脚本
      lungScript: '',
      // 当前科室信息
      deptInfo: {},
      // 右侧抽屉是否显示
      rightCollapseShow: false,
      // 右侧抽屉是否可编辑
      rightCollapseEdit: true,
      // 前置科室的检查项目
      frontsubList: [],
      // 历史记录
      hisBhksubMap: {},
      // 体检项目选中的行
      bhkitmRowData: {},
      // 无极限符号列表
      symbolList: [
        { lable: ' ', value: 1 },
        { lable: '≤', value: 2 },
        { lable: '≥', value: 3 },
        { lable: '>', value: 4 },
        { lable: '<', value: 5 }
      ],
      // 基础信息
      bhkInfo: {
        sex: '',
        age: '',
        maritalStatus: ''
      },
      // 科室图片
      fileList: [],
      // 提交数据表单
      singleBranchForm: {
        // 科室信息
        deptInfo: {},
        // 流程信息
        tdTjFlwcnt: {},
        // 当前科室体检项目所有涉及到的疾病
        basicSicknesList: [],
        // 体检项目集合
        bhksubList: [],
        // 疾病集合
        bhksicknesList: [],
        // 科室结论集合（按体检类型区分）
        organSummaryList: [],
        // 肺功能展示的特殊项目
        spebhkitmList: [],
        // 附件信息集合
        annexList: [],
        // 齿列的数据
        cldataList: []
      },
      // 批量科室所有的项目集合
      bhkitmDataList: [],
      // 表单校验规则
      singleBranchFormRules: {
        delayDate: [
          {
            validator: (rule, value, callback) => {
              if (!value) {
                return callback(new Error('延期日期不能为空'))
              }
              callback()
            },
            trigger: ['change', 'blur']
          }
        ],
        rsltOther: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '不能为空')
            },
            trigger: ['change', 'blur']
          }
        ],
        organSummary: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '检查小结不能为空')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      startDatePicker: {
        disabledDate: time => {
          return new Date().getTime() > time.getTime()
        }
      },
      //之前匹配的项目
      arr1: [],
      oldorganSummaryList: [],
      otherFiled: ['ifALevel', 'ifBLevel']
    }
  },
  watch: {
    'singleBranchForm.organSummaryList': {
      handler() {
        // this.rematch = true
        // this.firstMatch = false
      },
      deep: true
    },
    'singleBranchForm.bhksubList': {
      handler(newV) {
        if (newV && this.ifWatch) {
          this.rsltChange(newV, false)
        }
      },
      deep: true
    },
    singleBranchForm: {
      handler(val) {
        // 判断页面数据和初始数据是否相同,数据改变告诉父组件
        if (val && this.ifWatch) {
          const bhksubList = []
          const subList = val.bhksubList || []
          subList.forEach(sub => {
            bhksubList.push({
              rslt: sub.rslt,
              ifQualified: sub.ifQualified || false,
              ifMissItem: sub.ifMissItem || false,
              ifDelay: sub.ifDelay || false,
              ifFollow: sub.ifFollow || false,
              ifALevel: sub.ifALevel || false,
              ifBLevel: sub.ifBLevel || false,
              delayDate: sub.delayDate || '',
              rmk: sub.rmk || ''
            })
          })
          const newDataText = JSON.stringify({
            bhksubList: bhksubList,
            bhksicknesList: val.bhksicknesList.map(sick => sick.sicknesCode),
            organSummaryList: val.organSummaryList.map(org => org.peType + org.organSummary || '')
          })
            .replaceAll('\\n', '')
            .replaceAll('\\r', '')
            .replaceAll('\\r\\n', '')
          if (
            !_.isEqual(
              val.organSummaryList.map(org => org.peType + org.organSummary || ''),
              this.oldorganSummaryList
            )
          ) {
            this.rematch = true
            this.firstMatch = false
          }
          this.oldorganSummaryList = _.cloneDeep(val.organSummaryList.map(org => org.peType + org.organSummary || ''))
          this.$emit('changeEdit', this.$msSm.md5(newDataText) !== this.oldDataText)
        } else {
          this.$emit('changeEdit', false)
        }
      },
      deep: true,
      immediate: true
    }
  },
  created() {
    // 获取在线参数缺项、延期默认说明
    Tools.missDelayDefaultInstructions(this, res => {
      this.missDelayDefaultDes = res
    })
  },
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    // 表格列选项初始化
    this.$msSystem.tableHeaderInit(this, this.tableSortRef, 'tableHeaderList', () => (this.tableKey = this.$msSystem.uuid()))
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    tongKong() {
      return require('@/assets/images/graphic_result/img_tongkong.svg')
    },
    message() {
      return require('@/assets/images/graphic_result/xiaoxi.png')
    },
    danger() {
      return require('@/assets/images/graphic_result/img_danger.png')
    },
    normalDanger() {
      return require('@/assets/images/graphic_result/img_normaldanger.svg')
    },
    weishoufei() {
      return require('@/assets/images/graphic_result/ic-weishoufei.svg')
    },
    lurutishi() {
      return require('@/assets/images/graphic_result/ic-lurutixing.svg')
    }
  },
  methods: {
    // 齿列录入角度改变
    iptAngleRadioChange() {
      this.$msLocalStorage.addLocalStorage('dentitionIptAngle', this.dentitionIptAngle)
      this.dentitionComponentClick()
    },
    selectCommonPhrases(index) {
      this.selectPhrasesIndex = index
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getTjDeptConclusionListByDeptId-1', { deptId: this.singleBranchForm.deptInfo.rid }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type == '00') {
          this.$refs.selectCommonPhrasesIndex.setShowDialog(res.tjDeptConclusionList || [])
        }
      })
    },
    comfirmWords(arr = []) {
      if (arr.length == 0) return
      let words = this.singleBranchForm.organSummaryList[this.selectPhrasesIndex].organSummary || ''
      arr.forEach(item => {
        if (words.indexOf(item.conclusion) == -1 && item.conclusion) {
          words = words + '\n' + item.conclusion
        }
      })
      const obj = this.singleBranchForm.organSummaryList[this.selectPhrasesIndex]
      this.$set(this.singleBranchForm.organSummaryList[this.selectPhrasesIndex], 'organSummary', words)
      this.inputOrganSummary(obj)
    },
    hideRow({ row }) {
      if (this.dentitionArr.indexOf(row.bhkitm.bhkitmCode) !== -1 && this.ifDentition) {
        return 'hideRow'
      }
    },
    matchSickness() {
      this.rematch = false
      if (this.isBatch) return this.$emit('save', this.singleBranchForm.deptInfo)
      this.$emit('save')
    },
    setOrganSummary(Dia_text) {
      _.map(this.singleBranchForm.organSummaryList, m => {
        m.organSummary = Dia_text
      })
    },
    /**
     * 初始化页面数据
     */
    setSingleBranchData(data, bhkitmDataList, flage, ifBhkCodeSearch) {
      // 基础信息赋值(性别|年龄|婚姻状况)
      this.bhkInfo.sex = data.sex
      this.bhkInfo.age = data.age
      this.bhkInfo.maritalStatus = data.maritalStatus
      // 批量科室的所有项目集合
      this.bhkitmDataList = bhkitmDataList || []
      this.ifWatch = false
      this.disableSickness = false
      this.ifEdit = data.ifEdit
      this.rightCollapseEdit = data.ifEdit
      if (!this.rightCollapseEdit) {
        this.crstalMark = 0
      } else {
        this.crstalMark = 1
      }
      // 科室信息
      this.singleBranchForm.deptInfo = data.deptInfo || {}
      // 体检项目信息
      this.singleBranchForm.bhksubList = data.bhksubList || []
      // 科室所选疾病
      this.singleBranchForm.bhksicknesList = data.bhksicknesList || []
      // 科室图片
      this.fileList = data.fileList || []
      // 肺功能展示的特殊项目
      this.singleBranchForm.spebhkitmList = data.spebhkitmList || []
      // 体检项目涉及到的疾病
      this.singleBranchForm.basicSicknesList = data.basicSicknesList || []
      // 科室流程
      this.singleBranchForm.tdTjFlwcnt = data.tdTjFlwcnt || {}
      // 附件信息
      this.singleBranchForm.annexList = data.annexList || []
      // 齿列数据
      this.singleBranchForm.cldataList = data.cldataList || []
      // 科室结论
      this.singleBranchForm.flwcntConcDetailList = data.flwcntConcDetailList || []
      // 前置科室的检查项目
      this.frontsubList = data.frontsubList || []
      // 历史数据
      this.hisBhksubMap = data.hisBhksubMap || {}
      // 初始化页面组件
      this.initPageComponent()
      // 初始化体检项目
      this.initBhkSubInfo(this.singleBranchForm.bhksubList)
      // 初始化科室结论
      this.initOrganSummary(this.singleBranchForm.bhksubList, this.singleBranchForm.flwcntConcDetailList)

      // 修改style样式
      Tool.changeStyle(this)
      // 跨科室项目计算结果(科室特殊修改)
      if (this.bhkitmDataList && this.bhkitmDataList.length && flage) {
        data.bhksubList.map(e => {
          this.sizeCal(e, true)
        })
      }

      if (this.singleBranchForm.bhksubList.length && flage) {
        this.singleBranchForm.bhksubList.forEach(itm => {
          this.sizeCal(itm, true)
        })
      }
      this.$nextTick(() => {
        const filterSex = data.sex && data.sex === CodeEnum.CODE_SEX_MAN.key ? CodeEnum.CODE_SEX_WOMAN.key : data.sex && data.sex === CodeEnum.CODE_SEX_WOMAN.key ? CodeEnum.CODE_SEX_MAN.key : ''
        // 过滤性别
        // if (filterSex) {
        //   this.$refs.sicknessIndex && this.$refs.sicknessIndex.setFilterSex(filterSex)
        // }
        // 判断是否全部合格|缺项|延期
        const ifMissDelayWrap = this.singleBranchForm.bhksubList.every(item => item.ifDelay || item.ifMissItem || item.ifQualified)
        if (ifMissDelayWrap) {
          this.disableSickness = true
          // 全部延期|缺项清空疾病
          // this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
          this.changeSicknesData([])

          this.arr1 = []
        } else {
          this.arr1 = this.singleBranchForm.bhksicknesList.map(item => item.sicknesCode)
          // 选中疾病组件
          // this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.singleBranchForm.bhksicknesList.length > 0 ? this.singleBranchForm.bhksicknesList.map(item => item.sicknesCode) : [])
        }
        if (this.ifCurrentRow) {
          if (this.singleBranchForm.bhksubList.length > 0) {
            this.$refs['singleBhkSubTable'].setCurrentRow(this.singleBranchForm.bhksubList[0])
            this.bhkitmTableCell(this.singleBranchForm.bhksubList[0])
          } else {
            this.$emit('changeBhkitmCellclick', null, false)
          }
        }
        this.cacheOldFormData()
        // if (!this.singleBranchForm.tdTjFlwcnt.ifExve || (this.singleBranchForm.tdTjFlwcnt.ifExve && !this.singleBranchForm.tdTjFlwcnt.ifComplete)) {
        //   this.ifWatch = true
        // }

        // 重新渲染表格
        this.$refs.singleBhkSubTable.doLayout()
        this.$refs[this.singleBranchIndexRef].clearValidate()
        if (ifBhkCodeSearch) {
          this.$nextTick(() => {
            this.$refs['input0'] && this.$refs['input0'][0].focus()
          })
        }
        if (this.singleBranchForm.bhksubList && this.singleBranchForm.bhksubList.length > 0) {
          this.singleBranchForm.bhksubList.map((row, index) => {
            // 定性项目描述集合
            let itmrsldscList = []
            // 取出当前项目的定性项目描述 只能选中录入的不需要取出
            if (row.bhkitm.judgMode === 1 && !row.bhkitm.ifCin) {
              const dataList =
                row.bhkitm.itmrsldscList.map(itmrsld => {
                  return {
                    ...itmrsld,
                    pyxName: this.$msBases.pyCamelChars(itmrsld.resultDesc) || ''
                  }
                }) || []
              itmrsldscList = dataList
              this.$refs[`selectBusinessInput_${index}`][0] && this.$refs[`selectBusinessInput_${index}`][0].setDataList(itmrsldscList)
              this.$refs[`selectBusinessInput_${index}`][0] && this.$refs[`selectBusinessInput_${index}`][0].setInput(row.rslt || '')
            }
          })
        }

        setTimeout(() => {
          // 存在历史问题，隐藏该代码解决登记管理特殊科室修改结果不联动问题
          // if (!this.singleBranchForm.tdTjFlwcnt.ifExve || (this.singleBranchForm.tdTjFlwcnt.ifExve && !this.singleBranchForm.tdTjFlwcnt.ifComplete)) {
          this.ifWatch = true
          // }
          this.firstMatch = true
        }, 1000)
      })
    },
    // 附件裂隙灯图片
    setAnnexList(annexList, fileType) {
      this.singleBranchForm.annexList = annexList
      if (fileType === 7) {
        this.slitLampLeftImgList = annexList.filter(item => item.annexType === fileType)
      } else {
        this.slitLampRightImgList = annexList.filter(item => item.annexType === fileType)
      }
    },
    /**
     * 获取本地图片设置
     */
    setInitFileList(fileList) {
      this.fileList = fileList
    },

    setBhkSubInfo(arr) {
      arr.forEach(item => {
        const idx = this.singleBranchForm.bhksubList.findIndex(it => it.bhkitm.rid == item.fkByBhkitmId.rid)
        if (idx !== -1) {
          if (!this.singleBranchForm.bhksubList[idx]['disabled'] && this.singleBranchForm.bhksubList[idx]['ifSett']) {
            this.singleBranchForm.bhksubList[idx].ifDelay = item.ifDelay
            this.singleBranchForm.bhksubList[idx].ifFollow = item.ifFollow
            this.singleBranchForm.bhksubList[idx].ifALevel = item.ifALevel
            this.singleBranchForm.bhksubList[idx].ifBLevel = item.ifBLevel
            this.singleBranchForm.bhksubList[idx].ifMissItem = item.ifMissItem
            this.singleBranchForm.bhksubList[idx].ifQualified = item.ifQualified
            this.singleBranchForm.bhksubList[idx].rslt = item.rslt
            this.singleBranchForm.bhksubList[idx].rmk = item.rmk
            this.singleBranchForm.bhksubList[idx].symbol = item.symbol
            // 重新生成检查小结
            this.rsltChange(this.singleBranchForm.bhksubList, false)
          }
        }
      })
      this.$emit('save')
    },
    setBhkSubInfoOne(row) {
      const idx = this.singleBranchForm.bhksubList.findIndex(it => it.bhkitm.rid == row.fkByBhkitmId.rid)
      if (idx !== -1) {
        if (!this.singleBranchForm.bhksubList[idx]['disabled'] && this.singleBranchForm.bhksubList[idx]['ifSett']) {
          this.$msSystem.message('导入成功！', 'success')
          this.singleBranchForm.bhksubList[idx].ifDelay = row.ifDelay
          this.singleBranchForm.bhksubList[idx].ifFollow = row.ifFollow
          this.singleBranchForm.bhksubList[idx].ifBLevel = row.ifBLevel
          this.singleBranchForm.bhksubList[idx].ifALevel = row.ifALevel
          this.singleBranchForm.bhksubList[idx].ifMissItem = row.ifMissItem
          this.singleBranchForm.bhksubList[idx].ifQualified = row.ifQualified
          this.singleBranchForm.bhksubList[idx].rslt = row.rslt
          this.singleBranchForm.bhksubList[idx].rmk = row.rmk
          this.singleBranchForm.bhksubList[idx].symbol = row.symbol
          this.$nextTick(() => {
            this.$emit('save')
          })
        } else {
          this.$msSystem.message('历史导入失败！', 'error')
        }
      } else {
        this.$nextTick(() => {
          this.$emit('save')
        })
      }
    },
    /**
     * 科室图片预览
     */
    showImgList(index) {
      const arr = this.fileList.map(item => {
        if (item.split(',').length > 1) {
          return item
            .split(',')
            .map(it => `${process.env.VUE_APP_FILE}${it}`)
            .join(',')
        }
        return `${process.env.VUE_APP_FILE}${item}`
      })
      this.$msSystem.windowTop()['imagePreview'](arr, index)
    },
    /**
     * 设置仪器传过来的数据
     */
    setInstData(data) {
      const bhkitmValueObj = {}
      data.forEach(item => {
        const key = 'itmId' + item.bhkitmId
        bhkitmValueObj[key] = item.bhkitmValue
      })
      this.singleBranchForm.bhksubList.forEach(itm => {
        const value = bhkitmValueObj['itmId' + itm.bhkitm.rid]
        if (value && this.ifEdit && itm.ifSett) {
          if (this.isNumber(value)) {
            this.$set(itm, 'rslt', Number(value).toString())
          } else {
            this.$set(itm, 'rslt', value)
          }
          this.$set(itm, 'ifMissItem', false)
          this.$set(itm, 'ifDelay', false)
          this.$set(itm, 'disabled', false)
          this.sizeCal(itm)
        }
      })
    },

    isNumber(str) {
      return !isNaN(str) && /^\d+$/.test(str)
    },
    /**
     * 清空行选择事件
     */
    clearCurrentRow() {
      this.$refs['singleBhkSubTable'].setCurrentRow()
    },
    /**
     * 初始化页面组件信息
     */
    initPageComponent() {
      const that = this
      // 齿列录入角度
      this.dentitionIptAngle = this.$msLocalStorage.getLocalStorageDefault('dentitionIptAngle', 'patient')
      this.$msLocalStorage.addLocalStorage('dentitionIptAngle', this.dentitionIptAngle)
      that.lungScript = ''
      // 是否为肺功能科室
      that.ifLungDept = false
      // 齿列的项目组合
      that.ifDentition = false
      that.dentitionArr = []
      // 是否展示晶状体项目
      that.ifLens = false
      // 是否显示裂隙灯右眼
      that.ifSlitLampRight = false
      // 是否显示裂隙灯左眼
      that.ifSlitLampLeft = false
      // 获取当前科室是否为肺功能科室
      that.$msApiCache.parameterCacheValue(that, CodeEnum.PULMONARY_DEPT.key, data => {
        if (data && data === that.singleBranchForm.deptInfo.deptCode) {
          that.ifLungDept = true
          // 获取是否存在肺功能脚本
          Tools.parameterConcList(that, CodeEnum.SCRIPT_TYPE_LUNG.key, data => {
            that.lungScript = data.concJb
          })
        } else {
          //获取该科室是否有结论模板
          that.$msSystem.get(this.api + '/npe/getParameterConcByDeptId-1', { deptId: that.singleBranchForm.deptInfo.rid }, true, true, res => {
            if (res.type == '00') {
              that.lungScript = res.parameterConc ? res.parameterConc.concJb : ''
            }
          })
        }
      })

      // 判断是否需要录入晶状体
      that.$msApiCache.parameterCacheValue(that, CodeEnum.LENS_DISPLAY_ITEM.key, data => {
        if (data) {
          const lensArr = JSON.parse(data)
          const ifLens = that.singleBranchForm.bhksubList.find(itm => {
            return lensArr.indexOf(itm.bhkitm.bhkitmCode) !== -1
          })
          if (ifLens) {
            that.ifLens = true
            that.initLensData(that.singleBranchForm.annexList)
            // setTimeout(() => {
            //   this.crstalComponentClick(4)
            //   this.crstalComponentClick(5)
            // }, 3000)
          }
        }
      })
      // 判断是否显示裂隙灯左眼
      that.$msApiCache.parameterCacheValue(that, CodeEnum.SLIT_LAMP_LEFT_ITEM.key, data => {
        if (data) {
          const bhkitmCodeArray = JSON.parse(data)
          const ifSlitLampLeft = that.singleBranchForm.bhksubList.some(item => bhkitmCodeArray.includes(item.bhkitm.bhkitmCode))
          if (ifSlitLampLeft) {
            that.ifSlitLampLeft = true
            this.slitLampLeftImgList = this.singleBranchForm.annexList.filter(item => item.annexType === 7)
          }
        }
      })
      // 判断是否显示裂隙灯右眼
      that.$msApiCache.parameterCacheValue(that, CodeEnum.SLIT_LAMP_RIGHT_ITEM.key, data => {
        if (data) {
          const bhkitmCodeArray = JSON.parse(data)
          const ifSlitLampRight = that.singleBranchForm.bhksubList.some(item => bhkitmCodeArray.includes(item.bhkitm.bhkitmCode))
          if (ifSlitLampRight) {
            that.ifSlitLampRight = true
            this.slitLampRightImgList = this.singleBranchForm.annexList.filter(item => item.annexType === 8)
          }
        }
      })
      // 判断是否需要录入齿列数据
      that.$msApiCache.parameterCacheValue(that, CodeEnum.DENTITION_ITEM.key, data => {
        if (data) {
          that.dentitionArr = JSON.parse(data)
          const ifDent = that.singleBranchForm.bhksubList.find(itm => {
            return that.dentitionArr.indexOf(itm.bhkitm.bhkitmCode) !== -1
          })
          if (ifDent) {
            that.ifDentition = true
            that.$nextTick(() => {
              that.$refs['dentitionIndex'].setProblemTypeList(that.singleBranchForm.cldataList)
            })
          }
        }
      })
    },

    /**
     * 初始化晶状体数据
     */
    initLensData(annexList) {
      this.rightCrstalKey += 1
      this.leftCrstalKey += 1
      // 判断是否存在晶状体图片
      if (annexList && annexList.length > 0) {
        this.$nextTick(() => {
          // 对晶状体图片赋值
          annexList.forEach(item => {
            // 4、左眼，5、右眼
            if (item.annexType === 4 && this.$refs.leftCrstalIndex) {
              if (item.annexOtherPath) {
                this.$refs.leftCrstalIndex.setImageShow(this.file + item.annexOtherPath)
              } else if (item.base64Data) {
                this.$refs.leftCrstalIndex.setImageBase64(item.base64Data)
              }
            } else if (item.annexType === 5 && this.$refs.rightCrstalIndex) {
              if (item.annexOtherPath) {
                this.$refs.rightCrstalIndex.setImageShow(this.file + item.annexOtherPath)
              } else if (item.base64Data) {
                this.$refs.rightCrstalIndex.setImageBase64(item.base64Data)
              }
            }
          })
        })
      }
    },
    /**
     * 初始化科室结论
     */
    initOrganSummary(bhksubList, organSummaryList) {
      // 获取体检项目涉及的体检类型
      const peTypeArr = []
      bhksubList.forEach(bhkitm => {
        if (bhkitm.bhkitm.peTypeList) {
          bhkitm.bhkitm.peTypeList.forEach(pe => {
            if (peTypeArr.indexOf(pe) === -1) {
              peTypeArr.push(pe)
            }
          })
        }
      })
      // 排序
      peTypeArr.sort()
      this.singleBranchForm.organSummaryList = []
      // 体检类型
      const peTypeKesList = Tools.parameterList
      peTypeArr.forEach(peType => {
        const res = peTypeKesList.find(e => e.key === peType)
        // 获取体检类型名称
        const peTypeName = res && res.value
        const organ = organSummaryList.find(org => {
          return org.peType === peType
        })
        this.singleBranchForm.organSummaryList.push({
          peTypeName: peTypeName,
          peType: peType,
          organSummary: organ ? organ.organSummary : this.singleBranchForm.deptInfo.resultDesc,
          dxDataList: [],
          dlDataList: [],
          yqDataList: []
        })
        this.inputOrganSummary({
          peType: peType,
          organSummary: organ ? organ.organSummary : this.singleBranchForm.deptInfo.resultDesc
        })
      })
      this.firstMatch = false
    },
    /**
     * 体检项目数据
     */
    initBhkSubInfo(resultList) {
      resultList.forEach(item => {
        this.$set(item, 'rmk', item.rmk || '')
        // 前置科室完成，非缺项，非延期初始化项目结果
        if (!item.ifMissItem && !item.ifDelay) {
          // 项目结果为空，默认回显默认值
          if (!item.rslt && this.isDefault) {
            // 项目结果为空，已收费且 未完成的给默认值
            if (item.ifSett) {
              // 定量项目
              if (item.bhkitm.judgMode === 2) {
                // 判断项目结果是否包含检测单位
                if (item.bhkitm.defaultValue) {
                  if (item.bhkitm.defaultValue.indexOf('≤') !== -1) {
                    this.$set(item, 'symbol', 2)
                    this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
                  } else if (item.bhkitm.defaultValue.indexOf('≥') !== -1) {
                    this.$set(item, 'symbol', 3)
                    this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
                  } else if (item.bhkitm.defaultValue.indexOf('<') !== -1) {
                    this.$set(item, 'symbol', 5)
                    this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
                  } else if (item.bhkitm.defaultValue.indexOf('>') !== -1) {
                    this.$set(item, 'symbol', 4)
                    this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
                  } else {
                    this.$set(item, 'symbol', '')
                    this.$set(item, 'rslt', item.bhkitm.defaultValue)
                  }
                } else {
                  this.$set(item, 'rslt', '')
                }
              }
              // 定性项目
              else if (item.bhkitm.judgMode === 1) {
                this.initQualitativeItmValue(item)
              }
              this.$set(item, 'ifQualified', true)
            }
            this.$set(item, 'ifMissItem', false)
            this.$set(item, 'ifDelay', false)
            this.$set(item, 'ifFollow', false)
            this.$set(item, 'ifALevel', false)
            this.$set(item, 'ifBLevel', false)
          } else {
            // 定性项目（单选多选项目）特殊处理
            if (item.bhkitm.judgMode === 1 && item.bhkitm.ifCin) {
              const split = item.rslt.split('##&##')
              // 单选
              if (item.bhkitm.ifSingle) {
                this.$set(item, 'radioValue', split.length > 0 ? split[0] : '')
              } else {
                // 多选
                this.$set(item, 'checkValues', split.length > 0 ? split[0].split('@@&@@') : [])
              }
              this.$set(item, 'rsltOther', split.length > 1 ? split[1] : '')
              this.$set(item, 'ifShowRmk', split.length > 1)
            }
            this.$set(item, 'ifMissItem', item.ifMissItem || false)
            this.$set(item, 'ifDelay', item.ifDelay || false)
            this.$set(item, 'ifFollow', item.ifFollow || false)
            this.$set(item, 'ifALevel', item.ifALevel || false)
            this.$set(item, 'ifBLevel', item.ifBLevel || false)
          }
        } else if (item.ifMissItem || item.ifDelay) {
          if (!item.rslt) {
            const defaultRslt = item.ifMissItem ? (this.missDelayDefaultDes && this.missDelayDefaultDes.missItemDescribe) || '' : item.ifDelay ? (this.missDelayDefaultDes && this.missDelayDefaultDes.delayDescribe) || '' : ''
            this.$set(item, 'rslt', defaultRslt)
          }
          // 缺项、延期
          this.$set(item, 'disabled', false)
        } else {
          // 前置科室未完成、录入节目全部禁用
          this.$set(item, 'disabled', true)
        }
      })
    },
    /**
     * 初始化定性项目的默认值
     */
    initQualitativeItmValue(item) {
      const itmrsldscList = item.bhkitm.itmrsldscList
      if (itmrsldscList && itmrsldscList.length > 0) {
        const arrValue = []
        itmrsldscList.forEach(itm => {
          if (itm.ifDefault) {
            arrValue.push(itm.resultDesc)
          }
        })
        if (arrValue && arrValue.length > 0) {
          // 定量项目 单选多选
          if (item.bhkitm.ifCin) {
            if (item.bhkitm.ifSingle) {
              this.$set(item, 'radioValue', arrValue[0])
              this.$set(item, 'rslt', arrValue[0])
            } else {
              this.$set(item, 'checkValues', arrValue)
              this.$set(item, 'rslt', arrValue.join('，'))
            }
            this.$set(item, 'rsltOther', '')
            this.$set(item, 'ifShowRmk', false)
          }
          // 定量项目 输入框
          else {
            this.$set(item, 'rslt', arrValue.join('，'))
            this.$set(item, 'radioValue', '')
            this.$set(item, 'checkValues', [])
            this.$set(item, 'rsltOther', '')
            this.$set(item, 'ifShowRmk', false)
          }
        } else {
          this.setEmptyItemValue(item)
        }
      } else {
        this.setEmptyItemValue(item)
      }
    },

    /**
     * 多选框选中校验
     */
    rsltChange(newV, ifResetSick) {
      this.disableSickness = false
      // 先初始化数据，在根据体检类型对检查小结进行分组
      this.singleBranchForm.organSummaryList.forEach(item => {
        // 定性项目
        this.$set(item, 'dxDataList', [])
        // 定量项目
        this.$set(item, 'dlDataList', [])
        // 延期/缺项项目
        this.$set(item, 'yqDataList', [])
        // 科室结论
        this.$set(item, 'organSummary', '')
      })
      const peTypeData = Object.fromEntries(this.singleBranchForm.organSummaryList.map(item => [item.peType, item]))
      // 用于生成脚本
      const sickitmObj = {}
      // 性别|年龄|婚姻状况赋值
      sickitmObj['性别'] = this.bhkInfo.sex
      sickitmObj['年龄'] = this.bhkInfo.age
      sickitmObj['婚姻状况'] = this.bhkInfo.maritalStatus
      // 判断是否所有的检测项目是否都是合格，如果合格调用科室合格小结。如果不是则清空
      // 判断是否全部合格
      const copyBhksubList = this.singleBranchForm.bhksubList.filter(it => it.bhkitm.ifRsltSummary)
      const ifAllQual = copyBhksubList.every(item => item.ifQualified)
      if (ifAllQual) {
        this.disableSickness = true
        // 全部合格清空疾病
        // this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
        this.arr1 = []

        this.changeSicknesData([])
        this.singleBranchForm.organSummaryList.forEach(item => {
          const organSummary = ''
          this.$set(item, 'organSummary', organSummary ? organSummary : ifAllQual ? this.singleBranchForm.deptInfo.resultDesc : '')
          this.inputOrganSummary(item)
        })
      } else {
        copyBhksubList.forEach(item => {
          const rsltValue = item.rslt
            ? String(item.rslt)
                .replaceAll('@@&@@', '，')
                .replaceAll('##&##', '：')
            : ''
          // 定量左侧符号
          let symbol = ''
          if (item.symbol) {
            const result = this.symbolList.find(symbolItem => item.symbol === symbolItem.value)
            if (result) {
              symbol = result.lable
            }
          }
          if (rsltValue && !item.ifDelay && !item.ifMissItem) {
            sickitmObj[item.bhkitm.bhkitmName + ':' + item.bhkitm.bhkitmCode] = rsltValue
          }
          if (item.minValue || item.minValue === 0) {
            sickitmObj['最小值-' + item.bhkitm.bhkitmName + ':' + item.bhkitm.bhkitmCode] = item.minValue
          }
          if (item.maxValue || item.maxValue === 0) {
            sickitmObj['最大值-' + item.bhkitm.bhkitmName + ':' + item.bhkitm.bhkitmCode] = item.maxValue
          }
          // 不合格 非缺项、延期
          if (rsltValue && (!item.ifQualified || item.ifFollow) && !item.ifMissItem && !item.ifDelay) {
            // 1、定性，2、定量
            if (item.bhkitm.judgMode === 1) {
              // 判断检测项目是否为不合格或者异常
              if (!item.ifQualified || item.ifFollow) {
                // 匹配需要加入的小结的结论
                this.getOrganSummaryByRslt(item.rslt, item, function(data) {
                  if (item.bhkitm.peTypeList && item.bhkitm.peTypeList.length > 0 && data) {
                    item.bhkitm.peTypeList.forEach(element => {
                      // 判断是否有相同的体检类型
                      if (peTypeData[element]) {
                        // 如果存在则添加相应结论
                        peTypeData[element].dxDataList.push({
                          bhkitmName: item.bhkitm.bhkitmName,
                          bhkitmCode: item.bhkitm.bhkitmCode,
                          value: data + ' ' + (item.bhkitm.ifSplicingUnit ? item?.bhkitm?.unitMeasure || '' : '')
                        })
                      }
                    })
                  }
                })
              }
            } else if (item.bhkitm.judgMode === 2) {
              // 判断偏低偏高
              let forMark = true
              // 判断是否偏高
              if (forMark && ((item.extremeMaxValue && Number(rsltValue) > Number(item.extremeMaxValue)) || (item.maxValue && Number(rsltValue) > Number(item.maxValue)))) {
                // 判断当前项目的体检类型是一个还是多个
                if (item.bhkitm.peTypeList && item.bhkitm.peTypeList.length > 0) {
                  item.bhkitm.peTypeList.forEach(element => {
                    // 判断是否有相同的体检类型
                    if (peTypeData[element]) {
                      const rationItemHighMess = this.missDelayDefaultDes?.rationItemHighMess || '偏高'
                      const bhkitmName = item.bhkitm.ifSummary ? item.bhkitm.bhkitmName + rationItemHighMess + '：' : rationItemHighMess + '：'
                      // 如果存在则添加相应结论

                      peTypeData[element].dlDataList.push({
                        bhkitmName: item.bhkitm.bhkitmName,
                        bhkitmCode: item.bhkitm.bhkitmCode,
                        value: bhkitmName + symbol + rsltValue + ' ' + (item.bhkitm.ifSplicingUnit ? item?.bhkitm?.unitMeasure || '' : '')
                      })
                    }
                  })
                }
                item.hlFlag = 1
                forMark = false
              }
              // 判断是否偏低
              if (forMark && ((item.extremeMinValue && Number(rsltValue) < Number(item.extremeMinValue)) || (item.minValue && Number(rsltValue) < Number(item.minValue)))) {
                // 判断当前项目的体检类型是一个还是多个
                if (item.bhkitm.peTypeList && item.bhkitm.peTypeList.length > 0) {
                  item.bhkitm.peTypeList.forEach(element => {
                    // 判断是否有相同的体检类型
                    if (peTypeData[element]) {
                      const rationItemLowMess = this.missDelayDefaultDes?.rationItemLowMess || '偏低'
                      const bhkitmName = item.bhkitm.ifSummary ? item.bhkitm.bhkitmName + rationItemLowMess + '：' : rationItemLowMess + '：'
                      // 如果存在则添加相应结论
                      peTypeData[element].dlDataList.push({
                        bhkitmName: item.bhkitm.bhkitmName,
                        bhkitmCode: item.bhkitm.bhkitmCode,
                        value: bhkitmName + symbol + rsltValue + ' ' + (item.bhkitm.ifSplicingUnit ? item?.bhkitm?.unitMeasure || '' : '')
                      })
                    }
                  })
                }
                item.hlFlag = 2
              }
            }
          } else if (item.ifMissItem || item.ifDelay) {
            if (item.bhkitm.peTypeList && item.bhkitm.peTypeList.length > 0) {
              item.bhkitm.peTypeList.forEach(element => {
                // 判断是否有相同的体检类型
                if (peTypeData[element]) {
                  const bhkitmName = item.bhkitm.ifSummary ? item.bhkitm.bhkitmName + '：' : ''
                  // 如果存在缺项或延期拼接字符串
                  peTypeData[element].yqDataList.push(bhkitmName + rsltValue)
                }
              })
            }
          }
        })
        if (ifResetSick) {
          this.matchSickAction(sickitmObj)
        }
        // 执行脚本后获得的结论
        let scriptOrg = ''
        // 判断科室是否全部延期|缺项
        const ifMissDelayWrap = copyBhksubList.every(item => item.ifDelay || item.ifMissItem || item.ifQualified)
        if (ifMissDelayWrap) {
          this.disableSickness = true
          // 全部延期|缺项清空疾病
          // this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
          this.changeSicknesData([])
        } else {
          // const checkDataList = this.$refs.sicknessIndex.getCheckDataList()
          // this.changeSicknesData(checkDataList)
          this.changeSicknesData([])
        }
        // 如果脚本不为空且为肺功能科室则走脚本生成小结
        if (this.lungScript && this.ifLungDept) {
          // 组装脚本所需要的内容
          const obj = Object.fromEntries(
            newV.map(item => [
              item.bhkitm.bhkitmCode,
              item.rslt
                ? String(item.rslt)
                    .replaceAll('@@&@@', '、')
                    .replaceAll('##&##', '：')
                : ''
            ])
          )
          let lungScript = JSON.parse(JSON.stringify(this.lungScript))
          // 对计算公式进行正则匹配得到包含「」的数组
          const formulaMatch = lungScript.match(/「.*?」/g)
          if (formulaMatch) {
            for (let i = 0, formulaMatchLen = formulaMatch.length; i < formulaMatchLen; i++) {
              // 替换特殊字符后找到数据中对应的bhkItmCode
              let item = formulaMatch[i].replace('「', '').replace('」', '')
              item = item.indexOf(':') >= 0 ? item.split(':')[1] : item
              // 脚本替换
              if (obj[item] || obj[item] === 0) {
                lungScript = lungScript.replace(formulaMatch[i], obj[item])
              }
            }
          }
          // 如果不存在「」则代表脚本替换成功
          if (lungScript.indexOf('「') === -1 && lungScript.indexOf('」') === -1) {
            // 解析脚本
            scriptOrg = this.$msBases.scriptStr(obj, lungScript)
          }
          this.singleBranchForm.organSummaryList.forEach(item => {
            // 如果项目都是缺项或者延期的 则直接将小结改为 xxxx科室缺项未检
            const missItem = newV.find(subItem => {
              return !subItem.ifMissItem && subItem.bhkitm.peTypeList.indexOf(item.peType) !== -1
            })
            const delayItem = newV.find(subItem => {
              return !subItem.ifDelay && subItem.bhkitm.peTypeList.indexOf(item.peType) !== -1
            })
            if (!missItem) {
              this.$set(item, 'organSummary', this.singleBranchForm.deptInfo.deptName + '：缺项未检')
            } else if (!delayItem) {
              this.$set(item, 'organSummary', this.singleBranchForm.deptInfo.deptName + '：延期未检')
            } else {
              let organSummary = ''
              if (scriptOrg) {
                organSummary = scriptOrg
              }
              this.$set(item, 'organSummary', organSummary ? organSummary : ifAllQual ? this.singleBranchForm.deptInfo.resultDesc : '')
            }
            this.inputOrganSummary(item)
          })
        } else if (this.lungScript && !this.ifLungDept) {
          // 非肺功能科室但是存在科室脚本的
          // 组装脚本所需要的内容
          const obj = Object.fromEntries(
            newV.map(item => [
              item.bhkitm.bhkitmCode,
              item.rslt
                ? String(item.rslt)
                    .replaceAll('@@&@@', '、')
                    .replaceAll('##&##', '：')
                : ''
            ])
          )
          let lungScript = JSON.parse(JSON.stringify(this.lungScript))
          // 对计算公式进行正则匹配得到包含「」的数组
          const formulaMatch = lungScript.match(/「.*?」/g)
          if (formulaMatch) {
            for (let i = 0, formulaMatchLen = formulaMatch.length; i < formulaMatchLen; i++) {
              // 替换特殊字符后找到数据中对应的bhkItmCode
              let item = formulaMatch[i].replace('「', '').replace('」', '')
              item = item.indexOf(':') >= 0 ? item.split(':')[1] : item
              // 脚本替换
              if (obj[item] || obj[item] === 0) {
                lungScript = lungScript.replace(formulaMatch[i], obj[item])
              }
            }
          }
          // 如果不存在「」则代表脚本替换成功
          if (lungScript.indexOf('「') === -1 && lungScript.indexOf('」') === -1) {
            // 解析脚本
            scriptOrg = this.$msBases.scriptStr(obj, lungScript)
          }
          this.singleBranchForm.organSummaryList.forEach(item => {
            // 如果项目都是缺项或者延期的 则直接将小结改为 xxxx科室缺项未检
            const missItem = newV.find(subItem => {
              return !subItem.ifMissItem && subItem.bhkitm.peTypeList.indexOf(item.peType) !== -1
            })
            const delayItem = newV.find(subItem => {
              return !subItem.ifDelay && subItem.bhkitm.peTypeList.indexOf(item.peType) !== -1
            })
            if (!missItem) {
              this.$set(item, 'organSummary', this.singleBranchForm.deptInfo.deptName + '：缺项未检')
            } else if (!delayItem) {
              this.$set(item, 'organSummary', this.singleBranchForm.deptInfo.deptName + '：延期未检')
            } else {
              let organSummary = ''
              if (item.dxDataList.length && item.dlDataList.length) {
                // 同时存在定性定量小结，按项目排序
                const organSummaryDataList = [...item.dxDataList, ...item.dlDataList].sort((item1, item2) => {
                  const name1 = item1.bhkitmName || item1.bhkitm?.bhkitmName
                  const name2 = item2.bhkitmName || item2.bhkitm?.bhkitmName
                  const index1 = this.singleBranchForm.bhksubList.findIndex(aItem => aItem.bhkitm.bhkitmName === name1)
                  const index2 = this.singleBranchForm.bhksubList.findIndex(aItem => aItem.bhkitm.bhkitmName === name2)
                  return index1 - index2
                })
                organSummary = organSummaryDataList
                  // 首先先过滤脚本中包含的项目
                  .filter(itm => this.lungScript.indexOf(itm.bhkitmName + ':' + itm.bhkitmCode) < 0)
                  .map(el => el.value)
                  .join('\n')
              } else if (item.dxDataList.length) {
                organSummary = item.dxDataList
                  .filter(itm => this.lungScript.indexOf(itm.bhkitmName + ':' + itm.bhkitmCode) < 0)
                  .map(el => el.value)
                  .join('\n')
              } else if (item.dlDataList.length) {
                organSummary = item.dlDataList
                  .filter(itm => this.lungScript.indexOf(itm.bhkitmName + ':' + itm.bhkitmCode) < 0)
                  .map(el => el.value)
                  .join('\n')
              }
              // 最后检查结论拼接缺项延期的
              if (organSummary && item.yqDataList.length > 0) {
                organSummary = organSummary + '\n' + this.formatyqDataList(item.yqDataList)
              } else if (item.yqDataList.length > 0) {
                organSummary = this.formatyqDataList(item.yqDataList)
              }
              if (scriptOrg) {
                if (organSummary) {
                  organSummary = organSummary + '\n' + scriptOrg
                } else {
                  organSummary = scriptOrg
                }
              }
              this.$set(item, 'organSummary', organSummary ? organSummary : ifAllQual ? this.singleBranchForm.deptInfo.resultDesc : '')
            }
            this.inputOrganSummary(item)
          })
        } else {
          // 根据体检类型拼接检查小结
          this.singleBranchForm.organSummaryList.forEach(item => {
            // 如果项目都是缺项或者延期的 则直接将小结改为 xxxx科室缺项未检
            const missItem = newV.find(subItem => {
              return !subItem.ifMissItem && subItem.bhkitm.peTypeList.indexOf(item.peType) !== -1
            })
            const delayItem = newV.find(subItem => {
              return !subItem.ifDelay && subItem.bhkitm.peTypeList.indexOf(item.peType) !== -1
            })
            if (!missItem) {
              this.$set(item, 'organSummary', '缺项未检')
            } else if (!delayItem) {
              this.$set(item, 'organSummary', '延期未检')
            } else {
              let organSummary = ''
              if (item.dxDataList.length && item.dlDataList.length) {
                // 同时存在定性定量小结，按项目排序
                const organSummaryDataList = [...item.dxDataList, ...item.dlDataList].sort((item1, item2) => {
                  const name1 = item1.bhkitmName || item1.bhkitm?.bhkitmName
                  const name2 = item2.bhkitmName || item2.bhkitm?.bhkitmName
                  const index1 = this.singleBranchForm.bhksubList.findIndex(aItem => aItem.bhkitm.bhkitmName === name1)
                  const index2 = this.singleBranchForm.bhksubList.findIndex(aItem => aItem.bhkitm.bhkitmName === name2)
                  return index1 - index2
                })
                organSummary = organSummaryDataList.map(el => el.value).join('\n')
              } else if (item.dxDataList.length) {
                organSummary = item.dxDataList.map(el => el.value).join('\n')
              } else if (item.dlDataList.length) {
                organSummary = item.dlDataList.map(el => el.value).join('\n')
              }
              // 最后检查结论拼接缺项延期的
              if (organSummary && item.yqDataList.length > 0) {
                organSummary = organSummary + '\n' + this.formatyqDataList(item.yqDataList)
              } else if (item.yqDataList.length > 0) {
                organSummary = this.formatyqDataList(item.yqDataList)
              }
              this.$set(item, 'organSummary', organSummary ? organSummary : this.singleBranchForm.deptInfo.resultDesc)
            }
            this.inputOrganSummary(item)
          })
        }
      }
      this.$nextTick(() => {
        this.$refs[this.singleBranchIndexRef].clearValidate()
      })
    },

    //格式化延期缺项小结
    formatyqDataList(arr2) {
      const arr = JSON.parse(JSON.stringify(arr2))
      const resultMap = {}
      // 遍历数组，将数据按照分类整理到 resultMap 中
      arr.forEach(item => {
        if (item.indexOf('：') === -1) {
          if (!resultMap[item]) {
            resultMap[item] = []
          }
        } else {
          const [category, content] = item.split('：')
          if (!resultMap[content]) {
            resultMap[content] = []
          }
          resultMap[content].push(category)
        }
      })
      // 构建最终的字符串
      const resultString = Object.keys(resultMap)
        .map(category => {
          return resultMap[category].length > 0 ? `${resultMap[category].join('、')}：${category}` : `${category}`
        })
        .join('；')

      return resultString
    },

    /**
     * 定性项目根据项目结果生成科室结论
     * 定性项目描述中是否入小结字段才生成结论
     */
    getOrganSummaryByRslt(value, item, callback) {
      const descList = item.bhkitm.itmrsldscList
      let splitArr = []
      let otherRmk = ''
      // 选择录入处理项目小结
      if (item.bhkitm.ifCin) {
        const valueArr = value.split('##&##')
        if (valueArr.length > 1) {
          otherRmk = '：' + valueArr[1]
        }
        splitArr = valueArr[0].split('@@&@@')
      } else {
        splitArr = value.split('、')
      }
      if (descList && descList.length > 0) {
        const descArr = []
        let ifShowRslt = false
        splitArr.forEach(item => {
          const descInfo = descList.find(desc => {
            return desc.resultDesc === item
          })
          if (descInfo && descInfo.resultDesc) {
            if (descInfo.ifSummary) {
              descArr.push(item)
            }
            if (!ifShowRslt && !descInfo.ifChoose) {
              ifShowRslt = true
            }
          } else {
            descArr.push(item)
          }
        })
        const bhkitmName = item.bhkitm.ifSummary ? item.bhkitm.bhkitmName + '：' : ''
        if (descArr.length > 0) {
          callback(bhkitmName + descArr.join('、') + (ifShowRslt ? otherRmk : ''))
        } else {
          callback()
        }
      } else {
        callback(bhkitmName + value)
      }
    },

    /**
     * 根据项目结果匹配疾病
     */
    matchSickAction(sickitmObj) {
      //现在匹配的项目
      const arr = []
      //储藏自己选中
      let arr2 = []

      // const bhksicknesList = this.$refs.sicknessIndex.getCheckDataList()
      const bhksicknesList = []
      arr2 = bhksicknesList
        .filter(it => {
          if (!this.arr1.includes(it.sicknesCode)) {
            return it
          }
        })
        .map(it => it.sicknesCode)

      // 匹配疾病的表达式
      this.singleBranchForm.basicSicknesList.forEach(sick => {
        Tools.executeScript(this, sickitmObj, sick.judgeExpression, data => {
          if (data) {
            arr.push(sick.sicknesCode)
          }
        })
      })
      this.arr1 = [...arr]
      const sicknesCodeList = [...new Set([...arr, ...arr2])]
      // // 获取已选中的疾病
      // const bhksicknesList = this.$refs.sicknessIndex.getCheckDataList()
      // if (bhksicknesList.length) {
      //   bhksicknesList.forEach(item => {
      //     if (sicknesCodeList.indexOf(item.sicknesCode) === -1) {
      //       sicknesCodeList.push(item.sicknesCode)
      //     }
      //   })
      // }
      // 清空疾病
      // this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
      // // 匹配疾病的表达式
      // this.singleBranchForm.basicSicknesList.forEach(sick => {
      //   Tools.executeScript(this, sickitmObj, sick.judgeExpression, data => {
      //     console.log('data', data)
      //     if (data && sicknesCodeList.indexOf(sick.sicknesCode) === -1) {
      //       sicknesCodeList.push(sick.sicknesCode)
      //     }
      //   })
      // })
      // this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
      if (sicknesCodeList.length) {
        // this.$refs.sicknessIndex.setEchoCheckDataCodeList(sicknesCodeList)
      }
    },

    /**
     * 合格/缺项/延期/重大异常-多选框互斥
     */
    checkMutually(row, mark, index) {
      // 合格
      if (mark === 1) {
        this.$set(row, 'ifMissItem', false)
        this.$set(row, 'ifFollow', false)
        this.$set(row, 'ifDelay', false)
        this.$set(row, 'ifALevel', false)
        this.$set(row, 'ifBLevel', false)
        this.$set(row, 'delayDate', '')
        // 合格
        if (row.bhkitm.ifCin && row.ifShowRmk) {
          this.$set(row, 'rsltOther', row.ifQualified ? row.bhkitm.defaultValue : row.rsltOther ? row.rsltOther : '')
        } else {
          if (row.judgMode == 2) {
            this.$set(row, 'rslt', row.ifQualified ? row.bhkitm.defaultValue : row.rslt ? row.rslt : '')
            this.$set(row, 'rsltHtml', row.ifQualified ? row.bhkitm.defaultValue : row.rsltHtml ? row.rsltHtml : '')
          } else if (row.judgMode == 1) {
            this.$set(row, 'ifClickQual', true)
            this.$set(row, 'rslt', row.ifQualified ? (row.rslt ? row.rslt : row.bhkitm.defaultValue) : row.rslt)
            this.$set(row, 'rsltHtml', row.ifQualified ? (row.rsltHtml ? row.rsltHtml : row.bhkitm.defaultValue) : row.rsltHtml)
          }
        }
        // 有齿列 清空项目结果，清空齿列数据
        if (this.ifDentition && this.dentitionArr.indexOf(row.bhkitm.bhkitmCode) !== -1) {
          this.$refs['dentitionIndex'].setProblemTypeList([])
          this.$refs[this.singleBranchIndexRef].clearValidate()
        }
      } else if (mark === 2 || mark === 3) {
        // 缺项和延期
        this.$set(row, 'ifQualified', false)
        this.$set(row, 'ifFollow', false)
        this.$set(row, 'ifALevel', false)
        this.$set(row, 'ifBLevel', false)
        if (mark === 2 && row.ifMissItem) {
          this.$set(row, 'ifDelay', false)
        }
        // 延期 默认当前日期后7天
        if (mark === 3 && row.ifDelay) {
          this.$set(row, 'ifMissItem', false)
          this.$set(row, 'delayDate', new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000))
        } else {
          this.$set(row, 'delayDate', '')
        }
        // 缺项、延期时，项目结果清空并置灰
        this.setEmptyItemValue(row, true)
        // 缺项、延期时，有计算公式的项目结果改为缺项、延期
        this.sizeCal(row)
        // 有齿列 清空项目结果，清空齿列数据
        if (this.ifDentition && this.dentitionArr.indexOf(row.bhkitm.bhkitmCode) !== -1) {
          this.$refs['dentitionIndex'].setProblemTypeList([])
          this.$refs[this.singleBranchIndexRef].clearValidate()
        }
      } else if (mark === 4 || mark === 5 || mark === 6) {
        const rslt = (row.ifQualified && row.rslt) || row.ifMissItem || row.ifDelay ? '' : row.rslt
        const rsltHtml = (row.ifQualified && row.rslt) || row.ifMissItem || row.ifDelay ? '' : row.rsltHtml
        // 重大异常
        this.$set(row, 'ifQualified', false)
        this.$set(row, 'ifMissItem', false)
        this.$set(row, 'ifDelay', false)
        this.$set(row, 'delayDate', '')
        this.$set(row, 'rslt', rslt)
        this.$set(row, 'rsltHtml', rsltHtml)
        if (mark === 4) {
          this.$set(row, 'ifALevel', false)
          this.$set(row, 'ifBLevel', false)
        } else if (mark === 5) {
          this.$set(row, 'ifBLevel', false)
          this.$set(row, 'ifFollow', false)
        } else if (mark === 6) {
          this.$set(row, 'ifALevel', false)
          this.$set(row, 'ifFollow', false)
        }
      }
      this.$set(row, 'disabled', false)
      this.$nextTick(() => {
        // 去除校验
        this.$refs[this.singleBranchIndexRef].clearValidate(['bhksubList.' + index + '.rslt', 'bhksubList.' + index + '.delayDate'])
        // 通知父组件体检项目结果已改变
        this.bhkitmTableCell(row)
      })
    },

    /**
     * 疾病选择确认事件
     */
    eventConfirm() {
      // 重新生成科室结论
      this.rsltChange(this.singleBranchForm.bhksubList, false)
    },

    /**
     * 输入科室小结事件
     */
    inputOrganSummary(row) {
      const concData = this.singleBranchForm.flwcntConcDetailList.find(conc => {
        return conc.peType === row.peType
      })
      if (concData) {
        concData.organSummary = row.organSummary
      } else {
        this.singleBranchForm.flwcntConcDetailList.push({
          peType: row.peType,
          organSummary: row.organSummary
        })
      }
    },

    /**
     *疾病改变同时改变父组件数据
     */
    changeSicknesData(sicknesList) {
      let sicknesCodeList = []
      if (sicknesList && sicknesList.length > 0) {
        sicknesCodeList = sicknesList.map(item => item.sicknesCode)
      }
      // 先删除多余的疾病
      const deleteCodeArr = []
      this.singleBranchForm.bhksicknesList.forEach(sick => {
        if (sicknesCodeList.indexOf(sick.sicknesCode) === -1) {
          deleteCodeArr.push(sick.sicknesCode)
        }
      })
      deleteCodeArr.forEach(code => {
        const index = this.singleBranchForm.bhksicknesList.findIndex(item => {
          return item.sicknesCode === code
        })
        if (index >= 0) {
          this.singleBranchForm.bhksicknesList.splice(index, 1)
        }
      })
      if (sicknesList && sicknesList.length > 0) {
        // 增加疾病
        sicknesCodeList.forEach(sick => {
          const sickCode = this.singleBranchForm.bhksicknesList.find(code => {
            return code.sicknesCode === sick
          })
          if (!sickCode) {
            this.singleBranchForm.bhksicknesList.push({
              sicknesCode: sick
            })
          }
        })
      }
    },

    /**
     * 项目结果多选 选择其他输入事件
     */
    rsltOtherInput(row) {
      if (row.bhkitm.ifCin) {
        // 单选
        if (row.bhkitm.ifSingle && row.rsltOther) {
          this.$set(row, 'rslt', row.radioValue + '##&##' + row.rsltOther)
        } else {
          this.$set(row, 'rslt', row.radioValue)
        }
        // 多选
        if (!row.bhkitm.ifSingle && row.checkValues && row.rsltOther) {
          this.$set(row, 'rslt', row.checkValues.join('@@&@@') + '##&##' + row.rsltOther)
        } else if (row.checkValues) {
          // 多选
          this.$set(row, 'rslt', row.checkValues.join('@@&@@'))
        }
      }
    },
    /**
     * 单元格样式修改
     */
    msTableCellStyle({ row }) {
      let str = ''
      if (row.ifSett) {
        if (row.ifFollow) {
          str += 'background:rgb(249,193,206) !important;'
        }
        return str
      }
    },
    /**
     * 体检项目行选中事件
     */
    bhkitmTableCell(row, column) {
      this.bhkitmRowData = row
      // 定性项目描述集合
      let itmrsldscList = []
      // 取出当前项目的定性项目描述 只能选中录入的不需要取出
      if (row.bhkitm.judgMode === 1 && !row.bhkitm.ifCin) {
        itmrsldscList = row.bhkitm.itmrsldscList
      }
      // 体检项目的历史记录
      const hisBhkitmList = this.hisBhksubMap['bhkitm' + this.bhkitmRowData.bhkitm.rid] || []
      // 不存在定性项目描述 以及不存在历史数据 不展示右边弹出框
      if (row.bhkitm.ifCin || (itmrsldscList.length === 0 && hisBhkitmList.length === 0)) {
        this.rightCollapseShow = false
      } else {
        if (column && (column.label === '项目名称' || column.label === '项目结果')) {
          this.rightCollapseShow = true
        } else {
          this.rightCollapseShow = false
        }
      }
      this.rightCollapseEdit = this.ifEdit
      this.bhkitmRowData.rightCollapseEdit = this.rightCollapseEdit
      this.bhkitmRowData.itmrsldscList = itmrsldscList
      this.bhkitmRowData.hisBhkitmList = hisBhkitmList
      this.bhkitmRowData.deptCode = this.singleBranchForm.deptInfo.deptCode
      this.bhkitmRowData.judgMode = row.bhkitm.judgMode
      // this.$emit('changeBhkitmCellclick', this.bhkitmRowData, this.rightCollapseShow)
    },
    /**
     * 项目结果单选改变事件
     */
    rsltRadioChange(row, index) {
      let ifQualified = true
      const itmrsldscList = row.bhkitm.itmrsldscList
      if (itmrsldscList && row.radioValue) {
        this.$set(row, 'rsltOther', '')
        this.$set(row, 'rslt', row.radioValue)
        this.$set(row, 'ifShowRmk', false)
        const itmrsld = itmrsldscList.find(itm => {
          return itm.resultDesc === row.radioValue
        })
        if (itmrsld) {
          ifQualified = itmrsld.ifQualified
          if (!itmrsld.ifChoose) {
            this.$set(row, 'ifShowRmk', true)
            this.$nextTick(() => this.$refs['rsltOther' + index] && this.$refs['rsltOther' + index].length && this.$refs['rsltOther' + index][0].focus())
          }
          // 设置疾病
          if (itmrsld.sicknesCodeList) {
            this.resetSickIndex(itmrsld.sicknesCodeList)
          }
        }
      } else {
        this.setEmptyItemValue(row)
      }
      this.$set(row, 'ifQualified', ifQualified)
      if (ifQualified && row.ifFollow) {
        this.$set(row, 'ifFollow', false)
      }
    },
    // 初始化定性项目的参数
    setEmptyItemValue(item, flag = false) {
      const defaultRslt = item.ifMissItem ? (this.missDelayDefaultDes && this.missDelayDefaultDes.missItemDescribe) || '' : item.ifDelay ? (this.missDelayDefaultDes && this.missDelayDefaultDes.delayDescribe) || '' : ''
      this.$set(item, 'rslt', item.ifMissItem || item.ifDelay ? defaultRslt : flag ? '' : item.bhkitm.defaultValue)
      this.$set(item, 'rsltHtml', '')
      this.$set(item, 'symbol', '')
      this.$set(item, 'radioValue', '')
      this.$set(item, 'checkValues', [])
      this.$set(item, 'rsltOther', '')
      this.$set(item, 'ifShowRmk', false)
    },
    /**
     * 项目结果多选改变事件
     */
    rsltCheckboxChange(row, index) {
      let ifQualified = true
      const itmrsldscList = row.bhkitm.itmrsldscList
      if (itmrsldscList && row.checkValues && row.checkValues.length > 0) {
        // 最后一次选中对象
        const checkboxitm = itmrsldscList.find(itm => {
          return row.checkValues[row.checkValues.length - 1] === itm.resultDesc
        })
        // 选中的对象集合 过滤出和最后一次选中有相同的合格标记的选项
        const checkboxitmList = itmrsldscList.filter(itm => {
          return row.checkValues.indexOf(itm.resultDesc) !== -1 && checkboxitm.ifQualified === itm.ifQualified
        })
        if (checkboxitmList) {
          // 根据选项NUM排序
          checkboxitmList.sort(Tool.compare('num'))
          // 是否只能选择
          let ifChoose = true
          // 新的选中值
          const checkValues = []
          // 检查描述带出来的疾病
          let sicknesCodeList = []
          checkboxitmList.forEach(itm => {
            checkValues.push(itm.resultDesc)
            if (!itm.ifChoose) {
              ifChoose = false
            }
            if (!itm.ifQualified) {
              ifQualified = false
            }
            if (itm.sicknesCodeList) {
              sicknesCodeList = sicknesCodeList.concat(itm.sicknesCodeList)
            }
          })
          // 只要存在一个不是选中，出现文本框
          if (!ifChoose) {
            this.$set(row, 'ifShowRmk', true)
            this.$nextTick(() => this.$refs['rsltOther' + index] && this.$refs['rsltOther' + index].length && this.$refs['rsltOther' + index][0].focus())
          } else {
            this.$set(row, 'ifShowRmk', false)
            this.$set(row, 'rsltOther', '')
          }
          this.$set(row, 'checkValues', checkValues)
          // 生成最后的小结拼接
          if (row.rsltOther) {
            this.$set(row, 'rslt', checkValues.join('@@&@@') + '##&##' + row.rsltOther)
          } else {
            this.$set(row, 'rslt', checkValues.join('@@&@@'))
          }
          // 设置疾病
          if (sicknesCodeList) {
            this.resetSickIndex(sicknesCodeList)
          }
        }
      } else {
        this.setEmptyItemValue(row)
      }
      this.$set(row, 'ifQualified', ifQualified)
      if (ifQualified && row.ifFollow) {
        this.$set(row, 'ifFollow', false)
      }
    },
    /**
     * 控制组件焦点
     */
    nextFocus(i, e) {
      if (this.$refs['input' + i]) {
        this.$nextTick(() => {
          const index = i + 1
          if (index >= this.singleBranchForm.bhksubList.length) {
            return
          }
          e.target.blur()
          const data = this.singleBranchForm.bhksubList
          if (!this.ifEdit || data[index].disabled || !!data[index].bhkitm.calcFormula || !data[index].ifSett) {
            return this.nextFocus(index, e)
          }
          this.$refs['input' + index][0].focus()
          setTimeout(() => {
            this.$refs['input' + index][0].$refs.input.setSelectionRange(this.$refs['input' + index][0].value.length, this.$refs['input' + index][0].value.length)
          }, 10)
        })
      }
    },

    preFocus(i, e) {
      // e.preventDefault()
      if (this.$refs['input' + i]) {
        this.$nextTick(() => {
          const index = i - 1
          if (index < 0) {
            return
          }
          e.target.blur()
          const data = this.singleBranchForm.bhksubList
          if (!this.ifEdit || data[index].disabled || !!data[index].bhkitm.calcFormula || !data[index].ifSett) {
            return this.preFocus(index, e)
          }
          this.$refs['input' + index][0].focus()
        })
      }
      // console.log(i, '上一个')
    },
    /**
     * 是否显示红框
     */
    ifQualifiedRow({ row }) {
      return !row.ifFollow ? '' : 'qualify-class'
    },

    /**
     * 严重项目结果
     */
    validatorRslt(rule, value, callback, row) {
      if (!row.ifSett) {
        return callback()
      } else {
        if (!row.rslt) {
          return callback(new Error('项目结果不能为空'))
        } else {
          if (row.bhkitm.ifCin) {
            if (!row.bhkitm.ifSingle && row.checkValues?.length == 0) {
              return callback(new Error('项目结果不能为空'))
            }
            if (row.bhkitm.ifSingle && row.radioValue?.length == 0) {
              return callback(new Error('项目结果不能为空'))
            }
          }
          // 定量项目
          if (row.bhkitm.judgMode === 2) {
            const inputMaxValue = row.bhkitm.inputMaxValue
            const inputMinValue = row.bhkitm.inputMinValue
            if (Number(row.rslt) < inputMinValue) {
              return callback(new Error('项目结果不能小于' + inputMinValue))
            }
            if (Number(row.rslt) > inputMaxValue) {
              return callback(new Error('项目结果不能大于' + inputMaxValue))
            }
          }
          return callback()
        }
      }
    },

    /**
     * 定性项目输入文本与默认值不一致 判断为不合格
     */
    changeRslt(row) {
      if (row.rslt !== row.bhkitm.stnd) {
        this.$set(row, 'ifQualified', false)
      } else if (row.rslt === row.bhkitm.stnd && !row.ifDelay && !row.ifMissItem) {
        this.$set(row, 'ifQualified', true)
      }
    },
    /**
     * 定性项目可输可选change事件
     */
    selectBusinessInputChange(row, index) {
      const newRslt = (this.$refs[`selectBusinessInput_${index}`][0] && this.$refs[`selectBusinessInput_${index}`][0].getInput()) || ''
      this.$set(row, 'rslt', newRslt)
      this.changeRslt(row)
    },

    /**
     * 输入限制计算
     */
    sizeCal(row, flag) {
      // 判断定性项目还是定量项目，1、定性，2、定量
      if (row.rslt && row.bhkitm.judgMode === 2 && !row.ifMissItem && !row.ifDelay) {
        // 校验结果是否为超标
        if (row.rslt) {
          this.judgeBhkitm(row, flag)
          if (row.ifQualified || row.ifMissItem || row.ifDelay || row.ifFollow) {
            this.$set(row, 'ifALevel', false)
            this.$set(row, 'ifBLevel', false)
          }
        }
      }

      if (!this.bhkitmDataList.length) {
        // 单科 计算公式（定性）
        this.singleBranchForm.bhksubList.forEach(item => {
          // 判断是否有计算公式
          if (item.bhkitm.calcFormula) {
            const formulaMatch = (item.bhkitm.calcFormula && item.bhkitm.calcFormula.match(/「.*?」/g)) || []
            if (!formulaMatch.length) return ''
            const bhkitmCode = row.bhkitm && row.bhkitm.bhkitmCode
            const res = formulaMatch.find(e => e.indexOf(bhkitmCode) !== -1)
            if (res) {
              // 先判断计算公式关联的项目是否有缺项、延期
              const { ifMissItem, ifDelay } = Tool.ifMissDelay(item, this.singleBranchForm.bhksubList || [], item.bhkitm.calcFormula)
              let rslt = ''
              // 有关联的项目缺项/延期
              if (ifMissItem || ifDelay) {
                rslt = ifMissItem ? (this.missDelayDefaultDes && this.missDelayDefaultDes.missItemDescribe) || '' : ifDelay ? (this.missDelayDefaultDes && this.missDelayDefaultDes.delayDescribe) || '' : ''
              } else {
                if (this.singleBranchForm.bhksubList.length) {
                  const dataList = this.singleBranchForm.bhksubList.map(item => {
                    return {
                      rslt: item.rslt || null,
                      bhkItmCode: item.bhkitm.bhkitmCode,
                      bhkitmName: item.bhkitm.bhkitmName
                    }
                  })
                  const obj = {
                    dataList: dataList,
                    formula: item.bhkitm.calcFormula,
                    item: item
                  }
                  // 根据公式得到计算结果
                  rslt = this.formulaAnalysis(obj, flag)
                }
              }
              // 判断计算结果是否为空，不为空则赋值
              if (rslt) {
                this.$set(item, 'rslt', rslt)
                // 是否缺项、延期
                if (ifMissItem || ifDelay) {
                  this.$set(item, 'ifMissItem', ifMissItem)
                  this.$set(item, 'ifDelay', ifDelay)
                  this.$set(item, 'ifQualified', false)
                  this.$set(item, 'delayDate', ifDelay ? new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000) : '')
                } else {
                  // 校验结果是否为超标
                  this.judgeBhkitm(item)
                }
              } else {
                this.$set(item, 'rslt', '')
              }
              if (item.ifMissItem || item.ifDelay || item.ifQualified || item.ifFollow) {
                this.$set(item, 'ifALevel', false)
                this.$set(item, 'ifBLevel', false)
              } else {
                if (item.bhkitm.rid == row.bhkitm.rid) {
                  if (item.bhkitm.seveScriptA) {
                    const res = this.seveScriptAction(row, item, item.bhkitm.seveScriptA)
                    this.$set(item, 'ifALevel', Boolean(res))
                    if (item.ifALevel) {
                      this.$set(item, 'ifMissItem', false)
                      this.$set(item, 'ifDelay', false)
                      this.$set(item, 'ifQualified', false)
                      this.$set(item, 'ifBLevel', false)
                      this.$set(item, 'ifFollow', false)
                    }
                  }
                  if (item.bhkitm.seveScriptB && !item.ifALevel) {
                    const res = this.seveScriptAction(row, item, item.bhkitm.seveScriptB)
                    this.$set(item, 'ifBLevel', Boolean(res))
                    if (item.ifBLevel) {
                      this.$set(item, 'ifMissItem', false)
                      this.$set(item, 'ifDelay', false)
                      this.$set(item, 'ifQualified', false)
                      this.$set(item, 'ifALevel', false)
                      this.$set(item, 'ifFollow', false)
                    }
                  }
                }
              }
            }
          } else {
            if (item.bhkitm.rid == row.bhkitm.rid) {
              if (item.bhkitm.seveScriptA) {
                const res = this.seveScriptAction(row, item, item.bhkitm.seveScriptA)
                this.$set(item, 'ifALevel', Boolean(res))
                if (item.ifALevel) {
                  this.$set(item, 'ifMissItem', false)
                  this.$set(item, 'ifDelay', false)
                  this.$set(item, 'ifQualified', false)
                  this.$set(item, 'ifBLevel', false)
                  this.$set(item, 'ifFollow', false)
                }
              }
              if (item.bhkitm.seveScriptB && !item.ifALevel) {
                const res = this.seveScriptAction(row, item, item.bhkitm.seveScriptB)
                this.$set(item, 'ifBLevel', Boolean(res))
                if (item.ifBLevel) {
                  this.$set(item, 'ifMissItem', false)
                  this.$set(item, 'ifDelay', false)
                  this.$set(item, 'ifQualified', false)
                  this.$set(item, 'ifALevel', false)
                  this.$set(item, 'ifFollow', false)
                }
              }
            }
          }
        })
      } else {
        // 项目是否和跨科室计算项目结果有关(批量结果录入)
        Tool.computeInterdepartmental(this, row, flag)
      }
    },

    seveScriptAction(row, item, seveScriptStr) {
      const formulaMatch = (seveScriptStr && seveScriptStr.match(/「.*?」/g)) || []
      if (!formulaMatch.length) return false
      const bhkitmCode = row.bhkitm && row.bhkitm.bhkitmCode
      const res = formulaMatch.find(e => e.indexOf(bhkitmCode) !== -1)
      if (res) {
        // 先判断计算公式关联的项目是否有缺项、延期
        const { ifMissItem, ifDelay } = Tool.ifMissDelay(item, this.singleBranchForm.bhksubList || [], seveScriptStr)

        if (ifMissItem || ifDelay) {
          return false
        } else {
          if (this.singleBranchForm.bhksubList.length) {
            const dataList = this.singleBranchForm.bhksubList.map(it => {
              return {
                rslt: it.rslt || null,
                bhkItmCode: it.bhkitm.bhkitmCode,
                bhkitmName: it.bhkitm.bhkitmName
              }
            })
            const obj = {
              dataList: dataList,
              formula: seveScriptStr,
              item: item
            }
            // 根据公式得到计算结果
            return this.formulaAnalysisAction(obj)
          }
        }
      } else {
        return false
      }
    },
    formulaAnalysisAction(obj) {
      const sourceFormula = obj.formula
      const formulaMatch = obj.formula.match(/「.*?」/g)

      // 获取前置科室
      let BhkfontsubList = []
      if (this.bhkitmDataList.length) {
        this.bhkitmDataList.map(e => {
          if (e.frontsubList && e.frontsubList.length) {
            BhkfontsubList.push(...e.frontsubList)
          }
        })
      } else {
        BhkfontsubList = [...this.frontsubList]
      }

      // 计算公式进行匹配计算
      for (let i = 0, formulaMatchLen = formulaMatch.length; i < formulaMatchLen; i++) {
        // 替换特殊字符后找到数据中对应的bhkItmCode
        const item = Tool.matchBhkitmCode(formulaMatch[i])
        // dataList数据格式如[{bhkItmCode:1,rslt}]，bhkItmCode代表项目中被「」包裹的值，rslt表示要替换的值
        // 首先匹配当前科室计算公式所需的项目组合
        const matchBhk = obj.dataList.find(e => e.bhkItmCode == item)
        // 匹配到(当前科室) 排除缺项、延期
        if (matchBhk && Tool.checkNumber(matchBhk.rslt)) {
          obj.formula = obj.formula.replace(formulaMatch[i], matchBhk.rslt)
        } else {
          let matchBhkitmCommon = ''
          // 当前科室缺少计算公式所需的项目组合（批量录入 bhkitmDataList)
          if (this.bhkitmDataList.length) {
            // 当前单个科室
            for (let k = 0, len = this.bhkitmDataList.length; k < len; k++) {
              if (this.bhkitmDataList[k].bhksubList && this.bhkitmDataList[k].bhksubList.length) {
                const matchBhkitm = this.bhkitmDataList[k].bhksubList.find(e => e.bhkitm.bhkitmCode == item)
                // 匹配到（科室项目）
                if (matchBhkitm && Tool.checkNumber(matchBhkitm.rslt)) {
                  obj.formula = obj.formula.replace(formulaMatch[i], matchBhkitm.rslt)
                  matchBhkitmCommon = matchBhkitm
                  break
                }
              }
            }
          }
          if (!matchBhkitmCommon && BhkfontsubList && BhkfontsubList.length) {
            // 前置科室的检查项目
            const matchBhkitmFont = BhkfontsubList.find(e => e.bhkitm.bhkitmCode == item)
            if (matchBhkitmFont && Tool.checkNumber(matchBhkitmFont.rslt) && !matchBhkitmFont.ifDelay && !matchBhkitmFont.ifMissItem) {
              obj.formula = obj.formula.replace(formulaMatch[i], matchBhkitmFont.rslt)
            }
          }
        }
      }
      if (obj.formula.indexOf('「') != -1 && obj.formula.indexOf('」') != -1) return false

      // 将字符串变为可执行的代码
      try {
        // if (eval(obj.formula)) {
        // this.$msSystem.message(`A类异常提醒：${obj.item.bhkitm.bhkitmName}=${obj.item.bhkitm.rslt}${obj.item.bhkitm.unitMeasure},请立即告知受检者,并尽快处理/n判断依据：`, 'error')
        // }
        return eval(obj.formula)
      } catch (e) {
        // this.$msSystem.message(`A类或者B类表达式语法错误`, 'error')
        return false
      }
    },

    roundToFixed(num, digits) {
      return new BigNumber(num).toFormat(digits)
    },

    piPeiJiBin(row) {
      if (row.rslt && row.bhkitm.posNum !== undefined && row.bhkitm.posNum !== '' && row.rslt.indexOf('-') < 0) {
        //row.rslt = Number(row.rslt).toFixed(Number(row.bhkitm.posNum))
        row.rslt = this.roundToFixed(Number(row.rslt), Number(row.bhkitm.posNum))
      }
      return
      this.rsltChange(this.singleBranchForm.bhksubList, true)
    },

    /**
     * 计算公式解析
     */
    formulaAnalysis(obj, flag) {
      // 计算公式解析脚本
      // 校验数据是否存在或者为空
      if (obj.dataList.length == 0 || obj.formula == null || obj.formula == '') {
        return ''
      }
      // 对计算公式进行正则匹配得到包含「」的数组
      const formulaMatch = obj.formula.match(/「.*?」/g)
      if (!formulaMatch.length) return ''
      // 获取前置科室
      let BhkfontsubList = []
      if (this.bhkitmDataList.length) {
        this.bhkitmDataList.map(e => {
          if (e.frontsubList && e.frontsubList.length) {
            BhkfontsubList.push(...e.frontsubList)
          }
        })
      } else {
        BhkfontsubList = [...this.frontsubList]
      }
      let tipList = []
      // 计算公式进行匹配计算
      for (let i = 0, formulaMatchLen = formulaMatch.length; i < formulaMatchLen; i++) {
        // 替换特殊字符后找到数据中对应的bhkItmCode
        const item = Tool.matchBhkitmCode(formulaMatch[i])
        tipList.push(item)
        // dataList数据格式如[{bhkItmCode:1,rslt}]，bhkItmCode代表项目中被「」包裹的值，rslt表示要替换的值
        // 首先匹配当前科室计算公式所需的项目组合
        const matchBhk = obj.dataList.find(e => e.bhkItmCode == item)
        // 匹配到(当前科室) 排除缺项、延期
        if (matchBhk && Tool.checkNumber(matchBhk.rslt)) {
          obj.formula = obj.formula.replace(formulaMatch[i], matchBhk.rslt)
        } else {
          let matchBhkitmCommon = ''
          // 当前科室缺少计算公式所需的项目组合（批量录入 bhkitmDataList)
          if (this.bhkitmDataList.length) {
            // 当前单个科室
            for (let k = 0, len = this.bhkitmDataList.length; k < len; k++) {
              if (this.bhkitmDataList[k].bhksubList && this.bhkitmDataList[k].bhksubList.length) {
                const matchBhkitm = this.bhkitmDataList[k].bhksubList.find(e => e.bhkitm.bhkitmCode == item)
                // 匹配到（科室项目）
                if (matchBhkitm && Tool.checkNumber(matchBhkitm.rslt)) {
                  obj.formula = obj.formula.replace(formulaMatch[i], matchBhkitm.rslt)
                  matchBhkitmCommon = matchBhkitm
                  break
                }
              }
            }
          }
          if (!matchBhkitmCommon && BhkfontsubList && BhkfontsubList.length) {
            // 前置科室的检查项目
            const matchBhkitmFont = BhkfontsubList.find(e => e.bhkitm.bhkitmCode == item)
            if (matchBhkitmFont && Tool.checkNumber(matchBhkitmFont.rslt) && !matchBhkitmFont.ifDelay && !matchBhkitmFont.ifMissItem) {
              obj.formula = obj.formula.replace(formulaMatch[i], matchBhkitmFont.rslt)
            }
          }
        }
      }
      tipList = [...new Set(tipList)]
      let tipMessage = ''
      obj.dataList.forEach((itm, index) => {
        if (tipList.includes(itm.bhkItmCode)) {
          tipMessage = tipMessage + itm.bhkitmName + '、'
        }
      })
      tipMessage = tipMessage.substring(0, tipMessage.length - 1)
      // 此时得到的公式应该为没有特殊符号的公式，如果有则代表有不完全匹配的情况。
      if (obj.formula.indexOf('「') != -1 && obj.formula.indexOf('」') != -1 && !flag) {
        const BhkitmCodeNames = Tool.matchBhkitmCodeName(obj.formula.match(/「.*?」/g))
        // 处理未匹配上的项目组合名称
        this.$msSystem.message(`${obj.item.bhkitm.bhkitmName}需录入${tipMessage}`, 'error')
        return ''
      }
      if (obj.formula.indexOf('「') != -1 && obj.formula.indexOf('」') != -1 && flag) return ''
      // 将字符串变为可执行的代码
      return eval(obj.formula) + ''
    },
    /**
     * 默认选中合格标记
     *   1.先判断是否重大异常（超过临界最大值和临界最小值）
     *   2.非重大异常再判断是否合格（超过最大值最小值）
     */
    judgeBhkitm(item, flag) {
      let forMark = true
      if (forMark && ((item.extremeMaxValue && Number(item.rslt) > Number(item.extremeMaxValue)) || (item.extremeMinValue && Number(item.rslt) < Number(item.extremeMinValue)))) {
        this.$set(item, 'ifQualified', false)
        this.$set(item, 'ifMissItem', false)
        this.$set(item, 'ifDelay', false)
        this.$set(item, 'delayDate', '')
        this.$set(item, 'ifFollow', true)
        forMark = false
      }
      if (forMark && ((item.maxValue && Number(item.rslt) > Number(item.maxValue)) || (item.minValue && Number(item.rslt) < Number(item.minValue)))) {
        this.$set(item, 'ifQualified', false)
        this.$set(item, 'ifMissItem', false)
        this.$set(item, 'ifDelay', false)
        this.$set(item, 'delayDate', '')
        this.$set(item, 'ifFollow', false)
        forMark = false
      }
      if (forMark) {
        this.$set(item, 'ifQualified', flag ? item.ifQualified : true)
        this.$set(item, 'ifMissItem', false)
        this.$set(item, 'ifDelay', false)
        this.$set(item, 'delayDate', '')
        this.$set(item, 'ifFollow', false)
      }
    },

    /**
     * 判断体检项目是否存在历史异常项目
     */
    bigjudgeAbnormalItm(rid) {
      const hisBhksubMapArr = this.hisBhksubMap['bhkitm' + rid]
      if (hisBhksubMapArr) {
        const ifAb = hisBhksubMapArr.find(arr => {
          return arr.ifFollow
        })
        return !!ifAb
      } else {
        return false
      }
    },

    smalljudgeAbnormalItm(rid) {
      const hisBhksubMapArr = this.hisBhksubMap['bhkitm' + rid]
      if (hisBhksubMapArr) {
        const ifAb = hisBhksubMapArr.find(arr => {
          return !arr.ifQualified
        })
        return !!ifAb
      } else {
        return false
      }
    },

    // 清除齿列数据
    resetDentition() {
      this.$refs['dentitionIndex'] && this.$refs['dentitionIndex'].setProblemTypeList([])
    },
    /**
     * 当前行项目结果变化是重新设置疾病
     */
    resetSickIndex(sicknesCodeList) {
      // 是否全部合格 全部合格清空疾病
      const allAul = this.singleBranchForm.bhksubList.find(sub => {
        return !sub.ifQualified
      })
      if (allAul) {
        // 设置疾病
        // let bhksicknesList = this.$refs.sicknessIndex.getCheckDataList()
        let bhksicknesList = []
        if (bhksicknesList.length) {
          bhksicknesList = bhksicknesList.map(item => item.sicknesCode)
          sicknesCodeList.forEach(sickCode => {
            if (bhksicknesList.indexOf(sickCode) === -1) {
              bhksicknesList.push(sickCode)
            }
          })
          // this.$refs.sicknessIndex.setEchoCheckDataCodeList(bhksicknesList)
        } else {
          // this.$refs.sicknessIndex.setEchoCheckDataCodeList(sicknesCodeList)
        }
      } else {
        // this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
      }
      // const sicknessList = this.$refs.sicknessIndex.getCheckDataList()
      const sicknessList = []
      this.changeSicknesData(sicknessList)
    },
    /**
     * 获取眼科数据
     */
    getCrstalData() {},

    /**
     * 获取晶状体数据
     * type = 4 左眼
     * type = 5 右眼
     */
    crstalComponentClick(type) {
      const that = this
      if (!this.ifEdit) {
        return
      }
      that.rightCollapseShow = false
      that.$emit('changeBhkitmCellclick', null, this.rightCollapseShow)
      that.$refs[type === 4 ? 'leftCrstalIndex' : 'rightCrstalIndex'].getCanvasImage().then(base64Arr => {
        const annexInfo = that.singleBranchForm.annexList.find(annex => {
          return annex.annexType === type
        })
        if (annexInfo) {
          annexInfo.annexPath = ''
          annexInfo.base64Data = base64Arr[1]
          annexInfo.base64DataOther = base64Arr[0]
        } else {
          that.singleBranchForm.annexList.push({
            annexType: type,
            base64Data: base64Arr[1],
            base64DataOther: base64Arr[0]
          })
        }
      })
    },
    /**
     * 获取齿列数据
     */
    dentitionComponentClick() {
      if (!this.ifEdit) return
      this.rightCollapseShow = false
      if (this.ifDentition) {
        const cldataList = this.$refs['dentitionIndex'].getProblemTypeList()
        this.singleBranchForm.cldataList.length = 0
        cldataList.forEach(cld => {
          this.singleBranchForm.cldataList.push(cld)
        })
      }
      // 计算齿列项目结果
      let result = Tool.calculatDdentitionResult(this.singleBranchForm.cldataList || [])
      // 如果是受检者角度，则左右交换
      if (this.dentitionIptAngle === 'patient')
        result = result
          .split('')
          .map(c => {
            if (c === '左') return '右'
            if (c === '右') return '左'
            return c
          })
          .join('')
      // 齿列项目结果赋值
      const res = this.singleBranchForm.bhksubList.find(e => this.dentitionArr.indexOf(e.bhkitm.bhkitmCode) !== -1)
      if (res && this.singleBranchForm.cldataList.length) {
        this.$set(res, 'rslt', result)
        this.$set(res, 'rsltHtml', result)
        this.$set(res, 'ifQualified', false)
      } else {
        this.$set(res, 'ifQualified', true)
        this.$set(res, 'rslt', (res.bhkitm && res.bhkitm.defaultValue) || '')
        this.$set(res, 'rsltHtml', (res.bhkitm && res.bhkitm.defaultValue) || '')
      }
      this.$emit('changeBhkitmCellclick', null, this.rightCollapseShow)
    },
    /**
     * 校验数据
     */
    validateData(callback, error) {
      this.$nextTick(() => {
        this.$refs[this.singleBranchIndexRef].validate(valid => {
          if (valid) {
            callback()
          } else {
            error()
          }
        })
      })
    },

    /**
     * 清空数据校验
     */
    clearValidate(items) {
      this.$refs[this.singleBranchIndexRef].clearValidate(items)
    },

    /**
     * 全部恢复为默认值
     */
    recover() {
      // 如果体检项目全部未结算，疾病选择和检查小结禁用
      const noAllSett = this.singleBranchForm.bhksubList.every(item => !item.ifSett)
      if (noAllSett) {
        return
      }
      // 将全部项目的项目结果、选项、科室小结修改为默认值
      this.singleBranchForm.bhksubList.forEach(item => {
        this.$set(item, 'ifMissItem', false)
        this.$set(item, 'ifFollow', false)
        this.$set(item, 'ifALevel', false)
        this.$set(item, 'ifBLevel', false)
        this.$set(item, 'ifDelay', false)
        this.$set(item, 'delayDate', '')
        this.$set(item, 'disabled', false)
        this.$set(item, 'rmk', '')
        // 定量项目
        if (item.bhkitm.judgMode === 2) {
          // 判断项目结果是否包含检测单位
          if (item.bhkitm.defaultValue) {
            if (item.bhkitm.defaultValue.indexOf('≤') !== -1) {
              this.$set(item, 'symbol', 2)
              this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
            } else if (item.bhkitm.defaultValue.indexOf('≥') !== -1) {
              this.$set(item, 'symbol', 3)
              this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
            } else if (item.bhkitm.defaultValue.indexOf('<') !== -1) {
              this.$set(item, 'symbol', 5)
              this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
            } else if (item.bhkitm.defaultValue.indexOf('>') !== -1) {
              this.$set(item, 'symbol', 4)
              this.$set(item, 'rslt', item.bhkitm.defaultValue.substr(1))
            } else {
              this.$set(item, 'symbol', '')
              this.$set(item, 'rslt', item.bhkitm.defaultValue)
            }
          } else {
            this.$set(item, 'rslt', item.bhkitm.defaultValue || '')
          }
        } else if (item.bhkitm.judgMode === 1) {
          this.initQualitativeItmValue(item)
        }
        this.$set(item, 'ifQualified', true)
        if (!item.ifSett) {
          this.$set(item, 'rslt', '')
          this.$set(item, 'ifQualified', false)
        }
        this.showMark = true
      })
      // 清空疾病选择，并调用合格的科室小结
      // this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
      this.singleBranchForm.organSummaryList.forEach(element => {
        this.$set(element, 'organSummary', this.singleBranchForm.deptInfo.resultDesc)
        this.inputOrganSummary(element)
      })
      this.$nextTick(() => {
        // 清空画布描点
        if (this.ifLens) {
          this.crstalMark = 1
          this.$refs['rightCrstalIndex'].setCanvasClear()
          this.$refs['leftCrstalIndex'].setCanvasClear()
        }
        // 清空齿列选中的值
        if (this.ifDentition) {
          this.$refs['dentitionIndex'].setProblemTypeList([])
        }
        this.$refs[this.singleBranchIndexRef].clearValidate()
      })
    },
    /**
     * 设置科室缺项或者延期
     * 0 缺项 1延期
     */
    setDelayOrMiss(type) {
      // 如果体检项目全部未结算，疾病选择和检查小结禁用
      const noAllSett = this.singleBranchForm.bhksubList.every(item => !item.ifSett)
      if (noAllSett) {
        return
      }
      // 将全部项目的选项置为缺项|延期，清空项目结果并置灰
      const defaultRslt = type === 0 ? (this.missDelayDefaultDes && this.missDelayDefaultDes.missItemDescribe) || '' : (this.missDelayDefaultDes && this.missDelayDefaultDes.delayDescribe) || ''
      this.singleBranchForm.bhksubList.forEach(item => {
        this.$set(item, 'ifQualified', false)
        this.$set(item, 'ifMissItem', type === 0)
        this.$set(item, 'ifFollow', false)
        this.$set(item, 'ifALevel', false)
        this.$set(item, 'ifBLevel', false)
        this.$set(item, 'ifDelay', type !== 0)
        this.$set(item, 'delayDate', type !== 0 ? new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000) : '')
        this.$set(item, 'disabled', false)
        this.$set(item, 'rslt', defaultRslt)
        this.$set(item, 'rsltHtml', defaultRslt)
        this.$set(item, 'symbol', '')
        this.$set(item, 'rmk', '')
      })
      // this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
      this.$nextTick(() => {
        // 清空疾病
        // this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
        // 清空画布描点
        if (this.ifLens) {
          this.$refs['rightCrstalIndex'].setCanvasClear()
          this.$refs['leftCrstalIndex'].setCanvasClear()
        }
        // 清空齿列选中的值
        if (this.ifDentition) {
          this.$refs['dentitionIndex'].setProblemTypeList([])
          // 齿列置空
          this.singleBranchForm.cldataList.splice(0)
        }
        this.$refs[this.singleBranchIndexRef].clearValidate()
        this.singleBranchForm.organSummaryList.forEach(item => {
          this.inputOrganSummary(item)
        })
      })
    },
    /**
     * 缓存历史数据
     */
    cacheOldFormData() {
      const bhksubList = []
      const subList = this.singleBranchForm.bhksubList || []
      subList.forEach(sub => {
        bhksubList.push({
          rslt: sub.rslt,
          ifQualified: sub.ifQualified || false,
          ifMissItem: sub.ifMissItem || false,
          ifDelay: sub.ifDelay || false,
          ifFollow: sub.ifFollow || false,
          ifBLevel: sub.ifBLevel || false,
          ifALevel: sub.ifALevel || false,
          delayDate: sub.delayDate || '',
          rmk: sub.rmk || ''
        })
      })
      const text = JSON.stringify({
        bhksubList: bhksubList,
        bhksicknesList: this.singleBranchForm.bhksicknesList.map(sick => sick.sicknesCode),
        organSummaryList: this.singleBranchForm.organSummaryList.map(org => org.peType + org.organSummary || '')
      })
        .replaceAll('\\n', '')
        .replaceAll('\\r', '')
        .replaceAll('\\r\\n', '')
      this.editingMark = false
      this.oldDataText = this.$msSm.md5(text)
      this.oldorganSummaryList = _.cloneDeep(this.singleBranchForm.organSummaryList.map(org => org.peType + org.organSummary || ''))
      this.$emit('changeEdit', false)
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
// 裂隙灯
.slit-lamp-index {
  position: relative;
  display: flex;
  min-width: 630px;
  height: 240px;
  border-top: 1px solid #c6cfde;
  .slit-lamp-box {
    position: relative;
    width: 50%;
    .title {
      position: absolute;
      top: 8%;
      left: 2%;
      z-index: 3;
      width: 40px;
      height: 30px;
      font-size: 14px;
      font-weight: 600;
      color: #22548c;
    }
    .img {
      width: 100%;
      height: 240px;
      object-fit: contain;
    }
  }
  .slit-lamp-line {
    position: absolute;
    top: 20px;
    left: 50%;
    width: 1px;
    height: 200px;
    background-color: #000;
  }
}
// 晶状体样式
.lens-container {
  position: relative;
  display: flex;
  min-width: 630px;
  height: 240px;
  background-image: linear-gradient(90deg, rgba(50, 0, 0, 0.05) 10%, rgba(0, 0, 0, 0) 10%), linear-gradient(360deg, rgba(10, 0, 0, 0.05) 10%, rgba(0, 0, 0, 0) 10%);
  background-repeat: repeat;
  background-position: center center;
  background-size: 10px 10px;
  &-main {
    position: relative;
    display: flex;
  }
  &-title {
    position: absolute;
    top: 8%;
    right: 0;
    bottom: 0;
    left: 2%;
    z-index: 3;
    width: 40px;
    height: 30px;
    font-size: 14px;
    font-weight: 600;
    color: #22548c;
  }
  &-content {
    width: 100%;
    height: 240px;
    > div {
      width: 300px;
      height: 240px;
      margin: auto;
    }
  }
  &-right-line {
    width: 1px;
    height: 155px;
    margin-top: 40px;
    border-left: 1px solid #000;
  }
  &-footer {
    position: absolute;
    top: 85%;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 2;
    width: 150px;
    height: 35px;
    margin: auto;
    line-height: 35px;
    text-align: center;
    background-color: rgba(182, 182, 182, 0.4);
    border-radius: 4px;
  }
}

// 肺功能特殊显示项目样式
.spe-bhkitm {
  padding: 18px 0 13px 18px;
  font-size: 12px;
  color: #202937;
  border-bottom: 1px #c6cfde solid !important;
}
/deep/ .ms-table .el-table__body {
  overflow: hidden !important;
}

// 项目提醒图标
.tip-icon {
  margin: 0 5px;
  vertical-align: middle;
}
.tip-icon-danger {
  margin-bottom: 0;
  margin-left: 5px;
  vertical-align: middle;
}

// 晶状体的操作图标
.operate-btn {
  background: linear-gradient(180deg, #ffd479, #f6c284) !important;
}
/deep/ .ms-rslt-radio .el-radio-button__inner,
.el-radio-group {
  vertical-align: unset;
}
/deep/ .ms-rslt-radio .ms-radio {
  margin-right: 10px !important;
  margin-left: 0 !important;
}
/deep/ .ms-rslt-radio .ms-radio:last-child {
  margin-right: 0 !important;
}
/deep/ .ms-rslt-check .ms-checkbox {
  margin-right: 10px !important;
  margin-left: 0 !important;
}
/deep/ .ms-rslt-check .ms-checkbox:last-child {
  margin-right: 0 !important;
}
.el-form-item__content .el-input-group {
  vertical-align: unset !important;
}
.ms-image-view {
  display: flex;
  flex-wrap: wrap;
  .imgSelected {
    width: 100px;
    height: 100px;
    margin: 12px 12px 0 0;
    cursor: pointer;
    object-fit: contain;
    border-radius: 4px;
    box-shadow: 0 2px 14px 0 #dce8e8;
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
  &-select {
    content: url('../../../../assets/images/inspection/select.svg');
  }
}
</style>

<style lang="less">
input[type='number']::-webkit-inner-spin-button,
input[type='number']::-webkit-outer-spin-button {
  appearance: none;
}
// 项目提醒框
.popover-danger {
  width: 200px !important;
  padding: 5px !important;
  margin-top: 0 !important;
  font-size: 12px;
  color: #202937;
}
.ms-stripe-table tr {
  height: 36px;
}
.ms-stripe-table tr:nth-child(even) {
  //偶数行
  background: #f1fafe !important;
}
.worddanger /deep/ {
  .el-input__inner {
    color: red !important;
  }
}
.ms-subtitle-button-import {
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: 2px;
  content: url('~@/assets/images/inspection/import.svg');
}
.hideRow {
  display: none !important;
}
</style>
