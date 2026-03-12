<template>
  <!-- 问诊组件 -->
  <div class="inquiry-inquiry-index">
    <!-- fastreport 打印、预览-->
    <frprint :ref="frprint30" @returnPrintType="getPdfFile"></frprint>
    <!-- 串口通信    -->
    <ms-ipc ref="wsSerialRef" @message="wsSerial" @connect="connect"></ms-ipc>
    <!-- fastreport流转单、模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <!-- 主体内容 -->
    <div v-show="show" class="inquiry-inquiry-index-content">
      <!-- 主体内容 -->
      <ms-headline title="基本信息"></ms-headline>
      <empty-index style="height: 150px !important;" v-if="!show" :type="2"></empty-index>
      <!-- 提醒 -->
      <div class="inquiry-inquiry-index-wake-list" v-show="show && isFlag">
        <div :class="['inquiry-inquiry-index-wake-list-content']">
          <div class="inquiry-inquiry-index-wake" v-for="(item, index) in msForm.wakeInfoList" :key="index">
            <img src="../../../../assets/ico/ic_xinxi.svg" alt="" />
            <div>{{ item }}</div>
          </div>
          <!-- v-if="msForm.wakeInfoList.length > 1 || ifTermShow" -->
          <el-button class="ms-button ms-button-icon-28 dept-search-index-left-search-btn" :icon="ifTermShow ? 'iconfont icon_fr-DoubleUp-L' : 'iconfont icon_fr-DoubleDown-L'" @click.stop="filterwakeInfoList()" style="position: absolute;top:1px; right: 10px;border: none!important;"></el-button>
        </div>
      </div>
      <div class="inquiry-inquiry-index-content-scroll" :style="scrollbarStyle" v-show="show" @scroll="eventScroll">
        <el-form class="ms-form" style="padding: 8px 0 !important;" ref="msForm" :model="msForm" :rules="rules" label-position="right">
          <div>
            <!-- 基本信息 -->
            <el-row class="inquiry-inquiry-index-row">
              <el-col :span="24">
                <el-form-item label-width="80px" label="问诊日期" prop="exmTime">
                  <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.exmTime" :picker-options="$msValidate.noSmallDateNoOverToday($data['msForm'], 'birthday', true)" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" type="datetime" placement="bottom-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 第一行，人员姓名…… -->
            <el-row class="inquiry-inquiry-index-row">
              <el-col :span="5">
                <el-form-item label-width="80px" label="人员姓名">
                  <el-input class="ms-input" v-model="msForm.personName" disabled></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="2">
                <el-form-item label-width="34px" label="性别">
                  <ms-select-simple ref="sexRef" innerWidth="100%" :codeTypeCode="codeTypeCodeSex" disabled></ms-select-simple>
                </el-form-item>
              </el-col>
              <el-col :span="2">
                <el-form-item label-width="34px" label="年龄">
                  <el-input class="ms-input" v-model="msForm.age" disabled></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="7">
                <el-form-item label-width="58px" label="企业名称">
                  <el-input class="ms-input" v-model="msForm.perCrptName" disabled></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label-width="58px" label="联系电话" prop="mobileTel">
                  <el-input class="ms-input" v-model="msForm.mobileTel" clearable :disabled="!ifSpecial && ifExve"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label-width="58px" label="婚姻状况" prop="maritalStatus">
                  <ms-select-simple ref="maritalStatusRef" @eventSimpleCodeChange="maritalStatusChange" innerWidth="100%" :codeTypeCode="codeTypeCodeMaritalStatus" clearable :disabled="!ifSpecial && ifExve"></ms-select-simple>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 第二行，部门…… -->
            <el-row class="inquiry-inquiry-index-row">
              <el-col :span="5">
                <el-form-item label-width="80px" label="部门">
                  <!-- <el-tooltip :content="msForm.workInfo.orgName" placement="top-start" :disabled="msForm.workInfo.orgName === undefined || msForm.workInfo.orgName === null || msForm.workInfo.orgName.trim() === ''" :enterable="false"> -->
                  <div :title="msForm.workInfo.orgName">
                    <el-input class="ms-input" v-model="msForm.workInfo.orgName" clearable :disabled="this.ifTransfer || (!ifSpecial && ifExve)"></el-input>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
              <el-col :span="3">
                <el-form-item label-width="34px" label="工号">
                  <!-- <el-tooltip :content="msForm.workInfo.workNum" placement="top-start" :disabled="msForm.workInfo.workNum === undefined || msForm.workInfo.workNum === null || msForm.workInfo.workNum.trim() === ''" :enterable="false"> -->
                  <div :title="msForm.workInfo.workNum">
                    <el-input class="ms-input" v-model="msForm.workInfo.workNum" clearable :disabled="this.ifTransfer || (!ifSpecial && ifExve)"></el-input>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label-width="110px" label="防护用品佩戴情况" prop="wearCode" :rules="moniType != codeEnum.MON_INITIATIVE.key ? [{ required: false }] : rules.wearCode">
                  <!-- <el-tooltip :content="msForm.wearCode" placement="top-start" :disabled="ifSpecial || !ifExve || msForm.wearCodeName === undefined || msForm.wearCodeName === null || msForm.wearCodeName.trim() === ''" :enterable="false"> -->
                  <div :title="msForm.wearCode">
                    <ms-select-simple ref="protectiveWearCodeRef" class="select-simple-change-style" innerWidth="100%" :codeTypeCode="codeEnum.CODE_PROTECTIVE_WEAR.key" placeholder="请选择" @eventSimpleCodeChange="eventSimpleCodeWearChange" clearable :disabled="!ifSpecial && ifExve"></ms-select-simple>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label-width="34px" label="职务">
                  <!-- <el-tooltip :content="msForm.position" placement="top-start" :disabled="ifSpecial || !ifExve || msForm.position === undefined || msForm.position === null || msForm.position.trim() === ''" :enterable="false"> -->
                  <div :title="msForm.position">
                    <el-input class="ms-input" v-model="msForm.position" maxLength="50" clearable :disabled="!ifSpecial && ifExve"></el-input>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label-width="58px" label="文化程度" prop="degreeEdu" :rules="[false]">
                  <ms-select-simple ref="degreeEduRef" @eventSimpleCodeChange="degreeEduChange" innerWidth="100%" :codeTypeCode="codeTypeCodeDegreeEdu" clearable :disabled="!ifSpecial && ifExve"></ms-select-simple>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row class="inquiry-inquiry-index-row">
              <el-col :span="24">
                <el-form-item label-width="80px" label="出生地">
                  <ms-cascader-area ref="cascaderAreaRef" @change="birthZoneCodeChange" zoneCode12From="000000000000" zoneTypeMax="1" zoneTypeMin="4" clearable :disabled="!ifSpecial && ifExve"></ms-cascader-area>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 第三行，剂量检测单位…… -->
            <el-row class="inquiry-inquiry-index-row" v-if="ifRadiation">
              <el-col :span="12">
                <el-form-item label-width="80px" label="剂量检测单位" prop="emitchkunit" :key="1">
                  <!-- <el-tooltip :content="msForm.emitchkunit" placement="top-start" :disabled="ifSpecial || !ifExve || msForm.emitchkunit === undefined || msForm.emitchkunit === null || msForm.emitchkunit.trim() === ''" :enterable="false"> -->
                  <div :title="msForm.emitchkunit">
                    <ms-select-simple ref="meterCodeRef" class="select-simple-change-style" innerWidth="100%" :codeTypeCode="codeEnum.CODE_METER_TYPE.key" placeholder="请选择" @eventSimpleCodeChange="eventSimpleCodeMeterChange" clearable :disabled="!ifSpecial && ifExve"></ms-select-simple>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label-width="86px" label="知识培训单位" prop="trainunit">
                  <!-- <el-tooltip :content="msForm.trainunit" placement="top-start" :disabled="ifSpecial || !ifExve || msForm.trainunit === undefined || msForm.trainunit === null || msForm.trainunit.trim() === ''" :enterable="false"> -->
                  <div :title="msForm.trainunit">
                    <ms-select-simple ref="knowledgeCodeRef" class="select-simple-change-style" innerWidth="100%" :codeTypeCode="codeEnum.CODE_KNOWLEDGE_TYPE.key" placeholder="请选择" @eventSimpleCodeChange="eventSimpleCodeKnowledgeChange" clearable :disabled="!ifSpecial && ifExve"></ms-select-simple>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 总工龄…… -->
            <div class="inquiry-inquiry-index-line" style="width: calc(100% - 36px) !important; margin-top: 8px !important; margin-left: 18px !important;"></div>
            <el-row class="inquiry-inquiry-index-row" style="position:relative;margin-top: 8px !important" key="workInfo">
              <el-button class="ms-button ms-button-operation-32 computed" type="primary" @click="computedYear">
                计算
              </el-button>
              <!-- <span class="computed">计算</span> -->
              <el-col style="width: 19% !important;">
                <el-form-item label-width="120px" label="参加工作时间" prop="joinWorkDate">
                  <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.joinWorkDate" :picker-options="$msValidate.noSmallDateNoOverToday($data['msForm'], 'birthday', true)" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                </el-form-item>
              </el-col>
              <el-col style="width: 14.65% !important;">
                <el-form-item label-width="80px" label="总工龄" prop="workYear">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.workYear" @input="$msValidate.number($data['msForm'], 'workYear', -1, 0, 0)" @change="workYearChange" :disabled="!ifSpecial && ifExve">
                    <template slot="append">年</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: 8.85% !important;">
                <el-form-item label-width="16px" label="-" prop="workMonth">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.workMonth" @input="$msValidate.number($data['msForm'], 'workMonth', -1, 0, 0)" @change="workMonthChange" :disabled="!ifSpecial && ifExve">
                    <template slot="append">月</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: 12.55% !important;">
                <el-form-item label-width="58px" label="接害工龄" prop="touchBadWorkYear">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.touchBadWorkYear" @input="$msValidate.number($data['msForm'], 'touchBadWorkYear', -1, 0, 0)" @change="touchBadWorkYearChange" :disabled="!ifSpecial && ifExve">
                    <template slot="append">年</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: 8.45% !important;">
                <el-form-item label-width="16px" label="-" prop="touchBadWorkMonth">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.touchBadWorkMonth" @input="$msValidate.number($data['msForm'], 'touchBadWorkMonth', -1, 0, 0)" :disabled="!ifSpecial && ifExve">
                    <template slot="append">月</template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row class="inquiry-inquiry-index-row" style="position:relative;margin-top: 8px !important" key="workInfo2">
              <el-col style="width: 19% !important;">
                <el-form-item label-width="120px" label="开始接害日期" prop="startTouchBadDate">
                  <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.startTouchBadDate" :picker-options="$msValidate.noSmallDateNoOverToday($data['msForm'], 'birthday', true)" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                </el-form-item>
              </el-col>
              <el-col style="width: 17.5% !important;">
                <el-form-item label-width="80px" label="工种" key="workType" prop="workInfo.workType">
                  <!-- <el-tooltip :key="ifTransfer" :content="ifTransfer ? msForm.workInfo.workTypeName : !msForm.workInfo.workOther ? msForm.workInfo.workTypeName : `${msForm.workInfo.workTypeName}（${msForm.workInfo.workOther}）`" placement="top-start" :disabled="msForm.workInfo.workType === undefined || msForm.workInfo.workType === null || msForm.workInfo.workType.trim() === ''" :enterable="false"> -->
                  <div :title="ifTransfer ? msForm.workInfo.workTypeName : !msForm.workInfo.workOther ? msForm.workInfo.workTypeName : `${msForm.workInfo.workTypeName}（${msForm.workInfo.workOther}）`">
                    <compre-work-type-index v-if="!ifTransfer" v-model="msForm.workInfo.workType" ref="workTypeRadioRef" :disabled="!ifSpecial && ifExve" @eventSimpleCodeChange="simpleCodeChangeWorkType" innerWidth="100%"></compre-work-type-index>
                    <el-input v-else class="ms-input" v-model="msForm.workInfo.workTypeName" clearable disabled></el-input>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
              <el-col style="width: 19% !important;">
                <el-form-item label-width="58px" label="在岗状态">
                  <!-- <el-tooltip :content="msForm.workInfo.workStateName" placement="top-start" :disabled="msForm.workInfo.workStateName === undefined || msForm.workInfo.workStateName === null || msForm.workInfo.workStateName.trim() === ''" :enterable="false"> -->
                  <div :title="msForm.workInfo.workStateName">
                    <el-input class="ms-input" v-model="msForm.workInfo.workStateName" clearable disabled></el-input>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
            </el-row>
            <el-row class="inquiry-inquiry-index-row">
              <el-col :span="24">
                <el-form-item label-width="80px" label="危害因素类别">
                  <!-- <el-tooltip :content="msForm.workInfo.badrsn" placement="top-start" :disabled="msForm.workInfo.badrsn === undefined || msForm.workInfo.badrsn === null || msForm.workInfo.badrsn.trim() === ''" :enterable="false"> -->
                  <div :title="msForm.workInfo.badrsn">
                    <hazard-index ref="badrsnRef" innerWidth="100%" disabled></hazard-index>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
            </el-row>
            <el-row class="inquiry-inquiry-index-row">
              <el-col :span="24">
                <el-form-item label-width="80px" label="接触危害因素">
                  <el-input class="ms-textarea" autosize type="textarea" v-model="msForm.workInfo.hazards" placeholder="" disabled></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 职业史 -->
            <div style="margin-top: 8px !important;"></div>
            <ms-subtitle title="职业史">
              <div style="display:flex;align-items: center;justify-content: space-between;width:100%">
                <div style="min-width: 1px;min-height: 1px;padding-left: 15px;font-size: 12px;color:#f29542">
                  {{ isZyReComputed ? '可重新计算接害工龄' : '' }}
                </div>
                <div style="display:flex;align-items: center;justify-content:right;width:200px;">
                  <span :class="`inquiry-inquiry-index-icon-btn${!ifSpecial && ifExve ? ' disabled' : ''}`" v-if="ifSpecial || !ifExve" @click="prfhstCtl(true, true)">
                    <i class="iconfont icon_op-AddLine-F"></i>
                    当前企业
                  </span>
                  <span :class="`inquiry-inquiry-index-icon-btn${!ifSpecial && ifExve ? ' disabled' : ''}`" v-if="ifSpecial || !ifExve" style="margin-right: 6px !important;" @click="prfhstCtl(true, false)">
                    <i class="iconfont icon_op-AddLine-F"></i>
                    增行
                  </span>
                </div>
              </div>
            </ms-subtitle>
            <el-table class="ms-table ms-table-inquiry" style="width: 100%;" key="prfhstTable" row-key="uid" :data="msForm.prfhstList" border :span-method="prfhstListSpanMethod">
              <!-- <template slot="empty">
                <empty-index style="height: 150px !important;" :type="2"></empty-index>
              </template> -->
              <el-table-column label="操作" width="48" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-action" style="height: 90px !important;">
                    <i :class="`iconfont icon_op-AddLine-L${!ifSpecial && ifExve ? ' disabled' : ''}`" @click="prfhstCtl(true, false, scope.$index)"></i>
                    <i :class="`iconfont icon_op-SubtractLine-L${!ifSpecial && ifExve ? ' disabled' : ''}`" @click="prfhstCtl(false, false, scope.$index)"></i>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="起讫时间" min-width="248" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div>
                    <div class="table-column table-column-border-bottom" style="width: 28.5% !important;">
                      <el-form-item
                        style="width: calc((100% - 26px) / 2) !important"
                        label-width="0px"
                        label=""
                        :prop="'prfhstList.' + scope.$index + '.workStartDate'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请选择开始日期')
                            },
                            trigger: ['change', 'blur']
                          },
                          { validator: (rule, value, callback) => noSmallDateNoOverToday(rule, value, callback), trigger: ['change', 'blur'] }
                        ]"
                      >
                        <el-date-picker style="width: 100% !important;" class="ms-date-picker" @change="zyStartDateChange" @keyup.native.enter="dateInputEnter($event, scope.$index, 'prfhstList', 'workStartDate')" popper-class="ms-date-picker-popper" v-model="scope.row.workStartDate" :picker-options="$msValidate.noBigDateNoOverToday($data['msForm']['prfhstList'][scope.$index], 'workEndDate')" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                      </el-form-item>
                      <el-form-item
                        style="width: calc((100% - 26px) / 2 + 14px) !important"
                        label-width="14px"
                        label="-"
                        :prop="'prfhstList.' + scope.$index + '.workEndDate'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请选择结束日期')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <el-date-picker style="width: 100% !important;" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="scope.row.workEndDate" @keyup.native.enter="dateInputEnter($event, scope.$index, 'prfhstList', 'workEndDate')" :picker-options="$msValidate.noSmallDateNoOverToday($data['msForm']['prfhstList'][scope.$index], 'workStartDate', true)" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="top-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 33% !important;">
                      <el-form-item
                        style="width: calc(100% - 10px) !important"
                        label-width="0px"
                        label=""
                        :prop="'prfhstList.' + scope.$index + '.workCrptName'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请输入企业名称')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <!-- <el-tooltip :content="scope.row.workCrptName" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.workCrptName === undefined || scope.row.workCrptName === null || scope.row.workCrptName.trim() === ''" :enterable="false"> -->
                        <div :title="scope.row.workCrptName">
                          <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.workCrptName" maxLength="100" clearable :disabled="!ifSpecial && ifExve"></el-input>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 22.9% !important;">
                      <!-- :rules="[{required: true,validator: (rule, value, callback) => {return $msValidate.message(rule, value, callback, '请输入部门')},trigger: ['change', 'blur']}]" -->
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'prfhstList.' + scope.$index + '.deptName'">
                        <!-- <el-tooltip :content="scope.row.deptName" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.deptName === undefined || scope.row.deptName === null || scope.row.deptName.trim() === ''" :enterable="false"> -->
                        <div :title="scope.row.deptName">
                          <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.deptName" maxLength="50" clearable :disabled="!ifSpecial && ifExve"></el-input>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 15.6% !important; padding-right: 12px !important;">
                      <!-- :rules="[{required: true,validator: (rule, value, callback) => {return $msValidate.message(rule, value, callback, '请选择工种')},trigger: ['change', 'blur']}]" -->
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'prfhstList.' + scope.$index + '.workType'">
                        <work-type-index :ref="scope.row.workTypeRef" v-model="scope.row.workType" @eventSimpleCodeChange="prfhstWorkTypeChange(scope.$index)" innerWidth="100%" clearable :disabled="!ifSpecial && ifExve"></work-type-index>
                      </el-form-item>
                    </div>
                    <div class="table-column" style="width: 61.6% !important;">
                      <el-form-item
                        style="width: calc(100% - 90px + 76px) !important"
                        label-width="76px"
                        label="接触危害因素"
                        :prop="'prfhstList.' + scope.$index + '.expoHazards'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请选择接触危害因素')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <!-- <el-tooltip :content="scope.row.expoHazards" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.expoHazards === undefined || scope.row.expoHazards === null || scope.row.expoHazards.trim() === ''" :enterable="false"> -->
                        <!-- <hazard-index :ref="scope.row.expoHazardsRef" @eventConfirm="prfhstExpoHazardsConfirm(scope.$index)" innerWidth="100%" :disabled="!ifSpecial && ifExve"></hazard-index> -->

                        <!-- <ms-complex :ref="complexRef" @eventConfirm="eventConfirm" @eventWillClear="eventWillClear" @eventConfirmCustom="eventConfirmCustom" dataPyxNameFiled="pyxName" dataNameFiled="badrsnName" dataCodeFiled="badrsnCode" dataUpCodeFiled="upBadrsnCode" :innerWidth="childInnerWidth" :placeholder="placeholder" :clearable="clearable" :disabled="disabled" :ifCanSelectAll="false" :ifClearNotice="ifClearNotice" :maxSelectCount="maxSelectCount" :needConfirmCustom="needConfirmCustom"></ms-complex> -->
                        <div :title="scope.row.expoHazards">
                          <ms-complex-input :ifEcho="false" :ref="scope.row.expoHazardsRef" @eventInputContentChange="prfhstExpoHazardsConfirm(scope.$index)" @eventConfirm="prfhstExpoHazardsConfirm(scope.$index, true)" dataPyxNameFiled="pyxName" dataNameFiled="badrsnName" dataCodeFiled="badrsnCode" dataUpCodeFiled="upBadrsnCode" innerWidth="100%" :disabled="!ifSpecial && ifExve"></ms-complex-input>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                    <div class="table-column" style="width: 38.4% !important; padding-right: 11px !important;">
                      <el-form-item
                        style="width: calc(100% - 63px + 52px) !important"
                        label-width="52px"
                        label="防护措施"
                        :prop="'prfhstList.' + scope.$index + '.fhcs'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请选择防护措施')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <!-- <el-tooltip :content="scope.row.fhcs" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.fhcs === undefined || scope.row.fhcs === null || scope.row.fhcs.trim() === ''" :enterable="false"> -->
                        <div :title="scope.row.fhcs">
                          <fhcs-index :ref="scope.row.fhcsRef" @eventInputContentChange="prfhstFhcsChange(scope.$index)" innerWidth="100%" clearable :disabled="!ifSpecial && ifExve"></fhcs-index>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="企业名称" min-width="286" header-align="center" align="left" :resizable="false"></el-table-column>
              <el-table-column label="部门" min-width="197" header-align="center" align="left" :resizable="false"></el-table-column>
              <el-table-column label="工种" min-width="136" header-align="center" align="left" :resizable="false"></el-table-column>
            </el-table>
            <!-- 放射职业史（放射） -->
            <ms-subtitle title="放射职业史" v-if="ifRadiation">
              <div style="display:flex;align-items: center;justify-content: space-between;width:100%">
                <div style="min-width: 1px;min-height: 1px;padding-left: 15px;font-size: 12px;color:#f29542">
                  {{ isFsReComputed ? '可重新计算接害工龄' : '' }}
                </div>
                <div style="display:flex;align-items: center;justify-content:right;width:200px">
                  <span :class="`inquiry-inquiry-index-icon-btn${!ifSpecial && ifExve ? ' disabled' : ''}`" v-if="ifSpecial || !ifExve" @click="emitprfhstCtl(true, true)">
                    <i class="iconfont icon_op-AddLine-F"></i>
                    当前企业
                  </span>
                  <span :class="`inquiry-inquiry-index-icon-btn${!ifSpecial && ifExve ? ' disabled' : ''}`" v-if="ifSpecial || !ifExve" style="margin-right: 6px !important;" @click="emitprfhstCtl(true, false)">
                    <i class="iconfont icon_op-AddLine-F"></i>
                    增行
                  </span>
                </div>
              </div>
            </ms-subtitle>
            <el-table class="ms-table ms-table-inquiry" style="width: 100%;" v-if="ifRadiation" key="emitprfhstTable" row-key="uid" :data="msForm.emitprfhstList" border :span-method="prfhstListSpanMethod">
              <!-- <template slot="empty">
                <empty-index style="height: 150px !important;" :type="2"></empty-index>
              </template> -->
              <el-table-column label="操作" width="48" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-action" style="height: 180px !important;">
                    <i :class="`iconfont icon_op-AddLine-L${!ifSpecial && ifExve ? ' disabled' : ''}`" @click="emitprfhstCtl(true, false, scope.$index)"></i>
                    <i :class="`iconfont icon_op-SubtractLine-L${!ifSpecial && ifExve ? ' disabled' : ''}`" @click="emitprfhstCtl(false, false, scope.$index)"></i>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="起讫时间" min-width="248" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div>
                    <div class="table-column table-column-border-bottom" style="width: 28.5% !important;">
                      <el-form-item
                        style="width: calc((100% - 26px) / 2) !important"
                        label-width="0px"
                        label=""
                        :prop="'emitprfhstList.' + scope.$index + '.workStartDate'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请选择开始日期')
                            },
                            trigger: ['change', 'blur']
                          },
                          { validator: (rule, value, callback) => noSmallDateNoOverToday(rule, value, callback), trigger: ['change', 'blur'] }
                        ]"
                      >
                        <el-date-picker style="width: 100% !important;" class="ms-date-picker" popper-class="ms-date-picker-popper" @change="fsStartDateChange" @keyup.native.enter="dateInputEnter($event, scope.$index, 'emitprfhstList', 'workStartDate')" v-model="scope.row.workStartDate" :picker-options="$msValidate.noBigDateNoOverToday($data['msForm']['emitprfhstList'][scope.$index], 'workEndDate')" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                      </el-form-item>
                      <el-form-item
                        style="width: calc((100% - 26px) / 2 + 14px) !important"
                        label-width="14px"
                        label="-"
                        :prop="'emitprfhstList.' + scope.$index + '.workEndDate'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请选择结束日期')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <el-date-picker style="width: 100% !important;" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="scope.row.workEndDate" @keyup.native.enter="dateInputEnter($event, scope.$index, 'emitprfhstList', 'workEndDate')" :picker-options="$msValidate.noSmallDateNoOverToday($data['msForm']['emitprfhstList'][scope.$index], 'workStartDate', true)" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 33% !important;">
                      <el-form-item
                        style="width: calc(100% - 10px) !important"
                        label-width="0px"
                        label=""
                        :prop="'emitprfhstList.' + scope.$index + '.workCrptName'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请输入企业名称')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <!-- <el-tooltip :content="scope.row.workCrptName" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.workCrptName === undefined || scope.row.workCrptName === null || scope.row.workCrptName.trim() === ''" :enterable="false"> -->
                        <div :title="scope.row.workCrptName">
                          <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.workCrptName" maxLength="100" clearable :disabled="!ifSpecial && ifExve"></el-input>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 22.9% !important;">
                      <!-- :rules="[{required: true,validator: (rule, value, callback) => {return $msValidate.message(rule, value, callback, '请输入部门')},}]" -->
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'emitprfhstList.' + scope.$index + '.deptName'">
                        <!-- <el-tooltip :content="scope.row.deptName" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.deptName === undefined || scope.row.deptName === null || scope.row.deptName.trim() === ''" :enterable="false"> -->
                        <div :title="scope.row.deptName">
                          <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.deptName" maxLength="50" clearable :disabled="!ifSpecial && ifExve"></el-input>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 15.6% !important; padding-right: 12px !important;">
                      <!-- :rules="[{required: true,validator: (rule, value, callback) => { return $msValidate.message(rule, value, callback, '请输入工种')},trigger: ['change', 'blur']}]" -->
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'emitprfhstList.' + scope.$index + '.workType'">
                        <work-type-index :ref="scope.row.workTypeRef" v-model="scope.row.workType" @eventSimpleCodeChange="emitprfhstWorkTypeChange(scope.$index)" innerWidth="100%" clearable :disabled="!ifSpecial && ifExve"></work-type-index>
                      </el-form-item>
                    </div>
                    <div class="table-column" style="width: 100% !important; padding-right: 17px !important;">
                      <el-form-item
                        style="width: calc(100%) !important"
                        label-width="56px"
                        label="照射种类"
                        :prop="'emitprfhstList.' + scope.$index + '.prfraysrt'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请选择照射种类')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <!-- <el-tooltip :content="scope.row.prfraysrt" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.prfraysrt === undefined || scope.row.prfraysrt === null || scope.row.prfraysrt.trim() === ''" :enterable="false"> -->
                        <div :title="scope.row.prfraysrt">
                          <exposure-index :ref="scope.row.prfraysrtRef" @eventConfirm="emitprfhstPrfraysrtConfirm(scope.$index)" innerWidth="100%" :disabled="!ifSpecial && ifExve"></exposure-index>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                    <div class="table-column" style="width: calc(25% + 26px) !important;">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="52px" label="工作时数" :prop="'emitprfhstList.' + scope.$index + '.prfwrkday'">
                        <el-input style="width: 100% !important;" class="ms-input ms-input-composite composite-select--prepend" v-model="scope.row.prfwrkday" @input="$msValidate.number($data['msForm']['emitprfhstList'][scope.$index], 'prfwrkday', -1, 1, 0)" placeholder="" :disabled="!ifSpecial && ifExve">
                          <el-select class="ms-select" popper-class="ms-select-popper" style="width: 56px !important;" slot="prepend" v-model="scope.row.prfwrkdayunit" @change="scope.row.prfwrkday = ''" placeholder="" :disabled="!ifSpecial && ifExve">
                            <el-option v-for="item in prfwrkdayunitList" :key="item.key" :label="item.value" :value="item.key"></el-option>
                          </el-select>
                          <template slot="append">日</template>
                        </el-input>
                      </el-form-item>
                    </div>
                    <div class="table-column" style="width: calc(25% - 26px) !important;">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'emitprfhstList.' + scope.$index + '.prfwrknum'">
                        <el-input style="width: 100% !important;" class="ms-input ms-input-composite composite-select--append" v-model="scope.row.prfwrknum" @input="$msValidate.number($data['msForm']['emitprfhstList'][scope.$index], 'prfwrknum', -1, 1, 0)" placeholder="" :disabled="!ifSpecial && ifExve">
                          <template slot="prepend">每日</template>
                          <el-select class="ms-select" popper-class="ms-select-popper" style="width: 56px !important;" slot="append" v-model="scope.row.prfwrknumunit" @change="scope.row.prfwrknum = ''" placeholder="" :disabled="!ifSpecial && ifExve">
                            <el-option v-for="item in prfwrknumunitList" :key="item.key" :label="item.value" :value="item.key"></el-option>
                          </el-select>
                        </el-input>
                      </el-form-item>
                    </div>
                    <div class="table-column" style="width: calc(25% + 38px) !important;">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="76px" label="累计受照剂量" :prop="'emitprfhstList.' + scope.$index + '.prfshnvlumonth'">
                        <el-input style="width: 100% !important;" class="ms-input ms-input-composite" v-model="scope.row.prfshnvlumonth" @input="$msValidate.number($data['msForm']['emitprfhstList'][scope.$index], 'prfshnvlumonth', -1, 1, 0)" placeholder="" :disabled="!ifSpecial && ifExve">
                          <template slot="prepend">每月</template>
                          <template slot="append">日</template>
                        </el-input>
                      </el-form-item>
                    </div>
                    <div class="table-column" style="width: calc(25% - 38px) !important; padding-right: 12px !important;">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="" :prop="'emitprfhstList.' + scope.$index + '.prfshnvluday'">
                        <el-input style="width: 100% !important;" class="ms-input ms-input-composite composite-select--append" v-model="scope.row.prfshnvluday" @input="$msValidate.number($data['msForm']['emitprfhstList'][scope.$index], 'prfshnvluday', -1, 1, 0)" placeholder="" :disabled="!ifSpecial && ifExve">
                          <template slot="prepend">每日</template>
                          <el-select class="ms-select" popper-class="ms-select-popper" style="width: 56px !important;" slot="append" v-model="scope.row.prfshnvludayunit" @change="scope.row.prfshnvluday = ''" placeholder="" :disabled="!ifSpecial && ifExve">
                            <el-option v-for="item in prfshnvludayunitList" :key="item.key" :label="item.value" :value="item.key"></el-option>
                          </el-select>
                        </el-input>
                      </el-form-item>
                    </div>
                    <div class="table-column" style="width: 50% !important;">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="64px" label="过量照射史" :prop="'emitprfhstList.' + scope.$index + '.prfexcshn'">
                        <!-- <el-tooltip :content="scope.row.prfexcshn" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.prfexcshn === undefined || scope.row.prfexcshn === null || scope.row.prfexcshn.trim() === ''" :enterable="false"> -->
                        <div :title="scope.row.prfexcshn">
                          <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.prfexcshn" maxLength="65535" clearable :disabled="!ifSpecial && ifExve"></el-input>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                    <div class="table-column" style="width: 50% !important; padding-right: 12px !important;">
                      <el-form-item style="width: calc(100% - 10px) !important" label-width="52px" label="防护措施" :prop="'emitprfhstList.' + scope.$index + '.fhcs'">
                        <!-- <el-tooltip :content="scope.row.fhcs" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.fhcs === undefined || scope.row.fhcs === null || scope.row.fhcs.trim() === ''" :enterable="false"> -->
                        <div :title="scope.row.fhcs">
                          <fhcs-index :ref="scope.row.fhcsRef" @eventInputContentChange="emitprfhstFhcsChange(scope.$index)" innerWidth="100%" clearable :disabled="!ifSpecial && ifExve"></fhcs-index>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="企业名称" min-width="286" header-align="center" align="left" :resizable="false"></el-table-column>
              <el-table-column label="部门" min-width="197" header-align="center" align="left" :resizable="false"></el-table-column>
              <el-table-column label="工种" min-width="136" header-align="center" align="left" :resizable="false"></el-table-column>
            </el-table>
            <!-- 既往病史 -->
            <ms-subtitle title="既往病史">
              <span :class="`inquiry-inquiry-index-icon-btn${!ifSpecial && ifExve ? ' disabled' : ''}`" v-if="ifSpecial || !ifExve" style="margin-right: 6px !important;" @click="exmhstCtl(true)">
                <i class="iconfont icon_op-AddLine-F"></i>
                增行
              </span>
            </ms-subtitle>
            <el-table class="ms-table ms-table-inquiry" style="width: 100%;" key="exmhstTable" row-key="uid" :data="msForm.exmhstList" border>
              <!-- <template slot="empty">
                <empty-index style="height: 150px !important;" :type="2"></empty-index>
              </template> -->
              <el-table-column label="操作" width="48" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-action" style="height: 45px !important;">
                    <i :class="`iconfont icon_op-AddLine-L${!ifSpecial && ifExve ? ' disabled' : ''}`" @click="exmhstCtl(true, scope.$index)"></i>
                    <i :class="`iconfont icon_op-SubtractLine-L${!ifSpecial && ifExve ? ' disabled' : ''}`" @click="exmhstCtl(false, scope.$index)"></i>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="疾病名称" min-width="248" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column">
                    <el-form-item
                      style="width: calc(100% - 10px) !important"
                      label-width="0px"
                      label=""
                      :prop="'exmhstList.' + scope.$index + '.hst'"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请选择疾病名称')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <sickness-input-index :ref="scope.row.hstRef" @eventInputContentChange="exmhstHstConfirm(scope.$index)" innerWidth="100%" clearable :disabled="!ifSpecial && ifExve"></sickness-input-index>
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="诊断日期" min-width="118" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column">
                    <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="">
                      <el-date-picker style="width: 100% !important;" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="scope.row.hstDate" :picker-options="$msValidate.noOverToday()" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="诊断单位" min-width="190" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column">
                    <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="">
                      <!-- <el-tooltip :content="scope.row.hstCrptName" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.hstCrptName === undefined || scope.row.hstCrptName === null || scope.row.hstCrptName.trim() === ''" :enterable="false"> -->
                      <div :title="scope.row.hstCrptName">
                        <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.hstCrptName" maxLength="100" clearable :disabled="!ifSpecial && ifExve"></el-input>
                      </div>
                      <!-- </el-tooltip> -->
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="治疗经过" min-width="190" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column">
                    <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="">
                      <!-- <el-tooltip :content="scope.row.hstcruprc" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.hstcruprc === undefined || scope.row.hstcruprc === null || scope.row.hstcruprc.trim() === ''" :enterable="false"> -->
                      <div :title="scope.row.hstcruprc">
                        <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.hstcruprc" maxLength="500" clearable :disabled="!ifSpecial && ifExve"></el-input>
                      </div>
                      <!-- </el-tooltip> -->
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="转归" min-width="116" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column" style="padding-right: 13px !important;">
                    <el-form-item style="width: calc(100% - 10px) !important" label-width="0px" label="">
                      <ms-select-simple :ref="scope.row.hstlpsRef" @eventSimpleCodeChange="exmhstHstlpsChange(scope.$index)" innerWidth="100%" :codeTypeCode="codeTypeCodeTurnOver" clearable :disabled="!ifSpecial && ifExve"></ms-select-simple>
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
            </el-table>
            <!-- 职业病史 -->
            <ms-subtitle title="职业病史">
              <span :class="`inquiry-inquiry-index-icon-btn${!ifSpecial && ifExve ? ' disabled' : ''}`" v-if="ifSpecial || !ifExve" style="margin-right: 6px !important;" @click="exmhstJobCtl(true)">
                <i class="iconfont icon_op-AddLine-F"></i>
                增行
              </span>
            </ms-subtitle>
            <el-table class="ms-table ms-table-inquiry" style="width: 100%;" key="exmhstJobTable" row-key="uid" :data="msForm.exmhstJobList" border>
              <!-- <template slot="empty">
                <empty-index style="height: 150px !important;" :type="2"></empty-index>
              </template> -->
              <el-table-column label="操作" width="48" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-action" style="height: 45px !important;">
                    <i :class="`iconfont icon_op-AddLine-L${!ifSpecial && ifExve ? ' disabled' : ''}`" @click="exmhstJobCtl(true, scope.$index)"></i>
                    <i :class="`iconfont icon_op-SubtractLine-L${!ifSpecial && ifExve ? ' disabled' : ''}`" @click="exmhstJobCtl(false, scope.$index)"></i>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="疾病名称" min-width="248" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column">
                    <el-form-item
                      style="width: calc(100% - 10px) !important"
                      label-width="0px"
                      label=""
                      :prop="'exmhstJobList.' + scope.$index + '.hst'"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请选择疾病名称')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <occudise-index :ref="scope.row.hstRef" @eventChange="exmhstJobHstChange(scope.$index)" innerWidth="100%" :disabled="!ifSpecial && ifExve"></occudise-index>
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="诊断日期" min-width="118" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column">
                    <el-form-item
                      style="width: calc(100% - 10px) !important"
                      label-width="0px"
                      label=""
                      :prop="'exmhstJobList.' + scope.$index + '.hstDate'"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请选择诊断日期')
                          },
                          trigger: ['change', 'blur']
                        },
                        { validator: (rule, value, callback) => noSmallDateNoOverToday(rule, value, callback), trigger: ['change', 'blur'] }
                      ]"
                    >
                      <el-date-picker style="width: 100% !important;" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="scope.row.hstDate" :picker-options="$msValidate.noOverToday()" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="诊断单位" min-width="190" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column">
                    <el-form-item
                      style="width: calc(100% - 10px) !important"
                      label-width="0px"
                      label=""
                      :prop="'exmhstJobList.' + scope.$index + '.hstCrptName'"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请输入诊断单位')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <!-- <el-tooltip :content="scope.row.hstCrptName" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.hstCrptName === undefined || scope.row.hstCrptName === null || scope.row.hstCrptName.trim() === ''" :enterable="false"> -->
                      <div :title="scope.row.hstCrptName">
                        <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.hstCrptName" maxLength="100" clearable :disabled="!ifSpecial && ifExve"></el-input>
                      </div>
                      <!-- </el-tooltip> -->
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <!-- //接触危害因素 -->
              <el-table-column label="接触危害因素" min-width="190" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column">
                    <el-form-item
                      style="width: calc(100% - 10px) !important"
                      label-width="0px"
                      label=""
                      :prop="'exmhstJobList.' + scope.$index + '.expoHazards'"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请选择接触危害因素')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <!-- <el-tooltip :content="scope.row.expoHazards" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.expoHazards === undefined || scope.row.expoHazards === null || scope.row.expoHazards.trim() === ''" :enterable="false"> -->
                      <!-- <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.expoHazards" maxLength="100" clearable ></el-input> -->
                      <!-- com牛6 -->
                      <div :title="scope.row.expoHazards">
                        <ms-complex-input :ifEcho="false" :ref="scope.row.expoHazardsRef" @eventInputContentChange="prfhstExpoHazardsConfirm2(scope.$index)" @eventConfirm="prfhstExpoHazardsConfirm2(scope.$index)" dataPyxNameFiled="pyxName" dataNameFiled="badrsnName" dataCodeFiled="badrsnCode" dataUpCodeFiled="upBadrsnCode" innerWidth="100%" :disabled="!ifSpecial && ifExve"></ms-complex-input>
                      </div>
                      <!-- </el-tooltip> -->
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <!-- // -->
              <el-table-column label="用人单位" min-width="190" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column">
                    <el-form-item
                      style="width: calc(100% - 10px) !important"
                      label-width="0px"
                      label=""
                      :prop="'exmhstJobList.' + scope.$index + '.workCrptName'"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请输入用人单位')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <!-- <el-tooltip :content="scope.row.workCrptName" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.workCrptName === undefined || scope.row.workCrptName === null || scope.row.workCrptName.trim() === ''" :enterable="false"> -->
                      <div :title="scope.row.workCrptName">
                        <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.workCrptName" maxLength="500" clearable :disabled="!ifSpecial && ifExve"></el-input>
                      </div>
                      <!-- </el-tooltip> -->
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="治疗经过" min-width="190" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column">
                    <el-form-item
                      style="width: calc(100% - 10px) !important"
                      label-width="0px"
                      label=""
                      :prop="'exmhstJobList.' + scope.$index + '.hstcruprc'"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请输入治疗经过')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <!-- <el-tooltip :content="scope.row.hstcruprc" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.hstcruprc === undefined || scope.row.hstcruprc === null || scope.row.hstcruprc.trim() === ''" :enterable="false"> -->
                      <div :title="scope.row.hstcruprc">
                        <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.hstcruprc" maxLength="500" clearable :disabled="!ifSpecial && ifExve"></el-input>
                      </div>
                      <!-- </el-tooltip> -->
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="转归" min-width="116" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-column" style="padding-right: 13px !important;">
                    <el-form-item
                      style="width: calc(100% - 10px) !important"
                      label-width="0px"
                      label=""
                      :prop="'exmhstJobList.' + scope.$index + '.hstlps'"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请选择转归')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <ms-select-simple :ref="scope.row.hstlpsRef" @eventSimpleCodeChange="exmhstJobHstlpsChange(scope.$index)" innerWidth="100%" :codeTypeCode="codeTypeCodeTurnOver" clearable :disabled="!ifSpecial && ifExve"></ms-select-simple>
                    </el-form-item>
                  </div>
                </template>
              </el-table-column>
            </el-table>
            <!-- 症状（职业） -->
            <ms-subtitle title="症状" v-if="!ifRadiation">
              <span :class="`inquiry-inquiry-index-icon-btn${!ifSpecial && ifExve ? ' disabled' : ''}`" v-if="ifSpecial || !ifExve" style="margin-right: 6px !important;" @click="symptomDialog">
                <i class="iconfont icon_op-Edit-F"></i>
                编辑
              </span>
            </ms-subtitle>
            <el-row class="inquiry-inquiry-index-row" style="margin-top: 8px !important;" v-if="!ifRadiation">
              <el-col :span="24">
                <el-form-item label-width="0px" label="">
                  <el-input class="ms-textarea" autosize type="textarea" v-model="msForm.symptomNames" placeholder="" readonly :disabled="!ifSpecial && ifExve"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 自觉症状（放射） -->
            <ms-subtitle title="自觉症状" v-if="ifRadiation">
              <span :class="`inquiry-inquiry-index-icon-btn${!ifSpecial && ifExve ? ' disabled' : ''}`" v-if="ifSpecial || !ifExve" style="margin-right: 6px !important;" @click="symptomDialog">
                <i class="iconfont icon_op-Edit-F"></i>
                编辑
              </span>
            </ms-subtitle>
            <div class="symptom-box" v-if="msForm.ptnsymrcdList.length > 0 && ifRadiation">
              <div class="symptom-box-title symptom-box-row">
                <div class="symptom-box-col" style="flex:3">自觉症状</div>
                <div class="symptom-box-col" style="flex:3">症状程度</div>
                <div class="symptom-box-col" style="flex:3">自觉症状出现时间</div>
                <div class="symptom-box-col" style="flex:1">操作</div>
                <div class="symptom-box-col" style="flex:3">自觉症状</div>
                <div class="symptom-box-col" style="flex:3">症状程度</div>
                <div class="symptom-box-col" style="flex:3">自觉症状出现时间</div>
                <div class="symptom-box-col" style="flex:1">操作</div>
              </div>
              <div class="symptom-box-content">
                <div class="symptom-box-row" v-for="(item, index) in msForm.ptnsymrcdList" :key="index" style="width:50%">
                  <div class="symptom-box-col" style="flex:3">{{ item.symptomName }}</div>
                  <div class="symptom-box-col" style="flex:3">
                    <el-form-item
                      style="width: 100% !important"
                      label-width="0px"
                      label=""
                      :prop="'ptnsymrcdList.' + index + '.ptnsymdgr'"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请输入症状程度')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <el-select class="ms-select" style="width: 100% !important;" popper-class="ms-select-popper" v-model="item.ptnsymdgr" placeholder="" clearable :disabled="!ifSpecial && ifExve">
                        <el-option v-for="item in ptnsymrcdList" :key="item.key" :label="item.value" :value="item.key"></el-option>
                      </el-select>
                    </el-form-item>
                  </div>
                  <div class="symptom-box-col" style="flex:3;">
                    <el-form-item
                      style="width:100% !important"
                      label-width="0px"
                      label=""
                      :prop="'ptnsymrcdList.' + index + '.ptnsymtim'"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请选择自觉症状出现时间')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <el-date-picker style="width: 100% !important" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="item.ptnsymtim" :picker-options="$msValidate.noOverToday()" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                    </el-form-item>
                  </div>
                  <div class="symptom-box-col" style="flex:1" :class="{ 'flex-line': (index + 1) % 2 != 0 }">
                    <div class="table-action" style="height:100%" @click="ptnsymrcdCtl(index)">
                      <i :class="`iconfont icon_op-Delete-L${!ifSpecial && ifExve ? ' disabled' : ''}`"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="msForm.ptnsymrcdList.length === 0 && ifRadiation" style="height: 60px !important;font-size:12px;line-height:60px;color:#909399!important;text-align:center;background:rgba(242,247,249)">暂无数据</div>
            <!-- 婚姻史（放射） -->
            <ms-subtitle title="婚姻史" v-if="ifRadiation && ifMarried">
              <span :class="`inquiry-inquiry-index-icon-btn${!ifSpecial && ifExve ? ' disabled' : ''}`" v-if="ifSpecial || !ifExve" style="margin-right: 6px !important;" @click="marriageCtl(true)">
                <i class="iconfont icon_op-AddLine-F"></i>
                增行
              </span>
            </ms-subtitle>
            <el-table class="ms-table ms-table-inquiry ms-table-inquiry-noheader" style="width: 100%;" v-if="ifRadiation && ifMarried" key="marriageTable" row-key="uid" :data="msForm.marriageList" border :show-header="false">
              <!-- <template slot="empty">
                <empty-index style="height: 150px !important;" :type="2"></empty-index>
              </template> -->
              <el-table-column label="操作" width="48" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <div class="table-action" style="height: 90px !important; border-bottom: 1px solid #c6cfde !important;">
                    <i :class="`iconfont icon_op-AddLine-L${!ifSpecial && ifExve ? ' disabled' : ''}`" @click="marriageCtl(true, scope.$index)"></i>
                    <i :class="`iconfont icon_op-SubtractLine-L${!ifSpecial && ifExve ? ' disabled' : ''}`" @click="marriageCtl(false, scope.$index)"></i>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="" min-width="337" header-align="center" align="left" :resizable="false">
                <template slot-scope="scope">
                  <div>
                    <div class="table-column table-column-border-bottom" style="width: 22% !important;">
                      <el-form-item
                        style="width: calc(100% - 58px + 52px) !important"
                        label-width="52px"
                        label="结婚日期"
                        :prop="'marriageList.' + scope.$index + '.mardate'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请选择结婚日期')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <el-date-picker style="width: 100% !important;" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="scope.row.mardate" :picker-options="$msValidate.noOverToday()" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 78% !important; padding-right: 15px !important;">
                      <el-form-item
                        style="width: calc(100% - 118px + 112px) !important"
                        label-width="112px"
                        label="配偶接触放射线情况"
                        :prop="'marriageList.' + scope.$index + '.cplrdtcnd'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请输入配偶接触放射线情况')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <!-- <el-tooltip :content="scope.row.cplrdtcnd" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.cplrdtcnd === undefined || scope.row.cplrdtcnd === null || scope.row.cplrdtcnd.trim() === ''" :enterable="false"> -->
                        <div :title="scope.row.cplrdtcnd">
                          <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.cplrdtcnd" maxLength="500" clearable :disabled="!ifSpecial && ifExve"></el-input>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                    <div class="table-column table-column-border-bottom" style="width: 100% !important; padding-right: 15px !important;">
                      <el-form-item
                        style="width: calc(100% - 118px + 112px) !important"
                        label-width="112px"
                        label="配偶职业及健康情况"
                        :prop="'marriageList.' + scope.$index + '.cplprfhthcnd'"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请输入配偶职业及健康情况')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <!-- <el-tooltip :content="scope.row.cplprfhthcnd" placement="top-start" :disabled="ifSpecial || !ifExve || scope.row.cplprfhthcnd === undefined || scope.row.cplprfhthcnd === null || scope.row.cplprfhthcnd.trim() === ''" :enterable="false"> -->
                        <div :title="scope.row.cplprfhthcnd">
                          <el-input style="width: 100% !important;" class="ms-input" v-model="scope.row.cplprfhthcnd" maxLength="500" clearable :disabled="!ifSpecial && ifExve"></el-input>
                        </div>
                        <!-- </el-tooltip> -->
                      </el-form-item>
                    </div>
                  </div>
                </template>
              </el-table-column>
            </el-table>
            <!-- 烟酒史 -->
            <div style="margin-top: 8px !important;" v-if="!ifRadiation"></div>
            <ms-subtitle title="烟酒史"></ms-subtitle>
            <el-row class="inquiry-inquiry-index-row" style="margin-top: 8px !important;">
              <el-col style="width: calc(50% - 6px) !important;">
                <el-col :span="9">
                  <el-form-item label-width="52px" label="吸烟情况" prop="exmitmsmkwin.smksta">
                    <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.exmitmsmkwin.smksta" placeholder="" clearable :disabled="!ifSpecial && ifExve">
                      <el-option v-for="item in exmitmsmkwin.smkstaList" :key="item.key" :label="item.value" :value="item.key"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
                  <el-form-item label-width="88px" label="吸烟量 (支/天)" prop="exmitmsmkwin.smkdayble" :rules="[{ required: msForm.exmitmsmkwin.smksta !== undefined && msForm.exmitmsmkwin.smksta !== null && msForm.exmitmsmkwin.smksta !== '' && msForm.exmitmsmkwin.smksta !== 1, validator: exmitmsmkwinSmkdayble, trigger: ['change', 'blur'] }]">
                    <el-input class="ms-input" v-model="msForm.exmitmsmkwin.smkdayble" @input="$msValidate.number($data['msForm']['exmitmsmkwin'], 'smkdayble', 2, 0, 1, 99)" clearable :disabled="(!ifSpecial && ifExve) || msForm.exmitmsmkwin.smksta === undefined || msForm.exmitmsmkwin.smksta === null || msForm.exmitmsmkwin.smksta === '' || msForm.exmitmsmkwin.smksta === 1"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="5">
                  <el-form-item label-width="34px" label="烟龄" prop="exmitmsmkwin.smkyerqty" :rules="[{ required: msForm.exmitmsmkwin.smksta !== undefined && msForm.exmitmsmkwin.smksta !== null && msForm.exmitmsmkwin.smksta !== '' && msForm.exmitmsmkwin.smksta !== 1, validator: exmitmsmkwinSmkyerqty, trigger: ['change', 'blur'] }]">
                    <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmsmkwin.smkyerqty" @input="$msValidate.number($data['msForm']['exmitmsmkwin'], 'smkyerqty', -1, 1, 0)" clearable :disabled="(!ifSpecial && ifExve) || msForm.exmitmsmkwin.smksta === undefined || msForm.exmitmsmkwin.smksta === null || msForm.exmitmsmkwin.smksta === '' || msForm.exmitmsmkwin.smksta === 1">
                      <template slot="append">年</template>
                    </el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="4">
                  <el-form-item label-width="16px" label="-" prop="exmitmsmkwin.smkmonth" :rules="[{ required: msForm.exmitmsmkwin.smksta !== undefined && msForm.exmitmsmkwin.smksta !== null && msForm.exmitmsmkwin.smksta !== '' && msForm.exmitmsmkwin.smksta !== 1, validator: exmitmsmkwinSmkmonth, trigger: ['change', 'blur'] }]">
                    <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmsmkwin.smkmonth" @input="$msValidate.number($data['msForm']['exmitmsmkwin'], 'smkmonth', -1, 1, 0)" :disabled="(!ifSpecial && ifExve) || msForm.exmitmsmkwin.smksta === undefined || msForm.exmitmsmkwin.smksta === null || msForm.exmitmsmkwin.smksta === '' || msForm.exmitmsmkwin.smksta === 1">
                      <template slot="append">月</template>
                    </el-input>
                  </el-form-item>
                </el-col>
              </el-col>
              <span class="inquiry-inquiry-index-row-line"></span>
              <el-col style="width: calc(50% - 6px) !important;">
                <el-col :span="8">
                  <el-form-item label-width="54px" label="饮酒情况" prop="exmitmsmkwin.winsta">
                    <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.exmitmsmkwin.winsta" placeholder="" clearable :disabled="!ifSpecial && ifExve">
                      <el-option v-for="item in exmitmsmkwin.winstaList" :key="item.key" :label="item.value" :value="item.key"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="9">
                  <el-form-item
                    label-width="88px"
                    label="饮酒量 (ml/天)"
                    prop="exmitmsmkwin.windaymlx"
                    :rules="[
                      {
                        required: msForm.exmitmsmkwin.winsta !== undefined && msForm.exmitmsmkwin.winsta !== null && msForm.exmitmsmkwin.winsta !== '' && msForm.exmitmsmkwin.winsta !== 1,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入饮酒量 (ml/天)')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" v-model="msForm.exmitmsmkwin.windaymlx" :maxLength="10" @input="$msValidate.number($data['msForm']['exmitmsmkwin'], 'windaymlx', -1, 0, 0)" clearable :disabled="(!ifSpecial && ifExve) || msForm.exmitmsmkwin.winsta === undefined || msForm.exmitmsmkwin.winsta === null || msForm.exmitmsmkwin.winsta === '' || msForm.exmitmsmkwin.winsta === 1"></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="7">
                  <el-form-item label-width="34px" label="酒龄" prop="exmitmsmkwin.winyerqty" :rules="[{ required: msForm.exmitmsmkwin.winsta !== undefined && msForm.exmitmsmkwin.winsta !== null && msForm.exmitmsmkwin.winsta !== '' && msForm.exmitmsmkwin.winsta !== 1, validator: exmitmsmkwinWinyerqty, trigger: ['change', 'blur'] }]">
                    <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmsmkwin.winyerqty" @input="$msValidate.number($data['msForm']['exmitmsmkwin'], 'winyerqty', -1, 1, 0)" clearable :disabled="(!ifSpecial && ifExve) || msForm.exmitmsmkwin.winsta === undefined || msForm.exmitmsmkwin.winsta === null || msForm.exmitmsmkwin.winsta === '' || msForm.exmitmsmkwin.winsta === 1">
                      <template slot="append">年</template>
                    </el-input>
                  </el-form-item>
                </el-col>
              </el-col>
            </el-row>
            <!-- 月经史（女性） -->
            <div style="margin-top: 8px !important;" v-if="ifWomen"></div>
            <ms-subtitle title="月经史" v-if="ifWomen"></ms-subtitle>
            <el-row class="inquiry-inquiry-index-row" style="margin-top: 8px !important;" v-if="ifWomen">
              <el-col :span="5">
                <el-form-item label-width="52px" label="初潮年龄" prop="exmitmwomen.mnrage">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.mnrage" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'mnrage', -1, 0, 0)" clearable :disabled="!ifSpecial && ifExve">
                    <template slot="append">岁</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="5">
                <el-form-item label-width="34px" label="经期" prop="exmitmwomen.mns">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.mns" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'mns', -1, 0, 0)" clearable :disabled="!ifSpecial && ifExve">
                    <template slot="append">天</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="5">
                <el-form-item label-width="34px" label="周期" prop="exmitmwomen.cyc">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.cyc" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'cyc', -1, 0, 0)" clearable :disabled="!ifSpecial && ifExve">
                    <template slot="append">天</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="5">
                <el-form-item label-width="58px" label="停经年龄" prop="exmitmwomen.mnlage">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.mnlage" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'mnlage', -1, 0, 0)" clearable :disabled="!ifSpecial && ifExve">
                    <template slot="append">岁</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label-width="58px" label="是否经期">
                  <el-radio class="ms-radio" v-model="msForm.exmitmwomen.ifMns" :label="true" :disabled="!ifSpecial && ifExve">是</el-radio>
                  <el-radio class="ms-radio" v-model="msForm.exmitmwomen.ifMns" :label="false" :disabled="!ifSpecial && ifExve">否</el-radio>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 生育史（职业、女性） -->
            <div style="margin-top: 8px !important;" v-if="!ifRadiation && ifWomen"></div>
            <ms-subtitle title="生育史" v-if="!ifRadiation && ifWomen"></ms-subtitle>
            <el-row class="inquiry-inquiry-index-row" style="margin-top: 8px !important;" v-if="!ifRadiation && ifWomen">
              <el-col style="width: calc(100% / 24 * 3.5) !important;">
                <el-form-item label-width="52px" label="现有子女">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.chldqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'chldqty', 2, 0, 0, 15)" :disabled="!ifSpecial && ifExve">
                    <template slot="append">人</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 3) !important;">
                <el-form-item label-width="34px" label="流产">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.abrqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'abrqty', -1, 0, 0)" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 3) !important;">
                <el-form-item label-width="34px" label="早产">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.slnkqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'slnkqty', -1, 0, 0)" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 3) !important;">
                <el-form-item label-width="34px" label="死产">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.stlqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'stlqty', -1, 0, 0)" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 3.2) !important;">
                <el-form-item label-width="46px" label="异常胎">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.afqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'afqty', -1, 0, 0)" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 生育史（放射、女性） -->
            <div style="margin-top: 8px !important;" v-if="ifRadiation && ifWomen"></div>
            <ms-subtitle title="生育史" v-if="ifRadiation && ifWomen"></ms-subtitle>
            <el-row class="inquiry-inquiry-index-row" style="margin-top: 8px !important;" v-if="ifRadiation && ifWomen">
              <el-col style="width: calc(100% / 24 * 2.8) !important;">
                <el-form-item label-width="28px" label="怀孕" prop="exmitmwomen.pregnantqty">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.pregnantqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'pregnantqty', -1, 0, 0)" @change="exmitmwomenPregnantqtyChange" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 2.8) !important;">
                <el-form-item label-width="34px" label="活产">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.livebirthsqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'livebirthsqty', -1, 0, 0)" @change="exmitmwomenPregnantqtyEvent" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 2.8) !important;">
                <el-form-item label-width="34px" label="早产">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.slnkqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'slnkqty', -1, 0, 0)" @change="exmitmwomenPregnantqtyEvent" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 2.8) !important;">
                <el-form-item label-width="34px" label="死产">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.stlqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'stlqty', -1, 0, 0)" @change="exmitmwomenPregnantqtyEvent" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 3.5) !important;">
                <el-form-item label-width="56px" label="自然流产">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.abrqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'abrqty', -1, 0, 0)" @change="exmitmwomenPregnantqtyEvent" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 3.1) !important;">
                <el-form-item label-width="44px" label="畸形胎">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.trsqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'trsqty', -1, 0, 0)" @change="exmitmwomenPregnantqtyEvent" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 2.7) !important;">
                <el-form-item label-width="34px" label="多胎">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.multifetalqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'multifetalqty', -1, 0, 0)" @change="exmitmwomenPregnantqtyEvent" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col style="width: calc(100% / 24 * 3.5) !important;">
                <el-form-item label-width="56px" label="异位妊娠">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.ectopicqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'ectopicqty', -1, 0, 0)" @change="exmitmwomenPregnantqtyEvent" :disabled="!ifSpecial && ifExve">
                    <template slot="append">次</template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row class="inquiry-inquiry-index-row" style="margin-top: 8px !important;" v-if="ifRadiation && ifWomen">
              <el-col :span="24">
                <el-form-item label-width="76px" label="不孕不育原因">
                  <!-- <el-tooltip :content="msForm.exmitmwomen.infertility" placement="top-start" :disabled="ifSpecial || !ifExve || msForm.exmitmwomen.infertility === undefined || msForm.exmitmwomen.infertility === null || msForm.exmitmwomen.infertility.trim() === ''" :enterable="false"> -->
                  <div :title="msForm.exmitmwomen.infertility">
                    <el-input class="ms-input" v-model="msForm.exmitmwomen.infertility" maxLength="500" clearable :disabled="!ifSpecial && ifExve"></el-input>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
            </el-row>
            <el-row class="inquiry-inquiry-index-row" style=" display: flex !important; flex-wrap: wrap !important;margin-top: 0 !important;" v-if="ifRadiation && ifWomen">
              <el-col style="width:calc(100% / 24 * 3.5) !important; margin-top: 8px !important; margin-right: 8px !important;">
                <el-form-item label-width="52px" label="现有子女">
                  <el-input class="ms-input ms-input-composite" v-model="msForm.exmitmwomen.chldqty" @input="$msValidate.number($data['msForm']['exmitmwomen'], 'chldqty', 2, 0, 0, 15)" :disabled="!ifSpecial && ifExve">
                    <template slot="append">人</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <span v-for="(item, index) in msForm.exmitmwomen.exmitmwomenchlList" :key="index">
                <el-col style="width: 66px !important; margin-top: 8px !important; margin-right: 8px !important;">
                  <el-form-item label-width="0" label="">
                    <el-radio-group class="ms-radio-button-group" v-model="item.chiltype" :disabled="!ifSpecial && ifExve">
                      <el-radio-button label="1">男</el-radio-button>
                      <el-radio-button label="2">女</el-radio-button>
                    </el-radio-group>
                  </el-form-item>
                </el-col>
                <el-col style="width: 132px !important; margin-top: 8px !important; margin-right: 8px !important;">
                  <el-form-item
                    label-width="0"
                    label=""
                    :prop="'exmitmwomen.exmitmwomenchlList.' + index + '.birthday'"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请选择出生日期')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" style="width: 132px !important;" v-model="item.birthday" :picker-options="$msValidate.noOverToday()" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="top-start" placeholder="请选择出生日期" clearable :disabled="!ifSpecial && ifExve"></el-date-picker>
                  </el-form-item>
                </el-col>
              </span>
            </el-row>
            <el-row class="inquiry-inquiry-index-row" style="margin-top: 8px !important;" v-if="ifRadiation && ifWomen">
              <el-col :span="24">
                <el-form-item label-width="76px" label="子女健康情况">
                  <!-- <el-tooltip :content="msForm.exmitmwomen.chldhlth" placement="top-start" :disabled="ifSpecial || !ifExve || msForm.exmitmwomen.chldhlth === undefined || msForm.exmitmwomen.chldhlth === null || msForm.exmitmwomen.chldhlth.trim() === ''" :enterable="false"> -->
                  <div :title="msForm.exmitmwomen.chldhlth">
                    <el-input class="ms-input" v-model="msForm.exmitmwomen.chldhlth" maxLength="500" clearable :disabled="!ifSpecial && ifExve"></el-input>
                  </div>
                  <!-- </el-tooltip> -->
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 家族史 -->
            <div style="margin-top: 8px !important;"></div>
            <ms-subtitle title="家族史"></ms-subtitle>
            <el-row class="inquiry-inquiry-index-row" style="margin-top: 8px !important;">
              <el-col :span="24">
                <el-form-item label-width="0px" label="" prop="jzs">
                  <el-input class="ms-textarea" autosize type="textarea" v-model="msForm.jzs" maxLength="500" :disabled="!ifSpecial && ifExve"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 个人史 -->
            <div style="margin-top: 8px !important;"></div>
            <ms-subtitle title="个人史"></ms-subtitle>
            <el-row class="inquiry-inquiry-index-row" style="margin-top: 8px !important;">
              <el-col :span="24">
                <el-form-item label-width="0px" label="">
                  <el-input class="ms-textarea" autosize type="textarea" v-model="msForm.personHistory" maxLength="500" :disabled="!ifSpecial && ifExve"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 其他 -->
            <div style="margin-top: 8px !important;"></div>
            <ms-subtitle title="其他"></ms-subtitle>
            <el-row class="inquiry-inquiry-index-row" style="margin-top: 8px !important;">
              <el-col :span="24">
                <el-form-item label-width="0px" label="">
                  <el-input class="ms-textarea" autosize type="textarea" v-model="msForm.oth" maxLength="500" :disabled="!ifSpecial && ifExve"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 扫描信息 -->
            <ms-headline title="扫描信息" />
            <!-- 高拍仪返回图片 -->
            <div class="dept-exam-layout-info" v-if="(scanFiles && scanFiles.length) || (annexList && annexList.length)">
              <!-- <div class="dept-exam-layout-info-wrap" v-for="(item, index) in scanFiles" :key="`scanFiles${index}`">
                <img class="dept-exam-layout-info-wrap-img" :src="item.url" alt="" @click="reviewImg(index, true)" />
                <el-button class="ms-button ms-button-sign-delete-20 dept-exam-layout-info-wrap-btn" icon="el-icon-delete" @click="deletFile(index)"></el-button>
              </div> -->
              <!-- 接口返回详情文件 -->
              <div class="dept-exam-layout-info-wrap" v-for="(item, index) in annexList" :key="`annexList${index}`">
                <img class="dept-exam-layout-info-wrap-img" :src="`${api + item.annexPath}`" alt="" @click="reviewImg(index, false)" />
                <!-- <img v-else class="dept-exam-layout-info-wrap-img" src="~@/assets/ico/ic_pdf.svg" alt="" @click="reviewImg(index, false)" /> -->
                <el-button v-if="!ifExve" class="ms-button ms-button-sign-delete-20 dept-exam-layout-info-wrap-btn" icon="el-icon-delete" @click="deletAnnexList(index)"></el-button>
              </div>
            </div>
            <div v-if="!scanFiles.length && !annexList.length">
              <empty-index v-if="true" style="margin: 20px auto" :type="2"></empty-index>
            </div>
          </div>
        </el-form>
      </div>
    </div>
    <!-- 空显示状态 -->
    <div v-show="!show" style="height: 100%">
      <empty-index style="height: 100% !important;" :type="2"></empty-index>
    </div>
    <!-- 症状选择组件 -->
    <inquiry-symptom-index ref="inquirySymptomIndexRef" @ptnsymrcdCheckedList="ptnsymrcdCheckedList"></inquiry-symptom-index>
  </div>
</template>

<script>
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from '../../js/tool'
import InquirySymptomIndex from '../../components/symptom/Index.vue'
export default {
  name: 'InquiryInquiryIndex',
  components: { InquirySymptomIndex },
  props: {
    ifSpecial: { type: Boolean, required: false, default: false },
    isShowTabTwo: { type: Boolean, required: false, default: false },
    isShowTabOne: { type: Boolean, required: false, default: false },
    isFlag: { type: Boolean, default: true },
    badrsnList: { type: Array, default: () => [] }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      codeTypeCodeSex: CodeEnum.CODE_SEX.key,
      codeTypeCodeMaritalStatus: CodeEnum.CODE_MARRIAGE.key,
      codeTypeCodeDegreeEdu: CodeEnum.CODE_EDUCATION.key,
      codeTypeCodeWork: CodeEnum.CODE_WORK.key,
      codeTypeCodeTurnOver: CodeEnum.CODE_TURN_OVER.key,
      frprint30: 'frprintInquiry30' + this.$msSystem.uuid(),
      msFastreport: 'fastreportInquiry' + this.$msSystem.uuid(),
      editing: false,
      inquiryIndexWakeListOffsetHeight: 0,
      show: false,
      bhkId: undefined,
      moniType: '',
      crptId: '',
      ifWomen: false,
      ifMarried: false,
      ifTransfer: false,
      ifOccupation: false,
      ifRadiation: false,
      ifExve: false,
      ifHistory: false,
      workInfoList: [],
      symptomList: [],
      prfwrkdayunitList: [
        { key: 1, value: '每月' },
        { key: 2, value: '每周' }
      ],
      prfwrknumunitList: [
        { key: 1, value: '分钟' },
        { key: 2, value: '小时' }
      ],
      prfshnvludayunitList: [
        { key: 1, value: '小时' },
        { key: 2, value: '分钟' }
      ],
      ptnsymrcdList: [
        { key: '偶有', value: '偶有' },
        { key: '轻度', value: '轻度' },
        { key: '中度', value: '中度' },
        { key: '明显', value: '明显' }
      ],
      exmitmsmkwin: {
        smkstaList: [
          { key: 1, value: '从不吸' },
          { key: 2, value: '现在吸，但不是每天吸' },
          { key: 3, value: '现在每天吸' },
          { key: 4, value: '过去吸，现在不吸' }
        ],
        winstaList: [
          { key: 1, value: '不饮酒' },
          { key: 2, value: '偶饮酒' },
          { key: 3, value: '经常饮' }
        ]
      },
      initMd5: '',
      msForm: {
        exmTime: '',
        wakeInfoList: [],
        personName: '',
        birthday: '',
        age: '',
        workCrptName: '',
        perCrptName: '',
        mobileTel: '',
        startTouchBadDate: undefined,
        workYear: '',
        workMonth: '',
        touchBadWorkYear: '',
        touchBadWorkMonth: '',
        maritalStatus: '',
        birthZoneCode: '',
        degreeEdu: '',
        position: '',
        emitchkunit: '',
        emitchkunitCode: '',
        trainunit: '',
        trainunitCode: '',
        joinWorkDate: '',
        // 体检岗位信息
        workInfo: {
          nowOrgName: '',
          nowWorkType: '',
          nowWorkOther: '',
          orgName: '',
          workType: '',
          workOther: '',
          workTypeName: '',
          workNum: '',
          badrsnList: [],
          badrsn: '',
          hazards: '',
          workStateName: ''
        },
        // 职业史
        prfhstList: [],
        // 放射职业史
        emitprfhstList: [],
        // 既往病史
        exmhstList: [],
        // 职业病史
        exmhstJobList: [],
        // 症状/自觉症状
        ptnsymrcdList: [],
        symptomNames: '',
        // 婚姻史
        marriageList: [],
        // 烟酒史
        exmitmsmkwin: {
          smksta: '',
          smkdayble: '',
          smkyerqty: '',
          smkmonth: '',
          winsta: '',
          windaymlx: '',
          winyerqty: ''
        },
        // 女性
        exmitmwomen: {
          mnrage: '',
          mns: '',
          cyc: '',
          mnlage: '',
          ifMns: false,
          chldqty: '',
          abrqty: '',
          slnkqty: '',
          stlqty: '',
          afqty: '',
          pregnantqty: '',
          livebirthsqty: '',
          trsqty: '',
          multifetalqty: '',
          ectopicqty: '',
          infertility: '',
          chldhlth: '',
          exmitmwomenchlList: []
        },
        // 家族史
        jzs: '无特殊情况',
        // 其他
        oth: '无特殊情况',
        personHistory: '无特殊情况',
        wearCode: ''
      },
      rules: {
        exmTime: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择问诊日期')
            },
            trigger: ['change', 'blur']
          }
        ],
        mobileTel: [{ required: true, validator: this.$msValidate.mobilePhone, trigger: ['change', 'blur'] }],
        startTouchBadDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择开始接害日期')
            },
            trigger: ['change', 'blur']
          }
        ],
        'workInfo.workType': [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择工种')
            },
            trigger: ['change', 'blur']
          }
        ],
        workYear: [{ required: true, validator: this.workYear, trigger: ['change', 'blur'] }],
        workMonth: [{ required: true, validator: this.workMonth, trigger: ['change', 'blur'] }],
        touchBadWorkYear: [{ required: true, validator: this.touchBadWorkYear, trigger: ['change', 'blur'] }],
        touchBadWorkMonth: [{ required: true, validator: this.touchBadWorkMonth, trigger: ['change', 'blur'] }],
        maritalStatus: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择婚姻状况')
            },
            trigger: ['change', 'blur']
          }
        ],
        position: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入职务')
            },
            trigger: ['change', 'blur']
          }
        ],
        birthZoneCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择出生地')
            },
            trigger: ['change', 'blur']
          }
        ],
        degreeEdu: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择文化程度')
            },
            trigger: ['change', 'blur']
          }
        ],
        // emitchkunit: [
        //   {
        //     required: true,
        //     validator: (rule, value, callback) => {
        //       return this.$msValidate.message(rule, value, callback, '请选择剂量检测单位')
        //     },
        //     trigger: ['change', 'blur']
        //   }
        // ],
        // trainunit: [
        //   {
        //     required: true,
        //     validator: (rule, value, callback) => {
        //       return this.$msValidate.message(rule, value, callback, '请选择知识培训单位')
        //     },
        //     trigger: ['change', 'blur']
        //   }
        // ],
        'exmitmsmkwin.smksta': [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择吸烟情况')
            },
            trigger: ['change', 'blur']
          }
        ],
        // 'exmitmsmkwin.winsta': [
        //   {
        //     required: true,
        //     validator: (rule, value, callback) => {
        //       return this.$msValidate.message(rule, value, callback, '请选择饮酒情况')
        //     },
        //     trigger: ['change', 'blur']
        //   }
        // ],
        'exmitmwomen.mnrage': [{ required: false, validator: this.exmitmwomenMnrage, trigger: ['change', 'blur'] }],
        'exmitmwomen.mns': [{ required: false, validator: this.exmitmwomenMns, trigger: ['change', 'blur'] }],
        'exmitmwomen.cyc': [{ required: false, validator: this.exmitmwomenCyc, trigger: ['change', 'blur'] }],
        'exmitmwomen.mnlage': [{ required: false, validator: this.exmitmwomenMnlage, trigger: ['change', 'blur'] }],
        'exmitmwomen.pregnantqty': [{ required: false, validator: this.exmitmwomenPregnantqty, trigger: ['change', 'blur'] }],
        jzs: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入家族史')
            },
            trigger: ['change', 'blur']
          }
        ],
        personHistory: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入个人史')
            },
            trigger: ['change', 'blur']
          }
        ],
        wearCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择防护用品佩戴情况')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      ifTermShow: true,
      wakeInfoList: [],
      // 扫描文件
      scanFiles: [],
      // 详情文件
      annexList: [],
      fileList: [],
      isZyReComputed: false,
      isFsReComputed: false
    }
  },
  created() {},
  mounted() {
    // 提醒高度监听
    this.$msBases.listenDocumentWH(document.getElementsByClassName('inquiry-inquiry-index-wake-list'), this.inquiryIndexWakeListCallback)
  },
  watch: {
    editing: {
      handler() {
        this.$emit('eventEditing', this.editing)
      },
      immediate: true
    },
    msForm: {
      handler() {
        this.$nextTick(() => (this.editing = this.show && Tool.msFormMd5(this) !== this.initMd5))
        this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector('.inquiry-inquiry-index-content-scroll')))
      },
      deep: true
    },
    // 是否结过婚
    ifMarried() {
      Tool.initMarriage(this)
    },
    // 是否录入完成
    ifExve: {
      handler() {
        this.$emit('eventLayoutActionListDisabled', [
          { index: 1, disabled: !this.show || this.ifExve },
          { index: 2, disabled: !this.show || !this.ifExve },
          { index: 3, disabled: !this.show ? true : this.ifExve ? true : false },
          { index: 4, disabled: !this.show || this.ifExve || !this.ifHistory },
          { index: 5, disabled: !this.show || !this.ifExve },
          { index: 13, disabled: !this.show ? true : this.ifExve ? true : false }
        ])
        this.$emit('eventDeptSearchState', this.ifExve)
      },
      immediate: true
    },
    // 职业史
    'msForm.prfhstList': {
      handler() {
        this.$nextTick(() => {
          for (let i = 0, length = this.msForm.prfhstList.length; i < length; i++) {
            this.$refs[this.msForm.prfhstList[i].expoHazardsRef] && this.$refs[this.msForm.prfhstList[i].expoHazardsRef].setLinearDataList(this.badrsnList)
            // if (this.ifOccupation && this.ifRadiation) {
            //   this.$refs[this.msForm.prfhstList[i].expoHazardsRef] && this.$refs[this.msForm.prfhstList[i].expoHazardsRef].setExcludeCodeList([])
            // } else if (this.ifOccupation) {
            //   this.$refs[this.msForm.prfhstList[i].expoHazardsRef] && this.$refs[this.msForm.prfhstList[i].expoHazardsRef].setExcludeCodeList([CodeEnum.HAZARD_RADIATION.key])
            // } else {
            //   this.$refs[this.msForm.prfhstList[i].expoHazardsRef] && this.$refs[this.msForm.prfhstList[i].expoHazardsRef].setExcludeCodeList(CodeEnum.HAZARD_PROFESSIONAL.key)
            // }
          }
        })
      },
      deep: true,
      immediate: true
    },
    // 接触危害因素
    'msForm.exmhstJobList': {
      handler() {
        this.$nextTick(() => {
          for (let i = 0, length = this.msForm.exmhstJobList.length; i < length; i++) {
            this.$refs[this.msForm.exmhstJobList[i].expoHazardsRef] && this.$refs[this.msForm.exmhstJobList[i].expoHazardsRef].setLinearDataList(this.badrsnList)
            this.$refs[this.msForm.exmhstJobList[i].expoHazardsRef] && this.$refs[this.msForm.exmhstJobList[i].expoHazardsRef].setInput(this.msForm.exmhstJobList[i].expoHazards)
            // if (this.ifOccupation && this.ifRadiation) {
            //   this.$refs[this.msForm.exmhstJobList[i].expoHazardsRef] && this.$refs[this.msForm.exmhstJobList[i].expoHazardsRef].setExcludeCodeList([])
            // } else if (this.ifOccupation) {
            //   this.$refs[this.msForm.exmhstJobList[i].expoHazardsRef] && this.$refs[this.msForm.exmhstJobList[i].expoHazardsRef].setExcludeCodeList([CodeEnum.HAZARD_RADIATION.key])
            // } else {
            //   this.$refs[this.msForm.exmhstJobList[i].expoHazardsRef] && this.$refs[this.msForm.exmhstJobList[i].expoHazardsRef].setExcludeCodeList(CodeEnum.HAZARD_PROFESSIONAL.key)
            // }
          }
        })
      },
      deep: true,
      immediate: true
    },
    // 吸烟情况
    'msForm.exmitmsmkwin.smksta': {
      handler() {
        if (this.msForm.exmitmsmkwin.smksta === undefined || this.msForm.exmitmsmkwin.smksta === null || this.msForm.exmitmsmkwin.smksta === '' || this.msForm.exmitmsmkwin.smksta === 1 || this.msForm.exmitmsmkwin.smksta === 4) {
          this.msForm.exmitmsmkwin.smkdayble = ''
          this.msForm.exmitmsmkwin.smkyerqty = ''
          this.msForm.exmitmsmkwin.smkmonth = ''
          this.$nextTick(() => {
            this.$refs['msForm'] && this.$refs['msForm'].validateField('exmitmsmkwin.smkdayble')
            this.$refs['msForm'] && this.$refs['msForm'].validateField('exmitmsmkwin.smkyerqty')
            this.$refs['msForm'] && this.$refs['msForm'].validateField('exmitmsmkwin.smkmonth')
          })
        }
      },
      deep: true,
      immediate: true
    },
    // 饮酒情况
    'msForm.exmitmsmkwin.winsta': {
      handler() {
        if (this.msForm.exmitmsmkwin.winsta === undefined || this.msForm.exmitmsmkwin.winsta === null || this.msForm.exmitmsmkwin.winsta === '' || this.msForm.exmitmsmkwin.winsta === 1) {
          this.msForm.exmitmsmkwin.windaymlx = ''
          this.msForm.exmitmsmkwin.winyerqty = ''
          this.$nextTick(() => {
            this.$refs['msForm'] && this.$refs['msForm'].validateField('exmitmsmkwin.windaymlx')
            this.$refs['msForm'] && this.$refs['msForm'].validateField('exmitmsmkwin.winyerqty')
          })
        }
      },
      deep: true,
      immediate: true
    },
    // 现有子女
    'msForm.exmitmwomen.chldqty': {
      handler() {
        if (this.msForm.exmitmwomen.chldqty === undefined || this.msForm.exmitmwomen.chldqty === null || this.msForm.exmitmwomen.chldqty === '' || this.msForm.exmitmwomen.chldqty === 0) {
          return this.msForm.exmitmwomen.exmitmwomenchlList.splice(0, this.msForm.exmitmwomen.exmitmwomenchlList.length)
        }
        if (this.msForm.exmitmwomen.exmitmwomenchlList.length > this.msForm.exmitmwomen.chldqty) {
          return this.msForm.exmitmwomen.exmitmwomenchlList.splice(this.msForm.exmitmwomen.chldqty, this.msForm.exmitmwomen.exmitmwomenchlList.length - this.msForm.exmitmwomen.chldqty)
        }
        for (let i = 0, length = this.msForm.exmitmwomen.chldqty - this.msForm.exmitmwomen.exmitmwomenchlList.length; i < length; i++) {
          this.msForm.exmitmwomen.exmitmwomenchlList.push(JSON.parse(JSON.stringify({ birthday: undefined, chiltype: 1 })))
        }
      },
      deep: true
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    scrollbarStyle() {
      return `height: calc(100% - ${this.inquiryIndexWakeListOffsetHeight + 30}px) !important;`
    }
  },
  methods: {
    dateInputEnter(event, rowIndex, listEnumStr, enumStr) {
      const input = event.target.value
      if (/^\d{8}$/.test(input)) {
        const formattedDate = `${input.substring(0, 4)}-${input.substring(4, 6)}-${input.substring(6, 8)}`
        // 检查是否在禁用范围内
        if (enumStr === 'workStartDate') {
          const pickerOptions = this.$msValidate.noBigDateNoOverToday(this.$data.msForm[listEnumStr][rowIndex], 'workEndDate', true)
          const dateObj = new Date(formattedDate)
          if (pickerOptions?.disabledDate?.(dateObj)) {
            this.$msSystem.message('开始日期不得大于结束日期，请重新输入', 'warning')
            return
          }
        } else if (enumStr === 'workEndDate') {
          const pickerOptions = this.$msValidate.noSmallDateNoOverToday(this.$data.msForm[listEnumStr][rowIndex], 'workStartDate', true)
          const dateObj = new Date(formattedDate)
          if (pickerOptions?.disabledDate?.(dateObj)) {
            this.$msSystem.message('结束日期不得小于开始日期，请重新输入', 'warning')
            return
          }
        }
        if (!isNaN(new Date(formattedDate).getTime())) {
          this.$set(this.msForm[listEnumStr][rowIndex], enumStr, formattedDate)
        }
      }
    },
    zyStartDateChange(val) {
      if (this.msForm.startTouchBadDate && val) {
        const time1 = new Date(this.msForm.startTouchBadDate).getTime()
        const time2 = new Date(val).getTime()
        if (time2 < time1) {
          this.isZyReComputed = true
        } else {
          this.isZyReComputed = false
        }
      } else {
        this.isZyReComputed = false
      }
    },
    fsStartDateChange(val) {
      if (this.msForm.startTouchBadDate && val) {
        const time1 = new Date(this.msForm.startTouchBadDate).getTime()
        const time2 = new Date(val).getTime()
        if (time2 < time1) {
          this.isFsReComputed = true
        } else {
          this.isFsReComputed = false
        }
      } else {
        this.isFsReComputed = false
      }
    },
    //计算接害工龄、开始接害日期
    computedYear() {
      const data = {
        touchBadWorkYear: this.msForm.touchBadWorkYear,
        touchBadWorkMonth: this.msForm.touchBadWorkMonth,
        startTouchBadDate: this.msForm.startTouchBadDate,
        prfhstList: this.msForm.prfhstList,
        emitprfhstList: this.msForm.emitprfhstList,
        joinWorkDate: this.msForm.joinWorkDate,
        workYear: this.msForm.workYear,
        workMonth: this.msForm.workMonth
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/calculateExmitmblasData-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            if (data.touchBadWorkYear !== undefined) {
              this.msForm.touchBadWorkYear = data.touchBadWorkYear
            }
            if (data.touchBadWorkMonth !== undefined) {
              this.msForm.touchBadWorkMonth = data.touchBadWorkMonth
            }
            if (data.startTouchBadDate !== undefined) {
              this.msForm.startTouchBadDate = data.startTouchBadDate
            }
            if (data.joinWorkDate !== undefined) {
              this.msForm.joinWorkDate = data.joinWorkDate
            }
            if (data.workYear !== undefined) {
              this.msForm.workYear = data.workYear
            }
            if (data.workMonth !== undefined) {
              this.msForm.workMonth = data.workMonth
            }
            // this.msForm.touchBadWorkYear = data.touchBadWorkYear
            // this.msForm.touchBadWorkMonth = data.touchBadWorkMonth
            // this.msForm.startTouchBadDate = data.startTouchBadDate
            // this.msForm.joinWorkDate = data.joinWorkDate
            // this.msForm.workYear = data.workYear
            // this.msForm.workMonth = data.workMonth
            this.isFsReComputed = false
            this.isZyReComputed = false
            this.$nextTick(() => {
              this.$refs['msForm'] && this.$refs['msForm'].clearValidate('touchBadWorkYear')
              this.$refs['msForm'] && this.$refs['msForm'].clearValidate('touchBadWorkMonth')
              this.$refs['msForm'] && this.$refs['msForm'].clearValidate('startTouchBadDate')
              this.$refs['msForm'] && this.$refs['msForm'].clearValidate('joinWorkDate')
            })
            // this.$refs['msForm'] && this.$refs['msForm'].clearValidate()
          } else {
            this.$msSystem.message(data.mess, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        () => {
          this.$msSystem.message('计算失败', 'error')
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    },
    filterwakeInfoList() {
      this.ifTermShow = !this.ifTermShow
      if (this.ifTermShow) {
        this.msForm.wakeInfoList = this.wakeInfoList.filter((item, index) => {
          return index == 0
        })
      } else {
        this.msForm.wakeInfoList = this.wakeInfoList
      }
    },
    wsSerial(message) {},
    // socket连接状态
    connect(connect) {},
    eventScroll() {
      // this.$nextTick(() => {
      //   const elementArr2 = document.querySelector('.inquiry-inquiry-index-content-scroll').getElementsByClassName('el-input')
      //   console.log('elementArr2',elementArr2);
      //   elementArr2.forEach(element => {
      //     // element.querySelector('.el-input__inner').blur()
      //     if (element.classList.contains('is-focus')) {
      //       element.click()
      //     } else if (element.getElementsByClassName('is-reverse').length > 0) {
      //       element.click()
      //     }
      //   })
      // })
    },
    noSmallDateNoOverToday(rule, value, callback) {
      if (new Date(value) < new Date(this.msForm.birthday)) {
        return callback(new Error('起始日期要大于出生日期'))
      }
      callback()
    },
    // 模板设计
    dyTempaltePz() {
      let reportType = '',
        peType = ''
      if (this.ifOccupation && !this.ifRadiation) {
        // 职业-无放射
        peType = CodeEnum.PE_PROFESSIONAL.key
        reportType = CodeEnum.REPORT_TYPE_30.key
      } else if (this.ifRadiation) {
        // 职业+放射（只调用放射打印模板）
        peType = CodeEnum.PE_RADIATION.key
        reportType = CodeEnum.REPORT_TYPE_31.key
      }
      const printList = {
        api: '/npe/getBhkInquiryPrint-1',
        params: { rid: this.bhkId, peType, reportType }
      }
      Tools.setFsPrintContTemplate(this, this.msFastreport, printList)
    },
    // 问诊单打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },
    // 查询
    cx() {
      this.$emit('eventCx')
    },
    isPtSignCallbackEmit() {
      this.$emit('saveSign')
    },
    // 滚动到第一个错误表单项的方法
    scrollToFirstError(formName) {
      // 获取第一个错误表单项的DOM元素
      const firstErrorField = this.$refs[formName].$el.querySelector('.el-form-item.is-error')
      if (firstErrorField) {
        // 使用平滑滚动效果
        firstErrorField.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
      }
    },
    // 提交
    tj(ifSubmit, ifSign, type, isPtSignCallback) {
      // 如果正在加载，则return
      if (this.routerLoading) return
      // 提交
      if (ifSubmit) {
        this.$refs['msForm'].validate(valid => {
          // 除了上岗前，职业和放射史都是必填
          let jobFlag = true
          if (this.msForm.workInfo.workStateName === '上岗前') {
            jobFlag = true
          } else {
            if (this.ifOccupation && !this.ifRadiation) {
              // 职业-无放射（职业史必填）
              if (this.msForm.prfhstList.length === 0) {
                this.$msSystem.message('请填写职业史', 'error')
                jobFlag = false
              }
            } else if (!this.ifOccupation && this.ifRadiation) {
              // 放射问诊（放射职业史必填）
              if (this.msForm.emitprfhstList.length === 0) {
                this.$msSystem.message('请填写放射职业史', 'error')
                jobFlag = false
              }
            } else if (this.ifOccupation && this.ifRadiation) {
              // 职业+放射（职业史和放射职业史均必填）
              if (this.msForm.prfhstList.length === 0 || this.msForm.emitprfhstList.length === 0) {
                this.$msSystem.message('请填写职业史和放射职业史', 'error')
                jobFlag = false
              }
            }
          }
          if (valid && jobFlag) {
            this.commit(ifSubmit, ifSign, type)
          } else {
            this.$nextTick(() => {
              this.scrollToFirstError('msForm')
            })
            return false
          }
        })
      } else {
        this.commit(ifSubmit, undefined, undefined, isPtSignCallback)
      }
    },
    // 滚动到第一个错误表单项的方法
    scrollToFirstError(formName) {
      // 获取第一个错误表单项的DOM元素
      const firstErrorField = this.$refs[formName].$el.querySelector('.el-form-item.is-error')
      console.log('firstErrorField', firstErrorField)

      if (firstErrorField) {
        // 使用平滑滚动效果
        firstErrorField.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        })
      }
    },
    // 撤销
    chex() {
      // 如果正在加载，则return
      if (this.routerLoading) return
      // 撤销
      Tool.revoke(this)
    },
    // 导入
    dr() {
      // 如果正在加载，则return
      if (this.routerLoading) return
      this.$emit('eventLayoutActionListDisabled', [{ index: 4, disabled: false, istwinkle: false }])
      // 导入
      Tool.importHistory(this)
    },
    // 打印
    dy() {
      // 如果正在加载，则return
      if (this.routerLoading) return
      // 职业-无放射
      if (this.ifOccupation && !this.ifRadiation) return this.occupationDy(this.bhkId)
      // 职业+放射（只调用放射打印模板）
      if (this.ifRadiation) return this.radiationDy(this.bhkId)
    },
    // 职业打印
    occupationDy(bhkId, ifSign, type) {
      if (!this.ifOccupation) return
      const printList = {
        reportType: CodeEnum.REPORT_TYPE_30.key,
        api: '/npe/getBhkInquiryPrint-1',
        dataList: [{ uid: 1, name: '', chinesename: '', params: { rid: bhkId, peType: CodeEnum.PE_PROFESSIONAL.key, type: type, reportType: CodeEnum.REPORT_TYPE_30.key } }]
      }
      if (!ifSign) return this.$refs[this.frprint30] && this.$refs[this.frprint30].showpreview(printList)
      // 签名
      this.$refs[this.frprint30] && this.$refs[this.frprint30].exportpdf(printList, 1)
    },
    // 放射打印
    radiationDy(bhkId, ifSign, type) {
      if (!this.ifRadiation) return
      const printList = {
        reportType: CodeEnum.REPORT_TYPE_31.key,
        api: '/npe/getBhkInquiryPrint-1',
        dataList: [{ uid: 1, name: '', chinesename: '', params: { rid: bhkId, peType: CodeEnum.PE_RADIATION.key, type: type, reportType: CodeEnum.REPORT_TYPE_31.key } }]
      }
      if (!ifSign) return this.$refs[this.frprint30] && this.$refs[this.frprint30].showpreview(printList)
      // 签名
      this.$refs[this.frprint30] && this.$refs[this.frprint30].exportpdf(printList, 1)
    },
    // 获取pfd路径-并上传
    getPdfFile(val) {
      const filePath = val?.list[0]?.filepath || ''
      if (!filePath) return
      const params = {
        bhkRid: val?.list[0]?.params?.rid,
        formType: val?.list[0]?.params?.type,
        consultationorFormPath: filePath
      }
      // 保存pdf
      Tool.savePdfFile(this, params, val)
    },
    // tab关闭
    eventExit(uid) {
      // 如果没有修改内容，可以直接关闭tab
      if (!this.editing || !this.show) return this.$msSystem.windowTop()['tabsRemove'](uid)
      // tab关闭确认对话框
      Tool.tabCloseMessageBox(this, uid)
    },
    // 搜索
    searchBhkId(bhkId, obj) {
      this.moniType = obj?.moniType
      this.crptId = obj?.crptId
      // 搜索
      Tool.searchBhkId(this, bhkId)
    },
    // 剂量监测单位
    eventSimpleCodeMeterChange() {
      const res = this.$refs.meterCodeRef && this.$refs.meterCodeRef.getSimpleCode()
      this.msForm.emitchkunit = (res && res.codeName) || ''
      this.msForm.emitchkunitCode = (res && res.codeNo) || ''
    },
    // 知识培训单位
    eventSimpleCodeKnowledgeChange() {
      const res = this.$refs.knowledgeCodeRef && this.$refs.knowledgeCodeRef.getSimpleCode()
      this.msForm.trainunit = (res && res.codeName) || ''
      this.msForm.trainunitCode = (res && res.codeNo) || ''
    },
    // 防护用品佩戴情况
    eventSimpleCodeWearChange() {
      const res = this.$refs.protectiveWearCodeRef && this.$refs.protectiveWearCodeRef.getSimpleCode()
      this.msForm.wearCodeName = (res && res.codeName) || ''
      this.msForm.wearCode = (res && res.codeNo) || ''
    },
    simpleCodeChangeWorkType(res) {
      this.msForm.workInfo.workType = res?.codeNo || ''
      this.msForm.workInfo.workTypeName = res?.codeName || ''
      this.msForm.workInfo.workOther = res?.otherValue || ''
      if (!this.msForm.workInfo.workType) return
      this.$refs['msForm'] && this.$refs['msForm'].clearValidate([`workInfo.workType`])
    },
    // 总工龄（年）要小于等于当前人员年龄
    workYear(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入总工龄（年）'))
      if (this.msForm.age !== undefined && this.msForm.age !== null && this.msForm.age !== '' && eval(value) > eval(this.msForm.age - 16)) return callback(new Error('当前劳动者开始工作年龄小于16周岁，请核实总工龄是否正确1'))
      // 使用公共方法检查
      if (this.msForm.age && this.msForm.birthday && this.msForm.workMonth !== undefined) {
        const isValid = this.checkWorkStartAge16(this.msForm.birthday, value, this.msForm.workMonth)
        if (!isValid) {
          return callback(new Error('当前劳动者开始工作年龄小于16周岁，请核实总工龄是否正确'))
        }
      }
      return callback()
    },
    // 总工龄（月）要小于等于11
    workMonth(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入总工龄（月）'))
      if (eval(value) > 11) return callback(new Error('总工龄（月）要小于等于11'))
      // 使用公共方法检查
      if (this.msForm.age && this.msForm.birthday && this.msForm.workYear !== undefined) {
        const isValid = this.checkWorkStartAge16(this.msForm.birthday, this.msForm.workYear, value)
        if (!isValid) {
          return callback(new Error('当前劳动者开始工作年龄小于16周岁，请核实总工龄是否正确'))
        }
      }
      return callback()
    },
    // 公共方法：检查开始工作是否满16周岁
    checkWorkStartAge16(birthday, workYears, workMonths) {
      if (!birthday) return true // 没有生日信息，跳过检查

      const birthDate = new Date(birthday.replace(/-/g, '/'))
      if (isNaN(birthDate.getTime())) return true // 无效日期，跳过检查

      // 16周岁生日
      const sixteenthBirthday = new Date(birthDate)
      sixteenthBirthday.setFullYear(birthDate.getFullYear() + 16)

      // 开始工作日期
      const today = new Date()
      const totalMonths = (parseInt(workYears) || 0) * 12 + (parseInt(workMonths) || 0)

      const workStartDate = new Date(today)
      workStartDate.setMonth(today.getMonth() - totalMonths)

      // 比较日期（忽略时间部分）
      return workStartDate >= sixteenthBirthday
    },
    // 接害工龄（年）要小于等于当前人员年龄
    // 接害工龄（年）要小于等于总工龄（年）
    touchBadWorkYear(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入接害工龄（年）'))
      if (this.msForm.age !== undefined && this.msForm.age !== null && this.msForm.age !== '' && eval(value) > eval(this.msForm.age - 16)) return callback(new Error('当前劳动者接害工龄小于16周岁，请核实接害工龄是否正确'))
      // 使用公共方法检查接害工龄
      if (this.msForm.age && this.msForm.birthday && this.msForm.touchBadWorkMonth !== undefined) {
        const isValid = this.checkWorkStartAge16(this.msForm.birthday, value, this.msForm.touchBadWorkMonth)
        if (!isValid) {
          return callback(new Error('当前劳动者接害工龄小于16周岁，请核实接害工龄是否正确'))
        }
      }
      if (this.msForm.workYear !== undefined && this.msForm.workYear !== null && this.msForm.workYear !== '' && eval(value) > eval(this.msForm.workYear)) return callback(new Error('接害工龄（年）要小于等于总工龄（年）'))
      return callback()
    },
    // 接害工龄（月）要小于等于11
    // 接害工龄（年）等于总工龄（年）时，接害工龄（月）要小于等于总工龄（月）
    touchBadWorkMonth(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入接害工龄（月）'))
      if (eval(value) > 11) return callback(new Error('接害工龄（月）要小于等于11'))
      if (this.msForm.touchBadWorkYear === undefined || this.msForm.touchBadWorkYear === null || this.msForm.touchBadWorkYear === '') return callback()
      if (this.msForm.workYear === undefined || this.msForm.workYear === null || this.msForm.workYear === '') return callback()
      if (this.msForm.workMonth === undefined || this.msForm.workMonth === null || this.msForm.workMonth === '') return callback()
      // 使用公共方法检查接害工龄
      if (this.msForm.age && this.msForm.birthday && this.msForm.touchBadWorkYear !== undefined) {
        const isValid = this.checkWorkStartAge16(this.msForm.birthday, this.msForm.touchBadWorkYear, value)
        if (!isValid) {
          return callback(new Error('当前劳动者接害工龄小于16周岁，请核实接害工龄是否正确'))
        }
      }

      if (eval(this.msForm.touchBadWorkYear) === eval(this.msForm.workYear) && eval(value) > eval(this.msForm.workMonth)) return callback(new Error('接害工龄（月）要小于等于总工龄（月）'))
      return callback()
    },
    // 工作时数（日）要小于等于30
    // 工作时数（日）要小于等于7
    emitprfhstListPrfwrkday(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入工作时数（日）'))
      if (this.msForm.emitprfhstList[rule.index].prfwrkdayunit === 1 && eval(value) > 30) return callback(new Error('工作时数（日）要小于等于30'))
      else if (this.msForm.emitprfhstList[rule.index].prfwrkdayunit !== 1 && eval(value) > 7) return callback(new Error('工作时数（日）要小于等于7'))
      return callback()
    },
    // （每日）工作时数
    emitprfhstListPrfwrknum(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入（每日）工作时数'))
      if (this.msForm.emitprfhstList[rule.index].prfwrknumunit === 1 && eval(value) > 1440) return callback(new Error('（每日）工作时数要小于等于1440'))
      else if (this.msForm.emitprfhstList[rule.index].prfwrknumunit !== 1 && eval(value) > 24) return callback(new Error('（每日）工作时数要小于等于24'))
      return callback()
    },
    // 累计受照剂量（日）要小于等于30
    emitprfhstListPrfshnvlumonth(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入累计受照剂量（日）'))
      if (eval(value) > 30) return callback(new Error('累计受照剂量（日）要小于等于30'))
      return callback()
    },
    // （每日）累计受照剂量
    emitprfhstListPrfshnvluday(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入（每日）累计受照剂量'))
      if (this.msForm.emitprfhstList[rule.index].prfshnvludayunit === 1 && eval(value) > 24) return callback(new Error('（每日）累计受照剂量要小于等于24'))
      else if (this.msForm.emitprfhstList[rule.index].prfshnvludayunit !== 1 && eval(value) > 1440) return callback(new Error('（每日）累计受照剂量要小于等于1440'))
      return callback()
    },
    // 吸烟量 (支/天)要小于等于100
    exmitmsmkwinSmkdayble(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入吸烟量 (支/天)'))
      if (eval(value) > 100) return callback(new Error('吸烟量 (支/天)要小于100'))
      return callback()
    },
    // 烟龄要小于等于当前人员年龄
    exmitmsmkwinSmkyerqty(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入烟龄'))
      if (this.msForm.age !== undefined && this.msForm.age !== null && this.msForm.age !== '' && eval(value) > eval(this.msForm.age)) return callback(new Error('吸烟史不能大于当前人员年龄'))
      return callback()
    },
    // 烟龄要小于等于当前人员年龄
    exmitmsmkwinSmkmonth(rule, value, callback) {
      const mounth = this.msForm.birthday && this.msForm.birthday.split('-')[1]
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入烟龄（月）'))
      if (eval(value) > 11) return callback(new Error('烟龄（月）要小于等于11'))
      if (this.msForm.age && eval(this.msForm.exmitmsmkwin.smkyerqty) === eval(this.msForm.age) && ~~mounth < eval(value)) return callback(new Error('吸烟史不能大于当前人员年龄'))
      return callback()
    },
    // 酒龄要小于等于当前人员年龄
    exmitmsmkwinWinyerqty(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入酒龄'))
      if (this.msForm.age !== undefined && this.msForm.age !== null && this.msForm.age !== '' && eval(value) > eval(this.msForm.age)) return callback(new Error('饮酒史不能大于当前人员年龄'))
      return callback()
    },
    // 初潮年龄要小于等于当前人员年龄
    exmitmwomenMnrage(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入初潮年龄'))
      if (this.msForm.age !== undefined && this.msForm.age !== null && this.msForm.age !== '' && eval(value) > eval(this.msForm.age)) return callback(new Error('初潮年龄要小于等于当前人员年龄'))
      return callback()
    },
    // 经期要小于等于31
    exmitmwomenMns(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入经期'))
      if (eval(value) > 31) return callback(new Error('经期要小于等于31'))
      return callback()
    },
    // 周期要小于等于365
    exmitmwomenCyc(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入周期'))
      if (eval(value) > 365) return callback(new Error('周期要小于等于365'))
      return callback()
    },
    // 停经年龄要小于等于当前人员年龄
    exmitmwomenMnlage(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入停经年龄'))
      if (this.msForm.age !== undefined && this.msForm.age !== null && this.msForm.age !== '' && eval(value) > eval(this.msForm.age)) return callback(new Error('停经年龄要小于等于当前人员年龄'))
      return callback()
    },
    // 怀孕次数需要大于等于活产、早产、死产、自然流产、畸形胎、多胎、异位妊娠次数之和
    exmitmwomenPregnantqty(rule, value, callback) {
      if (rule.required && (value === undefined || value === null || value === '')) return callback(new Error('请输入怀孕次数'))
      const sum = eval(this.msForm.exmitmwomen.livebirthsqty || 0) + eval(this.msForm.exmitmwomen.slnkqty || 0) + eval(this.msForm.exmitmwomen.stlqty || 0) + eval(this.msForm.exmitmwomen.abrqty || 0) + eval(this.msForm.exmitmwomen.trsqty || 0) + eval(this.msForm.exmitmwomen.multifetalqty || 0) + eval(this.msForm.exmitmwomen.ectopicqty || 0)
      if (sum === 0 || (value && eval(value) >= sum)) return callback()
      return callback(new Error('怀孕次数需要大于等于活产、早产、死产、自然流产、畸形胎、多胎、异位妊娠次数之和'))
    },
    // 总工龄（年）改变事件
    workYearChange() {
      this.$nextTick(() => {
        if (this.msForm.touchBadWorkYear !== undefined && this.msForm.touchBadWorkYear !== null && this.msForm.touchBadWorkYear !== '') {
          this.$refs['msForm'] && this.$refs['msForm'].validateField('touchBadWorkYear')
        }
        if (this.msForm.touchBadWorkMonth !== undefined && this.msForm.touchBadWorkMonth !== null && this.msForm.touchBadWorkMonth !== '') {
          this.$refs['msForm'] && this.$refs['msForm'].validateField('touchBadWorkMonth')
        }
      })
    },
    // 总工龄（月）改变事件
    workMonthChange() {
      this.$nextTick(() => {
        if (this.msForm.touchBadWorkMonth !== undefined && this.msForm.touchBadWorkMonth !== null && this.msForm.touchBadWorkMonth !== '') {
          this.$refs['msForm'] && this.$refs['msForm'].validateField('touchBadWorkMonth')
        }
      })
    },
    // 接害工龄（年）改变事件
    touchBadWorkYearChange() {
      this.$nextTick(() => {
        if (this.msForm.touchBadWorkMonth !== undefined && this.msForm.touchBadWorkMonth !== null && this.msForm.touchBadWorkMonth !== '') {
          this.$refs['msForm'] && this.$refs['msForm'].validateField('touchBadWorkMonth')
        }
      })
    },
    // 怀孕次数改变事件
    exmitmwomenPregnantqtyChange() {
      if (this.msForm.exmitmwomen.pregnantqty !== undefined && this.msForm.exmitmwomen.pregnantqty !== null && this.msForm.exmitmwomen.pregnantqty !== '' && eval(this.msForm.exmitmwomen.pregnantqty) !== 0) return
      this.msForm.exmitmwomen.livebirthsqty = this.msForm.exmitmwomen.pregnantqty === '' ? '' : 0
      this.msForm.exmitmwomen.slnkqty = this.msForm.exmitmwomen.pregnantqty === '' ? '' : 0
      this.msForm.exmitmwomen.stlqty = this.msForm.exmitmwomen.pregnantqty === '' ? '' : 0
      this.msForm.exmitmwomen.abrqty = this.msForm.exmitmwomen.pregnantqty === '' ? '' : 0
      this.msForm.exmitmwomen.trsqty = this.msForm.exmitmwomen.pregnantqty === '' ? '' : 0
      this.msForm.exmitmwomen.multifetalqty = this.msForm.exmitmwomen.pregnantqty === '' ? '' : 0
      this.msForm.exmitmwomen.ectopicqty = this.msForm.exmitmwomen.pregnantqty === '' ? '' : 0
    },
    // 触发怀孕次数校验的事件
    exmitmwomenPregnantqtyEvent() {
      this.$nextTick(() => this.$refs['msForm'] && this.$refs['msForm'].validateField('exmitmwomen.pregnantqty'))
    },
    // 提醒高度监听
    inquiryIndexWakeListCallback(offsetWidth, offsetHeight) {
      this.inquiryIndexWakeListOffsetHeight = offsetHeight
    },
    // 隐藏主体内容
    hideShow() {
      this.$emit('eventLayoutActionListDisabled', [
        { index: 1, disabled: true },
        { index: 2, disabled: true },
        { index: 3, disabled: true },
        { index: 4, disabled: true },
        { index: 5, disabled: true },
        { index: 6, disabled: true },
        { index: 7, disabled: true },
        { index: 8, disabled: true },
        { index: 9, disabled: true },
        { index: 10, disabled: true },
        { index: 11, disabled: true },
        { index: 12, disabled: true },
        { index: 13, disabled: true }
      ])
      this.editing = false
      this.show = false
      this.bhkId = undefined
      this.ifWomen = false
      this.ifTransfer = false
      this.ifOccupation = false
      this.ifRadiation = false
      this.ifExve = false
      this.ifHistory = false
      this.workInfoList.splice(0, this.workInfoList.length)
      this.msForm.workInfo.nowOrgName = ''
      this.msForm.workInfo.nowWorkType = ''
      this.msForm.workInfo.nowWorkOther = ''
      this.msForm.workInfo.orgName = ''
      this.msForm.workInfo.workType = ''
      this.msForm.workInfo.workOther = ''
      this.msForm.workInfo.workTypeName = ''
      this.msForm.workInfo.workNum = ''
      this.msForm.workInfo.badrsnList.splice(0, this.msForm.workInfo.badrsnList.length)
      this.msForm.workInfo.badrsn = ''
      this.msForm.workInfo.hazards = ''
      this.msForm.workInfo.workStateName = ''
      this.$refs['badrsnRef'] && this.$refs['badrsnRef'].setEchoCheckDataCodeList([])
      this.symptomList.splice(0, this.symptomList.length)
      this.initMd5 = ''
      this.msForm.wakeInfoList.splice(0, this.msForm.wakeInfoList.length)
      this.msForm.exmTime = ''
      this.wakeInfoList = this.msForm.wakeInfoList
      this.msForm.personName = ''
      this.msForm.birthday = ''
      this.$refs['sexRef'] && this.$refs['sexRef'].setEchoCodeNo()
      this.msForm.age = ''
      this.msForm.workCrptName = ''
      this.msForm.perCrptName = ''
      // 清除主体内容事件
      this.eventClear()
    },
    // 清除主体内容事件
    eventClear() {
      this.$refs['msForm'] && this.$refs['msForm'].resetFields()
      this.ifMarried = false
      // 基本信息
      this.msForm.mobileTel = ''
      this.msForm.startTouchBadDate = undefined
      this.msForm.workYear = ''
      this.msForm.workMonth = ''
      this.msForm.touchBadWorkYear = ''
      this.msForm.touchBadWorkMonth = ''
      this.msForm.maritalStatus = ''
      this.$refs['maritalStatusRef'] && this.$refs['maritalStatusRef'].setEchoCodeNo()
      this.msForm.birthZoneCode = ''
      this.$refs['cascaderAreaRef'] && this.$refs['cascaderAreaRef'].clear()
      this.msForm.degreeEdu = ''
      this.$refs['degreeEduRef'] && this.$refs['degreeEduRef'].setEchoCodeNo()
      this.msForm.position = ''
      this.msForm.wearCode = ''
      this.msForm.wearCodeName = ''
      this.msForm.emitchkunit = ''
      this.msForm.trainunit = ''
      this.msForm.emitchkunitCode = ''
      this.msForm.trainunitCode = ''
      this.$refs['protectiveWearCodeRef'] && this.$refs['protectiveWearCodeRef'].setEchoCodeNo()
      this.$refs['meterCodeRef'] && this.$refs['meterCodeRef'].setEchoCodeNo()
      this.$refs['knowledgeCodeRef'] && this.$refs['knowledgeCodeRef'].setEchoCodeNo()
      // 职业史
      Tool.initPrfhst(this)
      // 放射职业史
      Tool.initEmitprfhst(this)
      // 既往病史
      Tool.initExmhst(this)
      // 职业病史
      Tool.initExmhstJob(this)
      // 症状/自觉症状
      this.msForm.ptnsymrcdList.splice(0, this.msForm.ptnsymrcdList.length)
      this.msForm.symptomNames = ''
      // 婚姻史
      Tool.initMarriage(this)
      // 烟酒史
      this.msForm.exmitmsmkwin.smksta = ''
      this.msForm.exmitmsmkwin.smkdayble = ''
      this.msForm.exmitmsmkwin.smkyerqty = ''
      this.msForm.exmitmsmkwin.smkmonth = ''
      this.msForm.exmitmsmkwin.winsta = ''
      this.msForm.exmitmsmkwin.windaymlx = ''
      this.msForm.exmitmsmkwin.winyerqty = ''
      // 月经史
      this.msForm.exmitmwomen.mnrage = ''
      this.msForm.exmitmwomen.mns = ''
      this.msForm.exmitmwomen.cyc = ''
      this.msForm.exmitmwomen.mnlage = ''
      this.msForm.exmitmwomen.ifMns = false
      // 生育史
      this.msForm.exmitmwomen.chldqty = ''
      this.msForm.exmitmwomen.abrqty = ''
      this.msForm.exmitmwomen.slnkqty = ''
      this.msForm.exmitmwomen.stlqty = ''
      this.msForm.exmitmwomen.afqty = ''
      this.msForm.exmitmwomen.pregnantqty = ''
      this.msForm.exmitmwomen.livebirthsqty = ''
      this.msForm.exmitmwomen.trsqty = ''
      this.msForm.exmitmwomen.multifetalqty = ''
      this.msForm.exmitmwomen.ectopicqty = ''
      this.msForm.exmitmwomen.infertility = ''
      this.msForm.exmitmwomen.chldhlth = ''
      this.msForm.exmitmwomen.exmitmwomenchlList.splice(0, this.msForm.exmitmwomen.exmitmwomenchlList.length)
      // 家族史
      this.msForm.jzs = '无特殊情况'
      // 其他
      this.msForm.oth = '无特殊情况'

      this.msForm.personHistory = '无特殊情况'
      // 清除整个表单校验
      this.$nextTick(() => this.$refs['msForm'] && this.$refs['msForm'].clearValidate())
    },
    // 获取职业/放射问诊详情成功00，赋值
    exmitmblasSuccess00Set(exmitmblas) {
      try {
        this.$refs['msForm'] && this.$refs['msForm'].resetFields()
      } catch (error) {}
      this.ifWomen = exmitmblas.sex === CodeEnum.CODE_SEX_WOMAN.key
      this.ifMarried = exmitmblas.maritalStatus === undefined || exmitmblas.maritalStatus === null || exmitmblas.maritalStatus === '' ? false : exmitmblas.maritalStatus !== CodeEnum.CODE_TYPE_UNMARRIED.key && exmitmblas.maritalStatus !== CodeEnum.CODE_TYPE_UNSPECIFIED.key
      this.ifTransfer = exmitmblas.ifTransfer
      this.ifOccupation = exmitmblas.ifOccupation
      this.ifRadiation = exmitmblas.ifRadiation
      this.$emit('eventLayoutActionListDisabled', [
        { index: 1, disabled: exmitmblas.ifExve },
        { index: 2, disabled: !exmitmblas.ifExve },
        { index: 3, disabled: exmitmblas.ifExve },
        { index: 4, disabled: exmitmblas.ifExve || !exmitmblas.ifHistory },
        { index: 5, disabled: !exmitmblas.ifExve },
        { index: 6, disabled: false },
        { index: 7, disabled: false },
        { index: 8, disabled: !exmitmblas.ifHisExmitmblas },
        { index: 9, disabled: !exmitmblas.ifExamRecord },
        { index: 10, disabled: false },
        { index: 11, disabled: false },
        { index: 12, disabled: false },
        { index: 13, disabled: exmitmblas.ifExve }
      ])
      this.$emit('update:isShowTabOne', exmitmblas.ifHisExmitmblas)
      this.$emit('update:isShowTabTwo', exmitmblas.ifExamRecord)
      this.ifExve = exmitmblas.ifExve
      this.ifHistory = exmitmblas.ifHistory
      // 健康监护标准问诊提醒
      this.msForm.wakeInfoList.splice(0, this.msForm.wakeInfoList.length)
      for (let i = 0, length = exmitmblas.wakeInfoList.length; i < length; i++) {
        this.msForm.wakeInfoList.push(exmitmblas.wakeInfoList[i])
      }
      this.wakeInfoList = this.msForm.wakeInfoList
      this.ifTermShow = true
      this.msForm.wakeInfoList = this.wakeInfoList.filter((item, index) => {
        return index == 0
      })
      // 基本信息
      this.msForm.exmTime = this.$msSystem.formatDate(exmitmblas?.exmTime || new Date(), 'YYYY-MM-DD HH:mm:ss')
      this.msForm.personName = exmitmblas.personName || ''
      this.msForm.birthday = exmitmblas.birthday ? this.$msSystem.formatDate(exmitmblas.birthday, 'YYYY-MM-DD') : ''
      this.$refs['sexRef'] && this.$refs['sexRef'].setEchoCodeNo()
      this.$nextTick(() => this.$refs['sexRef'] && this.$refs['sexRef'].setEchoCodeNo(exmitmblas.sex))
      this.msForm.age = exmitmblas.age || ''
      this.msForm.workCrptName = exmitmblas.workCrptName || ''
      this.msForm.perCrptName = exmitmblas.perCrptName || ''
      this.msForm.mobileTel = this.$msSm.sm4JsDecrypt(exmitmblas.mobileTel) || ''
      this.msForm.startTouchBadDate = exmitmblas.startTouchBadDate ? this.$msSystem.formatDate(exmitmblas.startTouchBadDate, 'YYYY-MM-DD') : undefined
      this.msForm.workYear = exmitmblas.workYear
      this.msForm.workMonth = exmitmblas.workMonth
      this.msForm.joinWorkDate = exmitmblas.joinWorkDate ? this.$msSystem.formatDate(exmitmblas.joinWorkDate, 'YYYY-MM-DD') : ''
      this.msForm.touchBadWorkYear = exmitmblas.touchBadWorkYear
      this.msForm.touchBadWorkMonth = exmitmblas.touchBadWorkMonth
      this.msForm.maritalStatus = exmitmblas.maritalStatus || ''
      this.$refs['maritalStatusRef'] && this.$refs['maritalStatusRef'].setEchoCodeNo()
      this.$nextTick(() => this.$refs['maritalStatusRef'] && this.$refs['maritalStatusRef'].setEchoCodeNo(exmitmblas.maritalStatus))
      this.$refs['cascaderAreaRef'] && this.$refs['cascaderAreaRef'].clear()
      this.$nextTick(() => {
        this.msForm.birthZoneCode = exmitmblas.birthZoneCode || ''
        if (exmitmblas.birthZoneCode === undefined || exmitmblas.birthZoneCode === null || exmitmblas.birthZoneCode === '') {
          this.$refs['cascaderAreaRef'] && this.$refs['cascaderAreaRef'].initSearch()
        } else {
          this.$refs['cascaderAreaRef'] && this.$refs['cascaderAreaRef'].initSearch(exmitmblas.birthZoneCode)
        }
      })
      this.msForm.degreeEdu = exmitmblas.degreeEdu || ''
      this.$refs['degreeEduRef'] && this.$refs['degreeEduRef'].setEchoCodeNo()
      this.$nextTick(() => this.$refs['degreeEduRef'] && this.$refs['degreeEduRef'].setEchoCodeNo(exmitmblas.degreeEdu))
      this.msForm.position = exmitmblas.position || ''
      this.msForm.wearCode = exmitmblas.wearCode || ''
      this.msForm.wearCodeName = exmitmblas.wearCodeName || ''
      this.$refs['protectiveWearCodeRef'] && this.$refs['protectiveWearCodeRef'].setEchoCodeNo()
      this.msForm.emitchkunit = exmitmblas.emitchkunit || ''
      this.msForm.trainunit = exmitmblas.trainunit || ''
      this.msForm.emitchkunitCode = exmitmblas.emitchkunitCode || ''
      this.msForm.trainunitCode = exmitmblas.trainunitCode || ''
      // 剂量监测单位、知识培训单位、防护用品佩戴情况
      this.$nextTick(() => {
        this.$refs['protectiveWearCodeRef'] && this.$refs['protectiveWearCodeRef'].setEchoCodeNo(this.msForm.wearCode)
        this.$refs['meterCodeRef'] && this.$refs['meterCodeRef'].setEchoCodeNo(this.msForm.emitchkunitCode)
        this.$refs['knowledgeCodeRef'] && this.$refs['knowledgeCodeRef'].setEchoCodeNo(this.msForm.trainunitCode)
      })
      // 岗位信息
      this.workInfoList.splice(0, this.workInfoList.length)
      for (let i = 0, length = exmitmblas.workInfoList.length; i < length; i++) {
        this.workInfoList.push(exmitmblas.workInfoList[i])
      }
      // 清除岗位数据
      this.msForm.workInfo.nowOrgName = ''
      this.msForm.workInfo.nowWorkType = ''
      this.msForm.workInfo.nowWorkOther = ''
      this.msForm.workInfo.orgName = ''
      this.msForm.workInfo.workType = ''
      this.msForm.workInfo.workOther = ''
      this.msForm.workInfo.workTypeName = ''
      this.msForm.workInfo.workNum = ''
      this.msForm.workInfo.hazards = ''
      this.msForm.workInfo.workStateName = ''
      // 岗位信息
      if (!this.ifTransfer) {
        this.msForm.workInfo.nowOrgName = this.workInfoList[0].orgName || ''
        this.msForm.workInfo.nowWorkType = this.workInfoList[0].workType || ''
        this.msForm.workInfo.nowWorkOther = this.workInfoList[0].workOther || ''
        this.msForm.workInfo.orgName = this.workInfoList[0].orgName || ''
        this.msForm.workInfo.workType = this.workInfoList[0].workType || ''
        this.msForm.workInfo.workOther = this.workInfoList[0].workOther || ''
        this.msForm.workInfo.workTypeName = this.workInfoList[0].workTypeName || ''
        if (this.msForm.workInfo.workTypeName === '') {
          this.msForm.workInfo.workType = ''
          this.msForm.workInfo.workOther = ''
        }
        this.msForm.workInfo.workNum = this.workInfoList[0].workNum || ''
        this.msForm.workInfo.workStateName = Tools.workStateValue(this.workInfoList[0].workState) || ''
        this.msForm.workInfo.badrsnList.splice(0, this.msForm.workInfo.badrsnList.length)
        const workInfoBadrsnList = []
        // 职业
        for (let i = 0, length = this.workInfoList.length; i < length; i++) {
          if (this.workInfoList[i].peType !== CodeEnum.PE_PROFESSIONAL.key) continue
          for (let j = 0, jLength = this.workInfoList[i].badrsnList.length; j < jLength; j++) {
            this.msForm.workInfo.badrsnList.push(this.workInfoList[i].badrsnList[j].hazards)
            workInfoBadrsnList.push(this.workInfoList[i].badrsnList[j])
          }
          this.msForm.workInfo.hazards = this.workInfoList[i].expoHazards || ''
          break
        }
        // 放射
        for (let i = 0, length = this.workInfoList.length; i < length; i++) {
          if (this.workInfoList[i].peType !== CodeEnum.PE_RADIATION.key) continue
          for (let j = 0, jLength = this.workInfoList[i].badrsnList.length; j < jLength; j++) {
            this.msForm.workInfo.badrsnList.push(this.workInfoList[i].badrsnList[j].hazards)
            workInfoBadrsnList.push(this.workInfoList[i].badrsnList[j])
          }
          const expoRaHazards = this.workInfoList[i].expoRaHazards || ''
          if (expoRaHazards === '') break
          this.msForm.workInfo.hazards = this.msForm.workInfo.hazards === '' ? expoRaHazards : this.msForm.workInfo.hazards + ',' + expoRaHazards
          break
        }
        this.msForm.workInfo.badrsn = workInfoBadrsnList.map(item => item['badrsnName']).join('、')
        this.$nextTick(() => {
          const ifActive = this.moniType != CodeEnum.MON_INITIATIVE.key ? false : true
          // 工种
          this.$refs['workTypeRadioRef'] && this.$refs['workTypeRadioRef'].setActiveMonCodeList(ifActive, this.crptId, this.msForm.workInfo.workType, this.msForm.workInfo.workOther)
          if (!ifActive) {
            this.$refs['workTypeRadioRef'] && this.$refs['workTypeRadioRef'].setEchoCodeNo(this.msForm.workInfo.workType, this.msForm.workInfo.workOther)
          }
          this.$refs['badrsnRef'] && this.$refs['badrsnRef'].setEchoCheckDataCodeList(this.msForm.workInfo.badrsnList)
        })
      } else {
        // 离岗时部门、工号、工种
        for (let i = 0, length = this.workInfoList.length; i < length; i++) {
          if (this.workInfoList[i].workState !== CodeEnum.WORK_LEAVE.key) continue
          this.msForm.workInfo.nowOrgName = this.workInfoList[i].orgName || ''
          this.msForm.workInfo.nowWorkType = this.workInfoList[i].workType || ''
          this.msForm.workInfo.nowWorkOther = this.workInfoList[i].workOther || ''
          this.msForm.workInfo.orgName = this.workInfoList[i].orgName || ''
          this.msForm.workInfo.workType = this.workInfoList[i].workType || ''
          this.msForm.workInfo.workOther = this.workInfoList[i].workOther || ''
          this.msForm.workInfo.workTypeName = this.workInfoList[i].workTypeName || ''
          if (this.msForm.workInfo.workTypeName === '') {
            this.msForm.workInfo.workType = ''
            this.msForm.workInfo.workOther = ''
          }
          this.msForm.workInfo.workNum = this.workInfoList[i].workNum || ''
          this.msForm.workInfo.workStateName = Tools.workStateValue(this.workInfoList[i].workState) || ''
          break
        }
        // 在岗期间部门、工号、工种
        for (let i = 0, length = this.workInfoList.length; i < length; i++) {
          if (this.workInfoList[i].workState !== CodeEnum.WORK_DURING.key) continue
          if (this.msForm.workInfo.nowOrgName === '') this.msForm.workInfo.nowOrgName = this.workInfoList[i].orgName || ''
          if (this.msForm.workInfo.nowWorkType === '') this.msForm.workInfo.nowWorkType = this.workInfoList[i].workType || ''
          if (this.msForm.workInfo.nowWorkOther === '') this.msForm.workInfo.nowWorkOther = this.workInfoList[i].workOther || ''
          const orgName = this.workInfoList[i].orgName || ''
          const workType = this.workInfoList[i].workType || ''
          const workOther = this.workInfoList[i].workOther || ''
          const workTypeName = this.workInfoList[i].workTypeName || ''
          const workNum = this.workInfoList[i].workNum || ''
          const workStateName = Tools.workStateValue(this.workInfoList[i].workState) || ''
          if (orgName !== '' && this.msForm.workInfo.orgName.indexOf(orgName) === -1) {
            this.msForm.workInfo.orgName = this.msForm.workInfo.orgName === '' ? orgName : this.msForm.workInfo.orgName + '、' + orgName
          }
          if (workType !== '' && workTypeName !== '' && this.msForm.workInfo.workType.indexOf(workType) === -1) {
            this.msForm.workInfo.workType = this.msForm.workInfo.workType === '' ? workType : this.msForm.workInfo.workType + '、' + workType
            let newWorkTypeName = ''
            if (!this.msForm.workInfo.workTypeName) {
              newWorkTypeName = !workOther ? workTypeName : `${workTypeName}（${workOther}）`
            } else {
              newWorkTypeName = !workOther ? `${this.msForm.workInfo.workTypeName}、${workTypeName}` : `${this.msForm.workInfo.workTypeName}、${workTypeName}（${workOther}）`
            }
            this.msForm.workInfo.workTypeName = newWorkTypeName
            if (this.msForm.workInfo.workTypeName === '') {
              this.msForm.workInfo.workType = ''
              this.msForm.workInfo.workOther = ''
            }
          }
          if (workNum !== '' && this.msForm.workInfo.workNum.indexOf(workNum) === -1) {
            this.msForm.workInfo.workNum = this.msForm.workInfo.workNum === '' ? workNum : this.msForm.workInfo.workNum + '、' + workNum
          }
          if (workStateName !== '' && this.msForm.workInfo.workStateName.indexOf(workStateName) === -1) {
            this.msForm.workInfo.workStateName = this.msForm.workInfo.workStateName === '' ? workStateName : this.msForm.workInfo.workStateName + '、' + workStateName
          }
          break
        }
        // 上岗前部门、工号、工种
        for (let i = 0, length = this.workInfoList.length; i < length; i++) {
          if (this.workInfoList[i].workState !== CodeEnum.WORK_BEFORE.key) continue
          const orgName = this.workInfoList[i].orgName || ''
          const workType = this.workInfoList[i].workType || ''
          const workTypeName = this.workInfoList[i].workTypeName || ''
          const workOther = this.workInfoList[i].workOther || ''
          const workNum = this.workInfoList[i].workNum || ''
          const workStateName = Tools.workStateValue(this.workInfoList[i].workState) || ''
          if (orgName !== '' && this.msForm.workInfo.orgName.indexOf(orgName) === -1) {
            this.msForm.workInfo.orgName = this.msForm.workInfo.orgName === '' ? orgName : this.msForm.workInfo.orgName + '、' + orgName
          }
          if (workType !== '' && workTypeName !== '' && this.msForm.workInfo.workType.indexOf(workType) === -1) {
            this.msForm.workInfo.workType = this.msForm.workInfo.workType === '' ? workType : this.msForm.workInfo.workType + '、' + workType
            let newWorkTypeName = ''
            if (!this.msForm.workInfo.workTypeName) {
              newWorkTypeName = !workOther ? workTypeName : `${workTypeName}（${workOther}）`
            } else {
              newWorkTypeName = !workOther ? `${this.msForm.workInfo.workTypeName}、${workTypeName}` : `${this.msForm.workInfo.workTypeName}、${workTypeName}（${workOther}）`
            }
            this.msForm.workInfo.workTypeName = newWorkTypeName
            if (this.msForm.workInfo.workTypeName === '') {
              this.msForm.workInfo.workType = ''
              this.msForm.workInfo.workOther = ''
            }
          }
          if (workNum !== '' && this.msForm.workInfo.workNum.indexOf(workNum) === -1) {
            this.msForm.workInfo.workNum = this.msForm.workInfo.workNum === '' ? workNum : this.msForm.workInfo.workNum + '、' + workNum
          }
          if (workStateName !== '' && this.msForm.workInfo.workStateName.indexOf(workStateName) === -1) {
            this.msForm.workInfo.workStateName = this.msForm.workInfo.workStateName === '' ? workStateName : this.msForm.workInfo.workStateName + '、' + workStateName
          }
          break
        }
        // 危害因素类别
        this.msForm.workInfo.badrsnList.splice(0, this.msForm.workInfo.badrsnList.length)
        const workInfoBadrsnList = []
        let workLeaveHazards = ''
        let workDuringHazards = ''
        let workBeforeHazards = ''
        // 离岗时职业
        for (let i = 0, length = this.workInfoList.length; i < length; i++) {
          if (this.workInfoList[i].peType !== CodeEnum.PE_PROFESSIONAL.key) continue
          if (this.workInfoList[i].workState !== CodeEnum.WORK_LEAVE.key) continue
          for (let j = 0, jLength = this.workInfoList[i].badrsnList.length; j < jLength; j++) {
            this.msForm.workInfo.badrsnList.push(this.workInfoList[i].badrsnList[j].hazards)
            workInfoBadrsnList.push(this.workInfoList[i].badrsnList[j])
          }
          const expoHazards = this.workInfoList[i].expoHazards || ''
          if (expoHazards === '') break
          workLeaveHazards = '离岗时：' + expoHazards
          break
        }
        // 在岗期间职业
        for (let i = 0, length = this.workInfoList.length; i < length; i++) {
          if (this.workInfoList[i].peType !== CodeEnum.PE_PROFESSIONAL.key) continue
          if (this.workInfoList[i].workState !== CodeEnum.WORK_DURING.key) continue
          for (let j = 0, jLength = this.workInfoList[i].badrsnList.length; j < jLength; j++) {
            this.msForm.workInfo.badrsnList.push(this.workInfoList[i].badrsnList[j].hazards)
            workInfoBadrsnList.push(this.workInfoList[i].badrsnList[j])
          }
          const expoHazards = this.workInfoList[i].expoHazards || ''
          if (expoHazards === '') break
          workDuringHazards = '在岗期间：' + expoHazards
          break
        }
        // 上岗前职业
        for (let i = 0, length = this.workInfoList.length; i < length; i++) {
          if (this.workInfoList[i].peType !== CodeEnum.PE_PROFESSIONAL.key) continue
          if (this.workInfoList[i].workState !== CodeEnum.WORK_BEFORE.key) continue
          for (let j = 0, jLength = this.workInfoList[i].badrsnList.length; j < jLength; j++) {
            if (this.msForm.workInfo.badrsnList.indexOf(this.workInfoList[i].badrsnList[j].hazards) !== -1) continue
            this.msForm.workInfo.badrsnList.push(this.workInfoList[i].badrsnList[j].hazards)
            workInfoBadrsnList.push(this.workInfoList[i].badrsnList[j])
          }
          const expoHazards = this.workInfoList[i].expoHazards || ''
          if (expoHazards === '') break
          workBeforeHazards = '上岗前：' + expoHazards
          break
        }
        // 放射
        for (let i = 0, length = this.workInfoList.length; i < length; i++) {
          if (this.workInfoList[i].peType !== CodeEnum.PE_RADIATION.key) continue
          for (let j = 0, jLength = this.workInfoList[i].badrsnList.length; j < jLength; j++) {
            this.msForm.workInfo.badrsnList.push(this.workInfoList[i].badrsnList[j].hazards)
            workInfoBadrsnList.push(this.workInfoList[i].badrsnList[j])
          }
          const expoRaHazards = this.workInfoList[i].expoRaHazards || ''
          if (expoRaHazards === '') break
          if (this.workInfoList[i].workState === CodeEnum.WORK_LEAVE.key) {
            workLeaveHazards = workLeaveHazards === '' ? '离岗时：' + expoRaHazards : workLeaveHazards + '、' + expoRaHazards
          } else if (this.workInfoList[i].workState === CodeEnum.WORK_DURING.key) {
            workDuringHazards = workDuringHazards === '' ? '在岗期间：' + expoRaHazards : workDuringHazards + '、' + expoRaHazards
          } else if (this.workInfoList[i].workState === CodeEnum.WORK_BEFORE.key) {
            workBeforeHazards = workBeforeHazards === '' ? '上岗前：' + expoRaHazards : workBeforeHazards + '、' + expoRaHazards
          }
          break
        }
        this.msForm.workInfo.hazards = ''
        if (workLeaveHazards !== '') {
          this.msForm.workInfo.hazards = workLeaveHazards
        }
        if (workDuringHazards !== '') {
          this.msForm.workInfo.hazards = this.msForm.workInfo.hazards === '' ? workDuringHazards : this.msForm.workInfo.hazards + '；' + workDuringHazards
        }
        if (workBeforeHazards !== '') {
          this.msForm.workInfo.hazards = this.msForm.workInfo.hazards === '' ? workBeforeHazards : this.msForm.workInfo.hazards + '；' + workBeforeHazards
        }
        this.msForm.workInfo.badrsn = workInfoBadrsnList.map(item => item['badrsnName']).join('、')
        this.$nextTick(() => {
          this.$refs['badrsnRef'] && this.$refs['badrsnRef'].setEchoCheckDataCodeList(this.msForm.workInfo.badrsnList)
        })
      }
      // 获取职业/放射问诊详情成功00，赋值，业务数据
      this.exmitmblasSuccess00SetBusiness(exmitmblas)
      // 组件渲染之后
      this.$nextTick(() => {
        // 滚动条重置
        document.querySelector('.inquiry-inquiry-index-content-scroll') && document.querySelector('.inquiry-inquiry-index-content-scroll').scrollTo(0, 0)
        // 初始md5值，用来判断是否正在编辑中
        this.initMd5 = Tool.msFormMd5(this)
        // 清除整个表单校验
        this.$refs['msForm'] && this.$refs['msForm'].clearValidate()
        setTimeout(() => {
          this.isFsReComputed = false
          this.isZyReComputed = false
        })
      })
    },
    // 获取职业/放射问诊详情成功00，赋值，业务数据
    exmitmblasSuccess00SetBusiness(exmitmblas) {
      if (exmitmblas === undefined || exmitmblas === null) return
      // 接害工龄 开始接害日期
      this.msForm.touchBadWorkMonth = exmitmblas?.touchBadWorkMonth !== '' && exmitmblas?.touchBadWorkMonth !== undefined ? exmitmblas?.touchBadWorkMonth : ''
      this.msForm.touchBadWorkYear = exmitmblas?.touchBadWorkYear !== '' && exmitmblas?.touchBadWorkYear !== undefined ? exmitmblas?.touchBadWorkYear : ''
      this.msForm.startTouchBadDate = exmitmblas?.startTouchBadDate ? this.$msSystem.formatDate(exmitmblas.startTouchBadDate, 'YYYY-MM-DD') : ''
      // 职业史
      this.msForm.prfhstList.splice(0, this.msForm.prfhstList.length)
      if (exmitmblas.prfhstList !== undefined && exmitmblas.prfhstList !== null) {
        for (let i = 0, length = exmitmblas.prfhstList.length; i < length; i++) {
          Tool.supplePrfhst(this, exmitmblas.prfhstList[i])
          exmitmblas.prfhstList[i].workStartDate = exmitmblas.prfhstList[i].workStartDate ? this.$msSystem.formatDate(exmitmblas.prfhstList[i].workStartDate, 'YYYY-MM-DD') : undefined
          exmitmblas.prfhstList[i].workEndDate = exmitmblas.prfhstList[i].workEndDate ? this.$msSystem.formatDate(exmitmblas.prfhstList[i].workEndDate, 'YYYY-MM-DD') : undefined
          exmitmblas.prfhstList[i].fhcs = exmitmblas.prfhstList[i]?.fhcs || ''
          exmitmblas.prfhstList[i].workType = exmitmblas.prfhstList[i]?.workType || ''
          this.msForm.prfhstList.push(exmitmblas.prfhstList[i])
        }
        const prfhstList = JSON.parse(JSON.stringify(this.msForm.prfhstList))
        // 渲染组件
        this.$nextTick(() => {
          for (let i = 0, length = prfhstList.length; i < length; i++) {
            this.$refs[prfhstList[i].workTypeRef] && this.$refs[prfhstList[i].workTypeRef].setEchoCodeNo(prfhstList[i].workType, prfhstList[i].workOther)
            // this.$refs[prfhstList[i].expoHazardsRef] && this.$refs[prfhstList[i].expoHazardsRef].setMatchText(prfhstList[i].expoHazards)
            this.$refs[prfhstList[i].expoHazardsRef] && this.$refs[prfhstList[i].expoHazardsRef].setInput(prfhstList[i].expoHazards)
            this.$refs[prfhstList[i].fhcsRef] && this.$refs[prfhstList[i].fhcsRef].setInput(this.msForm.prfhstList[i].fhcs)
          }
        })
      }
      // 放射职业史
      this.msForm.emitprfhstList.splice(0, this.msForm.emitprfhstList.length)
      if (exmitmblas.emitprfhstList !== undefined && exmitmblas.emitprfhstList !== null) {
        for (let i = 0, length = exmitmblas.emitprfhstList.length; i < length; i++) {
          Tool.suppleEmitprfhst(this, exmitmblas.emitprfhstList[i])
          exmitmblas.emitprfhstList[i].workStartDate = exmitmblas.emitprfhstList[i].workStartDate ? this.$msSystem.formatDate(exmitmblas.emitprfhstList[i].workStartDate, 'YYYY-MM-DD') : undefined
          exmitmblas.emitprfhstList[i].workEndDate = exmitmblas.emitprfhstList[i].workEndDate ? this.$msSystem.formatDate(exmitmblas.emitprfhstList[i].workEndDate, 'YYYY-MM-DD') : undefined
          exmitmblas.emitprfhstList[i].prfshnvluday = (exmitmblas.emitprfhstList[i].prfshnvluday && new BigNumber(exmitmblas.emitprfhstList[i].prfshnvluday).toFormat()) || ''
          exmitmblas.emitprfhstList[i].prfshnvlumonth = (exmitmblas.emitprfhstList[i].prfshnvlumonth && new BigNumber(exmitmblas.emitprfhstList[i].prfshnvlumonth).toFormat()) || ''
          exmitmblas.emitprfhstList[i].prfwrkday = (exmitmblas.emitprfhstList[i].prfwrkday && new BigNumber(exmitmblas.emitprfhstList[i].prfwrkday).toFormat()) || ''
          exmitmblas.emitprfhstList[i].prfwrknum = (exmitmblas.emitprfhstList[i].prfwrknum && new BigNumber(exmitmblas.emitprfhstList[i].prfwrknum).toFormat()) || ''
          this.msForm.emitprfhstList.push(exmitmblas.emitprfhstList[i])
        }
        // 渲染组件
        this.$nextTick(() => {
          for (let i = 0, length = this.msForm.emitprfhstList.length; i < length; i++) {
            this.$refs[this.msForm.emitprfhstList[i].workTypeRef] && this.$refs[this.msForm.emitprfhstList[i].workTypeRef].setEchoCodeNo(this.msForm.emitprfhstList[i].workType, this.msForm.emitprfhstList[i].workOther)
            this.$refs[this.msForm.emitprfhstList[i].prfraysrtRef] && this.$refs[this.msForm.emitprfhstList[i].prfraysrtRef].setMatchText(this.msForm.emitprfhstList[i].prfraysrt)
            this.$refs[this.msForm.emitprfhstList[i].fhcsRef] && this.$refs[this.msForm.emitprfhstList[i].fhcsRef].setInput(this.msForm.emitprfhstList[i].fhcs)
          }
        })
      }
      // 既往病史
      this.msForm.exmhstList.splice(0, this.msForm.exmhstList.length)
      if (exmitmblas.exmhstList !== undefined && exmitmblas.exmhstList !== null) {
        for (let i = 0, length = exmitmblas.exmhstList.length; i < length; i++) {
          Tool.suppleExmhst(this, exmitmblas.exmhstList[i])
          exmitmblas.exmhstList[i].hstDate = exmitmblas.exmhstList[i].hstDate ? this.$msSystem.formatDate(exmitmblas.exmhstList[i].hstDate, 'YYYY-MM-DD') : undefined
          this.msForm.exmhstList.push(exmitmblas.exmhstList[i])
        }
        // 渲染组件
        this.$nextTick(() => {
          for (let i = 0, length = this.msForm.exmhstList.length; i < length; i++) {
            this.$refs[this.msForm.exmhstList[i].hstRef] && this.$refs[this.msForm.exmhstList[i].hstRef].setInput(this.msForm.exmhstList[i].hst)
            this.$refs[this.msForm.exmhstList[i].hstlpsRef] && this.$refs[this.msForm.exmhstList[i].hstlpsRef].setEchoCodeNo(this.msForm.exmhstList[i].hstlps)
          }
        })
      }
      // 职业病史
      this.msForm.exmhstJobList.splice(0, this.msForm.exmhstJobList.length)
      if (exmitmblas.exmhstJobList !== undefined && exmitmblas.exmhstJobList !== null) {
        for (let i = 0, length = exmitmblas.exmhstJobList.length; i < length; i++) {
          Tool.suppleExmhstJob(this, exmitmblas.exmhstJobList[i])
          exmitmblas.exmhstJobList[i].hstDate = exmitmblas.exmhstJobList[i].hstDate ? this.$msSystem.formatDate(exmitmblas.exmhstJobList[i].hstDate, 'YYYY-MM-DD') : undefined
          this.msForm.exmhstJobList.push(exmitmblas.exmhstJobList[i])
        }
        // 渲染组件
        this.$nextTick(() => {
          for (let i = 0, length = this.msForm.exmhstJobList.length; i < length; i++) {
            this.$refs[this.msForm.exmhstJobList[i].hstRef] && this.$refs[this.msForm.exmhstJobList[i].hstRef].setEcho(this.msForm.exmhstJobList[i].hst)
            this.$refs[this.msForm.exmhstJobList[i].hstlpsRef] && this.$refs[this.msForm.exmhstJobList[i].hstlpsRef].setEchoCodeNo(this.msForm.exmhstJobList[i].hstlps)
          }
        })
        //接触危害因素
        for (let i = 0, length = this.msForm.exmhstJobList.length; i < length; i++) {
          this.msForm.exmhstJobList[i].expoHazardsRef = 'expoHazardsRef_' + this.$msSystem.uuid()
        }
        // for (let i = 0, length = this.msForm.exmhstJobList.length; i < length; i++) {
        //   this.msForm.exmhstJobList[i].expoHazardsRef.setInput(this.msForm.exmhstJobList[i].expoHazards)
        // }
      }
      // 症状/自觉症状
      this.msForm.ptnsymrcdList.splice(0, this.msForm.ptnsymrcdList.length)
      const ptnsymrcdList = exmitmblas.ptnsymrcdList || []
      for (let i = 0, length = ptnsymrcdList.length; i < length; i++) {
        ptnsymrcdList[i].ptnsymtim = ptnsymrcdList[i].ptnsymtim ? this.$msSystem.formatDate(ptnsymrcdList[i].ptnsymtim, 'YYYY-MM-DD') : undefined
        this.msForm.ptnsymrcdList.push(ptnsymrcdList[i])
      }
      Tool.symptomNames(this)
      // 婚姻史
      this.$nextTick(() => {
        this.msForm.marriageList.splice(0, this.msForm.marriageList.length)
        if (exmitmblas.marriageList !== undefined && exmitmblas.marriageList !== null) {
          for (let i = 0, length = exmitmblas.marriageList.length; i < length; i++) {
            Tool.suppleMarriage(this, exmitmblas.marriageList[i])
            exmitmblas.marriageList[i].mardate = exmitmblas.marriageList[i].mardate ? this.$msSystem.formatDate(exmitmblas.marriageList[i].mardate, 'YYYY-MM-DD') : undefined
            this.msForm.marriageList.push(exmitmblas.marriageList[i])
          }
        }
      })
      // 烟酒史
      this.msForm.exmitmsmkwin.smksta = (exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.smksta) || 1
      this.$nextTick(() => {
        this.msForm.exmitmsmkwin.smkdayble = (exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.smkdayble) || ''
        this.msForm.exmitmsmkwin.smkyerqty = (exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.smkyerqty && new BigNumber(exmitmblas.exmitmsmkwin.smkyerqty).toFormat()) || ''
        this.msForm.exmitmsmkwin.smkmonth = (exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.smkmonth !== undefined && new BigNumber(exmitmblas.exmitmsmkwin.smkmonth).toFormat()) || ''
      })

      this.msForm.exmitmsmkwin.winsta = (exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.winsta) || 1
      this.msForm.exmitmsmkwin.windaymlx = (exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.windaymlx) || ''
      this.msForm.exmitmsmkwin.winyerqty = (exmitmblas.exmitmsmkwin && exmitmblas.exmitmsmkwin.winyerqty && new BigNumber(exmitmblas.exmitmsmkwin.winyerqty).toFormat()) || ''
      // 月经史
      this.msForm.exmitmwomen.mnrage = (exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.mnrage) || ''
      this.msForm.exmitmwomen.mns = (exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.mns) || ''
      this.msForm.exmitmwomen.cyc = (exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.cyc) || ''
      this.msForm.exmitmwomen.mnlage = (exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.mnlage) || ''
      this.msForm.exmitmwomen.ifMns = (exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.ifMns) || false
      // 生育史
      this.msForm.exmitmwomen.chldqty = exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.chldqty !== undefined && exmitmblas.exmitmwomen.chldqty !== null && exmitmblas.exmitmwomen.chldqty !== '' ? exmitmblas.exmitmwomen.chldqty : ''
      this.msForm.exmitmwomen.abrqty = exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.abrqty !== undefined && exmitmblas.exmitmwomen.abrqty !== null && exmitmblas.exmitmwomen.abrqty !== '' ? exmitmblas.exmitmwomen.abrqty : ''
      this.msForm.exmitmwomen.slnkqty = exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.slnkqty !== undefined && exmitmblas.exmitmwomen.slnkqty !== null && exmitmblas.exmitmwomen.slnkqty !== '' ? exmitmblas.exmitmwomen.slnkqty : ''
      this.msForm.exmitmwomen.stlqty = exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.stlqty !== undefined && exmitmblas.exmitmwomen.stlqty !== null && exmitmblas.exmitmwomen.stlqty !== '' ? exmitmblas.exmitmwomen.stlqty : ''
      this.msForm.exmitmwomen.afqty = exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.afqty !== undefined && exmitmblas.exmitmwomen.afqty !== null && exmitmblas.exmitmwomen.afqty !== '' ? exmitmblas.exmitmwomen.afqty : ''
      this.msForm.exmitmwomen.pregnantqty = exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.pregnantqty !== undefined && exmitmblas.exmitmwomen.pregnantqty !== null && exmitmblas.exmitmwomen.pregnantqty !== '' ? exmitmblas.exmitmwomen.pregnantqty : ''
      this.msForm.exmitmwomen.livebirthsqty = exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.livebirthsqty !== undefined && exmitmblas.exmitmwomen.livebirthsqty !== null && exmitmblas.exmitmwomen.livebirthsqty !== '' ? exmitmblas.exmitmwomen.livebirthsqty : ''
      this.msForm.exmitmwomen.trsqty = exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.trsqty !== undefined && exmitmblas.exmitmwomen.trsqty !== null && exmitmblas.exmitmwomen.trsqty !== '' ? exmitmblas.exmitmwomen.trsqty : ''
      this.msForm.exmitmwomen.multifetalqty = exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.multifetalqty !== undefined && exmitmblas.exmitmwomen.multifetalqty !== null && exmitmblas.exmitmwomen.multifetalqty !== '' ? exmitmblas.exmitmwomen.multifetalqty : ''
      this.msForm.exmitmwomen.ectopicqty = exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.ectopicqty !== undefined && exmitmblas.exmitmwomen.ectopicqty !== null && exmitmblas.exmitmwomen.ectopicqty !== '' ? exmitmblas.exmitmwomen.ectopicqty : ''
      this.msForm.exmitmwomen.infertility = (exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.infertility) || ''
      this.msForm.exmitmwomen.exmitmwomenchlList.splice(0, this.msForm.exmitmwomen.exmitmwomenchlList.length)
      const exmitmwomenchlList = (exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.exmitmwomenchlList) || []
      for (let i = 0, length = exmitmwomenchlList.length; i < length; i++) {
        exmitmwomenchlList[i].birthday = exmitmwomenchlList[i].birthday ? this.$msSystem.formatDate(exmitmwomenchlList[i].birthday, 'YYYY-MM-DD') : undefined
        this.msForm.exmitmwomen.exmitmwomenchlList.push(exmitmwomenchlList[i])
      }
      this.msForm.exmitmwomen.chldhlth = (exmitmblas.exmitmwomen && exmitmblas.exmitmwomen.chldhlth) || ''
      // 家族史
      this.msForm.jzs = exmitmblas.jzs || '无特殊情况'
      this.msForm.personHistory = exmitmblas.personHistory || '无特殊情况'
      // 其他
      this.msForm.oth = exmitmblas.oth || '无特殊情况'
      // 扫描图片
      this.annexList = exmitmblas.annexList || []
    },
    // 婚姻状况改变
    maritalStatusChange() {
      const maritalStatus = this.$refs['maritalStatusRef'] && this.$refs['maritalStatusRef'].getSimpleCode()
      if (maritalStatus === null) return (this.msForm.maritalStatus = '') || (this.ifMarried = false)
      this.msForm.maritalStatus = maritalStatus.codeNo
      this.ifMarried = maritalStatus.codeNo !== CodeEnum.CODE_TYPE_UNMARRIED.key && maritalStatus.codeNo !== CodeEnum.CODE_TYPE_UNSPECIFIED.key
    },
    // 出生地改变
    birthZoneCodeChange() {
      const birthZoneCode = this.$refs['cascaderAreaRef'] && this.$refs['cascaderAreaRef'].getChooseArea()
      if (birthZoneCode === undefined || birthZoneCode === null) return (this.msForm.birthZoneCode = '')
      this.msForm.birthZoneCode = birthZoneCode.zoneCode12
    },
    // 文化程度改变
    degreeEduChange() {
      const degreeEdu = this.$refs['degreeEduRef'] && this.$refs['degreeEduRef'].getSimpleCode()
      if (degreeEdu === null) return (this.msForm.degreeEdu = '')
      this.msForm.degreeEdu = degreeEdu.codeNo
    },
    // 职业史工种改变
    prfhstWorkTypeChange(index) {
      const workType = this.$refs[this.msForm.prfhstList[index].workTypeRef] && this.$refs[this.msForm.prfhstList[index].workTypeRef].getSimpleCode()
      if (workType === null) {
        this.msForm.prfhstList[index].workType = ''
        this.msForm.prfhstList[index].workOther = ''
        return
      }
      this.msForm.prfhstList[index].workType = workType.codeNo
      this.msForm.prfhstList[index].workOther = workType.otherValue || null
    },

    //获取防护措施
    getFhcsList(badrsnIdList, ifFs) {
      let data
      if (ifFs) {
        data = { ifFs: true, badrsnIdList: [] }
      } else {
        data = { badrsnIdList: badrsnIdList }
      }
      return new Promise((resolve, reject) => {
        this.$msSystem.postJson(
          this.api + '/npe/getMeasuresList-1',
          data,
          true,
          true,
          data => {
            if (data.type === '00') {
              const list = data.measuresCodeList
              resolve(list || [])
            } else {
              resolve([])
            }
          },
          () => {
            resolve([])
          }
        )
      })
    },

    // 职业史接触危害因素改变
    async prfhstExpoHazardsConfirm(index, isConfirm) {
      let expoHazards = this.$refs[this.msForm.prfhstList[index].expoHazardsRef] && this.$refs[this.msForm.prfhstList[index].expoHazardsRef].getInput()
      if (expoHazards && expoHazards.charAt(0) === '、') {
        expoHazards = expoHazards.substring(1)
        this.$refs[this.msForm.prfhstList[index].expoHazardsRef] && this.$refs[this.msForm.prfhstList[index].expoHazardsRef].setInput(expoHazards)
      }

      if (expoHazards && isConfirm) {
        const expoHazardsLists = expoHazards ? expoHazards.split('、') : []

        const badrsnIdList = []
        this.badrsnList.forEach(item => {
          if (expoHazardsLists.includes(item.badrsnName)) {
            badrsnIdList.push(item.rid)
          }
        })
        const list = await this.getFhcsList(badrsnIdList, false)
        const arr = [...new Set([...list])]
        const fhcsWord = arr.join('、')
        this.msForm.prfhstList[index].fhcs = fhcsWord
        this.$refs[this.msForm.prfhstList[index].fhcsRef] && this.$refs[this.msForm.prfhstList[index].fhcsRef].setInput(fhcsWord)
      }

      if (expoHazards === null) {
        this.msForm.prfhstList[index].expoHazards = ''
      } else {
        this.msForm.prfhstList[index].expoHazards = expoHazards
      }
    },
    prfhstExpoHazardsConfirm2(index) {
      let expoHazards = this.$refs[this.msForm.exmhstJobList[index].expoHazardsRef] && this.$refs[this.msForm.exmhstJobList[index].expoHazardsRef].getInput()
      if (expoHazards && expoHazards.charAt(0) === '、') {
        expoHazards = expoHazards.substring(1)
        this.$refs[this.msForm.exmhstJobList[index].expoHazardsRef] && this.$refs[this.msForm.exmhstJobList[index].expoHazardsRef].setInput(expoHazards)
      }
      if (expoHazards === null) {
        this.msForm.exmhstJobList[index].expoHazards = ''
      } else {
        this.msForm.exmhstJobList[index].expoHazards = expoHazards
      }
    },
    // 职业史防护措施改变
    prfhstFhcsChange(index) {
      this.msForm.prfhstList[index].fhcs = this.$refs[this.msForm.prfhstList[index].fhcsRef] && this.$refs[this.msForm.prfhstList[index].fhcsRef].getInput()
    },
    // 放射职业史工种改变
    emitprfhstWorkTypeChange(index) {
      const workType = this.$refs[this.msForm.emitprfhstList[index].workTypeRef] && this.$refs[this.msForm.emitprfhstList[index].workTypeRef].getSimpleCode()
      if (workType === null) {
        this.msForm.emitprfhstList[index].workType = ''
        this.msForm.emitprfhstList[index].workOther = ''
        return
      }
      this.msForm.emitprfhstList[index].workType = workType.codeNo
      this.msForm.emitprfhstList[index].workOther = workType.otherValue || null
    },
    // 放射职业史照射种类改变
    emitprfhstPrfraysrtConfirm(index) {
      const prfraysrt = this.$refs[this.msForm.emitprfhstList[index].prfraysrtRef] && this.$refs[this.msForm.emitprfhstList[index].prfraysrtRef].getCheckDataList()
      if (prfraysrt === null) return (this.msForm.emitprfhstList[index].prfraysrt = '')
      this.msForm.emitprfhstList[index].prfraysrt = prfraysrt
        .map((obj, index) => {
          return obj.codeName
        })
        .join('、')
    },
    // 放射职业史防护措施改变
    emitprfhstFhcsChange(index) {
      this.msForm.emitprfhstList[index].fhcs = this.$refs[this.msForm.emitprfhstList[index].fhcsRef] && this.$refs[this.msForm.emitprfhstList[index].fhcsRef].getInput()
    },
    // 既往病史疾病改变
    exmhstHstConfirm(index) {
      this.msForm.exmhstList[index].hst = this.$refs[this.msForm.exmhstList[index].hstRef] && this.$refs[this.msForm.exmhstList[index].hstRef].getInput()
    },
    // 既往病史转归改变
    exmhstHstlpsChange(index) {
      const hstlps = this.$refs[this.msForm.exmhstList[index].hstlpsRef] && this.$refs[this.msForm.exmhstList[index].hstlpsRef].getSimpleCode()
      if (hstlps === null) return (this.msForm.exmhstList[index].hstlps = '')
      this.msForm.exmhstList[index].hstlps = hstlps.codeNo
    },
    // 职业病史疾病改变
    exmhstJobHstChange(index) {
      const hst = this.$refs[this.msForm.exmhstJobList[index].hstRef] && this.$refs[this.msForm.exmhstJobList[index].hstRef].getData()
      if (hst === null) return (this.msForm.exmhstJobList[index].hst = '')
      this.msForm.exmhstJobList[index].hst = hst.occudiseName
    },
    // 职业病史转归改变
    exmhstJobHstlpsChange(index) {
      const hstlps = this.$refs[this.msForm.exmhstJobList[index].hstlpsRef] && this.$refs[this.msForm.exmhstJobList[index].hstlpsRef].getSimpleCode()
      if (hstlps === null) return (this.msForm.exmhstJobList[index].hstlps = '')
      this.msForm.exmhstJobList[index].hstlps = hstlps.codeNo
    },
    // 职业史操作
    prfhstCtl(ifAdd, ifCurrentUnit, index) {
      // 如果已经提交了，不允许操作
      if (!this.ifSpecial && this.ifExve) return
      // 新增当前企业
      if (ifAdd && ifCurrentUnit) {
        const prfhst = Tool.prfhst(this, ifCurrentUnit)
        prfhst.workCrptName = this.msForm.workCrptName
        prfhst.deptName = this.msForm.workInfo.orgName
        prfhst.workType = this.msForm.workInfo.workType
        prfhst.workOther = this.msForm.workInfo.workOther
        prfhst.expoHazards = this.msForm.workInfo.hazards
        this.msForm.prfhstList.push(prfhst)
        this.$nextTick(async () => {
          // this.$refs[this.msForm.prfhstList[this.msForm.prfhstList.length - 1].expoHazardsRef] && this.$refs[this.msForm.prfhstList[this.msForm.prfhstList.length - 1].expoHazardsRef].setEchoCheckDataCodeList(this.msForm.workInfo.badrsnList)
          this.$refs[this.msForm.prfhstList[this.msForm.prfhstList.length - 1].expoHazardsRef] && this.$refs[this.msForm.prfhstList[this.msForm.prfhstList.length - 1].expoHazardsRef].setInput(this.msForm.workInfo.badrsn)

          //默认带出防护措施
          const expoHazardsLists = this.msForm.workInfo.hazards ? this.msForm.workInfo.hazards.split('、') : []
          const badrsnIdList = []
          this.badrsnList.forEach(item => {
            if (expoHazardsLists.includes(item.badrsnName)) {
              badrsnIdList.push(item.rid)
            }
          })

          if (badrsnIdList && badrsnIdList.length > 0) {
            const list = await this.getFhcsList(badrsnIdList, false)
            const fhcsWord = list.join('、')
            this.msForm.prfhstList[this.msForm.prfhstList.length - 1].fhcs = fhcsWord
            this.$refs[this.msForm.prfhstList[this.msForm.prfhstList.length - 1].fhcsRef] && this.$refs[this.msForm.prfhstList[this.msForm.prfhstList.length - 1].fhcsRef].setInput(fhcsWord)
          }
        })
        if (prfhst.workType !== '') this.$nextTick(() => this.$refs[prfhst.workTypeRef] && this.$refs[prfhst.workTypeRef].setEchoCodeNo(prfhst.workType, prfhst.workOther))
        return
      }
      // 在最下面新增一条
      if (ifAdd && index === undefined) return this.msForm.prfhstList.push(Tool.prfhst(this, true))
      // 在某一行上面新增一条
      if (ifAdd && index !== undefined) return this.msForm.prfhstList.splice(index, 0, Tool.prfhst(this, ifCurrentUnit, index))
      // 删除某一行数据
      if (!ifAdd && index !== undefined) return this.msForm.prfhstList.splice(index, 1)
    },
    // 放射职业史操作
    emitprfhstCtl(ifAdd, ifCurrentUnit, index) {
      // 如果已经提交了，不允许操作
      if (!this.ifSpecial && this.ifExve) return
      // 新增当前企业
      if (ifAdd && ifCurrentUnit) {
        const emitprfhst = Tool.emitprfhst(this, ifCurrentUnit)
        emitprfhst.workCrptName = this.msForm.workCrptName
        emitprfhst.deptName = this.msForm.workInfo.orgName
        emitprfhst.workType = this.msForm.workInfo.workType
        emitprfhst.workOther = this.msForm.workInfo.workOther || ''
        this.msForm.emitprfhstList.push(emitprfhst)
        if (emitprfhst.workType !== '') this.$nextTick(() => this.$refs[emitprfhst.workTypeRef] && this.$refs[emitprfhst.workTypeRef].setEchoCodeNo(emitprfhst.workType, emitprfhst.workOther))
        this.$nextTick(async () => {
          const list = await this.getFhcsList([], true)
          const fhcsWord = list.join('、')
          this.msForm.emitprfhstList[this.msForm.emitprfhstList.length - 1].fhcs = fhcsWord
          this.$refs[this.msForm.emitprfhstList[this.msForm.emitprfhstList.length - 1].fhcsRef] && this.$refs[this.msForm.emitprfhstList[this.msForm.emitprfhstList.length - 1].fhcsRef].setInput(fhcsWord)
        })
        return
      }

      // this.msForm.emitprfhstList[index].fhcs = this.$refs[this.msForm.emitprfhstList[index].fhcsRef] && this.$refs[this.msForm.emitprfhstList[index].fhcsRef].getInput()
      // 在最下面新增一条
      if (ifAdd && index === undefined) {
        this.msForm.emitprfhstList.push(Tool.emitprfhst(this, true))
        this.$nextTick(async () => {
          const list = await this.getFhcsList([], true)
          const fhcsWord = list.join('、')
          this.msForm.emitprfhstList[this.msForm.emitprfhstList.length - 1].fhcs = fhcsWord
          this.$refs[this.msForm.emitprfhstList[this.msForm.emitprfhstList.length - 1].fhcsRef] && this.$refs[this.msForm.emitprfhstList[this.msForm.emitprfhstList.length - 1].fhcsRef].setInput(fhcsWord)
        })
      }
      // 在某一行上面新增一条
      if (ifAdd && index !== undefined) return this.msForm.emitprfhstList.splice(index, 0, Tool.emitprfhst(this, ifCurrentUnit, index))
      // 删除某一行数据
      if (!ifAdd && index !== undefined) return this.msForm.emitprfhstList.splice(index, 1)
    },
    // 既往病史操作
    exmhstCtl(ifAdd, index) {
      // 如果已经提交了，不允许操作
      if (!this.ifSpecial && this.ifExve) return
      // 在最下面新增一条
      if (ifAdd && index === undefined) return this.msForm.exmhstList.push(Tool.exmhst(this))
      // 在某一行上面新增一条
      if (ifAdd && index !== undefined) return this.msForm.exmhstList.splice(index, 0, Tool.exmhst(this))
      // 删除某一行数据
      if (!ifAdd && index !== undefined) return this.msForm.exmhstList.splice(index, 1)
    },
    // 职业病史操作
    exmhstJobCtl(ifAdd, index) {
      // 如果已经提交了，不允许操作
      if (!this.ifSpecial && this.ifExve) return
      // 在最下面新增一条
      if (ifAdd && index === undefined) return this.msForm.exmhstJobList.push(Tool.exmhstJob(this))
      // 在某一行上面新增一条
      if (ifAdd && index !== undefined) return this.msForm.exmhstJobList.splice(index, 0, Tool.exmhstJob(this))
      // 删除某一行数据
      if (!ifAdd && index !== undefined) return this.msForm.exmhstJobList.splice(index, 1)
    },
    // 自觉症状操作
    ptnsymrcdCtl(index) {
      // 如果已经提交了，不允许操作
      if (!this.ifSpecial && this.ifExve) return
      // 删除某一行数据
      if (index !== undefined) return this.msForm.ptnsymrcdList.splice(index, 1)
    },
    // 症状
    symptomDialog() {
      // 如果已经提交了，不允许操作
      if (!this.ifSpecial && this.ifExve) return
      // 打开dialog
      this.$refs['inquirySymptomIndexRef'] && this.$refs['inquirySymptomIndexRef'].setDialogList(this.symptomList, this.msForm.ptnsymrcdList)
    },
    // 症状选中事件
    ptnsymrcdCheckedList(ptnsymrcdCheckedList) {
      // 新增
      for (let i = 0, length = ptnsymrcdCheckedList.length; i < length; i++) {
        let ptnsymrcd
        if (ptnsymrcdCheckedList[i].sym === undefined || ptnsymrcdCheckedList[i].sym === null || ptnsymrcdCheckedList[i].sym === '') {
          ptnsymrcd = this.msForm.ptnsymrcdList.find(item => item.sym === undefined || item.sym === null || item.sym === '')
        } else {
          ptnsymrcd = this.msForm.ptnsymrcdList.find(item => item.sym === ptnsymrcdCheckedList[i].sym)
        }
        if (ptnsymrcd === undefined || ptnsymrcd === null || ptnsymrcd === '') continue
        ptnsymrcdCheckedList[i].ptnsymdgr = ptnsymrcd.ptnsymdgr
        ptnsymrcdCheckedList[i].ptnsymtim = ptnsymrcd.ptnsymtim
      }
      this.msForm.ptnsymrcdList.splice(0, this.msForm.ptnsymrcdList.length)
      for (let i = 0, length = ptnsymrcdCheckedList.length; i < length; i++) {
        this.msForm.ptnsymrcdList.push(ptnsymrcdCheckedList[i])
      }
      Tool.symptomNames(this)
    },
    // 婚姻史操作
    marriageCtl(ifAdd, index) {
      // 如果已经提交了，不允许操作
      if (!this.ifSpecial && this.ifExve) return
      // 在最下面新增一条
      if (ifAdd && index === undefined) return this.msForm.marriageList.push(Tool.marriage(this))
      // 在某一行上面新增一条
      if (ifAdd && index !== undefined) return this.msForm.marriageList.splice(index, 0, Tool.marriage(this))
      // 删除某一行数据
      if (!ifAdd && index !== undefined) return this.msForm.marriageList.splice(index, 1)
    },
    // 职业史/放射职业史合并单元格
    /*eslint no-unused-vars: ["error", {"args": "none"}]*/
    prfhstListSpanMethod({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 1) {
        return [1, 4]
      }
    },
    // 提交打印
    commitDy(ifSign, type) {
      // 特殊修改不打印
      if (!ifSign && this.ifSpecial) return
      // 打印
      const bhkId = JSON.parse(JSON.stringify(this.bhkId))
      this.$msApiCache.parameterCacheValue(this, CodeEnum.EXMITM_PRINT.key, data => {
        if (data === '0' && !ifSign) return
        // 职业-无放射
        if (this.ifOccupation && !this.ifRadiation) return this.occupationDy(bhkId, ifSign, type)
        // 职业+放射（只调用放射打印模板）
        if (this.ifRadiation) return this.radiationDy(bhkId, ifSign, type)
      })
    },
    // 问诊签名提交
    commitSignPdf(bhkId, peType, type) {
      // 职业-无放射
      if (~~peType === CodeEnum.PE_PROFESSIONAL.key) return this.occupationDy(bhkId, true, type)
      // 职业+放射（只调用放射打印模板）
      if (~~peType === CodeEnum.PE_RADIATION.key) return this.radiationDy(bhkId, true, type)
    },
    // 提交
    commit(ifSubmit, ifSign, type, isPtSignCallback) {
      if (this.bhkId === undefined || this.bhkId === null || this.bhkId === '') return
      const exmitmblas = {}
      exmitmblas.ifSubmit = ifSubmit
      exmitmblas.ifSpecial = this.ifSpecial
      exmitmblas.bhkId = this.bhkId
      // 基本信息
      exmitmblas.exmTime = this.msForm.exmTime
      exmitmblas.birthZoneCode = this.msForm.birthZoneCode
      exmitmblas.maritalStatus = this.msForm.maritalStatus
      exmitmblas.degreeEdu = this.msForm.degreeEdu
      exmitmblas.position = this.msForm.position
      exmitmblas.wearCode = this.msForm.wearCode
      exmitmblas.wearCodeName = this.msForm.wearCodeName
      exmitmblas.mobileTel = this.msForm.mobileTel
      exmitmblas.workYear = this.msForm.workYear
      exmitmblas.workMonth = this.msForm.workMonth
      exmitmblas.joinWorkDate = this.msForm.joinWorkDate
      exmitmblas.startTouchBadDate = this.msForm.startTouchBadDate
      exmitmblas.touchBadWorkYear = this.msForm.touchBadWorkYear
      exmitmblas.touchBadWorkMonth = this.msForm.touchBadWorkMonth
      exmitmblas.jzs = this.msForm.jzs
      exmitmblas.personHistory = this.msForm.personHistory
      exmitmblas.oth = this.msForm.oth
      exmitmblas.emitchkunit = this.msForm.emitchkunit
      exmitmblas.trainunit = this.msForm.trainunit
      exmitmblas.emitchkunitCode = this.msForm.emitchkunitCode
      exmitmblas.trainunitCode = this.msForm.trainunitCode
      exmitmblas.orgName = this.msForm.workInfo.orgName
      exmitmblas.workNum = this.msForm.workInfo.workNum
      exmitmblas.ifTransfer = this.ifTransfer
      if (!exmitmblas.ifTransfer) {
        exmitmblas.workType = this.msForm.workInfo.workType
        exmitmblas.workOther = this.msForm.workInfo.workOther
      }
      // 职业史
      exmitmblas.prfhstList = []
      const prfhstList = JSON.parse(JSON.stringify(this.msForm.prfhstList))
      Tool.prfhstClearList(prfhstList)
      for (let i = 0, length = prfhstList.length; i < length; i++) {
        exmitmblas.prfhstList.push(prfhstList[i])
      }
      // 放射职业史
      exmitmblas.emitprfhstList = []
      const emitprfhstList = JSON.parse(JSON.stringify(this.msForm.emitprfhstList))
      Tool.emitprfhstClearList(emitprfhstList)
      for (let i = 0, length = emitprfhstList.length; i < length; i++) {
        exmitmblas.emitprfhstList.push(emitprfhstList[i])
      }
      // 既往病史
      exmitmblas.exmhstList = []
      const exmhstList = JSON.parse(JSON.stringify(this.msForm.exmhstList))
      Tool.exmhstClearList(exmhstList)
      for (let i = 0, length = exmhstList.length; i < length; i++) {
        exmitmblas.exmhstList.push(exmhstList[i])
      }
      // 职业病史
      exmitmblas.exmhstJobList = []
      const exmhstJobList = JSON.parse(JSON.stringify(this.msForm.exmhstJobList))
      Tool.exmhstJobClearList(exmhstJobList)
      for (let i = 0, length = exmhstJobList.length; i < length; i++) {
        exmitmblas.exmhstJobList.push(exmhstJobList[i])
      }
      // 症状/自觉症状
      exmitmblas.ptnsymrcdList = []
      const ptnsymrcdList = JSON.parse(JSON.stringify(this.msForm.ptnsymrcdList))
      Tool.ptnsymrcdClearList(ptnsymrcdList)
      for (let i = 0, length = ptnsymrcdList.length; i < length; i++) {
        exmitmblas.ptnsymrcdList.push(ptnsymrcdList[i])
      }
      // 婚姻史
      exmitmblas.marriageList = []
      const marriageList = JSON.parse(JSON.stringify(this.msForm.marriageList))
      Tool.marriageClearList(marriageList)
      for (let i = 0, length = marriageList.length; i < length; i++) {
        exmitmblas.marriageList.push(marriageList[i])
      }
      // 烟酒史
      exmitmblas.exmitmsmkwin = {}
      exmitmblas.exmitmsmkwin.smksta = this.msForm.exmitmsmkwin.smksta
      exmitmblas.exmitmsmkwin.smkdayble = this.msForm.exmitmsmkwin.smkdayble
      exmitmblas.exmitmsmkwin.smkyerqty = this.msForm.exmitmsmkwin.smkyerqty
      exmitmblas.exmitmsmkwin.smkmonth = this.msForm.exmitmsmkwin.smkmonth
      exmitmblas.exmitmsmkwin.winsta = this.msForm.exmitmsmkwin.winsta
      exmitmblas.exmitmsmkwin.windaymlx = this.msForm.exmitmsmkwin.windaymlx
      exmitmblas.exmitmsmkwin.winyerqty = this.msForm.exmitmsmkwin.winyerqty
      // 女性
      if (this.ifWomen) {
        exmitmblas.exmitmwomen = {}
        // 月经史
        exmitmblas.exmitmwomen.mnrage = this.msForm.exmitmwomen.mnrage
        exmitmblas.exmitmwomen.mns = this.msForm.exmitmwomen.mns
        exmitmblas.exmitmwomen.cyc = this.msForm.exmitmwomen.cyc
        exmitmblas.exmitmwomen.mnlage = this.msForm.exmitmwomen.mnlage
        exmitmblas.exmitmwomen.ifMns = this.msForm.exmitmwomen.ifMns
        // 生育史
        exmitmblas.exmitmwomen.chldqty = this.msForm.exmitmwomen.chldqty
        exmitmblas.exmitmwomen.abrqty = this.msForm.exmitmwomen.abrqty
        exmitmblas.exmitmwomen.slnkqty = this.msForm.exmitmwomen.slnkqty
        exmitmblas.exmitmwomen.stlqty = this.msForm.exmitmwomen.stlqty
        // 放射，异常胎=畸形胎+多胎+异位妊娠
        if (this.ifRadiation) {
          if (this.msForm.exmitmwomen.trsqty || this.msForm.exmitmwomen.multifetalqty || this.msForm.exmitmwomen.ectopicqty) {
            exmitmblas.exmitmwomen.afqty = eval(this.msForm.exmitmwomen.trsqty || 0) + eval(this.msForm.exmitmwomen.multifetalqty || 0) + eval(this.msForm.exmitmwomen.ectopicqty || 0)
          } else {
            exmitmblas.exmitmwomen.afqty = ''
          }
        } else {
          exmitmblas.exmitmwomen.afqty = this.msForm.exmitmwomen.afqty
        }
        exmitmblas.exmitmwomen.pregnantqty = this.msForm.exmitmwomen.pregnantqty
        exmitmblas.exmitmwomen.livebirthsqty = this.msForm.exmitmwomen.livebirthsqty
        exmitmblas.exmitmwomen.trsqty = this.msForm.exmitmwomen.trsqty
        exmitmblas.exmitmwomen.multifetalqty = this.msForm.exmitmwomen.multifetalqty
        exmitmblas.exmitmwomen.ectopicqty = this.msForm.exmitmwomen.ectopicqty
        exmitmblas.exmitmwomen.infertility = this.msForm.exmitmwomen.infertility
        exmitmblas.exmitmwomen.chldhlth = this.msForm.exmitmwomen.chldhlth
        // 子女生育史
        exmitmblas.exmitmwomen.exmitmwomenchlList = []
        if (this.ifRadiation && this.ifWomen) {
          const exmitmwomenchlList = JSON.parse(JSON.stringify(this.msForm.exmitmwomen.exmitmwomenchlList))
          for (let i = 0, length = exmitmwomenchlList.length; i < length; i++) {
            exmitmblas.exmitmwomen.exmitmwomenchlList.push(exmitmwomenchlList[i])
          }
        }
      }
      // 提交
      if (this.scanFiles.length) return Tool.uploadUid(this, exmitmblas, ifSign, type)
      Tool.commit(this, exmitmblas, ifSign, type, isPtSignCallback)
    },
    // 获取高拍仪扫描文件
    sacnningFile(result) {
      const base64 =
        'data:image/png;base64,' +
        result
          .trim()
          .replace(/\r\n/g, '')
          .replace(/\n/g, '')
      this.scanFiles.push({
        url: base64
      })
      this.commit(false)
    },
    // 删除高拍仪文件
    deletFile(index) {
      this.scanFiles.splice(index, 1)
    },

    // 删除接口返回的数据
    deletAnnexList(index) {
      this.annexList.splice(index, 1)
    },
    // 图片预览
    reviewImg(index, flag) {
      const reviewIndex = flag ? index : this.scanFiles.length + index
      const arr = this.scanFiles.map(item => item.url)
      const arr1 = this.annexList.map(item => this.api + item.annexPath)
      const reviewList = [...arr, ...arr1]
      this.$msSystem.windowTop()['imagePreview'](reviewList, reviewIndex)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.inquiry-inquiry-index {
  height: 100% !important;
  overflow-x: auto !important;
  &-content {
    width: 100% !important;
    min-width: 1082px !important;
    height: 100% !important;
    &-scroll {
      width: 100% !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
    }
  }
  /deep/.ms-cascader-area .ms-input {
    width: 100% !important;
  }
  .table-action {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    .icon_op-AddLine-L {
      color: #2683eb !important;
      cursor: pointer !important;
      &.disabled {
        cursor: not-allowed !important;
      }
    }
    .icon_op-SubtractLine-L {
      color: #f5636f !important;
      cursor: pointer !important;
      &.disabled {
        cursor: not-allowed !important;
      }
    }
    .icon_op-Delete-L {
      font-size: 14px !important;
      color: #202937 !important;
      cursor: pointer !important;
      &.disabled {
        cursor: not-allowed !important;
      }
    }
  }
  .table-column {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    float: left !important;
    width: 100% !important;
    height: 45px !important;
    padding: 5px 0 !important;
    &.table-column-border-bottom {
      border-bottom: 1px solid #c6cfde !important;
    }
  }
  &-wake-list {
    z-index: 10 !important;
    &-content {
      padding: 0 12px !important;
      background: #f4f9ff !important;
      box-shadow: 0 1px 8px 0 rgba(195, 212, 231, 0.7) !important;
      // &.active {
      //   height: 30px;
      //   overflow: hidden;
      // }
    }
  }
  &-wake {
    position: relative;
    display: flex !important;
    align-items: center !important;
    padding: 7px 32px 7px 0 !important;
    & + & {
      border-top: 1px dashed #9dd7fd;
    }
    div {
      margin-left: 6px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
      font-weight: 400 !important;
      line-height: 16px !important;
      color: #004bc7 !important;
    }
  }
  .el-form-item {
    width: 100% !important;
    margin-bottom: 0 !important;
    /deep/.el-form-item__label::before {
      display: none !important;
    }
  }
  &-row {
    box-sizing: border-box !important;
    width: 100% !important;
    padding: 0 18px !important;
    & + & {
      margin-top: 8px !important;
    }
    .ms-input {
      width: 100% !important;
    }
    .ms-textarea {
      width: 100% !important;
    }
    .ms-date-picker {
      width: 100% !important;
    }
    .ms-select {
      width: 100% !important;
    }
    &-line {
      position: relative !important;
      float: left !important;
      height: 28px !important;
      margin: 0 6px !important;
      &::after {
        position: absolute !important;
        top: 7px !important;
        left: 0 !important;
        width: 2px !important;
        height: 12px !important;
        content: '' !important;
        background-color: #e3e7ed !important;
      }
    }
  }
  &-line {
    width: 100% !important;
    height: 1px !important;
    background: #c6cfde !important;
  }
  &-work-title {
    margin-top: 8px !important;
    margin-left: 18px !important;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 500 !important;
    color: #22548c !important;
  }
  &-icon-btn {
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
    & + & {
      margin-left: 10px !important;
    }
    &.disabled {
      cursor: not-allowed !important;
    }
  }
}
.recomputed {
  position: absolute;
  top: 7px;
  left: 9px;
  font-size: 12px;
  color: #f29542;
  cursor: pointer;
}
.computed {
  position: absolute;
  top: 2px;
  left: 6px;
  height: 26px !important;
  padding: 0 10px !important;
  font-size: 12px;
  color: #2683eb;
  cursor: pointer;
}
.symptom-box {
  &-title {
    height: 30px;
    line-height: 30px;
    color: #14285d !important;
    background: #dee6ee !important;
    > div {
      border-bottom: none !important;
    }
  }
  &-content {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    .flex-line {
      border-right: 1px solid #c6cfde;
    }
  }
  .symptom-box-row {
    display: flex;
    .symptom-box-col {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 5px 10px;
      font-size: 12px;
      color: #202937;
      border-bottom: 1px solid #c6cfde;
      &:nth-child(n + 2) {
        border-left: 1px solid #c6cfde;
      }
    }
  }
}
// 扫描图片展示
.dept-exam-layout-info {
  box-sizing: border-box;
  display: flex;
  width: 100%;
  padding: 12px 12px 12px 4px;
  &-wrap {
    position: relative;
    width: 99px;
    height: 139px;
    margin-left: 8px;
    &-img {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      box-shadow: rgba(0, 0, 0, 0.5) 0 0 5px;
      object-fit: cover;
    }
    &-btn {
      position: absolute;
      top: 0;
      right: 0;
      z-index: 10;
      font-size: 16px !important;
    }
  }
}
</style>

<style scoped>
.ms-table-inquiry >>> .el-table__body tr td .cell {
  padding: 0 !important;
  border-bottom: 1px solid #c6cfde !important;
}
.ms-table-inquiry >>> .el-table__body tr td {
  padding: 0 !important;
}
.ms-table-inquiry >>> .el-table__body tr td:last-child .cell {
  overflow-x: hidden !important;
  overflow-y: hidden !important;
}
.ms-table-inquiry >>> thead tr th .cell {
  padding: 0 10px !important;
  border-bottom: 1px solid #c6cfde !important;
}
.ms-table-inquiry >>> .el-table__body tr:hover td {
  background-color: #fff !important;
}
.ms-table-inquiry-noheader >>> .el-table__body tr td .cell {
  border-bottom: none !important;
}
</style>

<style lang="less"></style>
