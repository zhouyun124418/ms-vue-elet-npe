<template>
  <div class="inspection-public-index">
    <!-- fastreport 导出pdf并上传-->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit" @connect="connect"></ms-fastreport>
    <!-- 操作栏 -->
    <action-index :layoutList="[2]" @bctj="eventQueryDetail" :layoutActionList="layoutActionList" @jbpp="jbpp" @cx="eventSearch" @tj="submit" @chex="batchUndos" @bc="saveAction" @plhg="batchSubmit" @wz="historyBar(0)" @ls="historyBar(1)" @eventExit="eventExit"></action-index>
    <dept-search-index-14 ref="deptSearchIndex" @eventTableCurrent="changeBhkPerson" :deptSearchModule="14" @eventTableMultipleChoice="multipleChoice" :editing="editingMark" @changeLock="changeLock">
      <template slot="rightSlot">
        <div class="inspection-rmk-line" v-if="msForm.comTag == codeEnum.DGN_ZJTH.key && msForm.exveRmk">
          <div class="inspection-rmk-line-icon"></div>
          <div style="color:#e75d55">{{ '退回原因：' + msForm.exveRmk }}</div>
        </div>
        <div class="content-right">
          <div style="border-bottom: 2px solid #e6e6e6;">
            <ms-tab-more ref="tabMoreRef" :contentList="['健康评价', '健康建议']" @eventActive="eventActive" :active="tabIndex" :key="tabIndex"></ms-tab-more>
          </div>
          <div style="height: calc(100% - 32px);">
            <el-form class="ms-form" key="msForm" :rules="rules" ref="msForm" :model="msForm" label-position="right">
              <div v-show="tabIndex == 0" style="height: 100%">
                <ms-headline title="健康评价" slotLayout="left">
                  <el-radio-group class="ms-radio-group" style="margin-left: 8px" v-model="msForm.ifErr">
                    <el-radio class="ms-radio" :label="true" @click.native="changeRadio(true)" :disabled="ifDisabled || !ifEdit">有异常</el-radio>
                    <el-radio class="ms-radio" :label="false" @click.native="changeRadio(false)" :disabled="!ifEdit">无异常</el-radio>
                  </el-radio-group>
                </ms-headline>

                <div class="scrollbarRef" :style="scrollbarHeight" style="width:100%;overflow-x: hidden;overflow-y: auto;">
                  <!-- 无异常不显示表格（初始化） -->
                  <el-table v-if="!ifDisabled" ref="msTable" class="ms-table" style="width: 100%;" row-key="concId" :data="msForm.dgnexmitmpherrList" border stripe>
                    <!-- 空状态 -->
                    <template slot="empty">
                      <empty-index style="margin-bottom: 10px !important;" v-if="true" :type="2"></empty-index>
                    </template>
                    <el-table-column width="55" label="选择" header-align="center" :resizable="false" align="center">
                      <template slot-scope="scope">
                        <!-- :render-header="() => $msSystem.tableCheck($createElement, checkboxRef, 'concId', 'ifChecked', { eventCheckboxChange, eventAllDataList })" -->
                        <el-checkbox class="ms-checkbox" v-model="scope.row.ifChecked" @change="checkboxChange(scope.row, scope.row.ifChecked)" :disabled="!ifEdit"></el-checkbox>
                      </template>
                    </el-table-column>
                    <el-table-column prop="source" width="200" label="异常科室" header-align="center" align="left" show-overflow-tooltip :resizable="false"></el-table-column>
                    <el-table-column prop="err" min-width="200" label="异常项" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-form-item
                          style="width: 100%; margin: 4px auto !important;"
                          label-width=""
                          label=""
                          :prop="'dgnexmitmpherrList.' + scope.$index + '.err'"
                          :rules="[
                            {
                              required: true,
                              validator: (rule, value, callback) => {
                                return $msValidate.message(rule, value, callback, '输入异常项')
                              },
                              trigger: ['change', 'blur']
                            }
                          ]"
                        >
                          <el-input class="ms-textarea" style="width: 100% !important;" type="textarea" v-model="scope.row.err" placeholder="" :autosize="{ minRows: 1 }" :maxlength="200" :disabled="!ifEdit"></el-input>
                        </el-form-item>
                      </template>
                    </el-table-column>
                    <el-table-column prop="" min-width="55" width="55" label="操作" header-align="center" align="left" :resizable="false">
                      <template slot-scope="scope">
                        <el-button class="ms-button ms-button-text-28" type="text" @click="restoreCon(scope.row)" :disabled="!ifEdit">恢复</el-button>
                      </template>
                    </el-table-column>
                  </el-table>
                  <!-- 健康指导 -->
                  <div class="inspection-public-index-health">
                    <span class="inspection-public-index-health-title">健康指导</span>
                    <div class="inspection-public-index-health-item">
                      <el-checkbox class="ms-checkbox" v-model="msForm.ifNormal" :label="true" :disabled="!ifEdit || msForm.ifErr">正常</el-checkbox>
                      <el-checkbox class="ms-checkbox" v-model="msForm.ifCdp" :label="true" :disabled="!ifEdit">纳入慢性病患者健康管理</el-checkbox>
                      <el-checkbox class="ms-checkbox" v-model="msForm.ifReview" :label="true" :disabled="!ifEdit">建议复查</el-checkbox>
                      <el-checkbox class="ms-checkbox" v-model="msForm.ifRefer" :label="true" :disabled="!ifEdit">建议转诊</el-checkbox>
                    </div>
                  </div>
                  <!-- 慢病 -->
                  <div class="inspection-public-index-health">
                    <span class="inspection-public-index-health-title">慢性病</span>
                    <div class="inspection-public-index-health-item ">
                      <el-checkbox-group class="ms-checkbox-group" v-model="msForm.chronicList">
                        <el-checkbox class="ms-checkbox" v-for="item in diseaseList" :key="item.sicknesCode" :label="item.sicknesCode" :disabled="!ifEdit">{{ item.sicknesName }}</el-checkbox>
                      </el-checkbox-group>
                    </div>
                  </div>
                  <!-- 危险因素控制 -->
                  <div class="inspection-public-index-health inspection-public-index-bottom">
                    <span class="inspection-public-index-health-title">危险因素控制</span>
                    <div class="inspection-public-index-health-item" style="width: calc(100% - 104px); padding: 8px 12px;border-right: none;">
                      <div>
                        <el-checkbox class="ms-checkbox" v-model="msForm.ifQsmoke" :label="true" :disabled="!ifEdit">戒烟</el-checkbox>
                        <el-checkbox class="ms-checkbox" v-model="msForm.ifQdrink" :label="true" :disabled="!ifEdit">健康饮酒</el-checkbox>
                        <el-checkbox class="ms-checkbox" v-model="msForm.ifQeat" :label="true" :disabled="!ifEdit">饮食</el-checkbox>
                        <el-checkbox class="ms-checkbox" v-model="msForm.ifQphy" :label="true" :disabled="!ifEdit">锻炼</el-checkbox>
                        <el-checkbox class="ms-checkbox" v-model="msForm.ifWeight" :label="true" :disabled="!ifEdit">减体重</el-checkbox>
                        <el-form-item v-if="msForm.ifWeight" label-width="60px" label="目标至" prop="loseWeight" :rules="rules.loseWeight">
                          <!-- <span style="font-size: 12px;">&nbsp;&nbsp;&nbsp;目标至</span> -->
                          <el-input class="ms-input ms-input-composite" style="width: 100px !important;" v-model="msForm.loseWeight" placeholder="" clearable @input="$msValidate.nonnegativeDouble($data['msForm'], 'loseWeight', 3, 0)" :disabled="!ifEdit">
                            <template slot="append">Kg</template>
                          </el-input>
                        </el-form-item>
                        <el-checkbox class="ms-checkbox" v-model="msForm.ifWaistline" :label="true" :disabled="!ifEdit" style="margin-left: 10px !important;">减腰围</el-checkbox>
                        <el-form-item v-if="msForm.ifWaistline" label-width="60px" label="目标至" prop="loseWaistline" :rules="rules.loseWaistline">
                          <!-- <span style="font-size: 12px;">&nbsp;&nbsp;&nbsp;目标至</span> -->
                          <el-input class="ms-input ms-input-composite" style="width: 100px !important;" v-model="msForm.loseWaistline" placeholder="" clearable @input="$msValidate.nonnegativeDouble($data['msForm'], 'loseWaistline', 3, 0)" :disabled="!ifEdit">
                            <template slot="append">cm</template>
                          </el-input>
                        </el-form-item>
                      </div>
                      <div>
                        <el-checkbox class="ms-checkbox" v-model="msForm.ifVacc" :label="true" :disabled="!ifEdit">建议接种疫苗</el-checkbox>
                        <el-form-item v-if="msForm.ifVacc" label-width="8px" label="" prop="vacc" :rules="rules.vacc">
                          <el-tooltip class="item" :content="msForm.vacc" placement="top-start" :disabled="!msForm.vacc">
                            <ms-select-business-input :innerWidth="313" ref="vaccinationSelectRef" dataNameFiled="codeName" :multiple="true" @eventInputContentChange="vaccinationChange()" :disabled="!ifEdit" :maxLength="200"></ms-select-business-input>
                          </el-tooltip>
                        </el-form-item>
                      </div>
                      <div>
                        <el-checkbox class="ms-checkbox" v-model="msForm.ifOth" :label="true" :disabled="!ifEdit">其他</el-checkbox>
                        <el-form-item v-if="msForm.ifOth" label-width="8px" label="" prop="oth" :rules="rules.oth">
                          <el-tooltip class="item" :content="msForm.oth" placement="top-start" :disabled="!msForm.oth">
                            <el-input class="ms-input" style="width: 312px !important;" v-model.trim="msForm.oth" placeholder="" clearable :maxlength="200" :disabled="!ifEdit"></el-input>
                          </el-tooltip>
                        </el-form-item>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="public-right-content" ref="welfareIndex" v-show="tabIndex == 1">
                <Shu :innerWidth="610" :innerMinWidth="330" :innerMaxWidth="900" ref="leftShu" widthKey="publicPart1">
                  <ms-scrollbar-y ref="scrollbarRef" style="width: 100%; height: 100%;">
                    <ms-headline title="检查结果" slotLayout="left">
                      <div class="ms-subtitle-button">
                        <el-button type="text" :disabled="!ifEdit" @click="recoveryMhkadv">
                          <i class="ms-subtitle-button-recovery" />
                          恢复
                        </el-button>
                        <el-divider direction="vertical"></el-divider>
                        <el-button type="text" :disabled="!ifEdit" ref="mhkadvBtn" @click="qualified">
                          <i class="ms-subtitle-button-qualified" />
                          合格
                        </el-button>
                      </div>
                    </ms-headline>
                    <div class="ms-subtitle-textarea">
                      <el-form-item prop="chkcsion">
                        <el-input ref="mhkadvText" class="ms-textarea" style="width: 100%!important;" type="textarea" :autosize="{ minRows: 20, maxRows: 30 }" :disabled="!ifEdit" v-model="msForm.chkcsion" placeholder=""></el-input>
                      </el-form-item>
                    </div>
                    <div class="welfare-rhk-line">
                      <div style="display:flex;">
                        <el-checkbox class="ms-checkbox" style="margin-top: 1px;margin-bottom: 12px" v-model="msForm.ifRhk" border :disabled="!ifEdit" @change="checkIfRhkBtn">复检</el-checkbox>
                        <div v-show="msForm.ifRhk">
                          <el-form-item prop="rhkDate" label="复检日期" label-width="70px">
                            <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.rhkDate" format="yyyy-MM-dd" :disabled="!ifEdit" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="startDatePicker"></el-date-picker>
                          </el-form-item>
                        </div>
                      </div>
                      <div v-show="msForm.ifRhk">
                        <el-form-item prop="gwCombiIdList" label-width="2px" style="width: 100%;">
                          <el-tooltip class="item" :content="getContent" placement="top-start" :disabled="!getContent">
                            <ms-complex innerWidth="100%" ref="rhkitemcomplexRef" class="ms-complex select-complex-change-style" dataPyxNameFiled="pyxName" dataNameFiled="bhkitmcombiName" placeholder="请选择复检项目" :ifCanSelectAll="false" dataCodeFiled="bhkitmcombiCode" dataUpCodeFiled="upBhkitmcombiCode" @eventConfirm="changeRhkItems" :disabled="!ifEdit"></ms-complex>
                          </el-tooltip>
                        </el-form-item>
                      </div>
                    </div>

                    <!-- 健康建议 -->
                    <ms-headline title="健康建议" slotLayout="left">
                      <div class="ms-subtitle-button">
                        <el-button type="text" @click="selectAdvice" :disabled="!ifEdit">
                          <i class="ms-subtitle-button-select" />
                          常用建议
                        </el-button>
                      </div>
                    </ms-headline>
                    <div class="ms-subtitle-textarea">
                      <el-form-item prop="advice" :rules="{ required: false }">
                        <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :autosize="{ minRows: 5 }" v-model="msForm.advice" placeholder="" :disabled="!ifEdit" :maxlength="2000"></el-input>
                      </el-form-item>
                    </div>
                  </ms-scrollbar-y>
                </Shu>
                <Shu :innerWidth="centerDragWidth" :innerMinWidth="300" :innerMaxWidth="2000" ref="centerShu" widthKey="publicPart2">
                  <div class="welfare-index-center">
                    <ms-headline title="健康评价" slotLayout="left" style="border-right: 1px solid #c6cfde;border-left: 1px solid #c6cfde;">
                      <div class="ms-subtitle-button">
                        <!-- <el-radio-group class="ms-radio-group" style="margin:0 8px" v-model="msForm.ifErr" :disabled="!ifEdit" @change="changeRadio">
                          <el-radio class="ms-radio" :label="true">有异常</el-radio>
                          <el-radio class="ms-radio" :label="false">无异常</el-radio>
                        </el-radio-group> -->
                        <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="eventMove(0)" :disabled="!ifEdit">上移</el-button>
                        <el-button class="ms-button ms-button-text-icon-28 movebtn" @click="eventMove(1)" :disabled="!ifEdit">下移</el-button>
                      </div>
                    </ms-headline>
                    <div v-show="ifEdit" class="ms-table-bottom-line" style="padding: 8px 12px;border-right: 1px solid #c6cfde;border-left: 1px solid #c6cfde;">
                      <sickness-index innerWidth="100%" class="select-complex-change-style" ref="sicknessIndex" :disabled="!ifEdit || !msForm.ifErr" @eventConfirm="eventSicknessConfirm" placeholder="请输入关键词模糊检索" @refreshUpdate="refreshUpdate"></sickness-index>
                    </div>
                    <div class="table-box draggable3" style="flex: 1;height: 0;">
                      <ms-scrollbar-y style="height: 100%  !important" @scrollTop="scrollEvent">
                        <el-table ref="sickNesMultipleTable" class="ms-table" row-key="sicknesCode" style="width: 100%;height:100%" :data="msForm.dgnSicknesList" border stripe :row-class-name="tableRowClassName" @row-click="midTableRowClick">
                          <el-table-column prop="isChecked" label="操作" width="60" v-if="ifEdit" align="center">
                            <template slot-scope="scope">
                              <el-button class="trash-icon ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteAbnormal(scope.row)"></el-button>
                            </template>
                          </el-table-column>
                          <el-table-column prop="sicknesName" label="健康评价（异常）" header-align="center" align="left"></el-table-column>
                          <el-table-column prop="ifFocus" min-width="80" width="80" label="重点关注" header-align="center" align="center">
                            <template slot-scope="scope">
                              <el-checkbox
                                :disabled="!ifEdit"
                                class="ms-checkbox"
                                :value="scope.row.ifFocus"
                                @change="
                                  $event => {
                                    changeFocus(scope.row, scope.$confirm)
                                  }
                                "
                              ></el-checkbox>
                            </template>
                          </el-table-column>
                          <template slot="empty">
                            <empty-index style="height: 200px !important;" :type="2"></empty-index>
                          </template>
                        </el-table>
                      </ms-scrollbar-y>
                    </div>
                    <DragTop :innerMinHeight="30" :innerMaxHeight="300" :innerHeight="dragTopHeight">
                      <div>
                        <ms-headline title="科室结论" slotLayout="right" class="advice-headline">
                          <div class="ms-headline-iconfont" style=" display: flex;align-items: center;">
                            <i class="iconfont icon_fr-DoubleUp-L" v-show="!isShow" @click="eventShowAdvice(1)"></i>
                            <i class="iconfont icon_fr-DoubleDown-L" v-show="isShow" @click="eventShowAdvice(0)"></i>
                          </div>
                        </ms-headline>
                        <div class="ms-anomaly-index" :class="{ _isshow: isShow }">
                          <el-table class="ms-table" row-key="deptId" :data="allConcDetailList" border stripe style="width: 100%" :header-cell-style="{ textAlign: 'center' }" :cell-style="tableCellStyle" @row-dblclick="showDeptDetail">
                            <el-table-column prop="deptName" label="体检科室" width="150"></el-table-column>
                            <el-table-column prop="organSummary" label="科室结论">
                              <template slot-scope="scope">
                                <el-tooltip v-if="scope.row.organSummary" :content="filterOrganSummary(scope.row.organSummary)" placement="top-start">
                                  <div v-if="scope.row.ifQualified" class="multilinehide" style="white-space: pre-line;">{{ scope.row.organSummary }}</div>
                                  <div v-else class="multilinehide" style="color:#FF404F;white-space: pre-line;">{{ scope.row.organSummary }}</div>
                                </el-tooltip>
                              </template>
                            </el-table-column>
                            <template slot="empty">
                              <empty-index v-if="allConcDetailList.length === 0" style="height: 200px !important;" :type="2"></empty-index>
                            </template>
                          </el-table>
                        </div>
                      </div>
                    </DragTop>
                  </div>
                </Shu>
                <div class="welfare-index-right" v-if="ifShowRight">
                  <ms-headline title="异常指标" slotLayout="left">
                    <div class="ms-subtitle-button">
                      <el-button type="text" @click="recoverySicknes" :disabled="!ifEdit">
                        <i class="ms-subtitle-button-recovery" />
                        恢复
                      </el-button>
                    </div>
                    <div class="left-btnbox" @click="ifShowRight = false">
                      <i :class="ifShowIcon" />
                    </div>
                  </ms-headline>
                  <div class="abnormal-box" ref="scrollContainer">
                    <template v-if="msForm.dgnSicknesList.length > 0">
                      <div class="abnormal-box-item" :class="{ _active: sickIndex == index }" @click="tableRowClick(item, index)" v-for="(item, index) in msForm.dgnSicknesList" :key="item.sicknesCode">
                        <div class="abnormal-box-item-top">
                          <div class="abnormal-box-item-top-cont">
                            <div>{{ item.sicknesName }}</div>
                            <el-button type="text" @click="updateSickness(item)" :disabled="!ifEdit" style="font-size: 12px !important;">
                              <i class="ms-subtitle-button-recovery" />
                              同步
                            </el-button>
                          </div>
                        </div>
                        <div class="abnormal-box-item-text">
                          <el-form-item :prop="'dgnSicknesList.' + index + '.advice'" style="width: 100%;" :rules="rules.advice">
                            <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :disabled="!ifEdit" autosize v-model="item.advice" placeholder=""></el-input>
                          </el-form-item>
                        </div>
                        <div class="abnormal-box-item-bottom">
                          <el-tooltip :disabled="!item.medint" :content="item.medint" placement="bottom-end">
                            <div class="tag" style="margin-left:15px;color:#35951D;background: #f5ffeb;border: 1px solid #9ad175">
                              医学解释
                            </div>
                          </el-tooltip>
                          <el-tooltip :disabled="!item.comcau" :content="item.comcau" placement="bottom-end">
                            <div class="tag" style="color:#6B40B1;background: #F8EEFE;border: 1px solid #CDA4F4;">常见原因</div>
                          </el-tooltip>
                        </div>
                      </div>
                    </template>
                    <template v-else>
                      <empty-index style="height: 200px !important;" :type="2"></empty-index>
                    </template>
                  </div>
                </div>
                <div class="welfare-index-lefthide" v-show="!ifShowRight">
                  <div class="welfare-index-lefthide-btnbox" @click="ifShowRight = true">
                    <i :class="ifShowIcon" />
                  </div>
                  <div class="welfare-index-lefthide-textbox">
                    展开异常指标
                  </div>
                </div>
              </div>
            </el-form>
          </div>
        </div>
      </template>
    </dept-search-index-14>
    <!--选择处理建议常用语弹出框-->
    <proposal-index ref="proposalIndex" title="处理建议" @comfirmWords="comfirmWords"></proposal-index>
    <!--批量撤销、合格进度弹出框-->
    <batch-progress-popup-index ref="progressPopubIndex" :progresspopup="batchSubmitDialog" @close="closeBatchSubmitDialog"></batch-progress-popup-index>
    <!-- 批量撤销失败弹出框 -->
    <batch-failure-index ref="batchFailue" @refresh="refresh"></batch-failure-index>
    <!-- 问诊、历史问诊弹出框-->
    <history-index :ref="historyPublic"></history-index>
    <!-- 体检详情 -->
    <info-detail-index ref="infoDetailRef" :select-row="selectRow" :onlyInfo="true"></info-detail-index>
    <!-- 主检撤销保留主检日期弹框提示 -->
    <revoke-index ref="revokPublicRef" @confirm="revokeConfirm"></revoke-index>
    <div style="position: fixed;top: 1px;left: 1px;z-index: 999;width: 500px;" ref="fixBox" class="ksjl" v-show="ksjlShow">
      <div class="drag-head" @mousedown.stop="dragMousedown">
        <span>科室详情</span>
        <span style="color: #2683eb;" @click="ksjlShow = false">收起</span>
      </div>
      <el-table class="ms-table" row-key="deptId" :data="allConcDetailListDetail" border stripe style="width: 500px" :header-cell-style="{ textAlign: 'center' }" :cell-style="cellStyle" :max-height="detailHeight">
        <el-table-column prop="fkByBhkitmId.bhkitmName" label="项目名称" width="80"></el-table-column>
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
            {{ scope.row.judgMode == 2 ? scope.row.stnd + ' ' + scope.row.unitMeasure : scope.row.stnd }}
          </template>
        </el-table-column>
        <template slot="empty">
          <empty-index v-if="allConcDetailListDetail.length === 0" style="height: 200px !important;" :type="2"></empty-index>
        </template>
      </el-table>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import ProposalIndex from '../components/proposal/Index.vue'
import BatchProgressPopupIndex from '../components/progress/Index.vue'
import BatchFailureIndex from '../components/failure/Index.vue'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import InfoDetailIndex from '@/views/statis/condition/components/InfoDetailIndex'
import Tool from './js/tool.js'
import RevokeIndex from '../components/revoke/Index'
import Shu from './components/Shu.vue'
import DragTop from './components/DragTop.vue'
import Draggable from './js/ms-drag-sort.js'
export default {
  name: 'InspectionPublicIndex',
  components: {
    ProposalIndex,
    BatchProgressPopupIndex,
    BatchFailureIndex,
    HistoryIndex,
    InfoDetailIndex,
    RevokeIndex,
    Shu,
    DragTop
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: 'c00b0092a068f47f',
      layoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tj', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'bc', disabled: true },
        { name: 'plhg', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'bctj', disabled: true },
        { name: 'jbpp', disabled: true }
      ],
      msFastreport: 'public' + this.$msSystem.uuid(),
      checkboxRef: 'checkboxTab_' + this.$msSystem.uuid(),
      historyPublic: 'historyPublic' + this.$msSystem.uuid(),
      codeEnum: CodeEnum,
      editingMark: false, // 判断前端人员主检查数据是否发生改变标记
      ifWatchMark: false, // 是否开启监听标记
      msFormBack: null, // 缓存数据
      ifEdit: false,
      ifDisabled: null,
      ifRefresh: false, // 是否需要重新主检
      deptSearchState: 1, // 1, 2, 4
      diseaseList: [], // 慢病
      filterSex: '', // 疾病性别过滤
      vaccinationList: [], // 疫苗
      msForm: {
        dgnId: null, // 主检信息ID
        ifErr: '', // 有无异常
        ifCdp: false, // 是否纳入慢性病患者健康管理
        ifReview: false, // 是否建议复查
        ifRefer: false, // 是否建议转诊
        ifQsmoke: false, // 是否控制戒烟
        ifQdrink: false, // 是否控制健康饮酒
        ifQeat: false, // 是否控制饮食
        ifQphy: false, // 是否需要锻炼
        ifWeight: false, // 是否需要减体重
        loseWeight: '', // 减体重
        ifVacc: false, // 是否建议接种疫苗
        vacc: '', // 接种疫苗
        ifOth: false, // 是否有其他
        oth: '', // 其他
        dgnexmitmpherrList: [],
        chronicList: [], // 慢病
        ifNormal: false, // 是否为正常
        dgnSicknesList: [], // 涉及疾病集合
        advice: '', //健康建议
        chkcsion: '', // 检查结果
        ifRhk: false, // 复检
        rhkDate: '', // 复检日期
        gwCombiIdList: [], // 复查项目rid
        // 不合格的项目组合
        noQualCombiCodeList: [],
        ifWaistline: false, // 是否控制腰围
        loseWaistline: '', // 减腰围
        sicknesLists: []
      },
      rules: {
        chkcsion: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入检查结果')
            },
            trigger: ['blur']
          }
        ],
        loseWaistline: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入减腰围腰围长度')
            },
            trigger: ['change', 'blur']
          }
        ],
        loseWeight: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '输入减重体重')
            },
            trigger: ['change', 'blur']
          }
        ],
        vacc: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '输入建议接种疫苗')
            },
            trigger: ['change', 'blur']
          }
        ],
        oth: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '输入其他备注')
            },
            trigger: ['change', 'blur']
          }
        ],
        advice: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入健康建议')
            },
            trigger: ['change', 'blur']
          }
        ],
        rhkDate: [{ required: true, validator: this.validateRhkDate, trigger: ['blur'] }],
        gwCombiIdList: [{ required: true, validator: this.validateBhkitmcombi, trigger: ['blur'] }]
      },
      personList: [],
      // 主检结论和处理建议常用语选择框
      proposalList: [],
      // 批量审核弹出框表单
      batchSubmitDialog: {
        visible: false,
        dialogType: 1,
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        dataSize: 0
      },
      errorList: [],
      errorShowTimer: null,
      bhkId: '',
      ifConnect: false,
      ifBatch: false,
      exportPdfList: [],
      selectRow: {},
      tabIndex: 0,
      dragTopHeight: 30,
      centerDragWidth: 500,
      ifShowRight: true,
      // 选中的疾病信息
      sickInfo: {},
      selectSicknes: {},
      // 选中疾病的index
      sickIndex: -1,
      sortable: null,
      isShow: false,
      allConcDetailList: [],
      ksjlShow: false,
      allConcDetailListDetail: [],
      detailHeight: '300px',
      qualifiedConclusion: '',
      startDatePicker: {
        disabledDate: time => {
          return new Date().getTime() > time.getTime()
        }
      },
      chkcsionBackup: ''
    }
  },
  watch: {
    tabIndex(newValue) {
      this.$nextTick(() => {
        if (newValue == 1) this.computedWidth(this.ifShowRight)
      })
    },
    msForm: {
      handler(v) {
        if (this.ifWatchMark) {
          // 比较缓存数据和当前数据是否有变化
          this.editingMark = !Tool.compareParameterConfig(this)
        }
        this.$nextTick(() => this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef']))
      },
      deep: true,
      immediate: true
    },
    'msForm.ifNormal'(newValue) {
      if (newValue) {
        this.msForm.ifCdp = false
        this.msForm.ifReview = false
        this.msForm.ifRefer = false
      }
    },
    'msForm.ifCdp'(newValue) {
      if (newValue) {
        this.msForm.ifNormal = false
      }
    },
    'msForm.ifReview'(newValue) {
      if (newValue) {
        this.msForm.ifNormal = false
      }
    },
    'msForm.ifRefer'(newValue) {
      if (newValue) {
        this.msForm.ifNormal = false
      }
    },

    'msForm.ifErr'(newValue) {
      if (newValue) {
        this.msForm.ifNormal = false
      }
    },
    // 减腰围
    'msForm.ifWaistline'(newValue) {
      if (!newValue) this.msForm.loseWaistline = ''
    },
    // 减体重
    'msForm.ifWeight'(newValue) {
      if (!newValue) this.msForm.loseWeight = ''
    },
    // 接种疫苗
    'msForm.ifVacc'(newValue) {
      if (!newValue) this.msForm.vacc = ''
      this.$nextTick(() => {
        this.$refs['vaccinationSelectRef'] && this.$refs['vaccinationSelectRef'].setDataList(this.vaccinationList)
      })
    },
    // 其他
    'msForm.ifOth'(newValue) {
      if (!newValue) this.msForm.oth = ''
    },
    ifShowRight: {
      handler(v) {
        this.computedWidth(v)
      }
    },
    isShow: {
      handler(v) {
        if (v) {
          this.dragTopHeight = 260
        } else {
          this.dragTopHeight = 30
        }
      }
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    },
    ifShowIcon() {
      return !this.ifShowRight ? 'iconfont icon_fr-DoubleLeft-L' : 'iconfont icon_fr-DoubleRight-L'
    },
    scrollbarHeight() {
      return 'height: calc(100% - 30px)'
    },
    getContent() {
      return this.msForm.rhkCombiCodeList?.map(item => item.bhkitmcombiName).join('、')
    }
  },
  mounted() {
    // 公卫主检建议模板
    Tool.getDgnrecpraList(this)
    // 获取疾病列表
    this.$msApiCache.currencyCacheValue(this, '/npe/getAllBasicSicknesList-0', false, CodeEnum.SICKNESSES.key, 'sicknesList', this.sicknesListSuccess)
    // 获取接种疫苗
    this.$nextTick(() => {
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_VACCINATION_TYPE.key, data => {
        this.vaccinationList = data
      })
      // 获取项目组合列表
      this.$msApiCache.currencyCacheValue(this, '/npe/getBhkitmAndChgitmList-1', true, CodeEnum.PROJECT_PORTFOLIO_CHARGE.key, 'bhkitmcombiList', data => {
        this.$refs.rhkitemcomplexRef && this.$refs.rhkitemcomplexRef.setLinearDataList(data)
      })
    })
    // 初始化合格的主检结论
    this.$msApiCache.parameterCacheValue(this, CodeEnum.QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
      this.qualifiedConclusion = parameterValue || ''
    })
    // tabs将要移除事件
    window['eventTabsWillRemove'] = this.eventExit

    if (window.innerWidth > 1600) {
      this.ifShowRight = true
    }

    // this.computedWidth(this.ifShowRight)

    // 初始化合格的主检结论
    this.$msApiCache.parameterCacheValue(this, CodeEnum.QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
      this.qualifiedConclusion = parameterValue || ''
    })

    this.$nextTick(() => {
      const clientRect = this.$refs.mhkadvBtn.$el.getBoundingClientRect()
      this.$refs.fixBox.style.top = clientRect.top + 20 + 'px'
      this.$refs.fixBox.style.left = clientRect.left + 20 + 'px'

      this.detailHeight = this.$refs.welfareIndex.clientHeight - 100 + 'px'
    })
  },
  methods: {
    eventActive(index) {
      this.tabIndex = index
    },
    updateSickness(item) {
      if (!item.advice) return this.$msSystem.message('请先输入健康建议', 'error')
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/updateBasicSicknes-1',
        {
          sicknesList: [
            {
              sicknesCode: item.sicknesCode,
              advice: item.advice
            }
          ]
        },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$msSystem.message('更新成功', 'success')
            this.$refs.sicknessIndex.eventShuaXin()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    changeFocus(row, index) {
      this.$set(row, 'ifFocus', !row.ifFocus)
    },
    // 科室结论格式
    filterOrganSummary(organSummary) {
      return organSummary.replaceAll('\n', '；')
    },
    // 有无异常
    changeRadio(flag) {
      if (this.ifDisabled || !this.ifEdit) return
      this.msForm.ifErr = flag
      if (!flag) {
        this.selectedDataList = []
        this.msForm.dgnexmitmpherrList.map(item => {
          item.ifChecked = false
        })
      }
      // if (flag) {
      //   this.msForm.ifErr = true
      // } else {
      //   Tool.comfirmChangeDeptResults(
      //     this,
      //     '选择合格将清除异常指标，请确认是否切换？',
      //     () => {
      //       this.msForm.ifErr = false
      //       this.msForm.dgnSicknesList = []
      //       this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
      //     },
      //     () => {
      //       this.msForm.ifErr = true
      //     }
      //   )
      // }
    },
    /**
     * 恢复检查结果
     */
    recoveryMhkadv() {
      if (this.msForm.chkcsion) {
        Tool.comfirmChangeDeptResults(this, '已填写检查结果，是否确定覆盖？', () => {
          this.msForm.chkcsion = this.chkcsionBackup
        })
      } else {
        this.msForm.chkcsion = this.chkcsionBackup
      }
      this.$refs.msForm.clearValidate(['chkcsion'])
    },

    /**
     * 合格
     */
    qualified() {
      if (this.msForm.chkcsion) {
        Tool.comfirmChangeDeptResults(this, '已填写检查结果，是否确定覆盖？', () => {
          this.msForm.chkcsion = this.qualifiedConclusion
        })
      } else {
        this.msForm.chkcsion = this.qualifiedConclusion
      }

      this.$refs.msForm.clearValidate(['chkcsion'])
    },
    eventMove(type) {
      if (!this.msForm.dgnSicknesList.length) return
      const index = this.msForm.dgnSicknesList.findIndex(it => it.sicknesCode == this.selectSicknes.sicknesCode)
      if (!type) {
        if (index == 0) return
        const currRow = this.msForm.dgnSicknesList.splice(index, 1)[0]
        this.msForm.dgnSicknesList.splice(index - 1, 0, currRow)
      } else {
        if (index == this.msForm.dgnSicknesList.length - 1) return
        const currRow = this.msForm.dgnSicknesList.splice(index, 1)[0]
        this.msForm.dgnSicknesList.splice(index + 1, 0, currRow)
      }
      this.sickIndex = this.msForm.dgnSicknesList.findIndex(it => it.sicknesCode == this.selectSicknes.sicknesCode)
      this.sickInfo = { ...this.msForm.dgnSicknesList[this.sickIndex] }
    },
    cellStyle({ row }) {
      if (!row.ifQualified && !row.ifMissItem) {
        return 'color:red !important'
      }
    },
    showDeptDetail(row) {
      this.$msSystem.get(
        this.api + '/npe/getBhkRecordFlwcntInfo-1',
        { deptId: row.deptId, bhkId: this.bhkId },
        true,
        true,
        data => {
          if (data.type == '00') {
            this.allConcDetailListDetail = data.flwcntConc.bhksubExpList
            this.ksjlShow = true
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
      const top = this.$refs.fixBox.style.top.slice(0, -2)
      const left = this.$refs.fixBox.style.left.slice(0, -2)
      document.onmousemove = event => {
        const mousemoveY = event.clientY
        const mousemoveX = event.clientX
        this.$refs.fixBox.style.top = Number(top) + (mousemoveY - mousedownY) + 'px'
        this.$refs.fixBox.style.left = Number(left) + (mousemoveX - mousedownX) + 'px'
      }
      document.onmouseup = () => {
        document.onmousemove = null
        document.onmouseup = null
      }
      event.stopPropagation()
      event.preventDefault()
    },
    //疾病选择确认
    eventSicknessConfirm() {
      const sicknesList = this.$refs.sicknessIndex.getCheckDataList()
      if (sicknesList.length == 0) {
        this.msForm.dgnSicknesList = []
        return
      }
      if (this.msForm.dgnSicknesList.length === 0) {
        this.msForm.dgnSicknesList = sicknesList
        this.initSortable()
        return
      }
      // 复用福利主检的接口
      this.$msSystem.postJson(
        this.api + '/npe/mergeComplexSicknesList-1',
        {
          dgnSicknesList: this.msForm.dgnSicknesList, // 只要item里面subSicknesList这个字段没有值就不会合并疾病
          chooseSicknesList: sicknesList
        },
        true,
        true,
        res => {
          if (res.type == '00') {
            this.msForm.dgnSicknesList = res.sickList || []
            this.$nextTick(() => {
              this.sortable.getRectList()
              this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList(res.chooseCodeList)
            })
          }
        }
      )
    },
    //删除异常指标
    deleteAbnormal(row) {
      const idx = this.msForm.dgnSicknesList.findIndex(it => it.sicknesCode == row.sicknesCode)
      this.msForm.dgnSicknesList.splice(idx, 1)
      if (this.sickIndex == idx) {
        if (this.msForm.dgnSicknesList.length > 0) this.tableRowClick(this.msForm.dgnSicknesList[0], 0)
      }
      this.$nextTick(() => {
        const codeArr = this.msForm.dgnSicknesList.map(sick => sick.sicknesCode)
        this.$refs.sicknessIndex.setEchoCheckDataCodeList(codeArr)
        this.sortable.getRectList()
      })
    },
    refreshUpdate() {
      if (this.msForm.dgnSicknesList.length > 0) {
        this.$nextTick(() => {
          const codeArr = this.msForm.dgnSicknesList.map(sick => sick.sicknesCode)
          this.$refs.sicknessIndex.setEchoCheckDataCodeList(codeArr)
        })
      }
    },
    tableCellStyle({ row }) {
      if (row.ifFollow) {
        return 'background:rgb(249,193,206) !important;'
      }
    },
    /**
     * 疾病行选中事件
     */
    tableRowClick(row, index) {
      this.sickInfo = { ...row }
      this.sickIndex = index
      this.selectSicknes = { ...row }
    },
    tableRowClassName({ row, rowIndex }) {
      if (row.sicknesCode == this.selectSicknes.sicknesCode) {
        return 'choose-row'
      }
    },
    midTableRowClick(row) {
      this.$nextTick(() => {
        setTimeout(() => {
          this.selectSicknes = { ...row }
          this.sickIndex = this.msForm.dgnSicknesList.findIndex(it => it.sicknesCode == this.selectSicknes.sicknesCode)
          const elet = document.querySelectorAll('.abnormal-box-item')[this.sickIndex] || {}
          const container = this.$refs.scrollContainer
          // 将滚动容器滚动到指定位置
          container.scrollTop = elet?.offsetTop ? elet?.offsetTop - 100 : 0 // 滚动到距离顶部 500px 的位置
          this.sickInfo = { ...this.msForm.dgnSicknesList[this.sickIndex] }
        }, 200)
      })
    },
    // 初始化拖拽
    initSortable() {
      // 异常指标项拖动
      if (this.sortable !== null) {
        this.sortable.destroy()
        this.sortable = null
      }
      this.$nextTick(() => {
        this.sortable = new Draggable({
          element: document.querySelector('.draggable3 .el-table__body-wrapper tbody'),
          targetElement: 'el-table__row',
          onEnd: (newIndex, oldIndex) => {
            this.$nextTick(() => {
              this.msForm.dgnSicknesList.splice(newIndex, 0, this.msForm.dgnSicknesList.splice(oldIndex, 1)[0])
              this.sickIndex = this.msForm.dgnSicknesList.findIndex(it => it.sicknesCode == this.selectSicknes.sicknesCode)
              this.sickInfo = { ...this.msForm.dgnSicknesList[this.sickIndex] }
            })
          }
        })
      })
    },
    eventShowAdvice(type) {
      this.isShow = type
    },
    // 滚动事件
    scrollEvent() {
      this.sortable.getRectList()
    },
    computedWidth(v) {
      const allWidth = this.$refs.welfareIndex.offsetWidth
      const leftShuWidth = this.$refs.leftShu.dragHorizontalContentWidth
      if (v) {
        this.centerDragWidth = allWidth - leftShuWidth - 350
      } else {
        this.centerDragWidth = allWidth - leftShuWidth - 30
      }
      console.log(1, allWidth, leftShuWidth, this.centerDragWidth)
      this.$refs.centerShu && this.$refs.centerShu.setWidth(this.centerDragWidth)
    },
    /**
     * 恢复异常有疾病
     */
    recoverySicknes() {
      if (this.sickIndex === -1) return
      if (this.msForm.dgnSicknesList.length > 0) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('已填写异常指标解读，是否确定覆盖？', '信息提示', {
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
            this.msForm.dgnSicknesList[this.sickIndex].advice = this.msForm.dgnSicknesList[this.sickIndex].basicAdvice
          })
      }
    },
    /**
     * 确定勾选复检按钮
     */
    checkIfRhkBtn() {
      if (this.msForm.ifRhk) {
        this.$nextTick(() => {
          this.msForm.rhkDate = new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000)
          this.$refs.rhkitemcomplexRef && this.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList(this.msForm.noQualCombiCodeList)
          this.changeRhkItems()
          this.$refs['msForm'].clearValidate()
        })
      } else {
        this.msForm.gwCombiIdList = []
        this.$nextTick(() => {
          this.$refs.rhkitemcomplexRef && this.$refs.rhkitemcomplexRef.setEchoCheckDataCodeList([])
          this.$refs['msForm'].clearValidate()
        })
        this.msForm.rhkDate = ''
      }
    },
    /**
     * 确定选中体检项目
     */
    changeRhkItems() {
      const res = this.$refs.rhkitemcomplexRef.getCheckDataList()
      this.msForm.gwCombiIdList = res.length > 0 ? res.map(item => item.rid) : []
      this.$refs['msForm'].clearValidate('gwCombiIdList')
    },
    /**
     * 验证复检日期
     */
    validateRhkDate: function(rules, value, callback) {
      if (!value && this.msForm.ifRhk) {
        return callback(new Error('复检日期不能为空'))
      }
      return callback()
    },
    /**
     * 验证复检项目
     */
    validateBhkitmcombi: function(rules, value, callback) {
      if ((!this.msForm.gwCombiIdList || this.msForm.gwCombiIdList.length === 0) && this.msForm.ifRhk) {
        return callback(new Error('复检项目不能为空'))
      }
      return callback()
    },
    // 疾病匹配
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
            const list = data.deptSickList || []
            if (list && list.length > 0) {
              this.msForm.ifErr = true
              this.msForm.dgnSicknesList = list
              this.$nextTick(() => {
                this.$refs.sicknessIndex.setEchoCheckDataCodeList(this.msForm.dgnSicknesList.map(item => item.sicknesCode))
              })
            } else {
              this.msForm.ifErr = false
              this.$nextTick(() => {
                this.$refs.sicknessIndex.setEchoCheckDataCodeList([])
              })
            }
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
    changeLock(dgnLock, comTag) {
      this.changeButtonDisabled(comTag, dgnLock)
    },
    eventQueryDetail() {
      this.$refs.infoDetailRef.dialogVisible = true
    },
    // 主检结束生成pdf上传
    async callbackCommit(operate, reportName, uploadUrl) {
      Tool.uploadPdfFile(this, uploadUrl)
    },
    // 判断服务是否连接成功
    connect(connect) {
      if (connect && !this.ifConnect && !this.ifBatch) return this.saveAction(true)
      if (connect && !this.ifConnect && this.ifBatch) return Tool.batchSubmitAction(this)
    },
    // 查询
    eventSearch() {
      setTimeout(() => {
        this.$refs.deptSearchIndex && this.$refs.deptSearchIndex.getListByTab()
      })
    },
    // 疾病选择
    sicknesListSuccess(sicknesList) {
      this.diseaseList = sicknesList.filter(e => e.ifChronic)
      this.sicknesLists = sicknesList
    },
    // 获取接种疫苗
    vaccinationChange() {
      this.msForm.vacc = this.$refs['vaccinationSelectRef'].getInput()
    },
    // 刷新
    refresh() {
      this.msForm.comTag = CodeEnum.DGN_DZJ.key
      // 操作栏按钮处理
      Tool.actionButtonDisabled(this, CodeEnum.DGN_DZJ.key)
      // 刷新左侧列表数据
      Tool.refreshLeftList(this)
    },

    // 切换人员事件
    changeBhkPerson(row, index, ifBhkCodeSearch) {
      // 性别
      this.filterSex = row && row.sex === CodeEnum.CODE_SEX_MAN.key ? CodeEnum.CODE_SEX_WOMAN.key : row && row.sex === CodeEnum.CODE_SEX_WOMAN.key ? CodeEnum.CODE_SEX_MAN.key : ''
      this.ifWatchMark = false
      Tool.getBhkPerson(this, JSON.parse(JSON.stringify(row)))
    },
    // 提交
    submit() {
      this.$refs['msForm'].validate(valid => {
        if (valid) {
          this.ifConnect = false
          this.ifBatch = false
          this.saveAction(true)
          // this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
        }
      })
    },
    // 保存
    saveAction(flag) {
      Tool.addPublicTest(this, flag)
    },
    // 批量合格
    batchSubmit() {
      if (this.routerLoading) return
      this.ifConnect = false
      this.ifBatch = true
      Tool.batchSubmitAction(this)
      // this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
    },
    // 撤销（批量）
    batchUndos() {
      if (this.routerLoading) return
      this.$refs.revokPublicRef.setShow()
    },
    revokeConfirm(type) {
      Tool.batchUndoPublic(this, type)
    },
    async batchUndo(type) {
      try {
        const data = await Tool.undoPublic(this, type)
        this.batchSubmitDialog.successSize++
        if (this.batchSubmitDialog.finishSize >= this.batchSubmitDialog.dataSize - 1) {
          this.$msSystem.message(`${data.mess}`, 'success')
        }
      } catch (err) {
        const obj = this.personList[this.batchSubmitDialog.finishSize]
        this.errorList.push({ bhkCode: obj.bhkCode, personName: obj.personName, failureReason: err })
      }
      if (this.batchSubmitDialog.finishSize >= this.batchSubmitDialog.dataSize - 1) {
        if (this.batchSubmitDialog.finishSize === this.batchSubmitDialog.dataSize - 1 && this.batchSubmitDialog.dataSize === this.batchSubmitDialog.successSize) {
          this.batchSubmitDialog.finishSize = this.batchSubmitDialog.dataSize
        }
        // 错误弹框
        if (this.errorList.length > 0) {
          this.setClearTimer()
          this.errorShowTimer = setTimeout(() => {
            this.$refs.progressPopubIndex && this.$refs.progressPopubIndex.closeBatchSubmitDialog()
            this.$refs.batchFailue && this.$refs.batchFailue.setShow(this.errorList)
          }, 0)
        }
        return
      }
      this.batchSubmitDialog.finishSize++
      this.batchUndo(type)
    },
    // 改变工具栏按钮禁用状态
    changeButtonDisabled(comTag, dgnLock) {
      // 被锁定的 所有的按钮可以不能点击
      Tool.actionButtonDisabled(this, comTag, dgnLock)
    },
    // 选择处理建议
    selectAdvice() {
      this.$refs.proposalIndex && this.$refs.proposalIndex.setShowDialog(this.proposalList)
    },
    // 常用建议语句选择
    comfirmWords(multipleSelection) {
      // 获取选择的建议语句
      Tool.selectPublicAdviceWords(this, multipleSelection)
    },
    // 多选
    multipleChoice(rowList, index) {
      this.deptSearchState = ~~index
      this.personList = rowList
      // 批量撤销、合格
      Tool.actionBtnPl(this)
    },
    // 关闭批量合格弹出框
    closeBatchSubmitDialog() {
      this.batchSubmitDialog.visible = false
      this.refresh()
    },
    // 问诊、顶部历史记录弹框
    historyBar(data) {
      if (!this.msForm.empId) return
      this.$refs[this.historyPublic] && this.$refs[this.historyPublic].setShow(data, this.msForm.empId)
    },
    // 退出
    eventExit() {
      if (this.editingMark) {
        Tool.comfirmChangeDeptResults(this, '请确认是否退出？', () => {
          this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
        })
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    // 清除定时器
    setClearTimer() {
      if (this.errorShowTimer === null) return
      clearTimeout(this.errorShowTimer)
      this.errorShowTimer = null
    }
  },
  beforeDestroy() {
    // 销毁时候释放
    this.setClearTimer()
    // 清空数组
    this.diseaseList && this.diseaseList.splice(0, this.diseaseList.length)
    this.personList && this.personList.splice(0, this.personList.length)
    this.proposalList && this.proposalList.splice(0, this.proposalList.length)
    this.errorList && this.errorList.splice(0, this.errorList.length)
    this.msForm.dgnexmitmpherrList && this.msForm.dgnexmitmpherrList.splice(0, this.msForm.dgnexmitmpherrList.length)
    this.msForm.dgnSicknesList && this.msForm.dgnSicknesList.splice(0, this.msForm.dgnSicknesList.length)
    this.msForm.chronicList && this.msForm.chronicList.splice(0, this.msForm.chronicList.length)
  }
}
</script>

<style lang="less">
.inspection-public-index {
  height: 100%;
  background: var(--pageBackGroundColor);
  .content-right {
    display: block;
    width: 100%;
    height: 100%;
  }
  .ms-form {
    width: 100%;
    height: 100%;
    overflow: auto;
    border-left: 1px solid #c6cfde;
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
      &-select {
        content: url('../../../assets/images/inspection/select.svg');
      }
    }
    .ms-subtitle-textarea {
      padding: 13px 13px 5px;
      .el-form-item {
        width: 100%;
      }
    }
    .ms-button-text-28 {
      font-size: 12px !important;
      color: #2683eb !important;
      &.is-disabled {
        color: #c0c4cc !important;
      }
    }
  }
  &-health {
    display: -webkit-box;
    overflow-y: auto;
    border-top: 1px solid rgba(198, 207, 222, 1);
    &-title {
      display: inline-block;
      padding: 8px 16px;
      font-size: 12px;
      font-weight: 400;
      color: rgba(34, 84, 140, 1) !important;
      &:first-of-type {
        width: 104px;
        text-align: center;
      }
    }
    &-item {
      padding: 2px 12px;
      border-left: 1px solid rgba(198, 207, 222, 1);
    }
    &-nonborder {
      border-right: none;
      border-left: none;
    }
  }
  &-bottom {
    border-bottom: 1px solid rgba(198, 207, 222, 1);
  }
  .public-right-content {
    display: flex;
    width: 100%;
    height: 100%;
  }
  .welfare-index-center {
    display: flex;
    flex-direction: column;
    height: 100%;
    .table-box {
      display: flex;
      flex: 1;
      flex-direction: column;
      line-height: normal;
      border-top: 1px solid #c6cfde;
      border-right: 1px solid #c6cfde;
      border-bottom: 1px solid #c6cfde;
      .choose-row {
        .el-table__cell {
          background-color: rgb(255 212 121) !important;
        }
      }
    }
    .ms-anomaly-index {
      box-sizing: border-box;
      display: none;
      height: 0;
      // padding: 9px 11px;
      overflow: auto;
      .ms-anomaly-title {
        width: 100%;
        margin-bottom: 7px;
        font-size: 12px;
        color: rgba(34, 84, 140, 1);
      }
      .ms-anomaly-text {
        width: 100%;
        margin-bottom: 7px;
        font-size: 12px;
        color: rgba(32, 41, 55, 1);
      }
      &._isshow {
        display: block;
        height: auto !important;
      }
    }
    .ms-headline-iconfont {
      display: flex;
      justify-content: center;
      width: 40px;
      height: 28px;
      color: #76859f;
      text-align: center;
      cursor: pointer;
    }
  }
  .welfare-index-right {
    display: flex;
    flex: 1;
    flex-direction: column;
    height: 100%;
    .subtitle {
      height: 30px;
      padding-left: 12px;
      line-height: 30px;
      color: rgb(91, 100, 144);
      background: rgb(222, 230, 238);
    }
    .abnormal-box {
      flex: 1;
      height: 0;
      overflow: auto;
      &-item {
        background: #fff;
        &-top {
          display: flex;
          justify-content: space-between;
          height: 30px;
          padding: 0 13px;
          border-bottom: 1px solid #c6cfde;
          > div {
            line-height: 30px;
          }
          &-cont {
            display: flex;
            flex: 1;
            align-items: center;
            justify-content: space-between;
            width: 0;
            > div {
              flex: 1;
              width: 0;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }
        }
        &-text {
          padding: 5px 13px 0;
          // border-bottom: 1px solid #c6cfde;
        }
        &-bottom {
          display: flex;
          .tag {
            width: 70px;
            height: 20px;
            margin: 0 8px 8px;
            font-size: 12px;
            line-height: 20px;
            text-align: center;
            cursor: pointer;
            border-radius: 2px;
          }

          border-bottom: 1px solid #c6cfde;
        }
        &._active {
          background: #ffd479;
        }
      }
    }
  }
  .welfare-index-lefthide {
    position: relative !important;
    display: flex;
    flex-direction: column;
    width: 24px;
    height: 100%;
    background: #f2f7f9 !important;
    border-left: 1px solid #c6cfde;
  }
  .welfare-index-lefthide-btnbox {
    display: flex !important;
    align-items: center;
    justify-content: center;
    width: 100% !important;
    height: 30px !important;
    color: #22548c !important;
    cursor: pointer !important;
  }
  .welfare-index-lefthide-textbox {
    display: flex !important;
    flex: 1 !important;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 0 !important;
    font-size: 12px !important;
    color: #22548c !important;
    text-align: center;
  }
  .left-btnbox {
    position: absolute;
    right: 10px;
    color: #76859f;
    cursor: pointer;
  }
  .advice-headline {
    align-items: center !important;
    line-height: normal !important;
  }
  .ksjl {
    font-size: 12px;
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
  .movebtn {
    height: 20px !important;
    > :first-child {
      color: #000 !important;
    }
  }
  .welfare-rhk-line {
    padding: 12px 12px 0;
  }
}
.inspection-rmk-line {
  display: flex;
  padding: 5px;
  font-size: 12px;
  color: #004bc7;
  user-select: none;
  background: #fff4f4;
  border-bottom: 1px #c6cfde solid;
  &-icon {
    width: 16px;
    height: 16px;
    margin-right: 6px;
    margin-left: 10px;
    content: url('../../../assets/images/inspection/img_danger.png');
  }
}
</style>
<style lang="less"></style>
