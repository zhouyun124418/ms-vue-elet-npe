<template>
  <div style="height: 100%;">
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit" @connect="connect"></ms-fastreport>
    <!--批量合格进度弹出框-->
    <batch-progress-popup-index :progresspopup="batchSubmitDialog" @close="closeBatchSubmitDialog"></batch-progress-popup-index>
    <div class="occ-right-main" v-show="inspectionOccuForm.dgnId">
      <div class="inspection-rmk-line" style="background: #fff4f4;" v-if="(inspectionOccuForm.exveRmk && (codeEnum.DGN_ZJTH.key === inspectionOccuForm.comTag || codeEnum.DGN_DZJ.key === inspectionOccuForm.comTag) && !isReivew) || codeEnum.DGN_FIRST_ZJTH.key === inspectionOccuForm.comTag">
        <div class="inspection-rmk-line-icon1"></div>
        <div style="color:#e75d55">{{ '退回原因：' + inspectionOccuForm.exveRmk }}</div>
      </div>
      <div class="inspection-rmk-line" v-if="(jointPopoverForm.jointDoctorMessShow && !isReivew && zyzjDocIsEnable) || (needDocMessage && isReivew && zyzjReviewDocIsEnable && inspectionOccuForm.comTag != 4)">
        <div class="inspection-rmk-line-icon"></div>
        <div>该人员接触危害因素超出资质范围，请选择联合主检{{ isReivew ? '审核' : '' }}医生</div>
      </div>
      <el-form style="flex:1; height: 0;" class="ms-form ms-form-zj" key="msForm" :rules="inspectionOccuFormRules" ref="workStateForm" :model="workStateForm" label-position="right" submit.native.prevent label-width="150">
        <div style="display: flex;width: 100%; height: 100%;">
          <Shu :innerWidth="400" :innerMinWidth="330" :innerMaxWidth="900" ref="leftShu" widthKey="WelfareLeft">
            <div class="welfare-index-left">
              <div class="person-info-box" v-show="false">
                <div style="margin-bottom: 5px;">
                  <span class="name">{{ selectRow.personName }}</span>
                  <i :class="sexClass"></i>
                  <span>
                    {{ !selectRow.age ? '' : selectRow.age + '岁' }}
                  </span>
                </div>
                <div>{{ selectRow.perCrptName }}</div>
              </div>
              <ms-headline title="检查结果" slotLayout="left">
                <div class="ms-subtitle-button">
                  <el-button type="text" :disabled="btnDisabled" @click="recoveryResult">
                    <i class="ms-subtitle-button-recovery" />
                    恢复
                  </el-button>
                  <el-divider direction="vertical"></el-divider>
                  <el-button type="text" :disabled="btnDisabled" @click="qualifiedResult">
                    <i class="ms-subtitle-button-qualified" />
                    合格
                  </el-button>
                  <el-divider direction="vertical"></el-divider>
                  <el-button type="text" :disabled="btnDisabled" @click="recode">
                    <i class="ms-subtitle-button-cxbm" />
                    重新编码
                  </el-button>
                </div>
              </ms-headline>
              <div class="ms-subtitle-textarea">
                <el-form-item prop="chkcsion" :rules="inspectionOccuFormRules.chkcsion">
                  <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :disabled="btnDisabled" :autosize="{ minRows: 4, maxRows: 22 }" v-model="inspectionOccuForm.chkcsion" placeholder=""></el-input>
                </el-form-item>
              </div>
              <!-- 健康建议 v-if="ifHasAdvice"-->
              <el-divider class="ms-divider" v-if="ifHasAdvice"></el-divider>
              <ms-headline title="健康建议" slotLayout="left" v-if="ifHasAdvice">
                <div class="ms-subtitle-button">
                  <el-button type="text" @click="selectAdvice(codeEnum.PE_WELFARE)" :disabled="btnDisabled">
                    <i class="ms-subtitle-button-select" />
                    选择
                  </el-button>
                </div>
              </ms-headline>
              <!-- v-if="ifHasAdvice" -->
              <div class="ms-subtitle-healthtextarea" v-if="ifHasAdvice">
                <el-form-item>
                  <el-input ref="mhkadvTextOne" class="ms-textarea" style="width: 100%!important;" :autosize="{ minRows: 7 }" type="textarea" :disabled="btnDisabled" v-model="inspectionOccuForm.advice" placeholder=""></el-input>
                </el-form-item>
              </div>
            </div>
            <consultation-occu-index :person="bhkPeTypeData" :btnDisabled="btnDisabled" :isReivew="isReivew"></consultation-occu-index>
          </Shu>
          <div class="scrollbarRef" style="flex: 1;width:100%;height:100%;overflow-y: hidden;">
            <div class="ms-subtitle-tab" style="height: 100%">
              <ms-headline title="主检结论">
                <div class="joint-doctor">
                  <span class="lable">主检{{ isReivew ? '审核' : '' }}医生：</span>
                  <span class="value">{{ isReivew ? inspectionOccuForm.exveDoctor : inspectionOccuForm.examDoctor }}</span>
                  <el-divider direction="vertical"></el-divider>
                  <el-tooltip class="item" :content="jointDoctorName" placement="bottom">
                    <div class="more-doctor">{{ jointDoctorName }}</div>
                  </el-tooltip>
                  <div :class="['person-card', showPersonCard ? 'person-card-active' : '']" @click="showPersonCard = !showPersonCard">
                    <img src="@/assets/ico/ic_duqushenfenzheng.svg" />
                    人员档案
                  </div>
                  <div class="joint-doctor-popover" style="position: relative;">
                    <div style="" v-if="jointPopoverForm.popoverVisible" class="chooseDoc">
                      <div class="joint-doctor-popover-main">
                        <el-input class="ms-input ms-input-append-button" @keyup.enter.native="searchDoctorByKey" style="width: 449px!important;margin: 11px 12px" v-model.trim="jointPopoverForm.searchInput" placeholder="关键词检索" clearable>
                          <el-button slot="append" icon="el-icon-search" @click="searchDoctorByKey"></el-button>
                        </el-input>
                        <el-table class="ms-table" style="width: 100%;" height="300px" row-key="rid" :data="jointPopoverForm.doctorShowList" border stripe>
                          <el-table-column prop="" width="53" label="选择" align="center" :resizable="false">
                            <template slot-scope="scope">
                              <el-checkbox v-model="scope.row.checked"></el-checkbox>
                            </template>
                          </el-table-column>
                          <el-table-column prop="examDoctor" width="138" label="医生人员姓名" header-align="center" :resizable="false" align="left"></el-table-column>
                          <el-table-column prop="hazardCodes" :formatter="hazardFormatter" label="主检资质" header-align="center" align="left">
                            <template slot-scope="scope">
                              <el-tooltip :content="hazardFormatter(scope.row.hazardNames)" placement="top">
                                <div class="showOverTooltip">{{ hazardFormatter(scope.row.hazardNames) }}</div>
                              </el-tooltip>
                            </template>
                          </el-table-column>
                          <template slot="empty">
                            <empty-index v-if="jointPopoverForm.doctorShowList.length === 0" style="height: 280px !important;" :type="2"></empty-index>
                          </template>
                        </el-table>
                      </div>
                      <div class="joint-doctor-popover-bottom">
                        <el-button class="ms-button ms-button-secondary-28" @click="jointPopoverForm.popoverVisible = false">取消</el-button>
                        <el-button class="ms-button ms-button-primary-28" type="primary" @click="saveJointDoctor">
                          确认
                        </el-button>
                      </div>
                    </div>
                    <!-- && () -->
                    <el-button v-if="addDocBtnIsEnable" :disabled="btnDisabled2" slot="reference" style="margin: 2px 0 0 6px; background: none !important;border: none !important;" @click="openJointPopover" class="ms-button ms-button-text-icon-28">
                      <i class="joint-doctor-popover-button-add" />
                      <span style="color:rgba(0, 0, 0, 1);">添加</span>
                      <i class="joint-doctor-popover-button-down" />
                    </el-button>
                  </div>
                </div>
              </ms-headline>
              <ms-tab-more ref="msTabMore" :contentList="zyTabList" @eventActive="tabEventActive" :active="zyActive" v-if="inspectionOccuForm.dgnId"></ms-tab-more>
              <div style="width: 100%;height: calc(100% - 60px);overflow-y: auto;" v-show="!isShowHealthAdvice">
                <div class="assist-inspection-main" v-if="ifOpenZnDgn && ((assistInspectList.length > 0 && inspectionOccuForm.ifEdit) || (isReivew && isReviewDisabled && assistInspectList.length > 0 && inspectionOccuForm.comTag != 6 && inspectionOccuForm.comTag != 5 && inspectionOccuForm.comTag != 4))">
                  <div class="assist-inspection-line" v-for="(item, index) in assistInspectList" :key="index">
                    <el-row type="flex" class="assist-inspection-item" justify="space-between">
                      <el-col :span="22" class="assist-inspection-item-left">
                        <div class="inspection-tips" :style="item.dgnadvInfo.mhkadvTypeStyle">
                          {{ item.dgnadvInfo.mhkadvTypeName }}
                        </div>
                        <div class="inspection-text">
                          <template v-if="codeEnum.BASIC_CONCLUSION_OTHER.key !== item.dgnadvInfo.mhkadvType && inspectionOccuForm.peType === codeEnum.PE_PROFESSIONAL.key">
                            [
                            <span>&nbsp;{{ item.badrsnName }}&nbsp;</span>
                            ]
                            <img src="@/assets/images/inspection/right_arrow.svg" width="12" height="13" />
                          </template>
                          <template v-if="!item.dgnadvInfo.ifRhk && codeEnum.BASIC_CONCLUSION_ZYB.key === item.dgnadvInfo.mhkadvType">
                            [&nbsp;{{ item.occDiseasesName }}&nbsp;]，相关指标：[
                            <span>{{ item.bhkcombiNames }}</span>
                            ]&nbsp;结果异常，
                          </template>
                          <template v-else-if="!item.dgnadvInfo.ifRhk && (codeEnum.BASIC_CONCLUSION_JJZ.key === item.dgnadvInfo.mhkadvType || codeEnum.BASIC_CONCLUSION_BYCS.key === item.dgnadvInfo.mhkadvType)">
                            [&nbsp;{{ item.tabooSymptomsName }}&nbsp;]，相关指标：[&nbsp;
                            <span>{{ item.bhkcombiNames }}</span>
                            &nbsp;]&nbsp;结果异常，
                          </template>
                          <template v-else-if="!item.dgnadvInfo.ifRhk && codeEnum.BASIC_CONCLUSION_OTHER.key === item.dgnadvInfo.mhkadvType">
                            检出其他疾病：[
                            <span>&nbsp;{{ item.sickNames }}&nbsp;</span>
                            ]，
                          </template>
                          <template v-else-if="item.dgnadvInfo.ifRhk || codeEnum.BASIC_CONCLUSION_XZCS.key === item.dgnadvInfo.mhkadvType">
                            相关指标：[
                            <span>&nbsp;{{ item.bhkcombiNames }}&nbsp;</span>
                            ]&nbsp;结果异常，
                          </template>
                          <template v-if="codeEnum.BASIC_CONCLUSION_XZCS.key === item.dgnadvInfo.mhkadvType">
                            限制条件：[
                            <span>&nbsp;{{ item.contemNames }}&nbsp;</span>
                            ]，
                          </template>
                          <template v-if="codeEnum.BASIC_CONCLUSION_WJYC.key === item.dgnadvInfo.mhkadvType">
                            建议动态观察，按职业健康监护相关要求定期检查，
                          </template>
                          <template v-if="codeEnum.BASIC_CONCLUSION_KCS.key === item.dgnadvInfo.mhkadvType || codeEnum.BASIC_CONCLUSION_KYLG.key === item.dgnadvInfo.mhkadvType">
                            建议做好放射危害因素的个人防护，按照规范要求定期进行放射健康检查，
                          </template>
                          建议[
                          <span>&nbsp;{{ item.dgnadvInfo.dgnadvabb }}&nbsp;</span>
                          ]
                        </div>
                      </el-col>
                      <el-col :span="2" class="assist-inspection-item-right">
                        <div class="assist-inspection-item-add" v-if="(inspectionOccuForm.ifEdit && !isReivew) || (isReivew && isReviewDisabled)" @click="beforeAddInspectionAdv(item, index)">
                          <i class="assist-inspection-item-btn" />
                          添加
                        </div>
                      </el-col>
                    </el-row>
                  </div>
                </div>
                <div :style="assistInspectList.length > 0 && inspectionOccuForm.ifEdit ? '' : 'margin-top: -1px'">
                  <ms-subtitle title="职业主检处理" v-if="inspectionOccuForm.peType === codeEnum.PE_PROFESSIONAL.key">
                    <el-button type="text" class="ms-button ms-button-text-icon-28 ms-subtitle-tab-button" icon="el-icon-refresh" @click="initAssistInspection" v-if="ifOpenZnDgn && ((inspectionOccuForm.ifEdit && !isReivew) || (isReivew && isReviewDisabled && inspectionOccuForm.comTag != 6 && inspectionOccuForm.comTag != 5 && inspectionOccuForm.comTag != 4))">
                      刷新
                    </el-button>
                  </ms-subtitle>
                  <ms-subtitle title="放射主检处理" v-if="inspectionOccuForm.peType === codeEnum.PE_RADIATION.key">
                    <el-button type="text" class="ms-button ms-button-text-icon-28 ms-subtitle-tab-button" icon="el-icon-refresh" @click="initAssistInspection" v-if="ifOpenZnDgn && ((inspectionOccuForm.ifEdit && !isReivew) || (isReivew && isReviewDisabled && inspectionOccuForm.comTag != 6 && inspectionOccuForm.comTag != 5 && inspectionOccuForm.comTag != 4))">
                      刷新
                    </el-button>
                  </ms-subtitle>
                  <div v-if="workStateForm.prfraysrtStr && inspectionOccuForm.peType === codeEnum.PE_RADIATION.key" class="shine-type">照射种类：{{ workStateForm.prfraysrtStr }}（{{ workStateForm.wrkstaName }}）</div>
                  <div class="ms-subtitle-tab-main">
                    <div class="draggable3" v-if="inspectionOccuForm.dgnId">
                      <el-table class="ms-table" style="width: 100%;" :data="workStateForm.dgnmhkadvList" border stripe>
                        <el-table-column v-if="inspectionOccuForm.peType === codeEnum.PE_PROFESSIONAL.key" prop="deptName" width="80" label="操作" header-align="center" :resizable="false" align="left">
                          <template slot-scope="scope">
                            <el-button class="ms-button ms-button-sign-plus-20" @click="addHazardRow(scope.$index)" icon="el-icon-circle-plus-outline" :disabled="((!inspectionOccuForm.ifEdit || scope.row.addAdviceDisabled) && !isReivew) || (isReivew && !isReviewDisabled) || (isReivew && inspectionOccuForm.comTag == 6) || (isReivew && inspectionOccuForm.comTag == 5) || (isReivew && inspectionOccuForm.comTag == 4)"></el-button>
                            <el-button :disabled="workStateForm.dgnmhkadvList.length === 1 || (!inspectionOccuForm.ifEdit && !isReivew) || (isReivew && !isReviewDisabled) || (isReivew && inspectionOccuForm.comTag == 6) || (isReivew && inspectionOccuForm.comTag == 5) || (isReivew && inspectionOccuForm.comTag == 4)" class="ms-button ms-button-sign-remove-20" icon="el-icon-remove-outline" @click="deleteHazardRow(scope.$index)"></el-button>
                          </template>
                        </el-table-column>
                        <el-table-column prop="" min-width="250" label="处理建议" header-align="center" align="left">
                          <template slot-scope="scope">
                            <div style="display: flex;flex-wrap: wrap;">
                              <!-- 处理建议 -->
                              <div style="width: 50%;padding: 5px 0">
                                <el-form-item :prop="'dgnmhkadvList.' + scope.$index + '.dgnadvCode'" :rules="inspectionOccuFormRules.dgnadvCode" style="width: 100%" label="处理建议：">
                                  <el-select class="ms-select select-more" popper-class="ms-select-popper ms-custom-select" v-model="scope.row.dgnadvCode" :disabled="btnDisabled" @change="changeMhkadv($event, scope.row, scope.$index)" @visible-change="initMhkadvSelectValue($event, scope.row, scope.$index)" placeholder="请选择" clearable>
                                    <el-option v-for="item in scope.row.mhkadvTypeList" :key="item.dgnadvCode" :label="item.dgnadvabb" :value="item.dgnadvCode">
                                      <div class="dgnadv-line-div">
                                        <div>
                                          <div>{{ item.dgnadvabb }}</div>
                                          <div class="mhkadv-type-style" :style="item.mhkadvTypeStyle">
                                            {{ item.mhkadvTypeName }}
                                          </div>
                                        </div>
                                        <div :title="item.dgnadvfull">
                                          {{ item.dgnadvfull }}
                                        </div>
                                      </div>
                                    </el-option>
                                  </el-select>
                                </el-form-item>
                              </div>
                              <!-- 危害因素 -->
                              <div style="width: 50%;padding: 5px 0" v-if="inspectionOccuForm.peType === codeEnum.PE_PROFESSIONAL.key">
                                <el-form-item
                                  style="width: 100%;"
                                  label="危害因素："
                                  :prop="'dgnmhkadvList.' + scope.$index + '.hazardCodes'"
                                  :rules="[
                                    {
                                      validator: (rule, value, callback) => {
                                        validateHazard(rule, value, callback, scope.row)
                                      },
                                      trigger: ['change', 'blur']
                                    }
                                  ]"
                                >
                                  <multiple-select-index :ref="'hazardCodesRef' + scope.$index" class="multiple-select" :value="scope.row.hazardCodes" :all-check="true" :default-props="{ lable: 'badrsnName', value: 'hazards' }" :disabled="btnDisabled" :mult-data-list="scope.row.hazardSelectList" placeholder="请选择危害因素" @change="changeHazardValue($event, scope.row, scope.$index)" @showPopover="initHazardSelect(true, scope.row, scope.$index, function() {})"></multiple-select-index>
                                </el-form-item>
                              </div>
                              <!-- 未检项目(是职业主检并且选中“不予评价”时展示) -->
                              <div style="width: 50%;padding: 5px 0" v-if="inspectionOccuForm.peType === codeEnum.PE_PROFESSIONAL.key && scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_N0NOEVA.key">
                                <el-form-item
                                  style="width: 100%;"
                                  label="未检项目："
                                  :prop="'dgnmhkadvList.' + scope.$index + '.noInspectedCodes'"
                                  :rules="[
                                    {
                                      validator: (rule, value, callback) => {
                                        validateNoInspected(rule, value, callback, scope.row)
                                      },
                                      trigger: ['change', 'blur']
                                    }
                                  ]"
                                >
                                  <multiple-select-index :ref="'noInspectedCodesRef' + scope.$index" class="multiple-select" :value="scope.row.noInspectedCodes" :all-check="true" :default-props="{ lable: 'bhkitmcombiName', value: 'bhkitmcombiCode' }" :disabled="btnDisabled" :mult-data-list="scope.row.noInspectedSelectList" placeholder="请选择未检项目" @change="changeNoInspectedValue($event, scope.row, scope.$index)"></multiple-select-index>
                                </el-form-item>
                              </div>
                              <!-- 异常项目 -->
                              <div style="width: 50%;padding: 5px 0" v-if="!(!scope.row.mhkadvType || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_WJYC.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_N0NOEVA.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_FSNOEVA.key)">
                                <el-form-item
                                  style="width: 100%;"
                                  label="异常项目："
                                  :prop="'dgnmhkadvList.' + scope.$index + '.abnormalItem'"
                                  :rules="[
                                    {
                                      validator: (rule, value, callback) => {
                                        validateItem(rule, value, callback, scope.row)
                                      },
                                      trigger: ['change', 'blur']
                                    }
                                  ]"
                                >
                                  <multiple-select-index :ref="'abnormalItemRef' + scope.$index" class="multiple-select" :value="scope.row.abnormalItem" :all-check="true" :default-props="{ lable: 'bhkitmcombiName', value: 'bhkitmcombiCode' }" :disabled="btnDisabled" :mult-data-list="scope.row.abnormalItemSelect" placeholder="请选择异常项目" @change="changeAbnormalItemValue($event, scope.row, scope.$index)" @showPopover="initAbnormalItemSelect(true, scope.row)"></multiple-select-index>
                                </el-form-item>
                              </div>

                              <!-- 处理内容 -->
                              <div style="width: 50%;padding: 5px 0" v-if="!(!scope.row.mhkadvType || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_WJYC.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_KCS.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_KYLG.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_ZYLJG.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_N0NOEVA.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_FSNOEVA.key)">
                                <!--复查-->
                                <div v-if="scope.row.dgnadvInfo && scope.row.dgnadvInfo.ifRhk">
                                  <div style="width:100%;">
                                    <!--复查项目-->
                                    <el-form-item
                                      :prop="'dgnmhkadvList.' + scope.$index + '.rhkItems'"
                                      label="处理内容："
                                      style="width:100%"
                                      :rules="[
                                        {
                                          validator: (rule, value, callback) => {
                                            validateRhkItems(rule, value, callback, scope.row)
                                          },
                                          trigger: ['change', 'blur']
                                        }
                                      ]"
                                    >
                                      <ms-complex :ref="'rhkitemcomplexRef' + scope.$index" :disabled="btnDisabled" class="ms-complex select-complex-change-style" @eventConfirm="changeRhkItems(scope.row, scope.$index)" dataPyxNameFiled="pyxName" dataNameFiled="bhkitmcombiName" placeholder="请选择复检项目" :ifCanSelectAll="false" dataCodeFiled="bhkitmcombiCode" dataUpCodeFiled="upBhkitmcombiCode"></ms-complex>
                                    </el-form-item>
                                  </div>
                                  <div style="display: flex;">
                                    <div class="ms-subtitle-tab-main-fc-row">
                                      <!--复查日期-->
                                      <el-form-item
                                        :prop="'dgnmhkadvList.' + scope.$index + '.rhkDate'"
                                        :rules="[
                                          {
                                            validator: (rule, value, callback) => {
                                              validateRhkDate(rule, value, callback, scope.row)
                                            },
                                            trigger: ['change', 'blur']
                                          }
                                        ]"
                                      >
                                        <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" :disabled="btnDisabled" v-model="scope.row.rhkDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" :picker-options="startDatePicker" @change="changeWorkStateMhkAdv()" placeholder="选择日期" clearable></el-date-picker>
                                        <span style="font-size: 12px">&nbsp;前完成复查&nbsp;</span>
                                      </el-form-item>
                                    </div>
                                    <div class="ms-subtitle-tab-main-fc-row">
                                      <div style="display: flex; align-items: center;">
                                        <!--复查次数-->

                                        <el-form-item
                                          :prop="'dgnmhkadvList.' + scope.$index + '.rhkNum'"
                                          :rules="[
                                            {
                                              validator: (rule, value, callback) => {
                                                validateRhkNum(rule, value, callback, scope.row)
                                              },
                                              trigger: ['change', 'blur']
                                            }
                                          ]"
                                        >
                                          <span style="font-size: 12px">&nbsp;复查&nbsp;</span>
                                          <el-input style="width: 40px !important" class="ms-input" v-model.number="scope.row.rhkNum" maxlength="2" @input="changeRhkNum(scope.row, scope.$index)" :disabled="btnDisabled"></el-input>
                                          <span style="font-size: 12px">
                                            &nbsp;次
                                            <span v-show="scope.row.rhkNum > 1">每次间隔&nbsp;</span>
                                          </span>
                                        </el-form-item>

                                        <!--复查间隔天数-->
                                        <span v-show="scope.row.rhkNum > 1">
                                          <el-form-item
                                            :prop="'dgnmhkadvList.' + scope.$index + '.rhkIntDay'"
                                            :rules="[
                                              {
                                                validator: (rule, value, callback) => {
                                                  validateRhkIntDay(rule, value, callback, scope.row)
                                                },
                                                trigger: ['change', 'blur']
                                              }
                                            ]"
                                          >
                                            <el-input style="width: 40px !important" class="ms-input" v-model.number="scope.row.rhkIntDay" maxlength="3" @input="changeWorkStateMhkAdv()" :disabled="btnDisabled || scope.row.rhkNum === 1"></el-input>
                                            <span style="font-size: 12px">&nbsp;天</span>
                                          </el-form-item>
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div v-else>
                                  <!--未见异常-->
                                  <!-- <div class="no-abnormal-row" v-if="!scope.row.mhkadvType || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_WJYC.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_KCS.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_KYLG.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_ZYLJG.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_N0NOEVA.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_FSNOEVA.key"></div> -->
                                  <!--其他疾病或异常-疾病组件 -->
                                  <div v-if="scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_OTHER.key">
                                    <el-form-item
                                      style="width: 100%"
                                      label="处理内容："
                                      :prop="'dgnmhkadvList.' + scope.$index + '.sicknessNames'"
                                      :rules="[
                                        {
                                          validator: (rule, value, callback) => {
                                            validateSicknes(rule, value, callback, scope.row)
                                          },
                                          trigger: ['change', 'blur']
                                        }
                                      ]"
                                    >
                                      <div :title="scope.row.sicknessNames">
                                        <!-- <el-tooltip :disabled="!scope.row.sicknessNames" :key="scope.row.rid" class="item" :content="scope.row.sicknessNames""" placement="top"> -->
                                        <!-- <sickness-index :ref="'sicknessRef' + scope.$index" placeholder="请选择疾病" class="ms-complex select-complex-change-style" :disabled="btnDisabled" @eventConfirm="sicknessConfirm(scope.row, scope.$index)"></sickness-index> -->
                                        <!-- <sickness-input-index :ref="'sicknessRef' + scope.$index" @eventInputContentChange="sicknessConfirm(scope.row, scope.$index)" clearable :disabled="btnDisabled" innerWidth="100%" :multiple="true" :maxLength="500"></sickness-input-index> -->
                                        <sickness-input-index2 :ref="'sicknessRef' + scope.$index" :filterSex="filterSex" @eventInputContentChange="sicknessConfirm(scope.row, scope.$index)" clearable :disabled="btnDisabled" innerWidth="100%" :multiple="true" :maxLength="500"></sickness-input-index2>
                                        <!-- </el-tooltip> -->
                                      </div>
                                    </el-form-item>
                                  </div>
                                  <!--疑似职业病下拉-->
                                  <div v-if="scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_ZYB.key">
                                    <el-form-item
                                      style="width: 100%;"
                                      label="处理内容："
                                      :prop="'dgnmhkadvList.' + scope.$index + '.occDiseases'"
                                      :rules="[
                                        {
                                          validator: (rule, value, callback) => {
                                            validateOccDiseases(rule, value, callback, scope.row)
                                          },
                                          trigger: ['change', 'blur']
                                        }
                                      ]"
                                    >
                                      <multiple-select-index :ref="'occDiseases' + scope.$index" class="multiple-select" :value="scope.row.occDiseases" :all-check="true" :default-props="{ lable: 'aimpathermaName', value: 'aimpathermaCode' }" :disabled="btnDisabled" :mult-data-list="scope.row.aimpathermaList" placeholder="请选择疑似职业病" @showPopover="initOccDiseases(scope.row, scope.$index)" @change="changeOccDiseases($event, scope.row)"></multiple-select-index>
                                    </el-form-item>
                                  </div>
                                  <!--职业禁忌证下拉-->
                                  <div v-if="scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_JJZ.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_BYCS.key">
                                    <el-form-item
                                      style="width: 100%;"
                                      label="处理内容："
                                      :prop="'dgnmhkadvList.' + scope.$index + '.tabooSymptoms'"
                                      :rules="[
                                        {
                                          validator: (rule, value, callback) => {
                                            validateTabooSymptoms(rule, value, callback, scope.row)
                                          },
                                          trigger: ['change', 'blur']
                                        }
                                      ]"
                                    >
                                      <multiple-select-index :ref="'tabooSymptoms' + scope.$index" class="multiple-select" :value="scope.row.tabooSymptoms" :all-check="true" :default-props="{ lable: 'contraindicationName', value: 'contraindicationCode' }" :disabled="btnDisabled" :mult-data-list="scope.row.contraindicationList" placeholder="请选择职业禁忌证" @showPopover="initTabooSymptoms(scope.row, scope.$index)" @change="changeTabooSymptoms($event, scope.row)"></multiple-select-index>
                                    </el-form-item>
                                  </div>
                                  <!--放射-限制条件下拉-->
                                  <div v-if="scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_XZCS.key">
                                    <el-form-item
                                      :prop="'dgnmhkadvList.' + scope.$index + '.contemName'"
                                      label="处理内容："
                                      :rules="[
                                        {
                                          validator: (rule, value, callback) => {
                                            validateContemArr(rule, value, callback, scope.row)
                                          },
                                          trigger: ['change', 'blur']
                                        }
                                      ]"
                                      style="width: 100%;"
                                    >
                                      <ms-select-business-input :ref="'contemArr' + scope.$index" dataPyxNameFiled="contem" dataNameFiled="contem" :hideSearch="true" :multiple="true" innerWidth="100%" @eventInputContentChange="contemConfirm(scope.row, scope.$index)" :disabled="btnDisabled"></ms-select-business-input>
                                      <!-- <multiple-select-index :ref="'contemArr' + scope.$index" class="multiple-select" :value="scope.row.contemArr" :all-check="true" :default-props="{ lable: 'contem', value: 'rid' }" :disabled="btnDisabled" :mult-data-list="scope.row.contemList" placeholder="请选择限制条件" @showPopover="initContemSelect(scope.row, scope.$index)" @change="changeContem($event, scope.row)"></multiple-select-index> -->
                                    </el-form-item>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </template>
                        </el-table-column>
                        <!-- <el-table-column prop="" min-width="250" label="异常项目" header-align="center" align="left">
                          <template slot-scope="scope">
                            <div class="no-abnormal-row" v-if="!scope.row.mhkadvType || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_WJYC.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_N0NOEVA.key || scope.row.mhkadvType === codeEnum.BASIC_CONCLUSION_FSNOEVA.key"></div>
                            <el-form-item
                              v-else
                              style="width: 100%;"
                              :prop="'dgnmhkadvList.' + scope.$index + '.abnormalItem'"
                              :rules="[
                                {
                                  required: true,
                                  validator: (rule, value, callback) => {
                                    validateItem(rule, value, callback, scope.row)
                                  },
                                  trigger: ['change', 'blur']
                                }
                              ]"
                            >
                              <multiple-select-index :ref="'abnormalItemRef' + scope.$index" class="multiple-select" :value="scope.row.abnormalItem" :all-check="true" :default-props="{ lable: 'bhkitmcombiName', value: 'bhkitmcombiCode' }" :disabled="btnDisabled" :mult-data-list="scope.row.abnormalItemSelect" placeholder="请选择异常项目" @change="changeAbnormalItemValue($event, scope.row, scope.$index)" @showPopover="initAbnormalItemSelect(true, scope.row)"></multiple-select-index>
                            </el-form-item>
                          </template>
                        </el-table-column> -->

                        <!-- <el-table-column v-if="inspectionOccuForm.peType === codeEnum.PE_PROFESSIONAL.key" prop="" min-width="250" label="危害因素" header-align="center" align="left" :resizable="false">
                          <template slot-scope="scope">
                            <el-form-item
                              style="width: 100%;"
                              :prop="'dgnmhkadvList.' + scope.$index + '.hazardCodes'"
                              :rules="[
                                {
                                  required: true,
                                  validator: (rule, value, callback) => {
                                    validateHazard(rule, value, callback, scope.row)
                                  },
                                  trigger: ['change', 'blur']
                                }
                              ]"
                            >
                              <multiple-select-index :ref="'hazardCodesRef' + scope.$index" class="multiple-select" :value="scope.row.hazardCodes" :all-check="true" :default-props="{ lable: 'badrsnName', value: 'hazards' }" :disabled="btnDisabled" :mult-data-list="scope.row.hazardSelectList" placeholder="请选择危害因素" @change="changeHazardValue($event, scope.row, scope.$index)" @showPopover="initHazardSelect(true, scope.row, scope.$index, function() {})"></multiple-select-index>
                            </el-form-item>
                          </template>
                        </el-table-column> -->
                      </el-table>
                    </div>

                    <ms-subtitle title="主检结论" slotLayout="left" style="margin-top: -1px">
                      <div class="ms-subtitle-button">
                        <el-button type="text" @click="beforeGenerateAdvice()" :disabled="btnDisabled">
                          <i v-if="!workStateForm.ifUpdate" class="ms-subtitle-button-import" />
                          <i v-if="workStateForm.ifUpdate" class="ms-subtitle-button-update" />
                          <span :style="workStateForm.ifUpdate ? 'color:#FF8D1A' : ''">
                            {{ workStateForm.ifUpdate ? '可重新生成' : '生成' }}
                          </span>
                        </el-button>
                        <el-divider direction="vertical"></el-divider>
                        <el-button type="text" @click="selectAdvice(codeEnum.CODE_MHKADV)" :disabled="btnDisabled">
                          <i class="ms-subtitle-button-select" />
                          选择
                        </el-button>
                      </div>
                      <div class="ms-subtitle-checkbox">
                        <el-checkbox class="ms-checkbox" v-model="workStateForm.ifFocus" :disabled="btnDisabled">重点关注</el-checkbox>
                      </div>
                    </ms-subtitle>
                    <div class="ms-subtitle-textarea">
                      <el-form-item label-width="" label="" prop="mhkadv">
                        <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :disabled="btnDisabled" :autosize="{ minRows: 4, maxRows: 6 }" v-model="workStateForm.mhkadv" placeholder=""></el-input>
                      </el-form-item>
                    </div>
                    <ms-subtitle title="处理建议" slotLayout="left">
                      <div class="ms-subtitle-button">
                        <el-button type="text" @click="selectAdvice(codeEnum.CODE_DGNADV)" :disabled="btnDisabled">
                          <i class="ms-subtitle-button-select" />
                          选择
                        </el-button>
                      </div>
                    </ms-subtitle>
                    <div class="ms-subtitle-textarea">
                      <el-form-item label-width="" label="" prop="dgnadv">
                        <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :disabled="btnDisabled" :autosize="{ minRows: 4, maxRows: 6 }" v-model="workStateForm.dgnadv" placeholder=""></el-input>
                      </el-form-item>
                    </div>

                    <!-- <ms-subtitle title="医学建议" slotLayout="left">
                      <div class="ms-subtitle-button">
                        <el-button type="text" @click="selectAdvice(codeEnum.CODE_MEDADV)" :disabled="btnDisabled">
                          <i class="ms-subtitle-button-select" />
                          选择
                        </el-button>
                      </div>
                    </ms-subtitle>
                    <div class="ms-subtitle-textarea">
                      <el-form-item label-width="" label="">
                        <el-input class="ms-textarea" style="width: 100%!important;" type="textarea" :disabled="btnDisabled" :autosize="{ minRows: 4, maxRows: 6 }" v-model="workStateForm.medadv" placeholder=""></el-input>
                      </el-form-item>
                    </div> -->
                  </div>
                </div>
              </div>
              <div style="width: 100%;height: calc(100% - 60px);">
                <NewWelfareContent ref="welfareRef" :btnDisabled="btnDisabled"></NewWelfareContent>
              </div>
              <!--辅助主检部分-->
            </div>
          </div>
        </div>
      </el-form>
      <!--选择主检结论常用语和处理建议常用语弹出框-->
      <proposal-index ref="proposalOccuIndex" :title="commonWordsDialog.title" :keyName="keyName" @comfirmWords="comfirmWords"></proposal-index>
    </div>
    <div class="occ-right-main" v-show="!inspectionOccuForm.dgnId">
      <empty-index style="height: 100% !important;" :type="2"></empty-index>
    </div>

    <!-- 提醒资料弹框 :visible.sync="remindMark" :bhkId="inspectionOccuForm.bhkId"-->
    <remind-bhk-index :ref="remindBhkRef"></remind-bhk-index>
    <!-- 问诊、历史问诊弹出框-->
    <history-index :ref="historyOcc" :isShowTabOne.sync="isShowTabOne" :isShowTabTwo.sync="isShowTabTwo"></history-index>
    <!-- 主检审核退回弹出框-->
    <el-dialog custom-class="ms-dialog" title="退回意见" width="600px" :visible.sync="backInspectionForm.dialogVisible" :close-on-click-modal="false" v-el-drag @open="reasondialogOpen">
      <el-form class="ms-form" key="backInspectionForm" :rules="backInspectionFormRules" ref="backInspectionForm" :model="backInspectionForm" label-position="right">
        <div class="ms-subtitle-exve-textarea" style="padding:13px 13px 5px">
          <el-form-item label-width="" label="" prop="exveRmk" :rules="backInspectionFormRules.exveRmk">
            <el-input class="ms-textarea" maxlength="500" style="width: 570px !important;" type="textarea" resize="none" v-model="backInspectionForm.exveRmk" placeholder="请填写..." :rows="4" ref="backReasonRef"></el-input>
          </el-form-item>
        </div>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="backInspectionForm.dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="beforeReviewDgnComTag('2')">确认</el-button>
      </span>
    </el-dialog>

    <!-- 页面右上角人员信息卡片弹窗 -->
    <person-info-card ref="personInfoCard" v-show="showPersonCard" @close="showPersonCard = false"></person-info-card>
  </div>
</template>

<script>
import ProposalIndex from '../components/proposal/Index.vue'
import ConsultationOccuIndex from '@/views/inspection/occu/consultation/Index.vue'
import BatchProgressPopupIndex from '@/views/inspection/components/progress/Index.vue'
import multipleSelectIndex from '@/views/inspection/components/multiple/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools'
import Tool from './js/tool'
import RemindBhkIndex from '../../dept_exam/components/remind_bhk/Index.vue'
import HistoryIndex from '@/views/children/dept_exam/history/Index.vue'
import Sortable from 'sortablejs'
import Shu from './Shu.vue'
import NewWelfareContent from '@/views/inspection/occu/healthAdvice/NewWelfareContent'
import SicknessInputIndex2 from './SicknessInputIndex2.vue'
import * as _ from 'lodash'
import PersonInfoCard from './personInfoCard/Index.vue'

export default {
  name: 'RightPart',
  components: {
    ProposalIndex,
    ConsultationOccuIndex,
    BatchProgressPopupIndex,
    multipleSelectIndex,
    RemindBhkIndex,
    HistoryIndex,
    Shu,
    NewWelfareContent,
    SicknessInputIndex2,
    PersonInfoCard
  },
  props: {
    isReivew: {
      type: Boolean,
      default: false
    },
    ifFirstReview: {
      type: Boolean,
      default: false
    },
    value: { type: [String, Number], default: () => '' }
  },
  data() {
    return {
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
      reviewLayoutActionList: [
        { name: 'cx', disabled: false },
        { name: 'tg', disabled: true },
        { name: 'th', disabled: true },
        { name: 'chex', disabled: true },
        { name: 'zl', disabled: true },
        { name: 'wz', disabled: true },
        { name: 'ls', disabled: true },
        { name: 'bctj', disabled: true },
        { name: 'yl', disabled: true },
        { name: 'dcttp', disabled: true },
        { name: 'chal', disabled: false }
      ],
      // 退回弹出框
      backInspectionForm: {
        dialogVisible: false,
        exveRmk: ''
      },
      passType: '', // 职业审核操作类型
      msFastreport: 'occu' + this.$msSystem.uuid(),
      remindBhkRef: 'remindBhkOccRef' + this.$msSystem.uuid(),
      historyOcc: 'historyOcc' + this.$msSystem.uuid(),
      ifConnect: false,
      ifBatch: false,
      exportPdfList: [],
      workStateCount: 0,
      workStateIndex: 0,
      isShowTabOne: true,
      isShowTabTwo: true,
      boundaries: null,
      // 历史记录弹框
      histooryMark: false,
      // 当前登录人的危害因素资质范围
      userHazardCode: [],
      submitDisabled: false,
      revokeDisabled: false,
      jointDoctorName: '',
      // 联合主检医生
      dgndoctorList: [],
      zyTabList: [],
      zyActive: 0,
      // 主检在岗状态处理建议配置信息MAP
      mhkadvstateMap: new Map(),
      // 选中的人员
      bhkPerson: {},
      // 人员集合
      personList: [],
      // 提供给主检下面查询问诊信息的查询条件
      bhkPeTypeData: {
        bhkId: null,
        peType: null
      },
      sex: '', // 职业禁忌症-性别
      age: '', // 职业禁忌症-年龄
      maritalStatus: '', // 职业禁忌症-婚姻状况
      // 辅助主检集合
      assistInspectList: [],
      visable: false,
      // 选中的在岗状态
      workStateForm: {
        advice: '',
        dgnadv: '',
        mhkadv: '',
        workState: '',
        wrkstaName: '',
        // 放射危害因素拼接字段
        badrsnStr: '',
        // 放射照射种类拼接字段
        prfraysrtStr: '',
        // 是否重点关注
        ifFocus: false,
        // 在岗状态下的危害因素
        badrsnList: [],
        // 在岗状态下的异常项目
        bhkitmcombiList: [],
        // 非技术规范中的异常项目
        noStandardItm: [],
        // 疾病集合
        sicknesList: [],
        sickBhkcombiCodeList: [],
        // 表格数据
        dgnmhkadvList: [
          {
            // 危害因素下拉
            hazardSelectList: [],
            // 选中的危害因素
            hazardCodes: [],
            // 选中危害因素对象
            hazardCodesArr: [],
            // 未检项目下拉
            noInspectedSelectList: [],
            // 选中的未检项目
            noInspectedCodes: [],
            // 全量未检项目对象（每个危害因素有自己的未检项目，同一未检项目可能属于多个危害因素）
            noInspectedCodesArr: [],
            // 下拉可选择的异常项目
            abnormalItemSelect: [],
            // 已选异常项目
            abnormalItem: [],
            // 已选异常项目对象集合
            abnormalItemArr: [],
            // 处理结果下拉列表
            mhkadvTypeList: [],
            // 主检建议
            mhkadvType: '',
            // 处理建议RID
            dgnadvCode: '',
            // 处理建议对象
            dgnadvInfo: {},
            // 复检日期
            rhkDate: '',
            // 复检次数
            rhkNum: '',
            // 复检间隔天数
            rhkIntDay: '',
            // 复检项目集合
            rhkItems: [],
            // 复检项目下拉
            rhkSelectItems: [],
            // 复检项目对象
            rhkItemsArr: [],
            // 禁忌证
            tabooSymptoms: [],
            // 禁忌证选择对象
            tabooSymptomsArr: [],
            // 禁忌证下拉集合
            contraindicationList: [],
            // 疑似职业病
            occDiseases: [],
            // 疑似职业病选择对象集合
            occDiseasesArr: [],
            // 疑似职业病选择下拉
            aimpathermaList: [],
            // 放射限制条件模板集合
            contemList: [],
            // 限制条件选择
            contemArr: [],
            // 限制条件对象集合
            contemObjArr: [],
            // 疾病选择对象集合
            sicknesList: [],
            // 疾病选择编码集合
            sicknesArr: []
          }
        ]
      },
      // 判断前端人员主检查数据是否发生改变标记
      editingMark: false,
      // 缓存数据（初始）
      cacheMsForm: {},
      // 是否开启监听标记
      ifWatchMark: false,
      inspectionOccuForm: {
        advice: '',
        dgnId: '',
        bhkId: '',
        empId: '',
        peType: null,
        // 是否复检登记
        ifRhk: false,
        chkcsion: '',
        // 是否需要复核
        ifReview: true,
        // 完成标记
        comTag: '',
        // 是否可编辑 完成标记为1 4 可以编辑
        ifEdit: false,
        // 审核退回意见
        exveRmk: '',
        // 人员涉及危害因素
        personHazardCodes: [],
        // 科室结论-集合
        flwcntConcDetailList: [],
        // 疾病集合
        sicknesList: [],
        // 在岗状态集合
        dgnadvList: [],
        //主检医生
        examDoctor: '',
        //主检审核医生
        exveDoctor: ''
      },
      inspectionOccuFormRules: {
        chkcsion: [{ validator: this.validateDeptResults, trigger: ['blur'] }],
        mhkadv: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入主检结论')
            },
            trigger: ['blur']
          }
        ],
        dgnadvCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择处理结果')
            },
            trigger: ['change']
          }
        ],
        dgnadv: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入处理建议')
            },
            trigger: ['blur']
          }
        ]
      },
      // 联合主检弹出框
      jointPopoverForm: {
        jointDoctorMessShow: false,
        ifShowAddBtn: false,
        popoverVisible: false,
        searchInput: '',
        doctorShowList: [],
        doctorList: []
      },
      keyName: 'codeName',
      proposalList: [],
      // 主检结论和处理建议常用语选择框
      commonWordsDialog: {
        visible: false,
        title: '',
        searchInput: '',
        wordsSimpleCode: '',
        wordsList: [],
        wordsShowList: [],
        multipleSelection: []
      },
      // 批量审核弹出框表单
      batchSubmitDialog: {
        visible: false,
        dialogType: 1,
        percentage: 0,
        finishSize: 0,
        successSize: 0,
        pdfSuccessSize: 0,
        dataSize: 0,
        failList: []
      },
      startDatePicker: {
        disabledDate: time => {
          return new Date().getTime() > time.getTime()
        }
      },
      diseaseList: [], // 慢病
      sicknesLists: [],
      filterSex: '', // 疾病性别过滤
      backInspectionFormRules: {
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
      //职业主检审核是否可以修改
      isReviewDisabled: false,
      isLhzjys: false,
      zyzjDocIsEnable: false, //主检DOC
      zyzjReviewDocIsEnable: false, //主检审核DOC
      isShowHealthAdvice: false,
      selectRow: {},
      zyfszjQualifiedWords: {
        zyzjAllQualified: '',
        zyzjDeptQualified: '',
        fszjAllQualified: '',
        fszjDeptQualified: ''
      },
      ifOpenZnDgn: true,
      // 常用语句弹出框
      commonWords: [],
      ifHasAdvice: false,
      showPersonCard: false
    }
  },
  created() {
    Tools.zyzjIsDisabled(this, res => {
      this.isReviewDisabled = res.zyzjIsEnable == '1' ? true : false
    })
    Tools.zjDocDisabled(this, res => {
      this.zyzjDocIsEnable = res.zyzjDocIsEnable == '1' ? true : false
      this.zyzjReviewDocIsEnable = res.zyzjReviewDocIsEnable == '1' ? true : false
    })
    Tools.zyfszjQualified(this, res => {
      this.zyfszjQualifiedWords = res
    })

    this.$msApiCache.parameterCacheValue(this, 'IF_OPEN_ZN_DGN', parameterValue => {
      this.ifOpenZnDgn = parameterValue == 1 ? true : false
    })
  },
  mounted() {
    // 获取疾病列表
    this.$msApiCache.currencyCacheValue(this, '/npe/getAllBasicSicknesList-0', false, CodeEnum.SICKNESSES.key, 'sicknesList', this.sicknesListSuccess)

    this.boundaries = { boundariesElement: document.querySelector('#app') }
    // 缓存数据初始化
    Tool.initCacheMsForm(this)
    // 主窗口tabs将要移除事件
    // window['eventTabsWillRemove'] = this.eventExit
    // 初始化联合医生列表
    this.initJointDoctorList()
    // 职业、放射建议模板
    Tool.getDgnrecpraList(this)
    //福利主检是否需要健康建议参数
    this.$msApiCache.parameterCacheValue(this, 'IF_FL_PETYPE_ADVICE', data => {
      this.ifHasAdvice = data == '1' ? true : false
    })
  },
  computed: {
    needDocMessage() {
      return !this.validatorJointDoctor2() && this.inspectionOccuForm.comTag != 6 && this.inspectionOccuForm.comTag != 5
    },
    btnDisabled2() {
      if (this.isReivew) {
        return this.inspectionOccuForm.comTag == 6 || this.inspectionOccuForm.comTag == 5 || !this.zyzjReviewDocIsEnable || (this.inspectionOccuForm.comTag == 4 && this.isReivew) || (this.inspectionOccuForm.comTag == 8 && this.ifFirstReview) || (this.inspectionOccuForm.comTag == 9 && this.ifFirstReview)
      } else {
        return !this.inspectionOccuForm.ifEdit || this.inspectionOccuForm.comTag == 6 || this.inspectionOccuForm.comTag == 5
      }
    },
    addDocBtnIsEnable() {
      return (this.jointPopoverForm.ifShowAddBtn && !this.isReivew && this.zyzjDocIsEnable) || (this.jointPopoverForm.ifShowAddBtn && this.isReivew && this.zyzjReviewDocIsEnable) || (this.inspectionOccuForm.comTag == 4 && this.isReivew)
    },
    skin() {
      return this.$store.state.skin
    },
    btnDisabled() {
      return (!this.inspectionOccuForm.ifEdit && !this.isReivew) || this.inspectionOccuForm.comTag == 6 || this.inspectionOccuForm.comTag == 5 || (this.inspectionOccuForm.comTag == 8 && this.ifFirstReview) || (this.inspectionOccuForm.comTag == 9 && this.ifFirstReview) || (!this.isReviewDisabled && this.isReivew) || (this.inspectionOccuForm.comTag == 4 && this.isReivew)
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    sexClass() {
      if (this.selectRow.sex === undefined || this.selectRow.sex === null || this.selectRow.sex === '') return ''
      if (this.selectRow.sex === CodeEnum.CODE_SEX_WOMAN.key) return 'iconfont icon_td-Woman-L woman-color'
      if (this.selectRow.sex === CodeEnum.CODE_SEX_MAN.key) return 'iconfont icon_td-Man-L man-color'
      return ''
    }
  },
  watch: {
    inspectionOccuForm: {
      handler() {
        if (this.ifWatchMark && (this.inspectionOccuForm.comTag === CodeEnum.DGN_DZJ.key || this.inspectionOccuForm.comTag === CodeEnum.DGN_ZJTH.key)) {
          this.cacheOldFormData()
        }
        if (this.isReivew) {
          this.cacheOldFormData()
        }
        this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
      },
      deep: true
    },
    'workStateForm.dgnmhkadvList': {
      handler() {
        if (this.workStateForm.dgnmhkadvList.length > 0) {
          this.$nextTick(() => {
            this.rowDrop()
          })
        }
      }
      // immediate: true
    }
  },
  methods: {
    //显示人员卡片信息
    handlePersonInfoCard(flag) {
      if (flag) {
        this.showPersonCard = true
      } else {
        this.showPersonCard = false
      }
    },
    jbpp(list, codeList) {
      this.$refs.welfareRef.jbpp(list, codeList)
    },
    /**
     *  打开退回弹出框
     */
    openBackDialog() {
      this.backInspectionForm.exveRmk = ''
      this.backInspectionForm.dialogVisible = true
      this.$nextTick(function() {
        this.$refs.backInspectionForm.clearValidate()
      })
    },

    reasondialogOpen() {
      this.$nextTick(() => {
        this.$refs.backReasonRef.focus()
      })
    },

    //保存后通过
    pass() {
      this.beforeReviewDgnComTag(this.passType)
    },

    beforeReviewDgnComTag(index) {
      if ('1' === index || '3' === index) {
        if (this.personList.length > 0) {
          this.batchSubmit2(index)
        } else {
          this.reviewDgnComTag(index)
        }
      } else if ('2' === index) {
        this.$refs['backInspectionForm'].validate(valid => {
          if (valid) {
            this.backInspectionForm.dialogVisible = false
            if (this.personList.length > 0) {
              this.batchSubmit2(index)
            } else {
              this.reviewDgnComTag(index)
            }
          } else {
            return false
          }
        })
      }
    },
    formatDate(date) {
      if (date) {
        return this.$msSystem.formatDate(date, 'YYYY-MM-DD')
      }
    },
    /**
     * 批量审核
     */
    batchSubmit2(index) {
      const that = this
      that.batchSubmitDialog.visible = true
      that.batchSubmitDialog.dataSize = this.personList.length || 0
      that.batchSubmitDialog.successSize = 0
      that.batchSubmitDialog.finishSize = 0
      that.batchSubmitDialog.failList = []
      if (that.batchSubmitDialog.dataSize > 0) {
        this.saveBatchAction2(index)
      }
    },

    /**
     * 更新主检信息
     */
    reviewDgnComTag(reviewTag) {
      let ifError
      if (this.isReivew && this.zyzjReviewDocIsEnable && reviewTag == '1') {
        ifError = !this.validatorJointDoctor()
      } else {
        ifError = false
      }
      if (!ifError) {
        const that = this
        that.$store.commit('ROUTER_LOADING', true)
        const data = {
          rid: that.inspectionOccuForm.dgnId,
          reviewTag: reviewTag,
          exveRmk: that.backInspectionForm.exveRmk,
          dgndoctorList: [],
          ifFirstReview: this.ifFirstReview
        }
        // 联合主检医生
        if (this.dgndoctorList) {
          this.dgndoctorList.forEach(doc => {
            data.dgndoctorList.push({
              examDoctorUid: doc.examDoctorUid,
              examDoctor: doc.examDoctor
            })
          })
        }
        that.$msSystem.postJson(
          that.api + '/npe/reviewDgnComTag-1',
          data,
          true,
          true,
          data => {
            that.$store.commit('ROUTER_LOADING', false)
            if (data.type === '00') {
              that.backInspectionForm.dialogVisible = false
              that.backInspectionForm.exveRmk = null
              that.$emit('changeEditingMark', false)
              //that.$refs['deptSearchIndex'].setSearch()
              that.$emit('setSearch', '')
              that.$msSystem.message(data.mess, 'success')
            } else if (data.type === '99') {
              that.$router.push({ name: 'MsError', params: { mess: data.mess } })
            } else {
              that.$msSystem.message(data.mess, 'error')
            }
          },
          that.error
        )
      }
    },

    /**
     * 批量审核通过
     */
    saveBatchAction2(index) {
      const that = this
      const person = that.personList[that.batchSubmitDialog.finishSize]
      if (person) {
        const data = {
          rid: person.dgnId,
          reviewTag: index,
          exveRmk: that.backInspectionForm.exveRmk,
          dgndoctorList: [],
          ifFirstReview: this.ifFirstReview
        }
        that.$msSystem.postJson(
          that.api + '/npe/reviewDgnComTag-1',
          data,
          true,
          true,
          data => {
            that.batchSubmitDialog.finishSize++
            if (data.type === '00') {
              that.batchSubmitDialog.successSize++
            } else {
              that.batchSubmitDialog.failList.push({
                bhkCode: person.bhkCode,
                personName: person.personName,
                failureReason: data.mess
              })
            }
            if (that.batchSubmitDialog.finishSize <= that.batchSubmitDialog.dataSize) {
              that.saveBatchAction2(index)
            }
          },
          that.error
        )
      }
    },
    //主检审核结束

    //行拖拽
    rowDrop() {
      this.$nextTick(() => {
        const tbody = document.querySelector('.draggable3 .el-table__body-wrapper tbody')
        Sortable.create(tbody, {
          animation: 150,
          draggable: '.draggable3 .el-table__row',
          onEnd: ({ newIndex, oldIndex }) => {
            this.workStateForm.dgnmhkadvList.splice(newIndex, 0, this.workStateForm.dgnmhkadvList.splice(oldIndex, 1)[0])

            const newArray = JSON.parse(JSON.stringify(this.workStateForm.dgnmhkadvList))
            this.workStateForm.dgnmhkadvList = []

            this.$nextTick(() => {
              for (let i = 0, length = newArray.length; i < length; i++) {
                this.workStateForm.dgnmhkadvList.push(newArray[i])
                if (newArray[i].dgnadvInfo && newArray[i].dgnadvInfo.ifRhk) {
                  Tool.bhkitmAndChgitmList(this, data => {
                    this.$refs['rhkitemcomplexRef' + i]?.setLinearDataList(data)
                  })
                }
              }
              setTimeout(() => {
                for (let i = 0, length = newArray.length; i < length; i++) {
                  if (this.workStateForm.dgnmhkadvList[i].hazardCodes && this.$refs['hazardCodesRef' + i]) {
                    // 危害因素回显
                    this.$refs['hazardCodesRef' + i].setMultipSelectDataList(this.workStateForm.dgnmhkadvList[i].hazardSelectList, this.workStateForm.dgnmhkadvList[i].hazardCodes)
                  }
                  if (this.workStateForm.dgnmhkadvList[i].noInspectedCodes && this.$refs['noInspectedCodesRef' + i]) {
                    // 未检项目回显
                    this.$refs['noInspectedCodesRef' + i].setMultipSelectDataList(this.workStateForm.dgnmhkadvList[i].noInspectedSelectList, this.workStateForm.dgnmhkadvList[i].noInspectedCodes)
                  }
                  if (this.workStateForm.dgnmhkadvList[i].abnormalItem && this.$refs['abnormalItemRef' + i]) {
                    // 异常项目回显
                    this.$refs['abnormalItemRef' + i].setMultipSelectDataList(this.workStateForm.dgnmhkadvList[i].abnormalItemSelect, this.workStateForm.dgnmhkadvList[i].abnormalItem)
                  }
                  if (this.workStateForm.dgnmhkadvList[i].occDiseases && this.$refs['occDiseases' + i]) {
                    // 疑似职业病
                    this.$refs['occDiseases' + i].setMultipSelectDataList(this.workStateForm.dgnmhkadvList[i].aimpathermaList, this.workStateForm.dgnmhkadvList[i].occDiseases)
                  }
                  if (this.workStateForm.dgnmhkadvList[i].tabooSymptoms && this.$refs['tabooSymptoms' + i]) {
                    // 职业禁忌证
                    this.$refs['tabooSymptoms' + i].setMultipSelectDataList(this.workStateForm.dgnmhkadvList[i].contraindicationList, this.workStateForm.dgnmhkadvList[i].tabooSymptoms)
                  }
                  if (this.workStateForm.dgnmhkadvList[i].abnormalItem && this.$refs['contemArr' + i]) {
                    // 限制条件
                    // this.$refs['contemArr' + i].setMultipSelectDataList(this.workStateForm.dgnmhkadvList[i].contemList, this.workStateForm.dgnmhkadvList[i].contemArr)
                    Tools.parameterContemList(this, this.workStateForm.dgnmhkadvList[i].abnormalItem, contemList => {
                      // that.$set(row, 'contemList', contemList)
                      this.$nextTick(() => {
                        this.$refs['contemArr' + i] && this.$refs['contemArr' + i].setDataList(contemList)
                        this.$refs['contemArr' + i] && this.$refs['contemArr' + i].setInput(this.workStateForm.dgnmhkadvList[i].contemName || '')
                      })
                    })
                  }
                  if (this.workStateForm.dgnmhkadvList[i].dgnadvInfo && this.workStateForm.dgnmhkadvList[i].dgnadvInfo.ifRhk) {
                    if (this.workStateForm.dgnmhkadvList[i].rhkItems && this.workStateForm.dgnmhkadvList[i].rhkItems.length > 0) {
                      this.$refs['rhkitemcomplexRef' + i].setEchoCheckDataCodeList(this.workStateForm.dgnmhkadvList[i].rhkItems)
                    }
                  }
                  if (this.$refs['sicknessRef' + i]) {
                    this.$refs['sicknessRef' + i].setInput(this.workStateForm.dgnmhkadvList[i].sicknessNames)
                  }
                }
              }, 0)
            })
          }
        })
      })
    },
    // 疾病选择
    sicknesListSuccess(sicknesList) {
      this.diseaseList = sicknesList.filter(e => e.ifChronic)
      this.sicknesLists = sicknesList
    },

    // 主检结束生成pdf上传
    async callbackCommit(operate, reportName, uploadUrl) {
      // pdf上传-保存成功
      Tool.uploadPdfFile(this, uploadUrl, true, this.isReivew)
    },
    // 判断服务是否连接成功
    connect(connect) {
      if (connect && !this.ifConnect && !this.ifBatch) return this.saveAction(true)
      if (connect && !this.ifConnect && this.ifBatch) return this.batchSubmitList()
    },
    seteditingMark() {
      this.editingMark = false
      this.$emit('changeEditingMark', false)
    },
    /**
     *切换人员事件
     */
    changeBhkPerson(row, index, ifBhkCodeSearch) {
      this.sex = row?.sex || ''
      this.age = row?.age || ''
      this.selectRow = { ...row }
      this.maritalStatus = row?.maritalStatus || ''
      this.filterSex = row && row.sex === CodeEnum.CODE_SEX_MAN.key ? CodeEnum.CODE_SEX_WOMAN.key : row && row.sex === CodeEnum.CODE_SEX_WOMAN.key ? CodeEnum.CODE_SEX_MAN.key : ''
      this.assistInspectList = []
      this.ifWatchMark = false
      this.bhkPeTypeData = {
        bhkId: null,
        peType: null
      }
      this.inspectionOccuForm.dgnId = ''
      this.inspectionOccuForm.empId = ''
      this.cacheMsForm.dgnId = ''
      this.cacheMsForm.empId = ''
      if (!row) return this.changeButtonDisabled(null, true)
      this.bhkPerson = Object.assign({}, row)
      this.inspectionOccuForm.empId = row.fkByEmpId.rid
      this.inspectionOccuForm.examDoctor = this.users.userName
      this.inspectionOccuForm.exveDoctor = this.users.userName
      this.cacheMsForm.empId = row.fkByEmpId.rid
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        rid: row.dgnId
      }
      if (this.isReivew) {
        data.ifReviewPage = true
      } else {
        data.ifReviewPage = false
      }
      data.ifFirstReview = this.ifFirstReview
      // this.zyActive = 0
      this.$msSystem.get(
        this.api + '/npe/getDgn-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$emit('input', data.deptSearchState)
            const dgn = data.dgn
            if (data.dctDeptId) {
              this.layoutActionList.forEach(act => {
                if (act.name === 'dcttp') {
                  act.disabled = false
                }
              })
              this.reviewLayoutActionList.forEach(act => {
                if (act.name === 'dcttp') {
                  act.disabled = false
                }
              })
              this.$emit('getDctId', data.dctDeptId)
            } else {
              this.layoutActionList.forEach(act => {
                if (act.name === 'dcttp') {
                  act.disabled = true
                }
              })
              this.reviewLayoutActionList.forEach(act => {
                if (act.name === 'dcttp') {
                  act.disabled = true
                }
              })
            }
            const remindMessList = data.remindMessList || []
            this.$emit('setMessageList', JSON.parse(JSON.stringify(remindMessList)))
            Tool.getDgnrecpraList(this)
            if (dgn) {
              this.initInspectionOccu(dgn, data.ifReview, row.dgnLock)
              if (data.ifRefresh && (dgn.comTag === CodeEnum.DGN_DZJ.key || dgn.comTag === CodeEnum.DGN_ZJTH.key)) {
                this.comfirmIfFreshPage()
              }
            }

            if (row) {
              this.$refs.welfareRef && this.$refs.welfareRef.eventTableCurrent(JSON.parse(JSON.stringify(row)))
            }
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
      if (this.showPersonCard) this.showPersonCard = false
      //右上角人员卡片信息
      this.$refs.personInfoCard.getPersonInfo(row)
    },

    /**
     * 是否确定重新主检
     */
    comfirmIfFreshPage() {
      this.$msSystem
        .windowTop()
        .vm.$confirm('该人员体检信息已发生改变，是否确定重新主检？', '信息提示', {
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
          // 重新生成结论
          this.generateDeptResults()
          const dgnadvList = this.inspectionOccuForm.dgnadvList
          if (dgnadvList) {
            dgnadvList.forEach(dgn => {
              this.$set(dgn, 'dgnmhkadvList', [])
              this.$set(dgn, 'mhkadv', '')
              this.$set(dgn, 'dgnadv', '')
              this.$set(dgn, 'medadv', '')
            })
          }
          this.tabEventActive(0)
          this.initAssistInspection()
          // 缓存初始数据
          this.cacheMsForm = JSON.parse(JSON.stringify(this.inspectionOccuForm))
          this.cacheOldFormData()
        })
    },

    /**
     * 多选
     */
    multipleChoice(rowList) {
      this.personList = rowList || []
      if (!this.isReivew) {
        if (this.personList.length === 0) {
          this.layoutActionList.forEach(act => {
            if (act.name === 'chex' || act.name === 'plhg') {
              act.disabled = true
            }
          })
          this.$emit('changeBtnStatus', this.layoutActionList)
          return
        }
        const personInfo = this.personList.find(person => {
          return person.dgnComTag !== CodeEnum.DGN_DZJ.key && person.dgnComTag !== CodeEnum.DGN_ZJTH.key
        })
        this.layoutActionList.forEach(act => {
          if (personInfo) {
            if (act.name === 'chex') {
              act.disabled = false
            }
            if (act.name === 'plhg') {
              act.disabled = true
            }
          } else {
            if (act.name === 'plhg') {
              act.disabled = false
            }
          }
        })

        this.$emit('changeBtnStatus', this.layoutActionList)
      }
    },
    /**
     * 初始化页面数据
     */
    initInspectionOccu(dgn, ifReview, dgnLock) {
      // 是否全部合格 全部合格初次主检默认带出处理建议
      this.initAllQualWorkInfoData(dgn, () => {
        this.inspectionOccuForm.advice = dgn?.advice || ''
        this.inspectionOccuForm.dgnId = dgn.rid
        this.inspectionOccuForm.bhkId = dgn.fkByPeId.rid
        this.inspectionOccuForm.peType = dgn.peType
        this.inspectionOccuForm.comTag = dgn.comTag
        this.inspectionOccuForm.ifReview = ifReview
        this.changeButtonDisabled(this.inspectionOccuForm.comTag, dgnLock)
        this.inspectionOccuForm.ifRhk = dgn.ifRhk || false
        this.inspectionOccuForm.exveRmk = dgn.exveRmk
        this.inspectionOccuForm.chkcsion = dgn.chkcsion
        this.inspectionOccuForm.flwcntConcDetailList = dgn.flwcntConcDetailList || []
        this.inspectionOccuForm.sicknesList = dgn.sicknesList || []
        this.inspectionOccuForm.sickBhkcombiCodeList = dgn.sickBhkcombiCodeList || []
        this.inspectionOccuForm.dgnadvList = dgn.dgnadvList || []
        if (this.inspectionOccuForm.comTag === 5 || this.inspectionOccuForm.comTag === 6) {
          this.inspectionOccuForm.examDoctor = dgn.examDoctor || this.users.userName
          this.inspectionOccuForm.exveDoctor = dgn.exveDoctor || this.users.userName
        }
        // 查询问诊信息
        this.bhkPeTypeData = {
          bhkId: this.inspectionOccuForm.bhkId,
          peType: this.inspectionOccuForm.peType
        }
        // 初始化岗位TAP
        this.zyTabList = []
        const dgnadvList = this.inspectionOccuForm.dgnadvList
        if (dgnadvList) {
          dgnadvList.forEach(dgn => {
            this.zyTabList.push(dgn.wrkstaName)
          })
        }
        this.zyTabList.push('健康建议')
        // 联合主检医生按钮显示
        const diffHazard = this.diffHazard(this.inspectionOccuForm)
        this.jointPopoverForm.ifShowAddBtn = diffHazard && diffHazard.length > 0 ? true : false
        // 初始化联合主检医生
        this.initDgndoctorList(dgn.dgndoctorList)
        // 联合主检医生-提示文字显示且待主检、主检退回的显示
        const diffDcotor = this.diffDcotorText()
        this.jointPopoverForm.jointDoctorMessShow = diffDcotor && diffDcotor.length && (CodeEnum.DGN_ZJTH.key === this.inspectionOccuForm.comTag || CodeEnum.DGN_DZJ.key === this.inspectionOccuForm.comTag) > 0 ? true : false
        if (!this.inspectionOccuForm.chkcsion) {
          this.generateDeptResults()
        }
        // 初始化在岗状态数据
        this.initWorkStateData(this.inspectionOccuForm.dgnadvList)
      })
      // 初始化缓存数据
      this.cacheMsForm = JSON.parse(JSON.stringify(this.inspectionOccuForm))
    },

    /**
     * 联合主检医生-提示文字显示
     */
    diffDcotorText() {
      // 联合主检医生
      const newDgndoctorH = []
      this.dgndoctorList.map(e => {
        newDgndoctorH.push(...e.hazardCodes)
      })
      // 登录人、联合主检医生
      const newHazardCode = [...this.userHazardCode, ...newDgndoctorH]
      // 体检人员涉及危害因素相对于主检医生资质所没有的危害因素
      const diff = this.inspectionOccuForm.personHazardCodes.filter(function(val) {
        return newHazardCode.indexOf(val) === -1
      })
      return diff
    },

    /**
     * 初始化全部合格的主检结论
     */
    initAllQualWorkInfoData(dgnInfo, callback) {
      const that = this
      if (dgnInfo.flwcntConcDetailList && dgnInfo.flwcntConcDetailList.length === 0) {
        if (dgnInfo.dgnadvList) {
          const dgnadv = dgnInfo.dgnadvList.find(dgnadv => {
            return dgnadv.dgnmhkadvList && dgnadv.dgnmhkadvList.length > 0
          })
          if (!dgnadv) {
            const dgnadvList = dgnInfo.dgnadvList
            if (dgnadvList) {
              const workStateArr = []
              dgnadvList.forEach(dgv => {
                workStateArr.push(dgv.workState)
              })
              that.findMhkadvInfo(dgnInfo.peType, workStateArr, dgnInfo.ifRhk, result => {
                for (const dgnadv of dgnadvList) {
                  dgnadv.dgnmhkadvList = []
                  const dgnadvInfo = result['workState' + dgnadv.workState]
                  if (dgnadvInfo) {
                    const badrsnList = dgnadv.badrsnList || []
                    if (badrsnList) {
                      const row = {}
                      row.hazardCodes = []
                      row.hazardCodesArr = []
                      badrsnList.forEach(badrsn => {
                        row.hazardCodes.push(badrsn.hazards)
                        row.hazardCodesArr.push(badrsn)
                      })
                      row.dgnadvInfo = dgnadvInfo
                      row.dgnadvCode = dgnadvInfo.dgnadvCode
                      row.mhkadvType = dgnadvInfo.mhkadvType
                      dgnadv.dgnmhkadvList.push(row)
                      const advData = that.generateAdvice(dgnadv)
                      if (advData) {
                        that.$set(dgnadv, 'dgnadv', advData.dgnadv)
                        that.$set(dgnadv, 'mhkadv', advData.mhkadv)
                      }
                    }
                  }
                }
                callback()
              })
            }
          } else {
            callback()
          }
        }
      } else {
        callback()
      }
    },

    /**
     * 初始化主检医生
     */
    initDgndoctorList(dgndoctorList) {
      const jointDoctorNameArr = []
      // 联合主检医生
      this.dgndoctorList = []
      if (dgndoctorList) {
        const examDoctorUidArr = []
        dgndoctorList.forEach(doc => {
          if (!this.inspectionOccuForm.ifEdit || (this.users.uid !== doc.examDoctorUid && this.jointPopoverForm.ifShowAddBtn)) {
            examDoctorUidArr.push(doc.examDoctorUid)
            jointDoctorNameArr.push(doc.examDoctor)
          }
        })
        if (examDoctorUidArr.length > 0) {
          const doctorList = this.jointPopoverForm.doctorList
          if (doctorList && doctorList.length > 0) {
            doctorList.forEach(dov => {
              if (examDoctorUidArr.indexOf(dov.examDoctorUid) !== -1) {
                this.dgndoctorList.push(dov)
              }
            })
          }
        }
      }
      this.jointDoctorName = jointDoctorNameArr.join('、')
    },
    /**
     * 在岗状态切换
     * @param index
     */
    initWorkStateData(dgnadvList) {
      const that = this
      if (dgnadvList) {
        dgnadvList.forEach((dgnadv, index) => {
          // 加载主检结论配置信息
          Tools.workStateMhkadvList(that, [dgnadv.workState], mhkadvstate => {
            const mhkadvList = that.getMhkadvList(dgnadv.workState, mhkadvstate, dgnadv)
            that.mhkadvstateMap.set('workstate' + dgnadv.workState, mhkadvList)
            const dgnmhkadvList = dgnadv.dgnmhkadvList
            const badrsnList = dgnadv.badrsnList
            const bhkitmcombiList = dgnadv.bhkitmcombiList
            that.$set(dgnadv, 'mhkadv', dgnadv.mhkadv || '')
            that.$set(dgnadv, 'dgnadv', dgnadv.dgnadv || '')
            if (dgnmhkadvList) {
              dgnmhkadvList.forEach((mhkadv, rowIndex) => {
                that.$set(mhkadv, 'hazardSelectList', [])
                that.$set(mhkadv, 'hazardCodesArr', [])
                that.$set(mhkadv, 'noInspectedSelectList', [])
                that.$set(mhkadv, 'noInspectedCodesArr', [])
                that.$set(mhkadv, 'abnormalItemSelect', [])
                that.$set(mhkadv, 'abnormalItemArr', [])
                that.$set(mhkadv, 'mhkadvTypeList', mhkadvList)
                that.$set(mhkadv, 'rhkSelectItems', [])
                that.$set(mhkadv, 'rhkItemsArr', [])
                that.$set(mhkadv, 'contemList', [])
                that.$set(mhkadv, 'aimpathermaList', [])
                that.$set(mhkadv, 'occDiseasesArr', [])
                that.$set(mhkadv, 'contraindicationList', [])
                that.$set(mhkadv, 'contemList', [])
                that.$set(mhkadv, 'contemObjArr', [])
                // 危害因素/未检项目 回显
                this.initHazardMissItem(mhkadv, badrsnList)
                // 异常项目 回显
                this.initAbnormalItem(mhkadv, bhkitmcombiList)
                // 职业禁忌证 回显
                if (mhkadv.hazardCodesArr && mhkadv.tabooSymptoms && mhkadv.tabooSymptoms.length > 0) {
                  this.mergeContraindication(mhkadv, rowIndex, true)
                }
                // 职业疑似病 回显
                if (mhkadv.hazardCodesArr && mhkadv.occDiseases && mhkadv.occDiseases.length > 0) {
                  this.mergeAimpatherma(mhkadv, rowIndex, true)
                }
                // 复检项目回显
                if (mhkadv.rhkItems && mhkadv.rhkItems.length > 0) {
                  Tool.bhkitmAndChgitmList(this, function(data) {
                    const rhkItems = []
                    const rhkItemsArr = []
                    const rhkitemNames = []
                    data.forEach(rhk => {
                      if (mhkadv.rhkItems.indexOf(rhk.bhkitmcombiCode) !== -1) {
                        rhkItems.push(rhk.bhkitmcombiCode)
                        rhkitemNames.push(rhk.bhkitmcombiName)
                        rhkItemsArr.push(rhk)
                      }
                    })
                    that.$set(mhkadv, 'rhkItems', rhkItems)
                    that.$set(mhkadv, 'rhkItemsArr', rhkItemsArr)
                    that.$set(mhkadv, 'rhkitemNames', rhkitemNames.join('，'))
                  })
                }
                // 其他疾病回显
                this.$set(mhkadv, 'sicknesArr', [])
                this.$set(mhkadv, 'sicknesList', [])
                this.$set(mhkadv, 'sicknessNames', mhkadv.sicknessNames || mhkadv.hstNames)
                // if (mhkadv.sicknesArr && mhkadv.sicknesArr.length > 0) {
                //   this.$msApiCache.currencyCacheValue(this, '/npe/getAllBasicSicknesList-0', false, CodeEnum.SICKNESSES.key, 'sicknesList', sicknesList => {
                //     const sicknesArr = []
                //     const sickness = []
                //     const sicknessNames = []
                //     sicknesList.forEach(sick => {
                //       if (mhkadv.sicknesArr.indexOf(sick.sicknesCode) !== -1) {
                //         sicknesArr.push(sick.sicknesCode)
                //         sicknessNames.push(sick.sicknesName)
                //         sickness.push(sick)
                //       }
                //     })
                //     that.$set(mhkadv, 'sicknesArr', sicknesArr)
                //     that.$set(mhkadv, 'sicknesList', sickness)
                //     that.$set(mhkadv, 'sicknessNames', sicknessNames.join('，'))
                //   })
                // }
                // 限制条件
                if (mhkadv.contemArr && mhkadv.contemArr.length > 0) {
                  // 加载限制条件
                  Tools.parameterContemList(that, mhkadv.abnormalItem, contemList => {
                    if (contemList) {
                      const contemArr = []
                      const contemLists = []
                      contemList.forEach(con => {
                        if (mhkadv.contemArr.indexOf(con.rid) !== -1) {
                          contemLists.push(con)
                          contemArr.push(con.rid)
                        }
                      })
                      that.$set(mhkadv, 'contemArr', contemArr)
                      that.$set(mhkadv, 'contemObjArr', contemLists)
                      that.$set(mhkadv, 'contemList', contemLists)
                    }
                  })
                }
                // 主检建议回显
                const dgnadvInfo = mhkadvList.find(adv => {
                  return adv.dgnadvCode === mhkadv.dgnadvCode
                })
                if (dgnadvInfo) {
                  that.$set(mhkadv, 'dgnadvInfo', dgnadvInfo)
                  that.$set(mhkadv, 'dgnadvInfoOld', dgnadvInfo.dgnadvCode)
                  that.$set(mhkadv, 'mhkadvType', dgnadvInfo.mhkadvType)
                  if (dgnadvInfo.mhkadvType === CodeEnum.BASIC_CONCLUSION_N0NOEVA.key || dgnadvInfo.mhkadvType === CodeEnum.BASIC_CONCLUSION_FSNOEVA.key) {
                    that.$set(mhkadv, 'addAdviceDisabled', true)
                  } else {
                    that.$set(mhkadv, 'addAdviceDisabled', false)
                  }
                } else {
                  that.$set(mhkadv, 'dgnadvCode', '')
                  that.$set(mhkadv, 'mhkadvType', '')
                }
              })
            }
            if (index === 0) {
              that.tabEventActive(0)
              that.$store.commit('ROUTER_LOADING', false)
            }
            if (index === dgnadvList.length - 1) {
              that.ifWatchMark = true
            }
          })
        })
      } else {
        that.tabEventActive(0)
        that.$store.commit('ROUTER_LOADING', false)
      }
    },
    /**
     * 缓存历史数据
     */
    cacheOldFormData() {
      this.editingMark = Tool.compareParameterModify(this)
      this.$emit('changeEditingMark', Tool.compareParameterModify(this))
    },
    /**
     * 初始化危害因素和未检项目
     */
    initHazardMissItem(mhkadv, badrsnList) {
      // 危害因素
      if (mhkadv.hazardCodes && mhkadv.hazardCodes.length > 0) {
        const hazardCodes = []
        const hazardCodesArr = []
        badrsnList.forEach(badrsn => {
          if (mhkadv.hazardCodes.indexOf(badrsn.hazards) !== -1) {
            hazardCodes.push(badrsn.hazards)
            hazardCodesArr.push(badrsn)
          }
        })
        mhkadv.hazardCodes = hazardCodes
        mhkadv.hazardCodesArr = hazardCodesArr
        mhkadv.hazardSelectList = hazardCodesArr
      }
      // 未检项目
      let noInspectedCodesList = []
      badrsnList.forEach(badrsn => {
        if (badrsn.missBhkitmcombiList && badrsn.missBhkitmcombiList.length > 0) {
          // 未检项目添加危害因素标识
          const hazardsMiss = badrsn.missBhkitmcombiList.map(d => {
            return {
              ...d,
              formHazards: badrsn.hazards
            }
          })
          noInspectedCodesList.push(...hazardsMiss)
        }
      })
      // 保存所有危害因素自己的未检项目
      const allNoInspectedCodesArr = _.cloneDeep(noInspectedCodesList) || []
      // 去重
      noInspectedCodesList = _.uniqBy(noInspectedCodesList, 'bhkitmcombiCode')
      const allMissItemCodes = noInspectedCodesList.map(d => d.bhkitmcombiCode) || []
      // 若没提交过，一开始初始化时将所有未检项目都勾选
      mhkadv.noInspectedCodes = mhkadv.abnormalMissItem && mhkadv.abnormalMissItem.length > 0 ? mhkadv.abnormalMissItem : allMissItemCodes
      mhkadv.noInspectedCodesArr = allNoInspectedCodesArr
      mhkadv.noInspectedSelectList = noInspectedCodesList
    },

    /**
     * 初始化异常项目
     */
    initAbnormalItem(mhkadv, bhkitmcombiList) {
      if (mhkadv.abnormalItem && mhkadv.abnormalItem.length > 0) {
        const abnormalItem = []
        const abnormalItemArr = []
        bhkitmcombiList.forEach(combi => {
          if (mhkadv.abnormalItem.indexOf(combi.bhkitmcombiCode) !== -1) {
            abnormalItem.push(combi.bhkitmcombiCode)
            abnormalItemArr.push(combi)
          }
        })
        mhkadv.abnormalItem = abnormalItem
        mhkadv.abnormalItemArr = abnormalItemArr
        mhkadv.abnormalItemSelect = abnormalItemArr
      }
    },

    /**
     * 在岗状态切换
     * @param index
     */
    tabEventActive(index) {
      if (index == this.zyTabList.length - 1) {
        this.isShowHealthAdvice = true
        // 刷新疾病拖拽
        this.$refs.welfareRef.initSortable()
        // this.$refs.welfareRef.changeDetailHeight()
        return
      } else {
        this.isShowHealthAdvice = false
      }
      this.zyActive = index
      const that = this
      that.workStateForm = that.inspectionOccuForm.dgnadvList[index]
      if (!that.workStateForm.dgnmhkadvList) {
        that.$set(that.workStateForm, 'dgnmhkadvList', [])
      }
      // 默认显示一行空数据
      if (that.workStateForm.dgnmhkadvList.length === 0) {
        that.addHazardRow(0)
      } else {
        that.workStateForm.dgnmhkadvList.forEach((data, index) => {
          // 其他疾病或者异常
          if (data.mhkadvType === CodeEnum.BASIC_CONCLUSION_OTHER.key && data.hstNames) {
            that.$nextTick(function() {
              // const filterSex = that.sex === CodeEnum.CODE_SEX_MAN.key ? CodeEnum.CODE_SEX_WOMAN.key : that.sex === CodeEnum.CODE_SEX_WOMAN.key ? CodeEnum.CODE_SEX_MAN.key : ''
              // 过滤性别
              // if (filterSex) {
              //   that.$refs['sicknessRef' + index] && that.$refs['sicknessRef' + index].setFilterSex(filterSex)
              // }
              if (that.$refs['sicknessRef' + index]) {
                that.$refs['sicknessRef' + index].setInput(data.hstNames)
                Tool.changeStyle(that)
              }
            })
          }
          // 复检建议回显复检项目
          if (data.dgnadvInfo && data.dgnadvInfo.ifRhk) {
            Tool.bhkitmAndChgitmList(that, function(data) {
              that.$refs['rhkitemcomplexRef' + index]?.setLinearDataList(data)
              Tool.changeStyle(that)
            })
            if (data.rhkItems && data.rhkItems.length > 0) {
              that.$nextTick(function() {
                that.$refs['rhkitemcomplexRef' + index]?.setEchoCheckDataCodeList(data.rhkItems)
              })
            }
          }
          that.$nextTick(function() {
            if (data.hazardCodes && that.$refs['hazardCodesRef' + index]) {
              // 危害因素回显
              that.$refs['hazardCodesRef' + index].setMultipSelectDataList(data.hazardSelectList, data.hazardCodes)
            }
            if (data.hazardCodes && that.$refs['noInspectedCodesRef' + index]) {
              // 未检项目回显
              that.$refs['noInspectedCodesRef' + index].setMultipSelectDataList(data.noInspectedSelectList, data.noInspectedCodes)
            }
            if (data.abnormalItem && that.$refs['abnormalItemRef' + index]) {
              // 异常项目回显
              that.$refs['abnormalItemRef' + index].setMultipSelectDataList(data.abnormalItemSelect, data.abnormalItem)
            }
            if (data.occDiseases && that.$refs['occDiseases' + index]) {
              // 疑似职业病
              that.$refs['occDiseases' + index].setMultipSelectDataList(data.aimpathermaList, data.occDiseases)
            }
            if (data.tabooSymptoms && that.$refs['tabooSymptoms' + index]) {
              // 职业禁忌证
              that.$refs['tabooSymptoms' + index].setMultipSelectDataList(data.contraindicationList, data.tabooSymptoms)
            }
            if (data.abnormalItem && that.$refs['contemArr' + index]) {
              // 限制条件
              Tools.parameterContemList(that, data.abnormalItem, contemList => {
                // that.$set(row, 'contemList', contemList)
                this.$nextTick(() => {
                  this.$refs['contemArr' + index] && this.$refs['contemArr' + index].setDataList(contemList)
                  this.$refs['contemArr' + index] && this.$refs['contemArr' + index].setInput(data.contemName)
                })
              })
              // that.$refs['contemArr' + index].setMultipSelectDataList(data.contemList, data.contemArr)
            }
            Tool.changeStyle(that)
          })
        })
      }
      // 照射种类
      if (that.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key) {
        const prfraysrtList = that.workStateForm.prfraysrtList
        const prfraysrtArr = []
        if (prfraysrtList) {
          prfraysrtList.forEach(prf => {
            prfraysrtArr.push(prf.prfraysrtName)
          })
        }
        that.$set(that.workStateForm, 'prfraysrtStr', prfraysrtArr.join('、'))
      }
      that.initAssistInspection()
      that.$nextTick(function() {
        that.$refs.workStateForm && that.$refs.workStateForm.clearValidate()
      })
    },

    /**
     * 恢复科室结论
     */
    recoveryResult() {
      // 科室结果有值 则需要提醒是否覆盖
      if (this.inspectionOccuForm.chkcsion) {
        this.comfirmChangeDeptResults(() => {
          this.generateDeptResults()
        })
      } else {
        this.generateDeptResults()
      }
    },
    /**
     * 生成科室结果
     */
    generateDeptResults() {
      const flwcntConcDetailList = this.inspectionOccuForm.flwcntConcDetailList
      if (flwcntConcDetailList && flwcntConcDetailList.length > 0) {
        this.inspectionOccuForm.chkcsion = ''
        let chkcsion = ''
        flwcntConcDetailList.forEach((conc, idx) => {
          if (conc.ifListenDept) {
            chkcsion += idx + 1 + '、【' + conc.deptName + '】：' + conc.organSummary + '\n'
          } else {
            chkcsion += idx + 1 + '、【' + conc.deptName + '】：' + conc.organSummary.replaceAll('\n', '；') + '\n'
          }
        })
        chkcsion += this.inspectionOccuForm.peType == CodeEnum.PE_PROFESSIONAL.key ? this.zyfszjQualifiedWords.zyzjDeptQualified : this.zyfszjQualifiedWords.fszjDeptQualified
        this.inspectionOccuForm.chkcsion = chkcsion
      } else {
        // this.$msApiCache.parameterCacheValue(this, CodeEnum.QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
        //   this.inspectionOccuForm.chkcsion = parameterValue
        // })
        this.inspectionOccuForm.chkcsion = this.inspectionOccuForm.peType == CodeEnum.PE_PROFESSIONAL.key ? this.zyfszjQualifiedWords.zyzjAllQualified : this.zyfszjQualifiedWords.fszjAllQualified
      }
      this.$nextTick(() => {
        this.$refs.workStateForm.clearValidate(['chkcsion'])
      })
    },
    /**
     * 置为合格的科室结论，获取在线配置参数
     */
    qualifiedResult() {
      // this.$msApiCache.parameterCacheValue(this, CodeEnum.QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
      //   if (this.inspectionOccuForm.chkcsion) {
      //     this.comfirmChangeDeptResults(() => {
      //       this.inspectionOccuForm.chkcsion = parameterValue
      //     })
      //   } else {
      //     this.inspectionOccuForm.chkcsion = parameterValue
      //   }
      // })
      if (this.inspectionOccuForm.chkcsion) {
        this.comfirmChangeDeptResults(() => {
          this.inspectionOccuForm.chkcsion = this.inspectionOccuForm.peType == CodeEnum.PE_PROFESSIONAL.key ? this.zyfszjQualifiedWords.zyzjAllQualified : this.zyfszjQualifiedWords.fszjAllQualified
        })
      } else {
        this.inspectionOccuForm.chkcsion = this.inspectionOccuForm.peType == CodeEnum.PE_PROFESSIONAL.key ? this.zyfszjQualifiedWords.zyzjAllQualified : this.zyfszjQualifiedWords.fszjAllQualified
      }
      this.$refs.workStateForm.clearValidate(['chkcsion'])
    },
    // 重新编号
    recode() {
      const inputString = this.inspectionOccuForm.chkcsion
      const lines = inputString.split('\n')
      // 定义一个计数器，用于重新编号
      let counter = 1
      // 定义一个数组，用于存储重新编号后的行
      const resultLines = []

      // 遍历每一行
      for (const line of lines) {
        // 如果当前行不包含"【"，则保留原样
        if (line.indexOf('【') === -1) {
          resultLines.push(line)
          continue
        }
        // 如果包含"【"，则重新编号
        resultLines.push(`${counter}、${line.substring(line.indexOf('【'))}`)
        counter++
      }

      this.inspectionOccuForm.chkcsion = resultLines.join('\n')
      // 将结果数组合并成一个字符串，并返回
    },
    /**
     * 确实是否覆盖
     */
    comfirmChangeDeptResults(callback) {
      this.$msSystem
        .windowTop()
        .vm.$confirm('已填写科室结果，是否确定覆盖？', '信息提示', {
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
          callback()
        })
        .catch(() => {})
    },

    /**
     *生成处理之前的处理
     */
    beforeGenerateAdvice() {
      // 主检结论或者处理建议有值 则需要提醒是否覆盖
      const that = this
      const bool = this.validateHazardAllInvolve(that.workStateForm)
      if (bool) {
        this.$msSystem.message(that.workStateForm.wrkstaName + '存在危害因素未处理', 'error')
        return
      }
      if (that.workStateForm.dgnadv || that.workStateForm.mhkadv) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('已填写主检结论或处理建议，是否确定重新生成？', '信息提示', {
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
            const data = that.generateAdvice(that.workStateForm)
            if (data) {
              that.$set(that.workStateForm, 'ifUpdate', false)
              that.$set(that.workStateForm, 'dgnadv', data.dgnadv)
              that.$set(that.workStateForm, 'mhkadv', data.mhkadv)
            }
          })
          .catch(() => {})
      } else {
        const data = that.generateAdvice(that.workStateForm)
        if (data) {
          that.$set(that.workStateForm, 'ifUpdate', false)
          that.$set(that.workStateForm, 'dgnadv', data.dgnadv)
          that.$set(that.workStateForm, 'mhkadv', data.mhkadv)
        }
      }
      this.$nextTick(() => {
        this.$refs.workStateForm.clearValidate(['mhkadv', 'dgnadv'])
      })
    },

    /**
     * 生成处理建议
     */
    generateAdvice(work) {
      const dgnmhkadvList = work.dgnmhkadvList
      const bhkitmcombiList = work.bhkitmcombiList || [] // 科室小结
      const dgnadvArrMap = new Map()
      const mhkadvArrMap = new Map()
      let wjycData = {}
      // 找出未见异常的处理结论
      const noYcAdvice = dgnmhkadvList.find(dgn => {
        return dgn.dgnadvInfo.mhkadvType === CodeEnum.BASIC_CONCLUSION_WJYC.key
      })
      if (noYcAdvice) {
        wjycData = this.replaceDgnadv(noYcAdvice, work.workState, bhkitmcombiList)
      }
      dgnmhkadvList.forEach(item => {
        // if (item.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_WJYC.key) {
        const data = this.replaceDgnadv(item, work.workState, bhkitmcombiList)
        if (data) {
          let dgnadvVar = dgnadvArrMap.get(data.dgnadv)
          if (!dgnadvVar) {
            dgnadvVar = data.hazards
          } else {
            dgnadvVar = [...dgnadvVar, ...data.hazards]
          }
          dgnadvArrMap.set(data.dgnadv, dgnadvVar)
          let mhkadvVar = mhkadvArrMap.get(data.mhkadv)
          if (!mhkadvVar) {
            mhkadvVar = data.hazards
          } else {
            mhkadvVar = [...mhkadvVar, ...data.hazards]
          }
          mhkadvArrMap.set(data.mhkadv, mhkadvVar)
        }
        // }
      })

      //只有未见异常的结论
      if (noYcAdvice) {
        if (!mhkadvArrMap.get(wjycData.mhkadv)) {
          mhkadvArrMap.set(wjycData.mhkadv, wjycData.hazards)
        }
        if (!dgnadvArrMap.get(wjycData.dgnadv)) {
          dgnadvArrMap.set(wjycData.dgnadv, wjycData.hazards)
        }
      }

      // 不同的主检结论
      let dgnadv = ''
      dgnadvArrMap.forEach((value, key, index) => {
        if (value) {
          const val = key.replaceAll('<' + CodeEnum.BASIC_TEMPLATE_HAZARDS.value + '>', value.join('、'))
          dgnadv += val + (index === dgnadvArrMap.length - 1 ? '' : '\r\n')
        } else {
          dgnadv += key + (index === dgnadvArrMap.length - 1 ? '' : '\r\n')
        }
      })
      let mhkadv = ''

      mhkadvArrMap.forEach((value, key, index) => {
        if (value) {
          const val = key.replaceAll('<' + CodeEnum.BASIC_TEMPLATE_HAZARDS.value + '>', value.join('、'))
          mhkadv += val + (index === mhkadvArrMap.length - 1 ? '' : '\r\n')
        } else {
          mhkadv += key + (index === mhkadvArrMap.length - 1 ? '' : '\r\n')
        }
      })
      return { dgnadv: dgnadv, mhkadv: mhkadv }
    },

    // 替换每一行的主见结论和处理建议
    replaceDgnadv(item, workState, bhkitmcombiList) {
      // 危害因素
      const hazardsArr = []
      if (item.hazardCodesArr) {
        item.hazardCodesArr.forEach(hazard => {
          hazardsArr.push(hazard.badrsnName)
        })
      }
      // 未检项目
      const missItem = []
      if (item.noInspectedCodes) {
        item.noInspectedCodes.forEach(noInspectedCode => {
          const target = item.noInspectedCodesArr.find(obj => obj.bhkitmcombiCode === noInspectedCode)
          if (target) {
            missItem.push(target.bhkitmcombiName)
          }
        })
      }
      // 体检项目
      const itemArr = []
      if (item.abnormalItemArr) {
        item.abnormalItemArr.forEach(item => {
          itemArr.push(item.bhkitmcombiName)
        })
      }
      // 复检项目
      const fjItemArr = []
      if (item.rhkItemsArr) {
        item.rhkItemsArr.forEach(item => {
          fjItemArr.push(item.bhkitmcombiName)
        })
      }
      // 疾病
      // const sicknessArr = []
      // if (item.sicknesList) {
      //   item.sicknesList.forEach(item => {
      //     sicknessArr.push(item.sicknesName)
      //   })
      // }
      // 禁忌证
      const tabooSymptomsArr = []
      if (item.tabooSymptomsArr) {
        item.tabooSymptomsArr.forEach(item => {
          tabooSymptomsArr.push(item.contraindicationName)
        })
      }
      // 疑似职业病
      const occDiseasesArr = []
      if (item.occDiseasesArr) {
        item.occDiseasesArr.forEach(item => {
          occDiseasesArr.push(item.aimpathermaName)
        })
      }
      // 复检日期
      let rhkDate = ''
      if (item.rhkDate) {
        rhkDate = this.$msSystem.formatDate(item.rhkDate, 'YYYY-MM-DD')
      }
      // 复检描述
      let rhkDesc = ''
      if (item.rhkNum) {
        if (item.rhkNum > 1) {
          rhkDesc = item.rhkNum + '次检查，每次间隔' + item.rhkIntDay + '天'
        } else {
          rhkDesc = '检查'
        }
      }
      // 限制条件
      const contemNames = []
      if (item.contemName) {
        contemNames.push(item.contemName)
        // item.contemObjArr.forEach(item => {
        //   contemNames.push(item.contem)
        // })
      }
      // 科室小结
      let deptSummary = []
      if (item.abnormalItemArr && item.abnormalItemArr.length) {
        item.abnormalItemArr.forEach(item => {
          if (item.organSummary) {
            deptSummary.push(item.organSummary)
          }
        })
      }
      // 科室小结去重
      if (deptSummary && deptSummary.length) {
        deptSummary = [...new Set(deptSummary)]
      }
      // 检查周期
      let checkCycle = []
      if (item.hazardCodesArr && item.hazardCodesArr.length) {
        item.hazardCodesArr.forEach(e => {
          if (e.checkCycle) {
            checkCycle.push(e.checkCycle)
          }
        })
      }
      // 检查周期去重
      if (checkCycle && checkCycle.length) {
        checkCycle = [...new Set(checkCycle)]
      }
      let dgnadv = ''
      let mhkadv = ''
      if (item.dgnadvInfo) {
        if (item.dgnadvInfo.dgnadv) {
          dgnadv = this.mhkadvReplaceAll(item.dgnadvInfo.dgnadv, hazardsArr.join('、'), itemArr.join('、'), fjItemArr.join('、'), item.sicknessNames, tabooSymptomsArr.join('、'), occDiseasesArr.join('、'), rhkDate, rhkDesc, contemNames.join('、'), deptSummary.join('\n'), checkCycle.join('、'), missItem.join('、'))
        }
        const mhkadvArr = item.dgnadvInfo.mhkadv?.split('@@') || []
        const advMess = mhkadvArr.find(item => {
          return item.startsWith('<' + workState + '>')
        })
        if (advMess) {
          mhkadv = this.mhkadvReplaceAll(advMess.replaceAll('<' + workState + '>', ''), hazardsArr.join('、'), itemArr.join('、'), fjItemArr.join('、'), item.sicknessNames, tabooSymptomsArr.join('、'), occDiseasesArr.join('、'), rhkDate, rhkDesc, contemNames.join('、'), deptSummary.join('\n'), checkCycle.join('、'), missItem.join('、'))
        }
      }
      return { dgnadv: dgnadv, mhkadv: mhkadv, hazards: hazardsArr, missItem: missItem }
    },

    /**
     * 选择处理建议
     *  // 需按照危害因素合并，先不处理危害因素替换
     */
    mhkadvReplaceAll(adv, hazards, items, fjItems, sickness, tabooSymptoms, occDiseasesArr, rhkDate, rhkDesc, contemNames, deptSummary, checkCycle, missItem) {
      if (adv) {
        adv = adv
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_PRO.value + '>', items)
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_REPEAT.value + '>', fjItems)
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_OTHER.value + '>', sickness)
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_TABOO.value + '>', tabooSymptoms)
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_OCC.value + '>', occDiseasesArr)
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_DATE.value + '>', rhkDate)
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_DES.value + '>', rhkDesc)
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_LIMIT.value + '>', contemNames)
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_SUM.value + '>', deptSummary.length ? `\n${deptSummary}\n` : '')
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_PERIOND.value + '>', checkCycle.length ? `${checkCycle}` : '')
          .replaceAll('<' + CodeEnum.BASIC_TEMPLATE_UNINSPECTED_ITEMS.value + '>', missItem)
      }
      if (adv.startsWith(':') || adv.startsWith('：')) {
        adv = adv.substring(1)
      }
      return adv
    },
    /**
     * 主检结论、处理建议
     */
    selectAdvice(code) {
      this.commonWordsDialog.wordsSimpleCode = code.key
      if (code.key === CodeEnum.PE_WELFARE.key) {
        this.commonWordsDialog.title = '健康建议'
      } else {
        this.commonWordsDialog.title = code.value
      }

      if (code.key === CodeEnum.CODE_MHKADV.key) {
        // 主检结论
        this.$msApiCache.simpleCodeCacheValue(this, code.key, data => {
          this.keyName = 'codeName'
          this.$refs.proposalOccuIndex && this.$refs.proposalOccuIndex.setShowDialog(data)
        })
      }
      // if (code.key === CodeEnum.CODE_MEDADV.key) {
      //   // 医学建议
      //   this.$msApiCache.simpleCodeCacheValue(this, code.key, data => {
      //     this.keyName = 'codeName'
      //     this.$refs.proposalOccuIndex && this.$refs.proposalOccuIndex.setShowDialog(data)
      //   })
      // }
      if (code.key === CodeEnum.CODE_DGNADV.key) {
        // 处理建议(过滤职业、放射)
        const data = this.proposalList.filter(item => item.mhktpe == this.inspectionOccuForm.peType || item.mhktpe == CodeEnum.MAININSPECTION_TYPE_CURRENCY.key)
        this.keyName = 'mhkadv'
        this.$refs.proposalOccuIndex && this.$refs.proposalOccuIndex.setShowDialog(data)
      }
      if (code.key === CodeEnum.PE_WELFARE.key) {
        this.keyName = 'mhkadv'
        // 福利主检健康建议展示
        this.$refs.proposalOccuIndex && this.$refs.proposalOccuIndex.setShowDialog(this.commonWords)
      }
    },
    /**
     * 常用语表选择
     */
    comfirmWords(multipleSelection) {
      let words = ''
      if (multipleSelection) {
        multipleSelection.forEach((row, index) => {
          let ifExtis = false
          if (this.commonWordsDialog.wordsSimpleCode === CodeEnum.CODE_DGNADV.key && this.workStateForm.dgnadv.indexOf(row.mhkadv) !== -1) {
            // 处理建议
            ifExtis = true
          } else if (this.commonWordsDialog.wordsSimpleCode === CodeEnum.CODE_MHKADV.key && this.workStateForm.mhkadv.indexOf(row.codeName) !== -1) {
            // 主检结论
            ifExtis = true
          } else if (this.commonWordsDialog.wordsSimpleCode === CodeEnum.PE_WELFARE.key && this.inspectionOccuForm.advice.indexOf(row.mhkadv) !== -1) {
            // 福利健康建议
            ifExtis = true
          }
          if (!ifExtis) {
            if (index === multipleSelection.length - 1) {
              words += this.commonWordsDialog.wordsSimpleCode === CodeEnum.CODE_DGNADV.key || this.commonWordsDialog.wordsSimpleCode === CodeEnum.PE_WELFARE.key ? row.mhkadv : row.codeName
            } else {
              words += this.commonWordsDialog.wordsSimpleCode === CodeEnum.CODE_DGNADV.key || this.commonWordsDialog.wordsSimpleCode === CodeEnum.PE_WELFARE.key ? row.mhkadv + '\r\n' : row.codeName + '\r\n'
            }
          }
        })
      }
      if (words) {
        if (this.commonWordsDialog.wordsSimpleCode === CodeEnum.CODE_DGNADV.key) {
          if (!this.workStateForm.dgnadv) {
            this.$set(this.workStateForm, 'dgnadv', '')
          }
          this.$set(this.workStateForm, 'dgnadv', this.workStateForm.dgnadv + '\r\n' + words)
        } else if (this.commonWordsDialog.wordsSimpleCode === CodeEnum.CODE_MHKADV.key) {
          if (!this.workStateForm.mhkadv) {
            this.$set(this.workStateForm, 'mhkadv', '')
          }
          this.$set(this.workStateForm, 'mhkadv', this.workStateForm.mhkadv + '\r\n' + words)
        } else if (this.commonWordsDialog.wordsSimpleCode === CodeEnum.PE_WELFARE.key) {
          // 福利健康建议
          if (!this.inspectionOccuForm.advice) {
            this.$set(this.inspectionOccuForm, 'advice', '')
          }
          const newAdvice = this.inspectionOccuForm.advice ? this.inspectionOccuForm.advice + '\r\n' + words : words
          this.$set(this.inspectionOccuForm, 'advice', newAdvice)
        }
      }
      this.$nextTick(() => {
        this.$refs.workStateForm.clearValidate(['mhkadv', 'dgnadv'])
      })
    },
    /**
     * 根据体检类型和在岗状态筛选出可选择的主检建议
     */
    getMhkadvList(workState, mhkadvstateList, dgnadv) {
      //人员存在重点、必检项目缺项时，处理建议下拉列表中增加不予评价建议
      const bypjFlag = dgnadv.bhkitmcombiList.find(bhkitm => {
        if (bhkitm.stdcombiIfImportant || bhkitm.stdcombiIsMust) {
          const bhksubList = bhkitm.bhksubList || []
          const sub = bhksubList.find(sub => {
            return sub.ifMissItem
          })
          if (sub) {
            return true
          } else {
            return false
          }
        } else {
          return false
        }
      })
      let mhkadvTypeArr = []
      // 职业
      if (this.inspectionOccuForm.peType === CodeEnum.PE_PROFESSIONAL.key) {
        if (workState === CodeEnum.WORK_BEFORE.key) {
          mhkadvTypeArr = [CodeEnum.BASIC_CONCLUSION_WJYC.key, CodeEnum.BASIC_CONCLUSION_FC.key, CodeEnum.BASIC_CONCLUSION_JJZ.key, CodeEnum.BASIC_CONCLUSION_OTHER.key]
        } else if (workState === CodeEnum.WORK_DURING.key || workState === CodeEnum.WORK_HEALTH.key) {
          mhkadvTypeArr = [CodeEnum.BASIC_CONCLUSION_WJYC.key, CodeEnum.BASIC_CONCLUSION_FC.key, CodeEnum.BASIC_CONCLUSION_JJZ.key, CodeEnum.BASIC_CONCLUSION_ZYB.key, CodeEnum.BASIC_CONCLUSION_OTHER.key]
        } else if (workState === CodeEnum.WORK_LEAVE.key || workState === CodeEnum.WORK_AFTER.key) {
          mhkadvTypeArr = [CodeEnum.BASIC_CONCLUSION_WJYC.key, CodeEnum.BASIC_CONCLUSION_FC.key, CodeEnum.BASIC_CONCLUSION_ZYB.key, CodeEnum.BASIC_CONCLUSION_OTHER.key]
        }
        if (bypjFlag) {
          mhkadvTypeArr.push(CodeEnum.BASIC_CONCLUSION_N0NOEVA.key)
        }
      } else if (this.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key) {
        // 放射
        if (workState === CodeEnum.WORK_BEFORE.key) {
          mhkadvTypeArr = [CodeEnum.BASIC_CONCLUSION_FSFC.key, CodeEnum.BASIC_CONCLUSION_KCS.key, CodeEnum.BASIC_CONCLUSION_XZCS.key, CodeEnum.BASIC_CONCLUSION_BYCS.key]
        } else if (workState === CodeEnum.WORK_DURING.key || workState === CodeEnum.WORK_ACCIDENT.key || workState === CodeEnum.WORK_EMERGENCY.key) {
          mhkadvTypeArr = [CodeEnum.BASIC_CONCLUSION_KCS.key, CodeEnum.BASIC_CONCLUSION_XZCS.key, CodeEnum.BASIC_CONCLUSION_ZSTL.key, CodeEnum.BASIC_CONCLUSION_BYCS.key]
        } else if (workState === CodeEnum.WORK_LEAVE.key) {
          mhkadvTypeArr = [CodeEnum.BASIC_CONCLUSION_FSFC.key, CodeEnum.BASIC_CONCLUSION_KYLG.key, CodeEnum.BASIC_CONCLUSION_ZYLJG.key]
        }
        if (bypjFlag) {
          mhkadvTypeArr.push(CodeEnum.BASIC_CONCLUSION_FSNOEVA.key)
        }
      }
      // 特殊的处理建议，当前人涉及的危害因素或者异常项目才展示
      // 当前人涉及的危害因素
      const hazardCodes = dgnadv.badrsnList.map(item => item.hazards)
      // 当前人涉及到的异常项目
      const bhkitmcombis = dgnadv.bhkitmcombiList.map(item => item.bhkitmcombiCode)
      this.$set(dgnadv, 'badrsnCodeArr', hazardCodes)
      this.$set(dgnadv, 'bhkitmcombiCodeArr', bhkitmcombis)
      const arr = []
      mhkadvstateList.forEach(mhk => {
        if (mhkadvTypeArr.indexOf(mhk.mhkadvType) !== -1) {
          const parameterDgnadvList = mhk.parameterDgnadvList
          parameterDgnadvList.forEach(dgn => {
            // 过滤是否用于复检人员
            if (this.inspectionOccuForm.ifRhk === dgn.ifOnlyRhk) {
              // 当前人员涉及的异常项目是否与处理建议中的异常项目有交接
              const bhkitmcombiCodeList = dgn.bhkitmcombiCodeList || []
              const diffCombi = bhkitmcombiCodeList.filter(combi => {
                return bhkitmcombis.indexOf(combi) !== -1
              })
              // 当前人员涉及的危害因素是否与处理建议中的危害因素有交接
              const badrsnList = dgn.badrsnList || []
              const diffHazard = badrsnList.filter(badrsn => {
                return hazardCodes.indexOf(badrsn) !== -1
              })
              let ifShow = true
              if (bhkitmcombiCodeList.length > 0 && badrsnList.length > 0 && (diffCombi.length === 0 || diffHazard.length === 0)) {
                ifShow = false
              } else if (bhkitmcombiCodeList.length > 0 && diffCombi.length === 0) {
                ifShow = false
              } else if (badrsnList.length > 0 && diffHazard.length === 0) {
                ifShow = false
              }
              if (ifShow) {
                dgn.mhkadvType = mhk.mhkadvType
                dgn.mhkadv = mhk.mhkadv
                arr.push(dgn)
              }
            }
          })
        }
      })
      return arr
    },

    /**
     * 改变处理建议事件
     */
    changeMhkadv(val, row, index) {
      const that = this
      if (!val) {
        // 清空行数据
        that.clearRowData(that, row)
        return
      }
      // 判断是否提醒需要重新生成
      this.changeWorkStateMhkAdv()
      const mhkadvTypeList = row.mhkadvTypeList || []
      const mhkadv = mhkadvTypeList.find(item => {
        return item.dgnadvCode === val
      })
      // 选中不予评价，需清空其他处理建议
      if (that.workStateForm.dgnmhkadvList.length > 1 && mhkadv.mhkadvType === CodeEnum.BASIC_CONCLUSION_N0NOEVA.key) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('选中' + CodeEnum.BASIC_CONCLUSION_N0NOEVA.value + '将清空其他建议，是否确定？', '信息提示', {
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
            that.workStateForm.dgnmhkadvList = that.workStateForm.dgnmhkadvList.filter((item, i) => i === index)
            // for (let i = 0; i < that.workStateForm.dgnmhkadvList.length; i++) {
            //   if (i !== index) {
            //     that.workStateForm.dgnmhkadvList.splice(i, 1)
            //   }
            // }
            that.confirmChangeMhkadvType(that, row, mhkadv, index)
          })
          .catch(() => {
            that.$set(row, 'dgnadvCode', row.dgnadvCodeOld)
          })
      } else {
        that.clearRowData(that, row)
        that.confirmChangeMhkadvType(that, row, mhkadv, index)
      }
    },

    /**
     * 清除行数据
     */
    clearRowData(that, row) {
      // 清空数据
      that.$set(row, 'mhkadvType', '')
      that.$set(row, 'dgnadvCode', '')
      that.$set(row, 'dgnadvCodeOld', '')
      that.$set(row, 'addAdviceDisabled', false)
      that.$set(row, 'dgnadvInfo', {})
      // 职业需清空危害因素
      if (that.inspectionOccuForm.peType === CodeEnum.PE_PROFESSIONAL.key) {
        that.$set(row, 'hazardCodes', [])
        that.$set(row, 'hazardCodesArr', [])
      }
      that.$set(row, 'abnormalItem', [])
      that.$set(row, 'abnormalItemArr', [])
      that.$set(row, 'rhkDate', '')
      that.$set(row, 'rhkNum', '')
      that.$set(row, 'rhkIntDay', '')
      that.$set(row, 'rhkItems', [])
      that.$set(row, 'rhkItemsArr', [])
      that.$set(row, 'tabooSymptoms', [])
      that.$set(row, 'tabooSymptomsArr', [])
      that.$set(row, 'contraindicationList', [])
      that.$set(row, 'occDiseases', [])
      that.$set(row, 'occDiseasesArr', [])
      that.$set(row, 'aimpathermaList', [])
      that.$set(row, 'contemList', [])
      that.$set(row, 'contemArr', [])
      that.$set(row, 'contemObjArr', [])
      that.$set(row, 'sicknesList', [])
      that.$set(row, 'sicknesArr', [])
      that.$set(row, 'sicknessNames', '')
    },

    /**
     * 确定切换处理建议
     */
    confirmChangeMhkadvType(that, row, mhkadv, index) {
      that.$set(row, 'mhkadvType', mhkadv.mhkadvType)
      that.$set(row, 'dgnadvCode', mhkadv.dgnadvCode)
      that.$set(row, 'dgnadvCodeOld', mhkadv.dgnadvCode)
      that.$set(row, 'dgnadvInfo', mhkadv)
      if (mhkadv.ifRhk) {
        that.$set(row, 'rhkNum', mhkadv.rhkFreq || 1)
        that.$set(row, 'rhkIntDay', mhkadv.rhkIntDay)
        const date = mhkadv.rhkIntDay ? mhkadv.rhkIntDay : 7
        that.$set(row, 'rhkDate', new Date(new Date().getTime() + date * 24 * 60 * 60 * 1000))
      }
      if (mhkadv.seveLevel === CodeEnum.SICK_LEVEL_HEAVY.key) {
        that.$set(that.workStateForm, 'ifFocus', true)
      }
      if (mhkadv.mhkadvType === CodeEnum.BASIC_CONCLUSION_N0NOEVA.key) {
        that.$set(row, 'addAdviceDisabled', true)
      } else {
        that.$set(row, 'addAdviceDisabled', false)
      }
      // 选中未见异常结论 需自动选中未被选择过的所有危害因素 不予评价建议，全选危害因素
      if (mhkadv.mhkadvType === CodeEnum.BASIC_CONCLUSION_WJYC.key || mhkadv.mhkadvType === CodeEnum.BASIC_CONCLUSION_N0NOEVA.key) {
        that.initHazardSelect(true, row, index, function(hazardSelectList) {
          const badrsnCodeArr = []
          if (hazardSelectList) {
            hazardSelectList.forEach(hazard => {
              badrsnCodeArr.push(hazard.hazards)
            })
          }
          that.$nextTick(function() {
            that.$set(row, 'hazardCodes', badrsnCodeArr)
            that.$set(row, 'hazardCodesArr', hazardSelectList)
          })
        })
        // 全选危害因素后，全部勾选其未检项目
        if (mhkadv.mhkadvType === CodeEnum.BASIC_CONCLUSION_N0NOEVA.key && this.inspectionOccuForm.dgnadvList.length) {
          let noInspectedCodesList = []
          this.inspectionOccuForm.dgnadvList.forEach(dgn => {
            if (dgn.badrsnList && dgn.badrsnList.length > 0) {
              dgn.badrsnList.forEach(badrsn => {
                // 危害因素添加未检项目标识
                const hazardsMiss = badrsn.missBhkitmcombiList.map(d => {
                  return {
                    ...d,
                    formHazards: badrsn.hazards
                  }
                })
                noInspectedCodesList.push(...hazardsMiss)
              })
            }
          })
          // 保存所有危害因素自己的未检项目
          const allNoInspectedCodesArr = _.cloneDeep(noInspectedCodesList) || []
          // 去重
          noInspectedCodesList = _.uniqBy(noInspectedCodesList, 'bhkitmcombiCode')
          const allMissItemCodes = noInspectedCodesList.map(d => d.bhkitmcombiCode) || []
          // 根据危害因素将其未检项目都勾选
          that.$nextTick(function() {
            that.$set(row, 'noInspectedCodes', allMissItemCodes)
            that.$set(row, 'noInspectedCodesArr', allNoInspectedCodesArr)
            that.$set(row, 'noInspectedSelectList', noInspectedCodesList)
          })
        }
      } else {
        that.$set(row, 'abnormalItemSelect', that.workStateForm.bhkitmcombiList)
        if (that.workStateForm.bhkitmcombiList.length === 1) {
          that.$nextTick(function() {
            // 异常项目回显
            that.$refs['abnormalItemRef' + index].setMultipSelectDataList(that.workStateForm.bhkitmcombiList, [that.workStateForm.bhkitmcombiList[0].bhkitmcombiCode])
            // 异常项目只有一个默认选中
            this.changeAbnormalItemValue([that.workStateForm.bhkitmcombiList[0].bhkitmcombiCode], row, index)
          })
        }
        // 复检项目
        if (mhkadv.ifRhk) {
          Tool.bhkitmAndChgitmList(that, function(data) {
            that.$refs['rhkitemcomplexRef' + index].setLinearDataList(data)
          })
        }
        // 疾病回显
        if (!mhkadv.ifRhk && mhkadv.mhkadvType === CodeEnum.BASIC_CONCLUSION_OTHER.key) {
          that.initSickList(row, index, that.inspectionOccuForm.sicknesList)
        }
      }
      this.setIfFocus()
      that.$nextTick(function() {
        that.$refs.workStateForm.clearValidate(['dgnmhkadvList.0.contemArr'])
        that.$refs.workStateForm.clearValidate(['dgnmhkadvList.' + index + '.hazardCodes', 'dgnmhkadvList.' + index + '.abnormalItem', 'dgnmhkadvList.' + index + '.rhkItems', 'dgnmhkadvList.' + index + '.rhkDate', 'dgnmhkadvList.' + index + '.rhkNum', 'dgnmhkadvList.' + index + '.rhkIntDay', 'dgnmhkadvList.' + index + '.tabooSymptoms', 'dgnmhkadvList.' + index + '.occDiseases', 'dgnmhkadvList.' + index + '.sicknessNames'])
        Tool.changeStyle(that)
      })
    },
    //处理重点关注勾选
    setIfFocus() {
      let focus = false
      const arr = []
      this.workStateForm.dgnmhkadvList.forEach(item => {
        const mhkadvTypeList = item.mhkadvTypeList || []
        const mhkadv = mhkadvTypeList.find(it => {
          return it.dgnadvCode === item.dgnadvCode
        })
        if (mhkadv.seveLevel === CodeEnum.SICK_LEVEL_HEAVY.key) {
          focus = true
        }
        if (!mhkadv.ifRhk && mhkadv.mhkadvType === CodeEnum.BASIC_CONCLUSION_OTHER.key) {
          arr.push(item)
        }
      })

      if (arr.length > 0) {
        this.inspectionOccuForm.sicknesList.forEach(sick => {
          if (sick.seveLevel === CodeEnum.SICK_LEVEL_HEAVY.key) {
            focus = true
          }
        })
      }
      this.$set(this.workStateForm, 'ifFocus', focus)
    },
    /**
     * 处理结果下拉框数据加载事件
     * @param visable
     * @param row
     * @param callback
     */
    initMhkadvSelectValue(visable, row, rowIndex) {
      this.visable = visable
      if (!visable) return
      // 清除多选下拉
      Tool.clearMultipSelect(this)
      // 获取已选择的除了目标疾病和复查之外的处理建议,选择过的不能在选择
      const dgnadvCodes = []
      const dgnmhkadvList = this.workStateForm.dgnmhkadvList
      dgnmhkadvList.forEach((dgnmhkadv, index) => {
        if (rowIndex !== index && dgnmhkadv.dgnadvInfo && dgnmhkadv.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_ZYB.key && dgnmhkadv.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_JJZ.key && dgnmhkadv.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_FSFC.key && dgnmhkadv.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_FC.key) {
          dgnadvCodes.push(dgnmhkadv.dgnadvInfo.dgnadvCode)
        }
      })
      const mhkadvTypeList = []
      // 在岗状态下可选的处理建议
      const parameterDgnadvList = this.mhkadvstateMap.get('workstate' + this.workStateForm.workState)
      if (parameterDgnadvList) {
        parameterDgnadvList.forEach(dgn => {
          if (dgnadvCodes.indexOf(dgn.dgnadvCode) === -1) {
            Tool.getMhkadvTipStyle(this, dgn.mhkadvType, mhkadvStyle => {
              dgn.mhkadvTypeName = mhkadvStyle.mhkadvTypeName
              dgn.mhkadvTypeStyle = mhkadvStyle.mhkadvTypeStyle
            })
            if (dgn.ifSpe) {
              // 特殊处理建议跟危害因素相关
              if (dgn.badrsnList && dgn.badrsnList.length > 0 && this.workStateForm.badrsnCodeArr && this.workStateForm.badrsnCodeArr.length > 0) {
                const arr1 = dgn.badrsnList.filter(val => {
                  return this.workStateForm.badrsnCodeArr.indexOf(val) > -1
                })
                // 人员涉及危害因素 跟特殊处理建议涉及危害因素有交集 则加入下拉列表
                if (arr1 && arr1.length > 0) {
                  mhkadvTypeList.push(dgn)
                }
              } else if (dgn.bhkitmcombiCodeList && dgn.bhkitmcombiCodeList.length > 0 && this.workStateForm.bhkitmcombiCodeArr && this.workStateForm.bhkitmcombiCodeArr.length > 0) {
                // 特殊处理建议跟异常项目相关
                const arr2 = dgn.bhkitmcombiCodeList.filter(val => {
                  return this.workStateForm.bhkitmcombiCodeArr.indexOf(val) > -1
                })
                // 人员涉及异常项目 跟特殊处理建议涉及异常项目有交集 则加入下拉列表
                if (arr2 && arr2.length > 0) {
                  mhkadvTypeList.push(dgn)
                }
              }
            } else {
              mhkadvTypeList.push(dgn)
            }
          }
        })
      }
      mhkadvTypeList.sort(this.compare('num'))
      this.$set(row, 'mhkadvTypeList', mhkadvTypeList)
    },
    // 排序 num正序
    compare(key) {
      return function(a, b) {
        const value1 = a[key]
        const value2 = b[key]
        const c = value1 > value2
        return c ? 1 : -1
      }
    },
    /**
     * 异常项目下拉框数据加载事件
     * @param visable
     * @param row
     */
    initAbnormalItemSelect(visable, row) {
      this.$set(row, 'abnormalItemSelect', [])
      // 下拉列表显示时触发
      if (visable) {
        this.$nextTick(() => {
          this.$set(row, 'abnormalItemSelect', this.workStateForm.bhkitmcombiList)
        })
      }
    },

    contemConfirm(row, index) {
      const content = this.$refs['contemArr' + index] && this.$refs['contemArr' + index].getInput()
      this.$set(row, 'contemName', content)
      this.changeWorkStateMhkAdv()
    },
    /**
     * 异常项目改变事件
     * @param val
     * @param row
     * @param index
     */
    changeAbnormalItemValue(val, row, index) {
      const that = this
      // 清空已选择的处理结果
      that.$set(row, 'abnormalItem', val)
      that.$set(row, 'abnormalItemArr', [])
      that.$set(row, 'rhkItems', [])
      that.$set(row, 'rhkItemsArr', [])
      that.$set(row, 'tabooSymptoms', [])
      that.$set(row, 'tabooSymptomsArr', [])
      that.$set(row, 'contraindicationList', [])
      that.$set(row, 'occDiseases', [])
      that.$set(row, 'occDiseasesArr', [])
      that.$set(row, 'aimpathermaList', [])
      that.$set(row, 'contemArr', [])
      that.$set(row, 'contemObjArr', [])
      that.$set(row, 'contemList', [])
      const abnormalItemArr = row.abnormalItemSelect.filter(function(val) {
        return row.abnormalItem.indexOf(val.bhkitmcombiCode) > -1
      })
      that.$set(row, 'abnormalItemArr', abnormalItemArr)
      // 复检项目赋值
      if (row.dgnadvInfo && row.dgnadvInfo.ifRhk) {
        this.mergeRhkitmcombi(row, index)
      }
      // 初始化获取可选的危害因素
      this.initHazardSelect(true, row, index, function(hazardSelectList) {
        // 可默认选择的危害因素列表
        const hazardList = []
        const hazardCodeList = []
        const allhazardCode = []
        hazardSelectList.forEach(hazard => {
          allhazardCode.push(hazard.hazards)
          const bhkcombiList = hazard.bhkcombiList
          if (bhkcombiList) {
            bhkcombiList.forEach(bhkcombi => {
              if (val.indexOf(bhkcombi.bhkitmcombiCode) !== -1 && !hazardList.includes(hazard)) {
                hazardList.push(hazard)
                hazardCodeList.push(hazard.hazards)
              }
            })
          }
        })
        if (row.mhkadvType !== CodeEnum.BASIC_CONCLUSION_OTHER.key) {
          // 危害因素回显
          if (that.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key) {
            that.changeHazardValue(allhazardCode, row, index)
          } else {
            that.changeHazardValue(hazardCodeList, row, index)
          }
        }
        that.$nextTick(function() {
          that.$refs.workStateForm.clearValidate(['dgnmhkadvList.' + index + '.hazardCodes', 'dgnmhkadvList.' + index + '.rhkItems', 'dgnmhkadvList.' + index + '.rhkDate', 'dgnmhkadvList.' + index + '.rhkNum', 'dgnmhkadvList.' + index + '.rhkIntDay', 'dgnmhkadvList.' + index + '.tabooSymptoms', 'dgnmhkadvList.' + index + '.occDiseases'])
        })
      })
      // 放射初始化限制条件下拉
      if (that.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key && row.mhkadvType === CodeEnum.BASIC_CONCLUSION_XZCS.key) {
        // 加载主检结论配置信息
        Tools.parameterContemList(that, row.abnormalItem, contemList => {
          // that.$set(row, 'contemList', contemList)
          this.$nextTick(() => this.$refs['contemArr' + index] && this.$refs['contemArr' + index].setDataList(contemList))
          if (contemList.length === 1) {
            that.$set(row, 'contemArr', [contemList[0].rid])
            that.$set(row, 'contemObjArr', [contemList[0]])
          }
        })
      }
      // 判断是否提醒需要重新生成
      this.changeWorkStateMhkAdv()
    },

    /**
     * 当主检判断为复查时 合并复检项目并且默认选中
     */
    mergeRhkitmcombi(row, index) {
      const that = this
      // 复检项目编码集合
      const rhkItems = []
      // 复检项目对象集合
      let rhkItemsArr = []
      const rhkitemNames = []
      const items = row.abnormalItemArr
      if (items) {
        items.forEach(item => {
          if (item.bhkitmcombiExpList && item.bhkitmcombiExpList.length > 0) {
            item.bhkitmcombiExpList.forEach(rhkItm => {
              rhkItems.push(rhkItm.bhkitmcombiCode)
              rhkitemNames.push(rhkItm.bhkitmcombiName)
              rhkItemsArr.push(rhkItm)
            })
          } else {
            if (item.ifEnable) {
              rhkItems.push(item.bhkitmcombiCode)
              rhkitemNames.push(item.bhkitmcombiName)
              rhkItemsArr.push(item)
            }
          }
        })
      }

      rhkItemsArr = this.deduplicateArrayById(rhkItemsArr)
      that.$set(row, 'rhkItems', [...new Set(rhkItems)])
      that.$set(row, 'rhkItemsArr', rhkItemsArr)
      that.$set(row, 'rhkitemNames', [...new Set(rhkitemNames)].join('，'))
      Tool.bhkitmAndChgitmList(that, function(data) {
        that.$refs['rhkitemcomplexRef' + index].setLinearDataList(data)
        that.$nextTick(function() {
          that.$refs['rhkitemcomplexRef' + index].setEchoCheckDataCodeList([...new Set(rhkItems)])
          Tool.changeStyle(that)
        })
      })
    },

    //去重bhkitmcombiCode
    deduplicateArrayById(arr) {
      const uniqueMap = new Map() // 使用 Map 存储唯一的对象
      const deduplicatedArray = []

      for (const obj of arr) {
        if (obj.bhkitmcombiCode !== undefined) {
          // 使用对象的 bhkitmcombiCode 属性作为键来检查是否已存在
          if (!uniqueMap.has(obj.bhkitmcombiCode)) {
            uniqueMap.set(obj.bhkitmcombiCode, obj) // 将对象存入 Map
          }
        } else {
          // 如果对象没有 bhkitmcombiCode 属性，直接存入结果数组
          deduplicatedArray.push(obj)
        }
      }

      // 将 Map 中的唯一对象转换回数组
      deduplicatedArray.push(...uniqueMap.values())

      return deduplicatedArray
    },

    /**
     * 获取当前行数据可选择的危害因素
     * rowIndex当前行的下标
     */
    getHazardSelectList(rowIndex) {
      // 将下拉列表中过滤掉已选的危害因素
      const hazardSelectList = []
      // 已选的危害因素
      let hazardCodeArr = []
      this.workStateForm.dgnmhkadvList.forEach((hazard, index) => {
        if (rowIndex !== index) {
          hazardCodeArr = hazardCodeArr.concat(hazard.hazardCodes)
        }
      })
      this.workStateForm.badrsnList.forEach(item => {
        if (hazardCodeArr.indexOf(item.hazards) === -1) {
          hazardSelectList.push(item)
        }
      })
      return hazardSelectList
    },

    /**
     *  危害因素下拉框数据加载事件
     */
    initHazardSelect(visable, row, rowIndex, callback) {
      const that = this
      // 下拉列表显示时触发
      if (visable) {
        if (that.workStateForm.dgnmhkadvList.length === 1) {
          that.$set(row, 'hazardSelectList', that.workStateForm.badrsnList)
          callback(row.hazardSelectList)
        } else {
          // 获取可选的危害因素
          const hazardSelectList = that.getHazardSelectList(rowIndex)
          that.$set(row, 'hazardSelectList', hazardSelectList)
          callback(hazardSelectList)
        }
      }
    },
    // 根据危害因素自动选中未检项目
    setMissItemsByHazardCodes(row, index) {
      // 职业主检，并且是不予评价建议时，根据选中的危害因素自动选中其未检项目
      if (this.inspectionOccuForm.peType === CodeEnum.PE_PROFESSIONAL.key && row.mhkadvType === CodeEnum.BASIC_CONCLUSION_N0NOEVA.key && Array.isArray(row.noInspectedCodesArr) && row.noInspectedCodesArr.length) {
        let hazardsMissArr = []
        row.noInspectedCodesArr.forEach(d => {
          if (row.hazardCodes.indexOf(d.formHazards) !== -1) {
            hazardsMissArr.push(d)
          }
        })
        hazardsMissArr = _.uniqBy(hazardsMissArr, 'bhkitmcombiCode') // 去重
        const codes = hazardsMissArr.map(d => d.bhkitmcombiCode) || []
        this.$set(row, 'noInspectedCodes', codes)
        this.$set(row, 'noInspectedSelectList', hazardsMissArr)

        this.$refs['noInspectedCodesRef' + index] && this.$refs['noInspectedCodesRef' + index].setMultipSelectDataList(hazardsMissArr, codes)
      }
    },
    /**
     * 危害因素改变事件
     */
    changeHazardValue(val, row, index) {
      this.$set(row, 'tabooSymptoms', [])
      this.$set(row, 'tabooSymptomsArr', [])
      this.$set(row, 'contraindicationList', [])
      this.$set(row, 'occDiseases', [])
      this.$set(row, 'occDiseasesArr', [])
      this.$set(row, 'aimpathermaList', [])
      this.$set(row, 'hazardCodes', val)
      if (val.length === 0) {
        this.$set(row, 'noInspectedCodes', [])
        this.$set(row, 'noInspectedSelectList', [])
        this.$refs['noInspectedCodesRef' + index].setMultipSelectDataList([], [])
      }
      const hazardCodesArr = row.hazardSelectList.filter(val => {
        return row.hazardCodes.indexOf(val.hazards) > -1
      })
      this.$set(row, 'hazardCodesArr', hazardCodesArr)
      if (val && val.length > 0) {
        if (row.dgnadvInfo.mhkadvType === CodeEnum.BASIC_CONCLUSION_ZYB.key) {
          // 疑似职业病初始化 只匹配出一条自动带出
          this.mergeAimpatherma(row, index, false)
        }
        if (row.dgnadvInfo.mhkadvType === CodeEnum.BASIC_CONCLUSION_JJZ.key || row.dgnadvInfo.mhkadvType === CodeEnum.BASIC_CONCLUSION_BYCS.key) {
          // 职业禁忌证初始化
          this.mergeContraindication(row, index, false)
        }
        // 职业主检，并且是不予评价建议时，根据选中的危害因素自动选中其未检项目
        this.setMissItemsByHazardCodes(row, index)
      }
      this.$nextTick(() => {
        this.$refs.workStateForm.clearValidate(['dgnmhkadvList.' + index + '.rhkItems', 'dgnmhkadvList.' + index + '.rhkDate', 'dgnmhkadvList.' + index + '.rhkNum', 'dgnmhkadvList.' + index + '.rhkIntDay', 'dgnmhkadvList.' + index + '.tabooSymptoms', 'dgnmhkadvList.' + index + '.occDiseases', 'dgnmhkadvList.' + index + '.sicknessNames'])
      })
      // 判断是否提醒需要重新生成
      this.changeWorkStateMhkAdv()
    },
    /**
     * 未检项目改变事件
     */
    changeNoInspectedValue(val, row, index) {
      this.$set(row, 'noInspectedCodes', val)
    },
    /**
     * 合并疑似职业病 并判断表达式
     */
    mergeAimpatherma(row, index, ifShow) {
      const occDiseases = ifShow ? row.occDiseases || [] : []
      const occDiseasesArr = []
      let aimpathermaList = []
      const abnormalItem = row.abnormalItem
      const badrsnList = row.hazardCodesArr
      badrsnList.forEach(badrsn => {
        if (!ifShow) {
          const data = this.matchOccDiseases(badrsn, abnormalItem, row.abnormalItemArr, false)
          if (data && data.occDiseases) {
            data.occDiseases.forEach(occ => {
              if (occDiseases.indexOf(occ) === -1) {
                occDiseases.push(occ)
              }
            })
          }
        }
        if (badrsn.aimpathermaList) {
          aimpathermaList = aimpathermaList.concat(badrsn.aimpathermaList)
        }
      })
      // 去重
      const aimpathermaListNew = aimpathermaList.filter((currentValue, currentIndex, sourceArr) => {
        return sourceArr.findIndex(x => x.aimpathermaCode === currentValue.aimpathermaCode) === currentIndex
      })
      if (aimpathermaListNew) {
        aimpathermaListNew.forEach(con => {
          if (occDiseases.indexOf(con.aimpathermaCode) !== -1) {
            occDiseasesArr.push(con)
          }
        })
      }
      // 没有匹配的目标疾病 且下拉中只有一个时默认选中
      if (occDiseases.length === 0 && aimpathermaListNew.length === 1) {
        this.$set(row, 'occDiseases', [aimpathermaListNew[0].aimpathermaCode])
        this.$set(row, 'occDiseasesArr', [aimpathermaListNew[0]])
      } else {
        this.$set(row, 'occDiseases', occDiseases)
        this.$set(row, 'occDiseasesArr', occDiseasesArr)
      }
      this.$set(row, 'aimpathermaList', aimpathermaListNew)
      this.$nextTick(() => {
        if (index !== undefined && this.$refs['occDiseases' + index]) {
          // 疑似职业病
          this.$refs['occDiseases' + index].setMultipSelectDataList(aimpathermaListNew, row.occDiseases)
        }
      })
    },

    /**
     * 根据危害因素以及异常项目匹配出疑似职业病
     */
    matchOccDiseases(badrsn, abnormalItem, abnormalItemArr, ifFz) {
      const occDiseases = []
      const occDiseasesArr = []
      const distintCode = []
      const abnormalCodes = []
      const bhkcombiList = badrsn.bhkcombiList
      if (bhkcombiList && bhkcombiList.length > 0) {
        bhkcombiList.forEach(combi => {
          if (abnormalItem.indexOf(combi.bhkitmcombiCode) !== -1) {
            const iteminfo = abnormalItemArr.find(arr => {
              return arr.bhkitmcombiCode === combi.bhkitmcombiCode
            })
            // if (iteminfo.stdcombiIfImportant || iteminfo.stdcombiIsMust) {
            const arr = combi.aimpathermaList
            if (arr && arr.length > 0) {
              arr.forEach(con => {
                const aimpatherma = {
                  aimpathermaCode: con.aimpathermaCode,
                  aimpathermaName: con.aimpathermaName
                }
                if (con.judgeExpression) {
                  this.judgeJJZandZYBExpression(con.judgeExpression, abnormalItemArr, data => {
                    if (data && distintCode.indexOf(con.aimpathermaCode) === -1) {
                      occDiseases.push(con.aimpathermaCode)
                      occDiseasesArr.push(aimpatherma)
                      distintCode.push(con.aimpathermaCode)
                      if (abnormalCodes.indexOf(combi.bhkitmcombiCode) === -1) {
                        abnormalCodes.push(combi.bhkitmcombiCode)
                      }
                    }
                  })
                } else {
                  if (abnormalCodes.indexOf(combi.bhkitmcombiCode) === -1) {
                    abnormalCodes.push(combi.bhkitmcombiCode)
                  }
                  if (ifFz && distintCode.indexOf(con.aimpathermaCode) === -1) {
                    occDiseases.push(con.aimpathermaCode)
                    occDiseasesArr.push(aimpatherma)
                    distintCode.push(con.aimpathermaCode)
                  }
                }
              })
            }
            //}
          }
        })
      }
      if (occDiseases.length > 0) {
        return { occDiseases: occDiseases, occDiseasesArr: occDiseasesArr, abnormalCodes: abnormalCodes }
      }
    },

    /**
     * 合并职业禁忌证 并判断表达式
     * 返回满足的职业禁忌证
     * ifShow true:回显操作，false：匹配目标疾病
     */
    mergeContraindication(row, index, ifShow) {
      const tabooSymptoms = ifShow ? row.tabooSymptoms || [] : []
      const tabooSymptomsArr = []
      let contraindicationList = []
      const badrsnList = row.hazardCodesArr
      badrsnList.forEach(badrsn => {
        if (!ifShow) {
          const data = this.matchTabooSymptoms(badrsn, row.abnormalItem, row.abnormalItemArr, false)
          if (data && data.tabooSymptoms) {
            data.tabooSymptoms.forEach(tab => {
              if (tabooSymptoms.indexOf(tab) === -1) {
                tabooSymptoms.push(tab)
              }
            })
          }
        }
        if (badrsn.contraindicationList) {
          contraindicationList = contraindicationList.concat(badrsn.contraindicationList)
        }
      })
      // 去重
      const contraindicationLisNew = contraindicationList.filter((currentValue, currentIndex, sourceArr) => {
        return sourceArr.findIndex(x => x.contraindicationCode === currentValue.contraindicationCode) === currentIndex
      })
      if (contraindicationLisNew) {
        contraindicationLisNew.forEach(con => {
          if (tabooSymptoms.indexOf(con.contraindicationCode) !== -1) {
            tabooSymptomsArr.push(con)
          }
        })
      }
      // 没有匹配的目标疾病 且下拉中只有一个时默认选中
      if (tabooSymptoms.length === 0 && contraindicationLisNew.length === 1) {
        this.$set(row, 'tabooSymptoms', [contraindicationLisNew[0].contraindicationCode])
        this.$set(row, 'tabooSymptomsArr', [contraindicationLisNew[0]])
      } else {
        this.$set(row, 'tabooSymptoms', tabooSymptoms)
        this.$set(row, 'tabooSymptomsArr', tabooSymptomsArr)
      }
      this.$set(row, 'contraindicationList', contraindicationLisNew)
      this.$nextTick(() => {
        if (index !== undefined && this.$refs['tabooSymptoms' + index]) {
          // 职业禁忌证
          this.$refs['tabooSymptoms' + index].setMultipSelectDataList(contraindicationLisNew, row.tabooSymptoms)
        }
      })
    },

    /**
     * 根据危害因素以及异常项目匹配出职业禁忌症
     */
    matchTabooSymptoms(badrsn, abnormalItem, abnormalItemArr, ifFz) {
      const tabooSymptoms = []
      const tabooSymptomsArr = []
      const distintCodes = []
      const abnormalCodes = []
      const bhkcombiList = badrsn.bhkcombiList
      if (bhkcombiList && bhkcombiList.length > 0) {
        bhkcombiList.forEach(combi => {
          if (abnormalItem.indexOf(combi.bhkitmcombiCode) !== -1) {
            const iteminfo = abnormalItemArr.find(arr => {
              return arr.bhkitmcombiCode === combi.bhkitmcombiCode
            })
            const arr = combi.contraindicationList
            if (arr && arr.length > 0) {
              arr.forEach(con => {
                const contraindication = {
                  contraindicationCode: con.contraindicationCode,
                  contraindicationName: con.contraindicationName
                }
                // if (iteminfo.stdcombiIfImportant || iteminfo.stdcombiIsMust) {
                if (con.judgeExpression) {
                  this.judgeJJZandZYBExpression(con.judgeExpression, abnormalItemArr, data => {
                    if (data) {
                      tabooSymptoms.push(con.contraindicationCode)
                      tabooSymptomsArr.push(contraindication)
                      if (distintCodes.indexOf(con.contraindicationCode) === -1) {
                        distintCodes.push(con.contraindicationCode)
                      }
                      if (abnormalCodes.indexOf(combi.bhkitmcombiCode) === -1) {
                        abnormalCodes.push(combi.bhkitmcombiCode)
                      }
                    }
                  })
                } else {
                  if (abnormalCodes.indexOf(combi.bhkitmcombiCode) === -1) {
                    abnormalCodes.push(combi.bhkitmcombiCode)
                  }
                  if (ifFz && distintCodes.indexOf(con.contraindicationCode) === -1) {
                    tabooSymptoms.push(con.contraindicationCode)
                    tabooSymptomsArr.push(contraindication)
                    distintCodes.push(con.contraindicationCode)
                  }
                }
                //}
              })
            }
          }
        })
      }
      if (tabooSymptoms.length > 0) {
        return {
          tabooSymptoms: tabooSymptoms,
          tabooSymptomsArr: tabooSymptomsArr,
          abnormalCodes: abnormalCodes
        }
      }
    },

    /**
     * 根据表达式判断疑似职业/职业禁忌证
     */
    judgeJJZandZYBExpression(judgeExpression, bhkItmList, callback) {
      const obj = {}
      if (judgeExpression) {
        if (bhkItmList) {
          bhkItmList.forEach(itm => {
            const bhksubList = itm.bhksubList
            if (bhksubList) {
              bhksubList.forEach(bhksub => {
                const numPattern = /^-?\d*\.?\d+$/
                if (bhksub.rslt && numPattern.test(bhksub.rslt)) {
                  obj[bhksub.bhkitmName + ':' + bhksub.bhkitmCode] = bhksub.rslt
                }
              })
            }
          })
        }
        const sickList = this.inspectionOccuForm.sicknesList
        if (sickList) {
          sickList.forEach(sick => {
            obj[sick.sicknesName + ':' + sick.sicknesCode] = true
          })
        }
        // 性别|年龄|婚姻状况 表达式过滤
        obj['性别'] = this.sex
        obj['年龄'] = this.age
        obj['婚姻状况'] = this.maritalStatus
        Tools.executeScript(this, obj, judgeExpression, data => {
          callback(data)
        })
      }
    },

    /**
     * 初始化疾病事件 可以有基本默认选中
     */
    initSickList(row, index, sicknesList) {
      let sicknessNames = sicknesList && typeof sicknesList == 'string' ? sicknesList : ''
      if (typeof sicknesList == 'object' && sicknesList && sicknesList.length > 0) {
        let seveLevel = false
        const sicknesArr = []
        const sicknesName = []
        // this.$set(row, 'sicknesList', sicknesList)
        sicknesList.forEach(sick => {
          sicknesArr.push(sick.sicknesCode)
          sicknesName.push(sick.sicknesName)
          if (sick.seveLevel === CodeEnum.SICK_LEVEL_HEAVY.key) {
            seveLevel = true
          }
        })
        sicknessNames = sicknesName.join('、')
        this.$set(row, 'sicknesName', [])
        this.$set(row, 'sicknesArr', [])
        this.$set(row, 'sicknessNames', sicknessNames)
        this.$set(row, 'hstNames', sicknessNames)
        this.$nextTick(() => {
          const abnormalItemArr = this.workStateForm.bhkitmcombiList.filter(item => {
            return this.inspectionOccuForm.sickBhkcombiCodeList.indexOf(item.bhkitmcombiCode) !== -1
          })
          this.$set(row, 'abnormalItem', this.inspectionOccuForm.sickBhkcombiCodeList)
          this.$set(row, 'abnormalItemArr', abnormalItemArr)
          // 异常项目回显
          this.$refs['abnormalItemRef' + index].setMultipSelectDataList(this.workStateForm.bhkitmcombiList, this.inspectionOccuForm.sickBhkcombiCodeList)
        })
        // 处理建议为重大异常结论勾选中重点关注
        if (seveLevel) {
          this.$set(this.workStateForm, 'ifFocus', true)
        }
      } else {
        this.$set(row, 'hstNames', sicknessNames)
        this.$nextTick(() => {
          const abnormalItemArr = this.workStateForm.bhkitmcombiList.filter(item => {
            return this.inspectionOccuForm.sickBhkcombiCodeList.indexOf(item.bhkitmcombiCode) !== -1
          })
          this.$set(row, 'abnormalItem', this.inspectionOccuForm.sickBhkcombiCodeList)
          this.$set(row, 'abnormalItemArr', abnormalItemArr)
          this.$set(row, 'abnormalItemSelect', this.workStateForm.bhkitmcombiList)
          // 异常项目回显
          this.$refs['abnormalItemRef' + index].setMultipSelectDataList(this.workStateForm.bhkitmcombiList, this.inspectionOccuForm.sickBhkcombiCodeList)
        })
      }
      // 过滤性别
      this.$nextTick(() => {
        // const filterSex = this.sex === CodeEnum.CODE_SEX_MAN.key ? CodeEnum.CODE_SEX_WOMAN.key : this.sex === CodeEnum.CODE_SEX_WOMAN.key ? CodeEnum.CODE_SEX_MAN.key : ''
        // 过滤性别
        // if (filterSex) {
        //   this.$refs['sicknessRef' + index] && this.$refs['sicknessRef' + index].setFilterSex(filterSex)
        // }
        if (this.$refs['sicknessRef' + index]) {
          this.$refs['sicknessRef' + index].setInput(sicknessNames)
        }
      })
    },

    /**
     * 其他疾病组件确定事件
     */
    sicknessConfirm(row, index) {
      const sickNames = this.$refs['sicknessRef' + index].getInput()
      this.$set(row, 'sicknesList', [])
      this.$set(row, 'sicknesArr', [])
      this.$set(row, 'sicknessNames', sickNames)
      this.$set(row, 'hstNames', sickNames)
      if (!this.editingMark || this.btnDisabled) return
      this.changeWorkStateMhkAdv()
    },

    /**
     * 改变复检项目确定事件
     */
    changeRhkItems(row, index) {
      const rhkItemsList = this.$refs['rhkitemcomplexRef' + index].getCheckDataList()
      if (rhkItemsList) {
        const rhkItems = []
        const rhkItemsArr = []
        const rhkitemNames = []
        rhkItemsList.forEach(item => {
          rhkItems.push(item.bhkitmcombiCode)
          rhkitemNames.push(item.bhkitmcombiName)
          rhkItemsArr.push(item)
        })
        this.$set(row, 'rhkItems', rhkItems)
        this.$set(row, 'rhkitemNames', rhkitemNames.join('，'))
        this.$set(row, 'rhkItemsArr', rhkItemsArr)
      } else {
        this.$set(row, 'rhkItems', [])
        this.$set(row, 'rhkItemsArr', [])
        this.$set(row, 'rhkitemNames', [])
      }
      // 判断是否提醒需要重新生成
      this.changeWorkStateMhkAdv()
    },

    /**
     * 改变复检次数事件
     * 复检次数为 1时，清空间隔天数
     */
    changeRhkNum(row, index) {
      if (row.rhkNum && row.rhkNum === 1) {
        this.$set(row, 'rhkIntDay', '')
      }
      this.$nextTick(() => {
        this.$refs.workStateForm.clearValidate(['dgnmhkadvList.' + index + '.rhkIntDay'])
      })
      this.changeWorkStateMhkAdv()
    },

    /**
     * element-ui 下拉框出现事件会导致自定义的多选框不消失
     * 手动让自定义多选框消失
     */
    visibleChange() {
      Tool.clearMultipSelect(this)
    },

    /**
     * 职业疑似职业病下拉初始化
     */
    initOccDiseases(row, index) {
      let aimpathermaList = []
      const badrsnList = row.hazardCodesArr
      badrsnList.forEach(badrsn => {
        if (badrsn.aimpathermaList) {
          aimpathermaList = aimpathermaList.concat(badrsn.aimpathermaList)
        }
      })
      // 去重
      const aimpathermaListNew = aimpathermaList.filter((currentValue, currentIndex, sourceArr) => {
        return sourceArr.findIndex(x => x.aimpathermaCode === currentValue.aimpathermaCode) === currentIndex
      })
      this.$set(row, 'aimpathermaList', aimpathermaListNew)
    },

    /**
     * 改变疑似职业病事件
     */
    changeOccDiseases(val, row) {
      this.$set(row, 'occDiseases', val)
      this.$set(row, 'occDiseasesArr', [])
      if (!val && val.length > 0) {
        return
      }
      const occDiseasesArr = []
      const aimpathermaList = row.aimpathermaList
      if (aimpathermaList) {
        aimpathermaList.forEach(item => {
          if (val.indexOf(item.aimpathermaCode) > -1) {
            occDiseasesArr.push(item)
          }
        })
      }
      this.$set(row, 'occDiseasesArr', occDiseasesArr)
      this.changeWorkStateMhkAdv()
    },
    /**
     * 初始化职业禁忌症下拉
     */
    initTabooSymptoms(row, index) {
      let contraindicationList = []
      const badrsnList = row.hazardCodesArr
      badrsnList.forEach(badrsn => {
        if (badrsn.contraindicationList) {
          contraindicationList = contraindicationList.concat(badrsn.contraindicationList)
        }
      })
      // 去重
      const contraindicationLisNew = contraindicationList.filter((currentValue, currentIndex, sourceArr) => {
        return sourceArr.findIndex(x => x.contraindicationCode === currentValue.contraindicationCode) === currentIndex
      })
      // 根据性别|年龄|婚姻状况过滤表达式 禁忌症疾病匹配
      const newList = this.getFilterContraindication(contraindicationLisNew, row.abnormalItemArr)
      this.$set(row, 'contraindicationList', newList)
    },

    /**
     * 职业禁忌症根据性别|年龄|婚姻状况过滤展示
     */
    getFilterContraindication(contraindicationList, abnormalItemArr) {
      if (!contraindicationList.length) return []
      const newList = []
      contraindicationList.map(e => {
        if (!e.judgeExpression) {
          newList.push(e)
        } else {
          this.judgeJJZandZYBExpression(e.judgeExpression, abnormalItemArr, data => {
            if (data) {
              newList.push(e)
            }
          })
        }
      })
      return newList
    },

    /**
     * 改变职业禁忌证事件
     */
    changeTabooSymptoms(val, row) {
      this.$set(row, 'tabooSymptoms', val)
      if (!val && val.length > 0) {
        return
      }
      this.$set(row, 'tabooSymptomsArr', [])
      const tabooSymptomsArr = []
      const contraindicationList = row.contraindicationList
      if (contraindicationList) {
        contraindicationList.forEach(item => {
          if (val.indexOf(item.contraindicationCode) !== -1) {
            tabooSymptomsArr.push(item)
          }
        })
      }
      this.$set(row, 'tabooSymptomsArr', tabooSymptomsArr)
      this.changeWorkStateMhkAdv()
    },

    /**
     * 放射选择限制条件下拉初始化
     */
    initContemSelect(row, index) {
      const that = this
      // 加载主检结论配置信息
      Tools.parameterContemList(that, row.abnormalItem, contemList => {
        that.$set(row, 'contemList', contemList)
      })
    },

    /**
     * 改变限制条件事件
     */
    changeContem(val, row) {
      this.$set(row, 'contemArr', val)
      if (!val && val.length > 0) {
        return
      }
      this.$set(row, 'contemObjArr', [])
      const contemObjArr = []
      const contemList = row.contemList
      if (contemList) {
        contemList.forEach(item => {
          if (val.indexOf(item.rid) > -1) {
            contemObjArr.push(item)
          }
        })
      }
      this.$set(row, 'contemObjArr', contemObjArr)
      this.changeWorkStateMhkAdv()
    },

    /**
     * 职业主检处理增行
     */
    addHazardRow(index) {
      const rowData = {
        // 危害因素下拉
        hazardSelectList: [],
        // 选中的危害因素
        hazardCodes: [],
        // 选中危害因素对象
        hazardCodesArr: [],
        // 未检项目下拉
        noInspectedSelectList: [],
        // 选中的未检项目
        noInspectedCodes: [],
        // 全量未检项目对象（每个危害因素有自己的未检项目，同一未检项目可能属于多个危害因素）
        noInspectedCodesArr: [],
        // 下拉可选择的异常项目
        abnormalItemSelect: [],
        // 已选异常项目
        abnormalItem: [],
        // 已选异常项目对象集合
        abnormalItemArr: [],
        // 处理结果下拉列表
        mhkadvTypeList: this.mhkadvstateMap.get('workstate' + this.workStateForm.workState),
        // 主检建议
        mhkadvType: '',
        // 处理建议RID
        dgnadvCode: '',
        // 处理建议对象
        dgnadvInfo: {},
        // 复检日期
        rhkDate: '',
        // 复检项目集合
        rhkItems: [],
        // 复检项目下拉
        rhkSelectItems: [],
        // 复检项目对象
        rhkItemsArr: [],
        // 禁忌证
        tabooSymptoms: [],
        // 禁忌证选择对象
        tabooSymptomsArr: [],
        // 禁忌证下拉集合
        contraindicationList: [],
        // 疑似职业病
        occDiseases: [],
        // 疑似职业病选择对象集合
        occDiseasesArr: [],
        // 疑似职业病选择下拉
        aimpathermaList: [],
        // 放射限制条件模板集合
        contemList: [],
        // 限制条件选择
        contemArr: [],
        rid: new Date().getTime()
      }
      // 放射主检直接默认加上危害因素
      if (this.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key) {
        const badrsnList = this.workStateForm.badrsnList
        if (badrsnList) {
          badrsnList.forEach(badrsn => {
            rowData.hazardCodes.push(badrsn.hazards)
            rowData.hazardCodesArr.push(badrsn)
          })
        }
      }
      this.workStateForm.dgnmhkadvList.splice(index + 1, 0, rowData)
    },

    /**
     * 职业主检处理减行
     * @param index
     */
    deleteHazardRow(index) {
      this.workStateForm.dgnmhkadvList.splice(index, 1)
      this.setIfFocus()
    },

    /**
     * 初始化联合医生列表
     */
    initJointDoctorList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getParameterQualList-1',
        null,
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.inspectionOccuForm.examDoctor = this.users.userName
            this.inspectionOccuForm.exveDoctor = this.users.userName
            this.userHazardCode = []
            const thisUserParameterQual = data.thisUserParameterQual
            if (thisUserParameterQual) {
              const badrsnList = thisUserParameterQual.badrsnList
              if (badrsnList) {
                badrsnList.forEach(badrsn => {
                  this.userHazardCode.push(badrsn.badrsnCode)
                })
              }
            }
            this.jointPopoverForm.doctorList = []
            const qualExpList = data.parameterQualList
            qualExpList.forEach(qual => {
              const hazardCodes = []
              const hazardNames = []
              const badrsnList = qual.badrsnList
              if (badrsnList && badrsnList.length > 0) {
                badrsnList.forEach(bard => {
                  hazardCodes.push(bard.badrsnCode)
                  hazardNames.push(bard.badrsnName)
                })
              }
              this.jointPopoverForm.doctorList.push({
                rid: qual.rid,
                examDoctor: qual.examDoctor,
                examDoctorUid: qual.examDoctorUid,
                hazardCodes: hazardCodes,
                hazardNames: hazardNames
              })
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
    /**
     * 求当前体检人员和主检医生资质不匹配的危害因素
     */
    diffHazard(inspectionOccuForm) {
      const that = this
      inspectionOccuForm.personHazardCodes = []
      // 体检人员涉及的危害因素
      const personHazards = inspectionOccuForm.dgnadvList
      if (personHazards && personHazards.length > 0) {
        personHazards.forEach(workstate => {
          const badrsnList = workstate.badrsnList
          if (badrsnList) {
            badrsnList.forEach(hazard => {
              inspectionOccuForm.personHazardCodes.push(hazard.hazards)
            })
          }
        })
      }
      // 体检人员涉及危害因素相对于主检医生资质所没有的危害因素
      const diff = inspectionOccuForm.personHazardCodes.filter(function(val) {
        return that.userHazardCode.indexOf(val) === -1
      })
      return diff
    },
    /**
     * 打开联合主检悬浮框
     */
    openJointPopover() {
      const that = this
      if (that.jointPopoverForm.popoverVisible) {
        that.jointPopoverForm.popoverVisible = false
        return
      }
      that.jointPopoverForm.popoverVisible = true
      that.jointPopoverForm.searchInput = ''
      that.jointPopoverForm.doctorShowList = []
      const doctorList = that.jointPopoverForm.doctorList
      const hasSelectDoc = []
      if (that.dgndoctorList) {
        that.dgndoctorList.forEach(doc => {
          hasSelectDoc.push(doc.examDoctorUid)
        })
      }
      const diffArr = this.diffHazard(that.inspectionOccuForm)
      if (doctorList) {
        doctorList.forEach(doc => {
          that.$set(doc, 'checked', false)
          if (hasSelectDoc.indexOf(doc.examDoctorUid) !== -1) {
            that.$set(doc, 'checked', true)
          }
          if (diffArr && doc.hazardCodes) {
            // 求交集 存在交集则说明主检医生具备联合主检资质
            const intersection = diffArr.filter(function(val) {
              return doc.hazardCodes.indexOf(val) > -1
            })
            if (intersection && intersection.length > 0) {
              this.jointPopoverForm.doctorShowList.push(doc)
            }
          }
        })
      }
    },
    /**
     * 检索联合主检医生
     */
    searchDoctorByKey() {
      this.jointPopoverForm.doctorShowList = []
      const doctorList = this.jointPopoverForm.doctorList
      const diffArr = this.diffHazard(this.inspectionOccuForm)
      if (doctorList) {
        doctorList.forEach(doc => {
          if (diffArr && doc.hazardCodes) {
            // 求交集 存在交集则说明主检医生具备联合主检资质
            const intersection = diffArr.filter(function(val) {
              return doc.hazardCodes.indexOf(val) > -1
            })
            const join = doc.hazardNames.join('、')
            if (intersection.length > 0 && (doc.examDoctor.indexOf(this.jointPopoverForm.searchInput) !== -1 || join.indexOf(this.jointPopoverForm.searchInput) !== -1)) {
              this.jointPopoverForm.doctorShowList.push(doc)
            }
          }
        })
      }
    },
    /**
     * 危害因素格式化
     * @param row
     * @param column
     * @param cellValue
     * @param index
     * @returns {string}
     */
    hazardFormatter(hazardNames) {
      if (hazardNames) {
        return hazardNames.join('、')
      }
      return ''
    },
    /**
     * 弹出框确定联合主检医生
     */
    saveJointDoctor() {
      const doctorList = this.jointPopoverForm.doctorList
      const docArr = []
      const docNameArr = []
      doctorList.forEach(doc => {
        if (doc.checked) {
          docNameArr.push(doc.examDoctor)
          docArr.push({
            examDoctor: doc.examDoctor,
            examDoctorUid: doc.examDoctorUid,
            hazardCodes: doc.hazardCodes
          })
        }
      })
      if (docArr.length === 0) {
        this.$msSystem.message(this.isReivew ? `请选择联合主检审核医生` : `请选择联合主检医生`, 'error')
        return
      } else {
        this.jointDoctorName = docNameArr.join('、')
        this.dgndoctorList = docArr
      }
      this.jointPopoverForm.popoverVisible = false
      const validator = this.validatorJointDoctor()
      this.jointPopoverForm.jointDoctorMessShow = !validator
    },
    /**
     * 校验选择的联合主检医生是否完成主检要求
     */
    validatorJointDoctor() {
      // 校验主检医生是否都涉及当前人员危害因素
      if (this.jointPopoverForm.ifShowAddBtn) {
        let hazards = []
        this.dgndoctorList.forEach(doc => {
          hazards = hazards.concat(doc.hazardCodes)
        })
        hazards = hazards.concat(this.userHazardCode)
        const errHazard = this.inspectionOccuForm.personHazardCodes.find(hazard => {
          return hazards.indexOf(hazard) === -1
        })
        if (errHazard) {
          this.$msSystem.message(this.isReivew ? `该人员接触危害因素超出资质范围，请选择联合主检审核医生` : `该人员接触危害因素超出资质范围，请选择联合主检医生`, 'error')
          return false
        } else {
          return true
        }
      }
      return true
    },

    /**
     * 校验选择的联合主检医生是否完成主检要求
     */
    validatorJointDoctor2() {
      // 校验主检医生是否都涉及当前人员危害因素
      if (this.jointPopoverForm.ifShowAddBtn) {
        let hazards = []
        this.dgndoctorList.forEach(doc => {
          hazards = hazards.concat(doc.hazardCodes)
        })
        hazards = hazards.concat(this.userHazardCode)
        const errHazard = this.inspectionOccuForm.personHazardCodes.find(hazard => {
          return hazards.indexOf(hazard) === -1
        })
        if (errHazard) {
          return false
        } else {
          return true
        }
      }
      return true
    },

    /**
     * 查询，只有页面手动点击提交完成后调用
     */
    query() {
      // this.$refs['deptSearchIndex'].setSearch()
      this.$emit('setSearch', '')
      this.$emit('changeEditingMark', false)
    },

    /**
     * 提交
     */
    submit() {
      const that = this
      let ifError
      if (!this.isReivew && this.zyzjDocIsEnable) {
        ifError = !this.validatorJointDoctor()
      } else {
        ifError = false
      }
      that.$refs['workStateForm'].validate(valid => {
        if (valid && !ifError) {
          // 校验每个在岗状态下的危害因素是否都被处理
          const dgnadvList = that.inspectionOccuForm.dgnadvList
          if (dgnadvList && dgnadvList.length) {
            for (let index = 0; index < dgnadvList.length; index++) {
              let ifVlidate = false
              if (!dgnadvList[index].dgnadv || !dgnadvList[index].mhkadv || !dgnadvList[index].dgnmhkadvList || dgnadvList[index].dgnmhkadvList.length === 0) {
                ifVlidate = true
              }
              const bool = that.validateHazardAllInvolve(dgnadvList[index])
              if (bool) {
                that.$msSystem.message(dgnadvList[index].wrkstaName + '存在危害因素未处理', 'error')
                ifVlidate = true
              }
              if (!ifVlidate && index !== that.zyActive) {
                const dgnmhkList = dgnadvList[index].dgnmhkadvList
                const dgnmhk = dgnmhkList.find(nmhk => {
                  // 除了职业相关的其他疾病结论，其他危害因素必填
                  if ((!nmhk.hazardCodes || nmhk.hazardCodes.length === 0) && nmhk.dgnadvInfo && (nmhk.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_OTHER.key || (nmhk.dgnadvInfo.mhkadvType === CodeEnum.BASIC_CONCLUSION_OTHER.key && nmhk.dgnadvInfo.ifSuggAbno))) {
                    return true
                  }
                  // 除了其他疾病、未见异常、不予评价，其他异常项目必填
                  if ((!nmhk.abnormalItem || nmhk.abnormalItem.length === 0) && nmhk.dgnadvInfo && nmhk.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_OTHER.key && nmhk.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_WJYC.key && nmhk.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_N0NOEVA.key && nmhk.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_FSNOEVA.key) {
                    return true
                  }
                  if (!nmhk.dgnadvInfo || !nmhk.dgnadvInfo.dgnadvCode || !nmhk.mhkadvType) {
                    return true
                  } else {
                    if (nmhk.dgnadvInfo.ifRhk && (!nmhk.rhkDate || !nmhk.rhkNum || (nmhk.rhkNum > 1 && !nmhk.rhkIntDay) || !nmhk.rhkItems || nmhk.rhkItems.length === 0)) {
                      return true
                    }
                    if (!nmhk.dgnadvInfo.ifRhk && nmhk.mhkadvType === CodeEnum.BASIC_CONCLUSION_OTHER.key && !nmhk.sicknessNames) {
                      return true
                    }
                    // 放射限条件
                    if (!nmhk.dgnadvInfo.ifRhk && nmhk.mhkadvType === CodeEnum.BASIC_CONCLUSION_XZCS.key && (!nmhk.contemArr || nmhk.contemArr.length === 0)) {
                      return true
                    }
                    if (!nmhk.dgnadvInfo.ifRhk && nmhk.mhkadvType === CodeEnum.BASIC_CONCLUSION_BYCS.key && (!nmhk.tabooSymptoms || nmhk.tabooSymptoms.length === 0)) {
                      return true
                    }
                    if (!nmhk.dgnadvInfo.ifRhk && nmhk.mhkadvType === CodeEnum.BASIC_CONCLUSION_JJZ.key && (!nmhk.tabooSymptoms || nmhk.tabooSymptoms.length === 0)) {
                      return true
                    }
                    if (!nmhk.dgnadvInfo.ifRhk && nmhk.mhkadvType === CodeEnum.BASIC_CONCLUSION_ZYB.key && (!nmhk.occDiseases || nmhk.occDiseases.length === 0)) {
                      return true
                    }
                    return false
                  }
                })
                if (dgnmhk) {
                  ifVlidate = true
                }
              }
              if (ifVlidate) {
                that.$refs.msTabMore.setActiveIndex(index)
                that.$nextTick(function() {
                  that.$refs['workStateForm'].validate()
                })
                return
              }
            }
          }
          // 提交需要判断中卫信服务是否开启
          that.ifConnect = false
          that.ifBatch = false
          this.saveAction(true)
        } else {
          return false
        }
      })
    },

    /**
     * 保存方法
     * ifSubmit是否提交
     */
    async saveAction(ifSubmit) {
      this.ifBatch = false
      this.exportPdfList = []
      this.batchSubmitDialog.pdfSuccessSize = 0
      this.workStateCount = 0
      this.workStateIndex = 0
      // 提交数据
      const data = this.dealWidthAction(this.inspectionOccuForm)
      const welfareData = this.$refs.welfareRef.dealWidthAction(this.$refs.welfareRef.inspectionWelfareForm)
      if (welfareData?.sicknesList.length > 0) {
        welfareData.sicknesList = welfareData.sicknesList.map((item, index) => {
          return {
            ...item,
            num: index
          }
        })
      }
      data.dgnSicknesList = welfareData.sicknesList || []
      data.ifSubmit = ifSubmit || false
      data.ifReviewPage = this.isReivew || false
      // return false
      try {
        // 提交数据接口
        const response = await Tool.saveInspection(this, data)
        // // 保存
        if (response.type == '00') {
          //如果是审核修改，继续走通过操作
          if (this.isReivew) {
            this.pass()
          } else {
            this.editingMark = false
            this.$emit('changeEditingMark', false)
            if (ifSubmit) {
              this.$msSystem.message('提交成功', 'success')
              // this.query()
              this.$emit('staticRefresh')
              this.$emit('changeEditingMark', false)
            } else {
              this.$msSystem.message('保存成功', 'success')
              Tool.initCacheMsForm(this)
              // 保存
              this.cacheMsForm = JSON.parse(JSON.stringify(this.inspectionOccuForm))
              this.changeButtonDisabled(response.comTag)
              this.$nextTick(() => {
                this.$refs.workStateForm.clearValidate()
              })
            }
          }
        } else {
          this.$msSystem.message('保存成功', response.mess)
        }

        // Tool.initCacheMsForm(this)
        // // 保存
        // this.cacheMsForm = JSON.parse(JSON.stringify(this.inspectionOccuForm))
        // this.changeButtonDisabled(response.comTag)
        // this.$nextTick(() => {
        //   this.$refs.workStateForm.clearValidate()
        // })
      } catch (data) {
        if (data.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: data.mess } })
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
      }
    },

    /**
     * 批量合格
     */
    batchSubmit() {
      this.ifConnect = false
      this.ifBatch = true
      this.batchSubmitList()
      // this.$refs[this.msFastreport] && this.$refs[this.msFastreport].check()
    },

    batchSubmitList() {
      this.exportPdfList = []
      this.batchSubmitDialog.visible = true
      this.batchSubmitDialog.dataSize = this.personList.length || 0
      this.batchSubmitDialog.finishSize = 0
      this.batchSubmitDialog.successSize = 0
      this.batchSubmitDialog.pdfSuccessSize = 0
      this.batchSubmitDialog.failList = []
      if (this.batchSubmitDialog.dataSize > 0) {
        this.beforeBatchSubmitAction()
      }
    },

    /**
     * 关闭批量合格弹出框
     */
    closeBatchSubmitDialog() {
      this.batchSubmitDialog.visible = false
      this.editingMark = false
      this.$emit('changeEditingMark', false)
      this.$emit('setSearch', '')
      // this.$refs['deptSearchIndex'].setSearch()
    },
    /**
     * 执行批量合格
     */
    beforeBatchSubmitAction() {
      this.workStateCount = 0
      this.workStateIndex = 0
      const person = this.personList[this.batchSubmitDialog.finishSize]
      if (person) {
        const data = {
          rid: person.dgnId
        }
        if (this.isReivew) {
          data.ifReviewPage = true
        } else {
          data.ifReviewPage = false
        }
        data.ifFirstReview = this.ifFirstReview
        this.$msSystem.get(
          this.api + '/npe/getDgn-1',
          data,
          true,
          true,
          data => {
            if (data.type === '00') {
              const dgn = data.dgn
              dgn.dgnId = person.dgnId
              // 判断当前主检医生是否满足资质要求
              const diffHazard = this.diffHazard(dgn)
              // diffHazard 有值说明存在不满足医生资质要求的危害因素
              if (diffHazard && diffHazard.length > 0 && this.zyzjDocIsEnable) {
                this.batchSubmitDialog.finishSize++
                this.batchSubmitDialog.failList.push({
                  bhkCode: person.bhkCode,
                  personName: person.personName,
                  failureReason: '存在超出资质范围的危害因素'
                })
                if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                  this.beforeBatchSubmitAction()
                }
              } else {
                this.$msApiCache.parameterCacheValue(this, CodeEnum.QUALIFIED_DEPT_CONCLUSION.key, parameterValue => {
                  // 默认合格的科室结果
                  dgn.chkcsion = dgn.peType == CodeEnum.PE_PROFESSIONAL.key ? this.zyfszjQualifiedWords.zyzjAllQualified : this.zyfszjQualifiedWords.fszjAllQualified
                  // 找出每一个在岗状态的合格的主检结论
                  this.saveBatchAction(dgn, info => {
                    if (info) {
                      if (info.type === '00') {
                        this.batchSubmitDialog.pdfSuccessSize++
                        this.workStateIndex++
                        if (this.ifBatch) {
                          this.batchSubmitDialog.finishSize++
                          this.batchSubmitDialog.successSize++
                          if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                            this.beforeBatchSubmitAction()
                          }
                        }
                      } else {
                        this.batchSubmitDialog.failList.push({
                          bhkCode: person.bhkCode,
                          personName: person.personName,
                          failureReason: info.mess
                        })
                        if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                          this.beforeBatchSubmitAction()
                        }
                      }
                    }
                  })
                })
              }
            } else {
              this.batchSubmitDialog.finishSize++
              this.batchSubmitDialog.failList.push({
                bhkCode: person.bhkCode,
                personName: person.personName,
                failureReason: data.mess
              })
              if (this.batchSubmitDialog.finishSize < this.batchSubmitDialog.dataSize) {
                this.beforeBatchSubmitAction()
              }
            }
          },
          this.error
        )
      }
    },

    /**
     * 组织批量合格的数据 并保存
     */
    saveBatchAction(dgnInfo, callback) {
      const that = this
      const dgnadvList = dgnInfo.dgnadvList
      if (dgnadvList) {
        const workStateArr = []
        dgnadvList.forEach(dgv => {
          workStateArr.push(dgv.workState)
        })
        that.findMhkadvInfo(dgnInfo.peType, workStateArr, dgnInfo.ifRhk, result => {
          let ifAllow = true
          for (const dgnadv of dgnadvList) {
            dgnadv.dgnmhkadvList = []
            const dgnadvInfo = result['workState' + dgnadv.workState]
            if (dgnadvInfo) {
              const badrsnList = dgnadv.badrsnList || []
              if (badrsnList) {
                const row = {}
                row.hazardCodes = []
                row.hazardCodesArr = []
                badrsnList.forEach(badrsn => {
                  row.hazardCodes.push(badrsn.hazards)
                  row.hazardCodesArr.push(badrsn)
                })
                if (dgnadvInfo) {
                  row.dgnadvInfo = dgnadvInfo
                  row.mhkadvType = dgnadvInfo.mhkadvType
                  row.dgnadvCode = dgnadvInfo.dgnadvCode
                  dgnadv.dgnmhkadvList.push(row)
                }
                const advData = that.generateAdvice(dgnadv)
                if (advData) {
                  that.$set(dgnadv, 'dgnadv', advData.dgnadv)
                  that.$set(dgnadv, 'mhkadv', advData.mhkadv)
                }
              }
            } else {
              ifAllow = false
            }
          }
          if (!ifAllow) {
            callback()
          } else {
            const param = this.dealWidthAction(dgnInfo)
            param.ifSubmit = true
            param.ifFirstReview = this.ifFirstReview
            this.$msSystem.postJson(
              this.api + '/npe/addOrModifyDgn-1',
              param,
              true,
              true,
              data => {
                callback(data)
              },
              this.error
            )
          }
        })
      }
    },

    /**
     * 找出批量合格的主检查结论
     */
    findMhkadvInfo(peType, workstateArr, ifRhk, callback) {
      // 加载主检结论配置信息
      Tools.workStateMhkadvList(this, workstateArr, mhkadvstate => {
        const result = {}
        mhkadvstate.forEach(mhkadv => {
          if (!result[mhkadv.workState]) {
            let ifAllow = false
            if (peType === CodeEnum.PE_PROFESSIONAL.key && mhkadv.mhkadvType === CodeEnum.BASIC_CONCLUSION_WJYC.key) {
              // 职业 默认未见异常
              ifAllow = true
            } else if (peType === CodeEnum.PE_RADIATION.key && (mhkadv.mhkadvType === CodeEnum.BASIC_CONCLUSION_KCS.key || mhkadv.mhkadvType === CodeEnum.BASIC_CONCLUSION_KYLG.key)) {
              // 放射 默认可从事 可离岗
              ifAllow = true
            }
            if (ifAllow && mhkadv.parameterDgnadvList) {
              const parameterDgnadv = mhkadv.parameterDgnadvList.find(dgn => {
                dgn.mhkadvType = mhkadv.mhkadvType
                dgn.mhkadv = mhkadv.mhkadv
                return !dgn.ifSpe && dgn.ifOnlyRhk === ifRhk
              })
              if (parameterDgnadv) {
                result['workState' + mhkadv.workState] = parameterDgnadv
              }
            }
          }
        })
        callback(result)
      })
    },

    /**
     * 处理数据
     */
    dealWidthAction(inspectionOccu) {
      const data = {}
      data.rid = (inspectionOccu && inspectionOccu.dgnId) || null
      data.chkcsion = (inspectionOccu && inspectionOccu.chkcsion) || null
      const dgnadvList = []
      const tableList = (inspectionOccu && inspectionOccu.dgnadvList) || []
      tableList.forEach(item => {
        const dgnAdv = {}
        dgnAdv.rid = item.rid
        dgnAdv.workState = item.workState
        dgnAdv.mhkadv = item.mhkadv
        dgnAdv.dgnadv = item.dgnadv
        dgnAdv.medadv = item.medadv || ''
        dgnAdv.ifFocus = item.ifFocus || false
        const dgnmhkadvList = []
        const dgnmhkadvArr = item.dgnmhkadvList
        if (dgnmhkadvArr) {
          dgnmhkadvArr.forEach(mhkadv => {
            if (mhkadv.dgnadvCode) {
              const item = {}
              item.rid = mhkadv.rid
              item.mhkadvType = mhkadv.mhkadvType
              item.dgnadvCode = mhkadv.dgnadvInfo ? mhkadv.dgnadvInfo.dgnadvCode : ''
              item.rhkDate = mhkadv.rhkDate
              item.rhkNum = mhkadv.rhkNum
              item.rhkIntDay = mhkadv.rhkIntDay
              item.contemName = mhkadv.contemName || ''
              // 危害因素
              item.dgnbadrsnList = []
              if (mhkadv.hazardCodes && mhkadv.hazardCodes.length > 0) {
                mhkadv.hazardCodes.forEach(code => {
                  item.dgnbadrsnList.push({
                    hazards: code
                  })
                })
              }
              // 未检项目
              item.dgnmissbhkcombiExpList = []
              if (mhkadv.noInspectedCodes && mhkadv.noInspectedCodes.length > 0) {
                mhkadv.noInspectedCodes.forEach(code => {
                  item.dgnmissbhkcombiExpList.push({
                    bhkitmcombiCode: code
                  })
                })
              }
              // 异常项目组合
              item.dgnerritmcombiList = []
              if (mhkadv.abnormalItem && mhkadv.abnormalItem.length > 0) {
                mhkadv.abnormalItem.forEach(code => {
                  item.dgnerritmcombiList.push({
                    bhkitmcombiCode: code
                  })
                })
              }
              // 复检项目组合
              item.rhkitmcombiList = []
              if (mhkadv.rhkItems && mhkadv.rhkItems.length > 0) {
                mhkadv.rhkItems.forEach(code => {
                  item.rhkitmcombiList.push({
                    bhkitmcombiCode: code
                  })
                })
              }
              // 禁忌证集合
              item.contraindicationList = []
              if (mhkadv.tabooSymptoms) {
                mhkadv.tabooSymptoms.forEach(arr => {
                  item.contraindicationList.push({
                    contraindication: arr
                  })
                })
              }
              // 疑似职业病集合
              item.aimpathermaList = []
              if (mhkadv.occDiseases) {
                mhkadv.occDiseases.forEach(arr => {
                  item.aimpathermaList.push({
                    aimpatherma: arr
                  })
                })
              }
              // 其他疾病集合
              item.othdisabnList = []
              if (mhkadv.sicknessNames || mhkadv.hstNames) {
                // mhkadv.sicknesArr.forEach(sick => {
                item.othdisabnList.push({
                  hstName: mhkadv.sicknessNames ? mhkadv.sicknessNames : mhkadv.hstNames
                })
                // })
              }
              // 限制模板集合-放射
              item.tempselecList = []
              if (mhkadv.contemArr && mhkadv.contemArr.length > 0) {
                mhkadv.contemArr.forEach(contem => {
                  item.tempselecList.push({ fkByContemId: { rid: contem } })
                })
              }
              dgnmhkadvList.push(item)
            }
          })
          dgnAdv.dgnmhkadvList = dgnmhkadvList
          dgnadvList.push(dgnAdv)
        }
      })
      data.dgnadvList = dgnadvList
      data.advice = inspectionOccu.advice
      data.dgndoctorList = []
      // 联合主检医生
      if (this.dgndoctorList) {
        this.dgndoctorList.forEach(doc => {
          data.dgndoctorList.push({
            examDoctorUid: doc.examDoctorUid,
            examDoctor: doc.examDoctor
          })
        })
      }
      return data
    },

    /**
     * 复检主检增加行数据
     */
    addHazardRowData() {
      const rowData = {
        // 危害因素下拉
        hazardSelectList: [],
        // 选中的危害因素
        hazardCodes: [],
        // 选中危害因素对象
        hazardCodesArr: [],
        // 下拉可选择的异常项目
        abnormalItemSelect: [],
        // 已选异常项目
        abnormalItem: [],
        // 已选异常项目对象集合
        abnormalItemArr: [],
        // 处理结果下拉列表
        mhkadvTypeList: this.mhkadvstateMap.get('workstate' + this.workStateForm.workState),
        // 主检建议
        mhkadvType: '',
        // 处理建议RID
        dgnadvCode: '',
        // 处理建议对象
        dgnadvInfo: {},
        // 复检日期
        rhkDate: '',
        rhkNum: '',
        rhkIntDay: '',
        // 复检项目集合
        rhkItems: [],
        // 复检项目下拉
        rhkSelectItems: [],
        // 复检项目对象
        rhkItemsArr: [],
        // 禁忌证
        tabooSymptoms: [],
        // 禁忌证选择对象
        tabooSymptomsArr: [],
        // 禁忌证下拉集合
        contraindicationList: [],
        // 疑似职业病
        occDiseases: [],
        // 疑似职业病选择对象集合
        occDiseasesArr: [],
        // 疑似职业病选择下拉
        aimpathermaList: [],
        // 放射限制条件模板集合
        contemList: [],
        // 限制条件选择
        contemArr: [],
        rid: new Date().getTime()
      }
      return rowData
    },
    /**
     * 校验当前在岗状态的危害因素是否都已处理
     * 返回 true 存在未处理的危害因素
     */
    validateHazardAllInvolve(workState) {
      const badrsnList = workState.badrsnList
      // 当前在岗状态涉及的危害因素
      const hazardAllCode = []
      if (badrsnList) {
        badrsnList.forEach(bad => {
          hazardAllCode.push(bad.hazards)
        })
      }
      const dgnmhkadvList = workState.dgnmhkadvList
      // 当前在岗状态已经处理的危害因素
      let hasDealHazard = []
      if (dgnmhkadvList) {
        dgnmhkadvList.forEach(hazard => {
          hasDealHazard = hasDealHazard.concat(hazard.hazardCodes)
        })
      }
      const bool = hazardAllCode.find(code => {
        return hasDealHazard.indexOf(code) === -1
      })
      if (bool) {
        return true
      } else {
        return false
      }
    },

    /**
     * 撤销
     */
    revoke(type) {
      // 批量撤销
      if (this.personList.length > 0) {
        const that = this
        that.batchSubmitDialog.visible = true
        that.batchSubmitDialog.dataSize = this.personList.length || 0
        that.batchSubmitDialog.finishSize = 0
        that.batchSubmitDialog.successSize = 0
        that.batchSubmitDialog.failList = []
        this.revokeBatchData(type)
      } else {
        // 单个人员撤销
        this.revokeOneData(type)
      }
    },

    /**
     * 单个人员撤销
     */
    revokeOneData(type) {
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      const data = {
        dgnId: this.inspectionOccuForm.dgnId,
        revokeType: 6,
        ifReserveJdgDat: type == 1 ? true : false
      }
      this.$msSystem.postJson(
        this.api + '/npe/revokeUnified-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            Tool.initCacheMsForm(this)
            this.$emit('setSearch', '')
            // this.$refs['deptSearchIndex'].setSearch()
            this.$msSystem.message(`${data.mess}`, 'success')
            this.$store.commit('ROUTER_LOADING', false)
          } else if (data.type === '99') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        this.error
      )
    },

    /**
     * 批量撤销
     */
    revokeBatchData(type) {
      const that = this
      const person = that.personList[that.batchSubmitDialog.finishSize]
      if (person) {
        const data = {
          dgnId: person.dgnId,
          revokeType: 6,
          ifReserveJdgDat: type == 1 ? true : false
        }
        that.$msSystem.postJson(
          that.api + '/npe/revokeUnified-1',
          data,
          true,
          true,
          data => {
            that.batchSubmitDialog.finishSize++
            if (data.type === '00') {
              that.batchSubmitDialog.successSize++
            } else {
              that.batchSubmitDialog.failList.push({
                bhkCode: person.bhkCode,
                personName: person.personName,
                failureReason: data.mess
              })
            }
            if (that.batchSubmitDialog.finishSize <= that.batchSubmitDialog.dataSize) {
              that.revokeBatchData(type)
            }
          },
          that.error
        )
      }
    },

    /**
     * 校验科室结果 单独检验不在form表单里面
     */
    validateDeptResults: function(rule, value, callback) {
      if (!this.inspectionOccuForm.chkcsion) {
        return callback(new Error('请输入科室结果'))
      }
      return callback()
    },
    /**
     *  验证异常项目
     */
    validateItem: function(rule, value, callback, row) {
      if (row.abnormalItem && row.abnormalItem.length === 0 && row.dgnadvInfo && row.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_OTHER.key && row.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_WJYC.key && row.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_KCS.key && row.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_KYLG.key) {
        return callback(new Error('请选择异常项目'))
      }
      return callback()
    },

    /**
     *  验证危害因素
     */
    validateHazard: function(rule, value, callback, row) {
      if (this.inspectionOccuForm.peType === CodeEnum.PE_PROFESSIONAL.key && row.hazardCodes && row.hazardCodes.length === 0 && row.dgnadvInfo && (row.dgnadvInfo.mhkadvType !== CodeEnum.BASIC_CONCLUSION_OTHER.key || (row.dgnadvInfo.mhkadvType === CodeEnum.BASIC_CONCLUSION_OTHER.key && row.dgnadvInfo.ifSuggAbno))) {
        return callback(new Error('请选择危害因素'))
      }
      return callback()
    },
    /**
     *  验证未检项目
     */
    validateNoInspected: function(rule, value, callback, row) {
      if (this.inspectionOccuForm.peType === CodeEnum.PE_PROFESSIONAL.key && row.mhkadvType === CodeEnum.BASIC_CONCLUSION_N0NOEVA.key && row.noInspectedCodes && row.noInspectedCodes.length === 0) {
        return callback(new Error('请选择未检项目'))
      }
      return callback()
    },
    /**
     *  验证复检日期
     */
    validateRhkDate: function(rule, value, callback, row) {
      if (row.dgnadvInfo) {
        if (!value) {
          return callback(new Error('请选择复检日期'))
        }
      }
      return callback()
    },
    /**
     *  验证复检次数
     */
    validateRhkNum: function(rule, value, callback, row) {
      if (row.dgnadvInfo) {
        if (!value) {
          return callback(new Error('请输入复检次数'))
        }
      }
      return callback()
    },
    /**
     *  验证复查间隔天数
     */
    validateRhkIntDay: function(rule, value, callback, row) {
      if (row.dgnadvInfo) {
        if (!value && row.rhkNum > 1) {
          return callback(new Error('请输入复查间隔天数'))
        }
      }
      return callback()
    },
    /**
     * 验证复检项目是否必填
     */
    validateRhkItems: function(rule, value, callback, row) {
      if (row.dgnadvInfo) {
        if (!row.rhkItems || row.rhkItems.length === 0) {
          return callback(new Error('请选择复检项目'))
        }
      }
      return callback()
    },
    /**
     * 验证疑似职业病是否必填
     */
    validateOccDiseases: function(rule, value, callback, row) {
      if (row.dgnadvInfo) {
        if (!row.occDiseases || row.occDiseases.length === 0) {
          return callback(new Error('请选择疑似职业病'))
        }
      }
      return callback()
    },
    /**
     * 验证职业禁忌证是否必填
     */
    validateTabooSymptoms: function(rule, value, callback, row) {
      if (row.dgnadvInfo) {
        if (!row.tabooSymptoms || row.tabooSymptoms.length === 0) {
          return callback(new Error('请选择职业禁忌证'))
        }
      }
      return callback()
    },
    /**
     * 放射验证职业禁忌证和疑似职业病 是否必填
     */
    validateFsDiseasesAndSymptoms: function(rule, value, callback, row) {
      if (!value || value.length === 0) {
        return callback(new Error('请选择职业禁忌证或疑似职业病'))
      }
      return callback()
    },
    /**
     * 验证放射异常项是否必填
     */
    validateFSItem: function(rule, value, callback, row) {
      if (row.mhkadvType === CodeEnum.BASIC_CONCLUSION_BYCS.key) {
        if (!value) {
          return callback(new Error('请选择异常项目'))
        }
      }
      return callback()
    },
    /**
     * 验证放射限制条件是否必填
     */
    validateContemArr: function(rule, value, callback, row) {
      if (row.dgnadvInfo) {
        if (!value || value.length === 0) {
          return callback(new Error('请选择处理内容'))
        }
      }
      return callback()
    },
    /**
     * 验证疾病
     */
    validateSicknes: function(rule, value, callback, row) {
      if (!row.sicknessNames && !row.hstNames) {
        return callback(new Error('请选择疾病'))
      }
      return callback()
    },

    // 改变工具栏按钮禁用状态
    changeButtonDisabled(comTag, dgnLock) {
      if (this.isReivew) {
        this.reviewLayoutActionList.forEach(act => {
          if (comTag === CodeEnum.DGN_HGDFH.key || comTag === CodeEnum.DGN_QTDFH.key) {
            if (act.name === 'chex') {
              act.disabled = true
            } else if (act.name !== 'dcttp') {
              act.disabled = false
            }
          } else if (comTag === CodeEnum.DGN_HGZJWC.key || comTag === CodeEnum.DGN_QTZJWC.key || comTag === CodeEnum.DGN_ZJTH.key) {
            if (act.name === 'tg' || act.name === 'th') {
              act.disabled = true
            } else if (act.name !== 'dcttp') {
              act.disabled = false
            }
          } else if (comTag === CodeEnum.DGN_FIRST_ZJTH.key || comTag === CodeEnum.DGN_FIRST_HGZJWC.key || comTag === CodeEnum.DGN_FIRST_QTZJWC.key) {
            if (act.name === 'chex') {
              act.disabled = true
            } else if (act.name !== 'dcttp') {
              act.disabled = false
            }
          } else {
            if (act.name === 'cx' || act.name === 'chal') {
              act.disabled = false
            } else if (act.name !== 'dcttp') {
              act.disabled = true
            }
          }
        })
        this.$emit('changeBtnStatus', this.reviewLayoutActionList)
      } else {
        // 被锁定的 所有的按钮可以不能点击
        if (dgnLock !== undefined && dgnLock !== null && dgnLock) {
          this.inspectionOccuForm.ifEdit = false
          this.layoutActionList.forEach(act => {
            if (act.name === 'cx' || act.name === 'chal') {
              act.disabled = false
            } else {
              act.disabled = true
            }
          })
          this.$emit('changeBtnStatus', this.layoutActionList)
          return
        }
        this.layoutActionList.forEach(act => {
          if (act.name === 'zl' || act.name === 'wz' || act.name === 'ls') {
            act.disabled = false
          }
          if (comTag === CodeEnum.DGN_DZJ.key || comTag === CodeEnum.DGN_ZJTH.key || comTag === CodeEnum.DGN_FIRST_ZJTH.key) {
            this.inspectionOccuForm.ifEdit = true
            if (act.name === 'tj' || act.name === 'bc' || act.name === 'jbpp') {
              act.disabled = false
            } else if (act.name === 'chex') {
              act.disabled = true
            }
          } else if (comTag === CodeEnum.DGN_HGDFH.key || comTag === CodeEnum.DGN_QTDFH.key) {
            this.inspectionOccuForm.ifEdit = false
            if (act.name === 'tj' || act.name === 'bc' || act.name === 'jbpp') {
              act.disabled = true
            } else if (act.name === 'chex') {
              act.disabled = false
            }
          } else {
            this.inspectionOccuForm.ifEdit = false
            if (act.name === 'tj') {
              act.disabled = true
            }
            // 不需要复核的可以直接撤销
            if (!this.inspectionOccuForm.ifReview && (comTag === CodeEnum.DGN_HGZJWC.key || comTag === CodeEnum.DGN_QTZJWC.key)) {
              if (act.name === 'chex') {
                act.disabled = false
              }
            } else {
              if (act.name === 'chex') {
                if (this.personList.length > 0) {
                  act.disabled = false
                } else {
                  act.disabled = true
                }
              }
            }
            if (act.name === 'bc') {
              act.disabled = true
            }
          }
        })
        this.$emit('changeBtnStatus', this.layoutActionList)
      }
    },
    /**
     * 辅助主检 提示列表初始化
     */
    initAssistInspection() {
      const that = this
      that.assistInspectList = []
      const assistList = []
      // 危害因素
      const badrsnList = that.workStateForm.badrsnList
      // 异常项目
      const bhkitmcombiList = that.workStateForm.bhkitmcombiList
      if (badrsnList) {
        badrsnList.forEach(badrsn => {
          const bhkcombiList = badrsn.bhkcombiList
          if (bhkcombiList && bhkcombiList.length > 0) {
            const bhkcombiCodes = []
            const bhkcombiNames = []
            bhkcombiList.forEach(combi => {
              bhkcombiCodes.push(combi.bhkitmcombiCode)
            })
            const bhkcombiArr = []
            bhkitmcombiList.forEach(combi => {
              if (bhkcombiCodes.indexOf(combi.bhkitmcombiCode) !== -1) {
                bhkcombiArr.push(combi)
                bhkcombiNames.push(combi.bhkitmcombiName)
              }
            })
            // 判定目标疾病
            that.assistTargetDisease(badrsn, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList)
          }
        })
      }
      // 只有职业体检会有其他疾病或异常的结论
      if (that.inspectionOccuForm.peType === CodeEnum.PE_PROFESSIONAL.key && that.inspectionOccuForm.sicknesList && that.inspectionOccuForm.sicknesList.length > 0) {
        // 严重级别 默认为一般异常 项目组合中存在重大异常的设为重大异常
        let seveLevel = CodeEnum.SICK_LEVEL_MIDDLE.key
        const ifFollow = bhkitmcombiList.find(combi => {
          return combi.ifFollow
        })
        if (ifFollow) {
          seveLevel = CodeEnum.SICK_LEVEL_HEAVY.key
        }
        const dgnadvInfo = that.getDealMhkAdv(CodeEnum.BASIC_CONCLUSION_OTHER.key, null, null, seveLevel)
        if (dgnadvInfo) {
          const dgnmhkadv = that.workStateForm.dgnmhkadvList.find(dgnmhk => {
            return dgnmhk.dgnadvCode === dgnadvInfo.dgnadvCode
          })
          if (!dgnmhkadv) {
            const sickNames = []
            that.inspectionOccuForm.sicknesList.forEach(sick => {
              sickNames.push(sick.sicknesName)
            })
            assistList.push({
              num: dgnadvInfo.num,
              dgnadvInfo: dgnadvInfo,
              seveLevel: seveLevel,
              sickNames: sickNames.join('、'),
              sicknesList: []
            })
          }
        }
      }
      setTimeout(() => {
        // 增加未见异常的结论
        that.addWjycAdvice(assistList)
        // 排序
        // assistList.sort(that.compare('num'))
        that.assistInspectList = assistList
      }, 200)
    },
    /**
     * 增加未见异常的结论
     * 增加未见异常的处理建议 职业：未见异常，放射:可从事
     */
    addWjycAdvice(assistList) {
      const that = this
      //找出未处理的危害因素，且没有下未见异常的结论
      let ifWjyc = false
      let hazardsCodes = []
      const dgnmhkadvList = that.workStateForm.dgnmhkadvList
      dgnmhkadvList.forEach(dgnmhk => {
        if (dgnmhk.mhkadvType === CodeEnum.BASIC_CONCLUSION_WJYC.key || dgnmhk.mhkadvType === CodeEnum.BASIC_CONCLUSION_KCS.key || dgnmhk.mhkadvType === CodeEnum.BASIC_CONCLUSION_KYLG.key) {
          ifWjyc = true
          return
        } else {
          if (dgnmhk.hazardCodes) {
            dgnmhk.hazardCodes.forEach(hazard => {
              if (hazardsCodes.indexOf(hazard) === -1) {
                hazardsCodes.push(hazard)
              }
            })
          }
        }
      })
      if (!ifWjyc) {
        let dgnadvInfo
        if (that.inspectionOccuForm.peType === CodeEnum.PE_PROFESSIONAL.key) {
          assistList.forEach(ass => {
            if (ass.hazardCodes) {
              hazardsCodes = hazardsCodes.concat(ass.hazardCodes)
            }
          })
          const badrsnList = that.workStateForm.badrsnList
          const badrsns = badrsnList.filter(item => {
            return hazardsCodes.indexOf(item.hazards) === -1
          })
          if (badrsns && badrsns.length > 0) {
            const badrsnName = []
            const hazardCodes = []
            badrsns.forEach(bad => {
              badrsnName.push(bad.badrsnName)
              hazardCodes.push(bad.hazards)
            })
            dgnadvInfo = that.getDealMhkAdv(CodeEnum.BASIC_CONCLUSION_WJYC.key, null, null)
            if (dgnadvInfo) {
              assistList.push({
                num: dgnadvInfo.num,
                dgnadvInfo: dgnadvInfo,
                hazardCodesArr: badrsns,
                badrsnName: badrsnName.join('、'),
                hazardCodes: hazardCodes
              })
            }
          }
        } else {
          if (assistList.length == 0 && this.workStateForm.dgnmhkadvList.length == 0) {
            dgnadvInfo = that.getDealMhkAdv(CodeEnum.BASIC_CONCLUSION_KCS.key, null, null)
            if (!dgnadvInfo) {
              dgnadvInfo = that.getDealMhkAdv(CodeEnum.BASIC_CONCLUSION_KYLG.key, null, null)
            }
            if (dgnadvInfo) {
              assistList.push({
                num: dgnadvInfo.num,
                dgnadvInfo: dgnadvInfo
              })
            }
          }
        }
      }
    },

    /**
     * 辅助生成目标疾病建议
     * 如果为初检人员 下复查的建议
     */
    assistTargetDisease(badrsn, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList) {
      const that = this
      // 匹配疑似职业病
      const diseasesData = that.matchOccDiseases(badrsn, bhkcombiCodes, bhkcombiArr, true)
      // 匹配职业禁忌证
      const tabooSymptomsData = that.matchTabooSymptoms(badrsn, bhkcombiCodes, bhkcombiArr, true)
      // 初检人员 判断存在疑似职业病/职业禁忌证（疑似职业病优先） 下复查的建议
      if (diseasesData || tabooSymptomsData) {
        if (diseasesData && diseasesData.occDiseasesArr && diseasesData.occDiseasesArr.length > 0) {
          if (that.inspectionOccuForm.ifRhk) {
            that.addOccDiseasesAssist(diseasesData, badrsn, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList, diseasesData.abnormalCodes)
          } else {
            that.addFcAssist(badrsn, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList, diseasesData.abnormalCodes)
          }
        } else if (tabooSymptomsData && tabooSymptomsData.tabooSymptomsArr && tabooSymptomsData.tabooSymptomsArr.length > 0) {
          if (that.inspectionOccuForm.ifRhk) {
            that.addTabooSymptomsAssist(tabooSymptomsData, badrsn, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList, tabooSymptomsData.abnormalCodes)
          } else {
            that.addFcAssist(badrsn, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList, tabooSymptomsData.abnormalCodes)
          }
        }
      } else {
        // 放射主检 异常项目与限制条件相关的  初检下复查类的建议，复检下限制条件下从事的建议
        if (that.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key) {
          Tools.parameterContemList(that, bhkcombiCodes, contemList => {
            if (contemList.length > 0) {
              if (that.inspectionOccuForm.ifRhk) {
                that.addXztjAssist(contemList, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList)
              } else {
                that.addFcAssist(badrsn, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList)
              }
            }
          })
        }
      }
    },
    /**
     * 添加复查类辅助主检信息
     */
    addFcAssist(badrsn, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList, abnormalCodes) {
      const that = this
      // 以及选择过的处理建议不显示(除了目标疾病的，处理过的建议有相同的目标疾病也不显示)
      const dgnmhkadvList = that.workStateForm.dgnmhkadvList
      let dgnadvInfo = that.getDealMhkAdv(that.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key ? CodeEnum.BASIC_CONCLUSION_FSFC.key : CodeEnum.BASIC_CONCLUSION_FC.key, badrsn, bhkcombiCodes)
      if (that.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key && (that.workStateForm.workState === CodeEnum.WORK_DURING.key || that.workStateForm.workState === CodeEnum.WORK_ACCIDENT.key || that.workStateForm.workState === CodeEnum.WORK_EMERGENCY.key)) {
        dgnadvInfo = that.getDealMhkAdv(CodeEnum.BASIC_CONCLUSION_ZSTL.key, badrsn, bhkcombiCodes)
      }
      if (dgnadvInfo) {
        // 判断是否已经添加过该主检建议
        const dgnmhkadv = dgnmhkadvList.find(dgnmhk => {
          return dgnmhk.dgnadvCode === dgnadvInfo.dgnadvCode && dgnmhk.hazardCodes.indexOf(badrsn.hazards) !== -1
        })
        if (!dgnmhkadv) {
          let bhkitmCodes = []
          let bhkitmNames = []
          let bhkitmArr = []
          if (abnormalCodes && abnormalCodes.length > 0) {
            bhkcombiArr.forEach(item => {
              if (abnormalCodes.indexOf(item.bhkitmcombiCode) !== -1) {
                bhkitmArr.push(item)
                bhkitmCodes.push(item.bhkitmcombiCode)
                bhkitmNames.push(item.bhkitmcombiName)
              }
            })
          } else {
            bhkitmCodes = bhkcombiCodes
            bhkitmNames = bhkcombiNames
            bhkitmArr = bhkcombiArr
          }
          // 是否存在相同的处理建议
          const assist = assistList.find(ass => {
            return ass.dgnadvInfo.dgnadvCode === dgnadvInfo.dgnadvCode && JSON.stringify(bhkitmCodes.sort()) === JSON.stringify(ass.abnormalItem.sort())
          })
          if (assist) {
            assist.hazardCodes.push(badrsn.hazards)
            assist.hazardCodesArr.push(badrsn)
            assist.badrsnName += '、' + badrsn.badrsnName
            // 异常项目去重
            bhkitmArr.forEach(combi => {
              if (assist.abnormalItem.indexOf(combi.bhkitmcombiCode) === -1) {
                assist.abnormalItem.push(combi.bhkitmcombiCode)
                assist.abnormalItemArr.push(combi)
                assist.bhkcombiNames += '、' + combi.bhkitmcombiName
              }
            })
          } else {
            assistList.push({
              num: dgnadvInfo.num,
              hazardCodes: [badrsn.hazards],
              hazardCodesArr: [badrsn],
              badrsnName: badrsn.badrsnName,
              abnormalItem: bhkitmCodes,
              abnormalItemArr: bhkitmArr,
              bhkcombiNames: bhkitmNames.join('、'),
              dgnadvInfo: dgnadvInfo
            })
          }
        }
      }
    },
    /**
     * 添加限制条件类辅助主检信息
     */
    addXztjAssist(contemList, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList) {
      const that = this
      // 以及选择过的处理建议不显示(除了目标疾病的，处理过的建议有相同的目标疾病也不显示)
      const dgnmhkadvList = that.workStateForm.dgnmhkadvList
      const dgnadvInfo = that.getDealMhkAdv(CodeEnum.BASIC_CONCLUSION_XZCS.key, null, bhkcombiCodes)
      if (dgnadvInfo) {
        const dgnmhkadv = dgnmhkadvList.find(dgnmhk => {
          return dgnmhk.dgnadvCode === dgnadvInfo.dgnadvCode
        })
        if (!dgnmhkadv) {
          // 是否存在相同的处理建议
          const assist = assistList.find(ass => {
            return ass.dgnadvInfo.dgnadvCode === dgnadvInfo.dgnadvCode
          })
          if (assist) {
            // 异常项目去重
            bhkcombiArr.forEach(combi => {
              if (assist.abnormalItem.indexOf(combi.bhkitmcombiCode) === -1) {
                assist.abnormalItem.push(combi.bhkitmcombiCode)
                assist.abnormalItemArr.push(combi)
                assist.bhkcombiNames += '、' + combi.bhkitmcombiName
              }
            })
            // 限制条件去重
            contemList.forEach(com => {
              if (assist.contemArr.indexOf(com.rid) === -1) {
                assist.contemArr.push(com.rid)
                assist.contemObjArr.push(com)
                assist.contemNames += '、' + com.comtem
              }
            })
          } else {
            const contemNameArr = []
            const contemArr = []
            contemList.forEach(com => {
              contemNameArr.push(com.contem)
              contemArr.push(com.rid)
            })
            assistList.push({
              num: dgnadvInfo.num,
              abnormalItem: bhkcombiCodes,
              abnormalItemArr: bhkcombiArr,
              bhkcombiNames: bhkcombiNames.join('、'),
              dgnadvInfo: dgnadvInfo,
              contemArr: contemArr,
              contemObjArr: contemList,
              contemNames: contemNameArr.join('、')
            })
          }
        }
      }
    },
    /**
     * 添加疑似职业病辅助主检信息
     */
    addOccDiseasesAssist(diseasesData, badrsn, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList, abnormalCodes) {
      const that = this
      // 已经选择过的处理建议不显示(除了目标疾病的，处理过的建议有相同的危害因素以及相同的目标疾病也不显示)
      const dgnmhkadvList = that.workStateForm.dgnmhkadvList
      // 获取疑似职业病的处理建议
      const dgnadvInfo = that.getDealMhkAdv(CodeEnum.BASIC_CONCLUSION_ZYB.key, badrsn, bhkcombiCodes)
      if (dgnadvInfo) {
        const dgnmhkadv = dgnmhkadvList.find(dgnmhk => {
          // 判断疑似职业病是否存在差集 存在则不显示
          const diff = diseasesData.occDiseases.filter(function(val) {
            return dgnmhk.occDiseases && dgnmhk.occDiseases.indexOf(val) === -1
          })
          return dgnmhk.dgnadvCode === dgnadvInfo.dgnadvCode && diff.length === 0 && diseasesData.occDiseases.length === dgnmhk.occDiseases.length
        })
        if (!dgnmhkadv) {
          // 匹配出的疑似职业完全一样的需合并
          const assist = assistList.find(ass => {
            // 判断疑似职业病是否存在差集 不存在需合并，存在则需要单独显示一行
            const diff = diseasesData.occDiseases.filter(function(val) {
              return ass.occDiseases && ass.occDiseases.indexOf(val) === -1
            })
            return ass.dgnadvInfo.dgnadvCode === dgnadvInfo.dgnadvCode && diff.length === 0 && ass.occDiseases.length === diseasesData.occDiseases.length
          })
          const bhkitmCodes = []
          const bhkitmNames = []
          const bhkitmArr = []
          bhkcombiArr.forEach(item => {
            if (abnormalCodes && abnormalCodes.indexOf(item.bhkitmcombiCode) !== -1) {
              bhkitmArr.push(item)
              bhkitmCodes.push(item.bhkitmcombiCode)
              bhkitmNames.push(item.bhkitmcombiName)
            }
          })
          // 合并
          if (assist) {
            assist.hazardCodes.push(badrsn.hazards)
            assist.hazardCodesArr.push(badrsn)
            assist.badrsnName += '、' + badrsn.badrsnName
            // 异常项目去重
            bhkitmArr.forEach(combi => {
              if (assist.abnormalItem.indexOf(combi.bhkitmcombiCode) === -1) {
                assist.abnormalItem.push(combi.bhkitmcombiCode)
                assist.abnormalItemArr.push(combi)
                assist.bhkcombiNames += '、' + combi.bhkitmcombiName
              }
            })
          } else {
            const occDiseasesName = []
            diseasesData.occDiseasesArr.forEach(occ => {
              occDiseasesName.push(occ.aimpathermaName)
            })
            // 新增
            assistList.push({
              num: dgnadvInfo.num,
              hazardCodes: [badrsn.hazards],
              hazardCodesArr: [badrsn],
              badrsnName: badrsn.badrsnName,
              abnormalItem: bhkitmCodes,
              abnormalItemArr: bhkitmArr,
              bhkcombiNames: bhkitmNames.join('、'),
              dgnadvInfo: dgnadvInfo,
              occDiseases: diseasesData.occDiseases,
              occDiseasesArr: diseasesData.occDiseasesArr,
              occDiseasesName: occDiseasesName.join('、')
            })
          }
        }
      }
    },

    /**
     * 添加职业禁忌证辅助主检信息
     */
    addTabooSymptomsAssist(tabooSymptomsData, badrsn, bhkcombiCodes, bhkcombiNames, bhkcombiArr, assistList, abnormalCodes) {
      const that = this
      // 已经选择过的处理建议不显示(除了目标疾病的，处理过的建议有相同的危害因素以及相同的目标疾病也不显示)
      const dgnmhkadvList = that.workStateForm.dgnmhkadvList
      // 获取职业禁忌证的处理建议
      const dgnadvInfo = that.getDealMhkAdv(that.inspectionOccuForm.peType === CodeEnum.PE_PROFESSIONAL.key ? CodeEnum.BASIC_CONCLUSION_JJZ.key : CodeEnum.BASIC_CONCLUSION_BYCS.key, badrsn, bhkcombiCodes)
      if (dgnadvInfo) {
        const dgnmhkadv = dgnmhkadvList.find(dgnmhk => {
          // 判断当前处理的禁忌证是否在表格中已存在且一样的不需要再出建议
          const diff = tabooSymptomsData.tabooSymptoms.filter(function(val) {
            return dgnmhk.tabooSymptoms && dgnmhk.tabooSymptoms.indexOf(val) === -1
          })
          return dgnmhk.dgnadvCode === dgnadvInfo.dgnadvCode && diff.length === 0 && tabooSymptomsData.tabooSymptoms.length === dgnmhk.tabooSymptoms.length
        })
        if (!dgnmhkadv) {
          // 匹配出的职业禁忌证完全一样的需合并
          const assist = assistList.find(ass => {
            // 判断职业禁忌证是否存在差集 不存在需合并，存在则需要单独显示一行
            const diff = tabooSymptomsData.tabooSymptoms.filter(function(val) {
              return ass.tabooSymptoms && ass.tabooSymptoms.indexOf(val) === -1
            })
            return ass.dgnadvInfo.dgnadvCode === dgnadvInfo.dgnadvCode && diff.length === 0 && ass.tabooSymptoms.length === tabooSymptomsData.tabooSymptoms.length
          })
          const bhkitmCodes = []
          const bhkitmNames = []
          const bhkitmArr = []
          bhkcombiArr.forEach(item => {
            if (abnormalCodes && abnormalCodes.indexOf(item.bhkitmcombiCode) !== -1) {
              bhkitmArr.push(item)
              bhkitmCodes.push(item.bhkitmcombiCode)
              bhkitmNames.push(item.bhkitmcombiName)
            }
          })
          // 合并
          if (assist) {
            assist.hazardCodes.push(badrsn.hazards)
            assist.hazardCodesArr.push(badrsn)
            assist.badrsnName += '、' + badrsn.badrsnName
            // 异常项目去重
            bhkitmArr.forEach(combi => {
              if (assist.abnormalItem.indexOf(combi.bhkitmcombiCode) === -1) {
                assist.abnormalItem.push(combi.bhkitmcombiCode)
                assist.abnormalItemArr.push(combi)
                assist.bhkcombiNames += '、' + combi.bhkitmcombiName
              }
            })
          } else {
            const tabooSymptomsNames = []
            tabooSymptomsData.tabooSymptomsArr.forEach(occ => {
              tabooSymptomsNames.push(occ.contraindicationName)
            })
            // 新增
            assistList.push({
              num: dgnadvInfo.num,
              hazardCodes: [badrsn.hazards],
              hazardCodesArr: [badrsn],
              badrsnName: badrsn.badrsnName,
              abnormalItem: bhkitmCodes,
              abnormalItemArr: bhkitmArr,
              bhkcombiNames: bhkitmNames.join('、'),
              dgnadvInfo: dgnadvInfo,
              tabooSymptoms: tabooSymptomsData.tabooSymptoms,
              tabooSymptomsArr: tabooSymptomsData.tabooSymptomsArr,
              tabooSymptomsName: tabooSymptomsNames.join('、')
            })
          }
        }
      }
    },

    /**
     * 获取主检建议
     */
    getDealMhkAdv(mhkadvType, badrsn, bhkcombiCodes, seveLevel) {
      const that = this
      // 特殊的建议
      const mhkadvTypeSpeList = []
      // 非特殊的建议
      const mhkadvTypeList = []
      // 在岗状态下可选的处理建议
      const parameterDgnadvList = that.mhkadvstateMap.get('workstate' + that.workStateForm.workState)
      if (parameterDgnadvList) {
        parameterDgnadvList.forEach(dgn => {
          if (mhkadvType === dgn.mhkadvType && (!seveLevel || (seveLevel && dgn.seveLevel === seveLevel))) {
            Tool.getMhkadvTipStyle(that, dgn.mhkadvType, function(mhkadvStyle) {
              dgn.mhkadvTypeName = mhkadvStyle.mhkadvTypeName
              dgn.mhkadvTypeStyle = mhkadvStyle.mhkadvTypeStyle
            })
            // 过滤是否用于复检人员 或者为非特殊建议
            if ((dgn.ifOnlyRhk && that.inspectionOccuForm.ifRhk) || !dgn.ifOnlyRhk) {
              if (dgn.ifSpe) {
                // 特殊处理建议跟危害因素相关
                if (dgn.badrsnList && dgn.badrsnList.length > 0 && badrsn) {
                  const arr1 = dgn.badrsnList.filter(function(val) {
                    return badrsn.hazards === val
                  })
                  // 人员涉及危害因素 跟特殊处理建议涉及危害因素有交集 则加入下拉列表
                  if (arr1 && arr1.length > 0) {
                    mhkadvTypeSpeList.push(dgn)
                  }
                } else if (dgn.bhkitmcombiCodeList && dgn.bhkitmcombiCodeList.length > 0 && bhkcombiCodes && bhkcombiCodes.length > 0) {
                  // 特殊处理建议跟异常项目相关
                  const arr2 = dgn.bhkitmcombiCodeList.filter(function(val) {
                    return bhkcombiCodes.indexOf(val) > -1
                  })
                  // 人员涉及异常项目 跟特殊处理建议涉及异常项目有交集 则加入下拉列表
                  if (arr2 && arr2.length > 0) {
                    mhkadvTypeSpeList.push(dgn)
                  }
                }
              } else {
                mhkadvTypeList.push(dgn)
              }
            }
          }
        })
      }
      if (mhkadvTypeSpeList.length > 0) {
        mhkadvTypeSpeList.sort(this.compare('num'))
        return mhkadvTypeSpeList[0]
      } else {
        mhkadvTypeList.sort(this.compare('num'))
        return mhkadvTypeList[0]
      }
    },
    /**
     * 添加主检建议之前判断
     * 1.是否加过该处理建议 提示是否覆盖 除了目标疾病和复查之外，只要判断dgnadvCode是否被选中，目标疾病需判断是否选过该目标疾病，复查需判断异常项目和危害因素是否被选中
     * 2.涉及危害因素是否被添加过 添加过提示提示覆盖
     * 3.存在不予评价建议直接覆盖
     */
    beforeAddInspectionAdv(row, index) {
      const dgnmhkadvList = this.workStateForm.dgnmhkadvList
      // 已被选处理建议所在行
      let selIndex = -1
      let ifEmpty = false
      // 已被选的危害因素所在的行
      let selhazardIndex = -1
      // 如果存在不予评价的建议 直接覆盖
      const existNoAccess = dgnmhkadvList.find(dgn => {
        return dgn.mhkadvType === CodeEnum.BASIC_CONCLUSION_N0NOEVA.key || dgn.mhkadvType === CodeEnum.BASIC_CONCLUSION_FSNOEVA.key
      })
      if (existNoAccess || this.inspectionOccuForm.peType === CodeEnum.PE_RADIATION.key) {
        selIndex = 0
        // 放射只会生成一个主检建议 表中有值就提示覆盖，没有值直接覆盖
        if (existNoAccess || !dgnmhkadvList[0].dgnadvCode) {
          ifEmpty = true
        }
      } else {
        dgnmhkadvList.forEach((dgnm, rowIndex) => {
          if (dgnm.dgnadvCode && selIndex === -1) {
            if (dgnm.dgnadvCode === row.dgnadvInfo.dgnadvCode) {
              if (!dgnm.dgnadvInfo.ifRhk && dgnm.mhkadvType === CodeEnum.BASIC_CONCLUSION_ZYB.key && dgnm.occDiseases && dgnm.occDiseases.length > 0) {
                // 存在差集，则需要另加一行显示
                const diff = dgnm.occDiseases.filter(function(val) {
                  return row.occDiseases.indexOf(val) === -1
                })
                if (diff && diff.length === 0) {
                  selIndex = rowIndex
                }
              } else if (!dgnm.dgnadvInfo.ifRhk && dgnm.mhkadvType === CodeEnum.BASIC_CONCLUSION_JJZ.key && dgnm.tabooSymptoms && dgnm.tabooSymptoms.length > 0) {
                // 存在差集，则需要另加一行显示
                const diff = dgnm.tabooSymptoms.filter(function(val) {
                  return row.tabooSymptoms.indexOf(val) === -1
                })
                if (diff && diff.length === 0) {
                  selIndex = rowIndex
                }
              } else if (dgnm.dgnadvInfo.ifRhk && (dgnm.mhkadvType === CodeEnum.BASIC_CONCLUSION_FSFC.key || dgnm.mhkadvType === CodeEnum.BASIC_CONCLUSION_FC.key)) {
                // 如果危害因素和异常项目都一致 则覆盖 否则重新加一行
                const diffHazard = dgnm.hazardCodes.filter(function(val) {
                  return row.hazardCodes.indexOf(val) === -1
                })
                const diffItem = dgnm.abnormalItem.filter(function(val) {
                  return row.abnormalItem.indexOf(val) === -1
                })
                if (diffHazard && diffHazard.length === 0 && diffItem && diffItem.length === 0) {
                  selIndex = rowIndex
                }
              } else {
                selIndex = rowIndex
              }
            }
            ifEmpty = false
          } else if (selIndex === -1 && dgnm.hazardCodes.length === 0) {
            selIndex = rowIndex
            ifEmpty = true
          }
          if (row.hazardCodes && dgnm.hazardCodes && dgnm.hazardCodes.length > 0) {
            // 所选的辅助主检建议 与表格数据的危害因素有交集 说明冲突，需提示是否覆盖 是：去除表格中所选的
            const diffHazard = dgnm.hazardCodes.filter(function(val) {
              return row.hazardCodes.indexOf(val) > -1
            })
            if (diffHazard && diffHazard.length > 0) {
              selhazardIndex = rowIndex
            }
          }
        })
      }
      // 当前的处理建议 表格中不存在/空行，直接添加
      if (selhazardIndex === -1 && (selIndex === -1 || ifEmpty)) {
        this.addNewInspectionAdv(row, index, selIndex)
      } else {
        this.$msSystem
          .windowTop()
          .vm.$confirm(selIndex === -1 && selhazardIndex !== -1 ? '该危害因素已被处理，是否确定覆盖？' : '已填写该建议，是否确定覆盖？', '信息提示', {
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
            // 确认覆盖 存在已经处理过的危害，将之前选的危害因素加入到新的辅助主检建议中
            if (selhazardIndex !== -1) {
              row.hazardCodes.forEach(hazard => {
                const hazardIndex = dgnmhkadvList[selhazardIndex].hazardCodes.indexOf(hazard)
                if (hazardIndex !== -1) {
                  dgnmhkadvList[selhazardIndex].hazardCodes.splice(hazardIndex, 1)
                  dgnmhkadvList[selhazardIndex].hazardCodesArr.splice(hazardIndex, 1)
                }
              })
            }
            this.addNewInspectionAdv(row, index, selIndex)
          })
          .catch(() => {})
      }
    },
    /**
     * 添加辅助主检建议
     */
    addNewInspectionAdv(row, index, rowIndex) {
      const that = this
      const dgnmhkadvList = that.workStateForm.dgnmhkadvList
      const addIndex = rowIndex === -1 ? dgnmhkadvList.length : rowIndex
      const addHazardRow = rowIndex === -1 ? that.addHazardRowData() : dgnmhkadvList[rowIndex]
      if (rowIndex === -1) {
        dgnmhkadvList.push(addHazardRow)
      }
      // 处理建议
      addHazardRow.dgnadvInfo = row.dgnadvInfo
      addHazardRow.mhkadvType = row.dgnadvInfo.mhkadvType
      addHazardRow.dgnadvCode = row.dgnadvInfo.dgnadvCode
      addHazardRow.dgnadvCodeOld = row.dgnadvInfo.dgnadvCode
      addHazardRow.addAdviceDisabled = false
      // 危害因素
      if (row.hazardCodes) {
        addHazardRow.hazardCodes = row.hazardCodes
        addHazardRow.hazardCodesArr = row.hazardCodesArr
        addHazardRow.hazardSelectList = row.hazardCodesArr
      }
      // 异常项目
      if (row.abnormalItem) {
        addHazardRow.abnormalItem = row.abnormalItem
        addHazardRow.abnormalItemArr = row.abnormalItemArr
        addHazardRow.abnormalItemSelect = row.abnormalItemArr
      }
      // 处理建议为重大异常结论勾选中重点关注
      if (row.dgnadvInfo.seveLevel === CodeEnum.SICK_LEVEL_HEAVY.key) {
        that.$set(that.workStateForm, 'ifFocus', true)
      }
      that.$nextTick(function() {
        // 异常项目回显
        if (row.abnormalItem) {
          that.$refs['abnormalItemRef' + addIndex].setMultipSelectDataList(addHazardRow.abnormalItemSelect, addHazardRow.abnormalItem)
        }
        if (that.inspectionOccuForm.peType === CodeEnum.PE_PROFESSIONAL.key && row.hazardCodes) {
          // 危害因素回显
          that.$refs['hazardCodesRef' + addIndex].setMultipSelectDataList(addHazardRow.hazardSelectList, addHazardRow.hazardCodes)
        }
      })
      // 复检
      if (row.dgnadvInfo.ifRhk) {
        that.mergeRhkitmcombi(addHazardRow, addIndex)
        that.$set(addHazardRow, 'rhkNum', row.dgnadvInfo.rhkFreq || 1)
        that.$set(addHazardRow, 'rhkIntDay', row.dgnadvInfo.rhkIntDay || '')
        const date = row.dgnadvInfo.rhkIntDay ? row.dgnadvInfo.rhkIntDay : 7
        that.$set(addHazardRow, 'rhkDate', new Date(new Date().getTime() + date * 24 * 60 * 60 * 1000))
      }
      // 其他疾病回显
      if (row.dgnadvInfo.mhkadvType === CodeEnum.BASIC_CONCLUSION_OTHER.key && row.sickNames) {
        that.initSickList(addHazardRow, addIndex, row.sickNames)
      }
      // 疑似职业病回显
      if (row.occDiseases && row.occDiseases.length > 0) {
        addHazardRow.occDiseases = row.occDiseases
        addHazardRow.occDiseasesArr = row.occDiseasesArr
        addHazardRow.aimpathermaList = row.occDiseasesArr
        that.$nextTick(function() {
          that.$refs['occDiseases' + addIndex].setMultipSelectDataList(addHazardRow.aimpathermaList, addHazardRow.occDiseases)
        })
      }
      // 禁忌症回显
      if (row.tabooSymptoms && row.tabooSymptoms.length > 0) {
        addHazardRow.tabooSymptoms = row.tabooSymptoms
        addHazardRow.tabooSymptomsArr = row.tabooSymptomsArr
        addHazardRow.contraindicationList = row.tabooSymptomsArr
        that.$nextTick(function() {
          that.$refs['tabooSymptoms' + addIndex].setMultipSelectDataList(addHazardRow.contraindicationList, addHazardRow.tabooSymptoms)
        })
      }
      // 限制条件回显
      if (row.contemArr && row.contemArr.length > 0) {
        addHazardRow.contemArr = row.contemArr
        addHazardRow.contemObjArr = row.contemObjArr
        addHazardRow.contemList = row.contemObjArr
        that.$nextTick(function() {
          that.$refs['contemArr' + addIndex].setMultipSelectDataList(addHazardRow.contemList, addHazardRow.contemArr)
        })
      }
      Tool.changeStyle(that)
      that.assistInspectList.splice(index, 1)
      // 判断是否提醒需要重新生成
      this.changeWorkStateMhkAdv()
    },

    /**
     * 判断是否需要重新生成结论
     */
    changeWorkStateMhkAdv() {
      const that = this
      if (that.workStateForm.mhkadv) {
        that.$set(that.workStateForm, 'ifUpdate', true)
      } else {
        that.$set(that.workStateForm, 'ifUpdate', false)
      }
    },
    /**
     * 提醒资料
     */
    relatedData() {
      if (!this.inspectionOccuForm.bhkId) return
      this.$refs[this.remindBhkRef] && this.$refs[this.remindBhkRef].setShow(this.inspectionOccuForm.bhkId)
    },
    /**
     * 顶部历史记录弹框
     */
    historyBar(data) {
      if (!this.inspectionOccuForm.empId) return
      this.$refs[this.historyOcc] && this.$refs[this.historyOcc].setShow(data, this.inspectionOccuForm.empId)
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.welfare-index-left {
  overflow: auto;
  border-bottom: 1px #c6cfde solid;
  .person-info-box {
    padding: 13px;
    border-bottom: 1px #c6cfde solid;
    .name {
      margin-right: 5px;
      font-size: 14px !important;
      font-weight: 500 !important;
      color: #244e7d !important;
    }
    .man-color {
      color: #75b9eb !important;
    }
    .woman-color {
      color: #ff3ec9 !important;
    }
  }
  .ms-subtitle-textarea {
    box-sizing: border-box;
    padding: 13px;
    .el-form-item {
      width: 100%;
      height: 100%;
    }
  }
  .welfare-rhk-line {
    padding: 12px 12px 0;
    border-bottom: 1px #c6cfde solid;
  }
  .ms-subtitle-healthtextarea {
    box-sizing: border-box;
    padding: 13px;
    .el-form-item {
      width: 100%;
      height: 100%;
    }
  }
}
.inspection-occu-index {
  height: 100%;
  background: #f2f7f9;
}
.occ-right-main {
  /deep/ .ms-headline {
    z-index: 99 !important;
  }

  display: flex;
  flex-direction: column;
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
  &-icon1 {
    width: 16px;
    height: 16px;
    margin-right: 6px;
    margin-left: 10px;
    content: url('../../../assets/images/inspection/img_danger.png');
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
  &-cxbm {
    content: url('../../../assets/images/inspection/import.svg');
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
    right: 3px;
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
/deep/ .ms-form-zj .cell .el-form-item {
  display: flex !important;
  .el-form-item__label {
    width: 80px !important;
  }
  .el-form-item__content {
    width: calc(100% - 80px);
  }
}
.ms-divider.el-divider--horizontal {
  margin: 0 !important;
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
.chooseDoc {
  position: absolute;
  top: 30px;
  right: 0;
  z-index: 10000000000;
  width: 476px;
  background-color: #fff;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transform: translate3d(0, 0, 10px);
}
.person-card {
  display: flex;
  align-items: center;
  padding: 0 10px;
  cursor: pointer;
  img {
    width: 20px;
  }
}
.person-card-active {
  font-weight: bold;
  color: #2563eb;
  background: #bcd6f7;
}
</style>
