<template>
  <!-- 人员信息 -->
  <div class="register-user-index" ref="registerUser">
    <el-form class="ms-form ms-register-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" @submit.native.prevent>
      <div style="max-width: 634px" ref="basicInfo">
        <div class="register-user-index-info">
          <div class="register-user-index-info-image">
            <!-- 人像采集 -->
            <slot name="portrait" />
            <!-- 身份证自动读卡 -->
            <ms-ipc style="height:170px!important" :ref="wsAutoDllIdcRef" @message="idcReadInfo"></ms-ipc>
          </div>
          <div class="register-user-index-info-box">
            <div style="display: flex">
              <el-form-item class="el-form-item--focus" label-width="73px" label="证件类型" prop="generalInfo.cardType" :rules="rules.cardType">
                <ms-select-simple ref="cardType" :defaultCodeNo="msForm.generalInfo.cardType" @eventSimpleCodeChange="simpleCodeChangeCardType" codeTypeCode="1003" :innerWidth="150" :clearable="false" :disabled="differenceType !== 0 && differenceType !== 1"></ms-select-simple>
              </el-form-item>
              <el-form-item class="el-form-item--focus" style="margin-left: 7px" prop="generalInfo.idc" :rules="rules.idc">
                <el-input class="ms-input ms-input-append-button ms-input-append-button-style" style="width: 213px !important; text-transform: uppercase" ref="idc" @keyup.native="idcOnKeyUp" v-model.trim="msForm.generalInfo.idc" clearable @keyup.enter.native="empInfoAndBhkInfo('1')" @blur="empInfoAndBhkInfo()" :disabled="differenceType !== 0 && differenceType !== 1" :maxlength="msForm.generalInfo.cardType && msForm.generalInfo.cardType != codeEnum.CODE_TYPE_OTHER.key ? 18 : ''">
                  <el-button slot="append">
                    <i class="iconfont icon_td-Card-F" @click.stop="idcManualReadInfo()"></i>
                  </el-button>
                </el-input>
              </el-form-item>
            </div>
            <el-form-item class="el-form-item--focus" label-width="73px" label="人员姓名" prop="generalInfo.personName" :rules="rules.personName">
              <el-input class="ms-input" style="width: 150px !important" v-model="msForm.generalInfo.personName" maxlength="50" clearable></el-input>
            </el-form-item>
            <el-form-item class="el-form-item--focus" label-width="43px" label="性别" prop="generalInfo.sex" :rules="rules.sex">
              <ms-select-simple ref="sex" :defaultCodeNo="msForm.generalInfo.sex" @eventSimpleCodeChange="simpleCodeChangeSex" codeTypeCode="1001" :innerWidth="66" :disabled="disabled || differenceType === 2 || differenceType === 3 || registerIfSett || registerIfChgdhx || registerIfExve || registerIfCollection"></ms-select-simple>
            </el-form-item>
            <el-form-item class="el-form-item--focus" label-width="43px" label="年龄" prop="generalInfo.age" :rules="rules.age">
              <el-input style="width: 68px !important" class="ms-input" v-model="msForm.generalInfo.age" placeholder="" @input="$msValidate.number(msForm.generalInfo, 'age', 3, 1, 0, 100)" clearable disabled></el-input>
            </el-form-item>
            <el-form-item class="el-form-item--focus" label-width="73px" label="出生日期" prop="generalInfo.birthday" :rules="rules.birthday">
              <el-date-picker style="width: 150px !important" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.generalInfo.birthday" align="left" type="date" placeholder="" format="yyyy-MM-dd" value-format="yyyy-MM-dd" @keydown.enter.capture.native="changeDateFocus" :picker-options="$msValidate.noOverToday()" :disabled="disabled || registerIfExve || registerIfCollection"></el-date-picker>
            </el-form-item>
            <el-form-item
              class="el-form-item--focus"
              label-width="65px"
              label="联系电话"
              prop="generalInfo.mobileTel"
              :rules="
                ifRequiredMobile
                  ? rules.mobileTel
                  : [
                      {
                        required: false,
                        validator: $msValidate.mobilePhone,
                        trigger: ['change', 'blur']
                      }
                    ]
              "
            >
              <el-input style="width: 155px !important" class="ms-input" v-model="msForm.generalInfo.mobileTel" placeholder="" clearable></el-input>
            </el-form-item>
            <el-form-item class="el-form-item--focus" label-width="73px" label="所属国籍">
              <ms-select-simple ref="country" :defaultCodeNo="msForm.generalInfo.country" @eventSimpleCodeChange="simpleCodeChangeCountry" codeTypeCode="1013" :innerWidth="150"></ms-select-simple>
            </el-form-item>
            <el-form-item class="el-form-item--focus" label-width="65px" label="所属民族">
              <ms-select-simple ref="userNation" :defaultCodeNo="msForm.generalInfo.userNation" @eventSimpleCodeChange="simpleCodeChangeUserNation" codeTypeCode="1002" :innerWidth="155"></ms-select-simple>
            </el-form-item>
            <!-- :rules="rules.maritalStatus" -->
            <el-form-item class="el-form-item--focus" label-width="73px" label="婚姻状况" prop="generalInfo.maritalStatus" :rules="ifRequiredMarital ? rules['generalInfo.maritalStatus'] : [{ required: false }]">
              <ms-select-simple ref="maritalStatus" @eventSimpleCodeChange="simpleCodeChangeMaritalStatus" codeTypeCode="1007" :innerWidth="PeTypeList.indexOf(codeEnum.PE_RADIATION.key) > -1 || PeTypeList.indexOf(codeEnum.PE_PROFESSIONAL.key) > -1 ? 150 : 370" :disabled="registerIfExve || registerIfCollection"></ms-select-simple>
            </el-form-item>
            <el-form-item class="el-form-item--focus" v-if="tool.accordPeType(PeTypeList, msForm.businessInfo.degreeEdu.key)" label-width="65px" label="文化程度" key="degreeEdu">
              <ms-select-simple ref="degreeEdu" @eventSimpleCodeChange="simpleCodeChangeDegreeEdu" codeTypeCode="1005" :innerWidth="155"></ms-select-simple>
            </el-form-item>
            <el-form-item class="el-form-item--focus" label-width="73px" label="家庭住址" prop="familyAddr">
              <el-input style="width: 370px !important" class="ms-input" v-model="msForm.generalInfo.familyAddr" placeholder="" maxlength="200" clearable></el-input>
            </el-form-item>
            <el-form-item class="el-form-item--focus" v-if="tool.accordPeType(PeTypeList, [codeEnum.PE_PUBLIC.key])" label-width="73px" label="现住址" key="$msSystem.uuid()" prop="generalInfo.curAddrZoneCode" :rules="rules.curAddrZoneCode">
              <ms-cascader-area ref="zoneCodeArea" :ifLastClick="true" zoneCode12From="000000000000" :showFullName="true" zoneTypeMax="1" zoneTypeMin="5" :disabled="false" :clearable="true" @change="changeArea" />
            </el-form-item>
            <el-form-item class="el-form-item--focus" label-width="73px" label="人员标签">
              <tag-index ref="registerTagIndex" :innerWidth="370" @eventConfirm="eventTagConfirm"></tag-index>
            </el-form-item>
            <el-form-item class="el-form-item--focus" v-if="tool.accordPeType(PeTypeList, msForm.businessInfo.perCrpt.key)" label-width="73px" label="企业名称" prop="businessInfo.perCrpt.value" :rules="ifRequiredPerCrpt ? rules.perCrpt : [{ required: false }]" key="perCrpt">
              <register-unit-index ref="perCrpt" :ifPrepared="true" :innerWidth="370" :disabled="disabledPerCrpt" @eventCrptChange="eventCrptChange"></register-unit-index>
            </el-form-item>
            <el-form-item class="el-form-item--focus" v-if="tool.accordPeType(PeTypeList, msForm.businessInfo.workCrpt.key)" label-width="73px" label="用工单位" prop="businessInfo.workCrpt.value" :rules="rules.workCrpt">
              <register-recruit-index ref="workCrpt" :innerWidth="370" :disabled="(differenceType === 1 && msForm.businessInfo.perCrpt.value) || differenceType === 2 || differenceType === 3" @eventCrptChange="eventWorkCrptChange"></register-recruit-index>
            </el-form-item>
            <el-form-item class="el-form-item--focus" v-if="tool.accordPeType(PeTypeList, msForm.businessInfo.certType.key)" label-width="73px" label="发证类别" prop="businessInfo.certType.value" :rules="rules.certType" key="certType">
              <ms-select-simple ref="certType" @eventSimpleCodeChange="simpleCodeChangeCertType" codeTypeCode="1012" :innerWidth="370" :disabled="disableCertType"></ms-select-simple>
            </el-form-item>
            <el-form-item class="el-form-item--focus" v-if="tool.accordPeType(PeTypeList, msForm.businessInfo.peCode.key)" label-width="73px" label="社保编号" prop="businessInfo.peCode.value" :rules="rules.peCode">
              <el-input style="width: 370px !important" class="ms-input" v-model="msForm.businessInfo.peCode.value" placeholder="" clearable></el-input>
            </el-form-item>
          </div>
        </div>
        <el-form-item class="el-form-item--focus" v-if="tool.accordPeType(PeTypeList, msForm.businessInfo.moniType.key)" prop="businessInfo.moniType.value" :label-width="!ifTransfer ? '95px' : '245px'" label="监测类型" :rules="rules.moniType">
          <monitor-index ref="monitor" :defaultKey="msForm.businessInfo.moniType.value" :innerWidth="160" @eventMonitorChange="eventMonitorChange"></monitor-index>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="!ifTransfer" prop="orgName" :label-width="PeTypeList.indexOf(codeEnum.PE_RADIATION.key) > -1 || PeTypeList.indexOf(codeEnum.PE_PROFESSIONAL.key) > -1 ? '34px' : '245px'" label="部门" key="orgName">
          <organ-index ref="afterOrgan" :innerWidth="PeTypeList.indexOf(codeEnum.PE_RADIATION.key) > -1 || PeTypeList.indexOf(codeEnum.PE_PROFESSIONAL.key) > -1 ? 116 : 170" @eventInputContentChange="eventInputContentChange"></organ-index>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="tool.accordPeType(PeTypeList, msForm.businessInfo.position.key)" label-width="41px" label="职务">
          <el-input style="width: 170px !important" class="ms-input" v-model="msForm.businessInfo.position.value" placeholder="" maxlength="50" clearable></el-input>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="!ifTransfer && tool.accordPeType(PeTypeList, msForm.businessInfo.workState.key)" label-width="95px" label="在岗状态" prop="businessInfo.workState.value" :rules="rules.workState" key="workState">
          <wrksta-index ref="wrksta" :innerWidth="160" @eventWrkstaChange="eventWrkstaChange" :disabled="differenceType === 2 || differenceType === 3 || registerIfSett || registerIfChgdhx || registerIfExve || registerIfCollection"></wrksta-index>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="!ifTransfer" label-width="34px" prop="businessInfo.workNum.value" label="工号">
          <el-input :style="PeTypeList.indexOf(codeEnum.PE_RADIATION.key) > -1 || PeTypeList.indexOf(codeEnum.PE_PROFESSIONAL.key) > -1 ? 'width:116px !important;' : 'width:167px !important;'" class="ms-input" v-model="msForm.businessInfo.workNum.value" placeholder="" maxlength="50" clearable></el-input>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="!ifTransfer && tool.accordPeType(PeTypeList, msForm.businessInfo.workType.key)" label-width="41px" label="工种" prop="businessInfo.workType.value" key="workType" :rules="ifRequiredWorkType ? rules.workType : [{ required: false }]">
          <compre-work-type-index ref="workType" v-model="msForm.businessInfo.workType.value" @eventSimpleCodeChange="simpleCodeChangeWorkType" :innerWidth="169"></compre-work-type-index>
        </el-form-item>
        <!-- 非转岗 -->
        <el-form-item class="el-form-item--focus" v-if="!ifTransfer && tool.accordPeType(PeTypeList, msForm.businessInfo.badrsnList.key)" label-width="95px" label="危害因素类别" prop="businessInfo.badrsnList.value" :rules="rules.badrsnList" key="badrsnList">
          <el-tooltip :content="badrsn" placement="top-start" :disabled="badrsn === undefined || badrsn === null || badrsn.trim() === ''">
            <hazard-index ref="hazardIndex" :innerWidth="520" @eventConfirmCustom="eventHazardConfirm" :disabled="hazardDisabled" :needConfirmCustom="true" :clearable="false"></hazard-index>
          </el-tooltip>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="!ifTransfer && tool.accordPeType(PeTypeList, msForm.businessInfo.expoHazards.key)" label-width="95px" label="接触危害因素" prop="businessInfo.expoHazards.value" :rules="rules.expoHazards">
          <el-input class="ms-textarea" style="width: 520px !important" type="textarea" :autosize="{ minRows: 1, maxRows: 5 }" v-model="msForm.businessInfo.expoHazards.value" placeholder="" :maxlength="1000"></el-input>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="!ifTransfer && tool.accordPeType(PeTypeList, msForm.businessInfo.expoRaHazards.key)" label-width="95px" label="放射危害因素" prop="businessInfo.expoRaHazards.value" :rules="rules.expoRaHazards">
          <el-input class="ms-textarea" style="width: 520px !important" type="textarea" :autosize="{ minRows: 1, maxRows: 5 }" v-model="msForm.businessInfo.expoRaHazards.value" placeholder="" :maxlength="100"></el-input>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="!ifTransfer" :style="displayItem" label-width="95px" label="照射种类" prop="businessInfo.prfraysrtList.value" :rules="rules.prfraysrtList">
          <exposure-index ref="exposureIndex" :innerWidth="520" @eventConfirm="eventExposureConfirm"></exposure-index>
        </el-form-item>
        <el-form-item v-if="PeTypeList.indexOf(codeEnum.PE_RADIATION.key) > -1 || PeTypeList.indexOf(codeEnum.PE_PROFESSIONAL.key) > -1" class="el-form-item--focus" key="examinePurpose" label-width="95px" label="检查目的" prop="generalInfo.examinePurpose" :rules="rules.examinePurpose">
          <el-select :disabled="differenceType == 2" class="ms-select" style="width: 520px !important" popper-class="ms-select-popper" v-model="msForm.generalInfo.examinePurpose" placeholder="请选择" clearable>
            <el-option label="定期监护" :value="1"></el-option>
            <el-option label="诊断" :value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="el-form-item--focus" label-width="95px" label="备注1">
          <el-input style="width: 520px !important; resize: none!important" class="ms-textarea rmk" type="textarea" maxlength="200" :row="1" v-model="msForm.generalInfo.rmk" placeholder="请输入备注" clearable></el-input>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="rmkNum >= 2" label-width="95px" label="备注2">
          <el-input style="width: 520px !important; resize: none!important" class="ms-textarea rmk" type="textarea" maxlength="200" :row="1" v-model="msForm.generalInfo.rmk2" placeholder="请输入备注" clearable></el-input>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="rmkNum >= 3" label-width="95px" label="备注3">
          <el-input style="width: 520px !important;resize: none!important" class="ms-textarea rmk" type="textarea" maxlength="200" :row="1" v-model="msForm.generalInfo.rmk3" placeholder="请输入备注" clearable></el-input>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="rmkNum >= 4" label-width="95px" label="备注4">
          <el-input style="width: 520px !important; resize: none!important" class="ms-textarea rmk" type="textarea" maxlength="200" :row="1" v-model="msForm.generalInfo.rmk4" placeholder="请输入备注" clearable></el-input>
        </el-form-item>
        <el-form-item class="el-form-item--focus" v-if="rmkNum >= 5" label-width="95px" label="备注5">
          <el-input style="width: 520px !important; resize: none!important" class="ms-textarea rmk" type="textarea" maxlength="200" :row="1" v-model="msForm.generalInfo.rmk5" placeholder="请输入备注" clearable></el-input>
        </el-form-item>
      </div>
    </el-form>
    <slot />
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import CommonJs from '@/views/medical/js/common.js'
import ToolsR from '../../../js/tool.js'
import Tool from './js/tool'
export default {
  name: 'RegisterUserIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      tool: Tool,
      that: this,
      monitorHazardFactor: 'monitorHazardFactor' + this.$msSystem.uuid(),
      disabled: false,
      ifRequiredMobile: false,
      ifRequiredPerCrpt: false,
      ifRequiredMarital: false,
      ifRequiredWorkType: false,
      idcTimer: null,
      seconds: 0,
      unationalList: [],
      idcOld: '',
      disableCertType: false,
      disabledPerCrpt: false,
      oldMsForm: {},
      timer: null,
      ifIdcReadInfo: false,
      wsAutoDllIdcRef: 'wsAutoDllIdcRef' + this.$msSystem.uuid(),
      originalMsForm: {
        rid: '',
        empId: '',
        lastBhkCode: '',
        settMethod: '',
        peMode: 1,
        ifOut: false,
        ifAppo: false,
        bebhkId: '',
        num: '',
        ifRhk: false,
        rhkIdList: [],
        ifDelayBhk: false,
        delayId: '',
        settStats: 0
      },
      badrsn: '',
      rmkNum: 0,
      copyForm: {
        generalInfo: {
          cardType: CodeEnum.CODE_TYPE_IDC.key,
          idc: '',
          personName: '',
          sex: '',
          age: '',
          birthday: '',
          mobileTel: '',
          country: CodeEnum.CODE_TYPE_COUNTRY.key,
          userNation: CodeEnum.CODE_TYPE_USER_NATION.key,
          maritalStatus: '',
          familyAddr: '',
          curAddrZoneCode: '',
          labelList: [],
          examinePurpose: 1,
          rmk: '',
          rmk2: '',
          rmk3: '',
          rmk4: '',
          rmk5: ''
        },
        businessInfo: {
          degreeEdu: {
            key: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
            value: ''
          }
        }
      },
      msForm: {
        // 通用信息
        generalInfo: {
          cardType: CodeEnum.CODE_TYPE_IDC.key,
          idc: '',
          personName: '',
          sex: '',
          age: '',
          birthday: '',
          mobileTel: '',
          country: CodeEnum.CODE_TYPE_COUNTRY.key,
          userNation: CodeEnum.CODE_TYPE_USER_NATION.key,
          maritalStatus: '',
          familyAddr: '',
          curAddrZoneCode: '',
          labelList: [],
          examinePurpose: 1,
          rmk: '',
          rmk2: '',
          rmk3: '',
          rmk4: '',
          rmk5: ''
        },
        // 业务信息
        businessInfo: {
          perCrpt: {
            key: [CodeEnum.PE_EMPLOYED.key, CodeEnum.PE_HIRE.key, CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key, CodeEnum.PE_WELFARE.key],
            value: '',
            rid: ''
          },
          workCrpt: {
            key: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
            value: '',
            rid: ''
          },
          orgName: {
            key: [CodeEnum.PE_EMPLOYED.key, CodeEnum.PE_HIRE.key, CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key, CodeEnum.PE_WELFARE.key],
            value: ''
          },
          certType: {
            key: [CodeEnum.PE_EMPLOYED.key],
            value: ''
          },
          peCode: {
            key: [CodeEnum.PE_PUBLIC.key],
            value: ''
          },
          degreeEdu: {
            key: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
            value: ''
          },
          moniType: {
            key: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
            value: CodeEnum.MON_CONVENTIONAL.key
          },
          position: {
            key: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
            value: ''
          },
          workState: {
            key: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
            value: ''
          },
          workNum: {
            key: [CodeEnum.PE_EMPLOYED.key, CodeEnum.PE_HIRE.key, CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key, CodeEnum.PE_WELFARE.key],
            value: ''
          },
          workType: {
            key: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
            value: ''
          },
          workOther: {
            key: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
            value: ''
          },
          badrsnList: {
            key: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
            value: []
          },
          expoHazards: {
            key: [CodeEnum.PE_PROFESSIONAL.key],
            value: ''
          },
          expoRaHazards: {
            key: [CodeEnum.PE_RADIATION.key],
            value: ''
          },

          prfraysrtList: {
            key: [CodeEnum.PE_RADIATION.key],
            value: []
          }
        }
      },
      rules: {
        cardType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择证件类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        idc: [
          {
            required: true,
            validator: (rule, value, callback) => Tool.validatorTypeIdc(rule, value, callback, this.msForm.generalInfo.cardType, this),
            trigger: ['blur']
          }
        ],
        personName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入人员姓名')
            },
            trigger: ['change', 'blur']
          }
        ],
        sex: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择性别')
            },
            trigger: ['change', 'blur']
          }
        ],
        age: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入年龄')
            },
            trigger: ['change', 'blur']
          }
        ],
        birthday: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择出生日期')
            },
            trigger: ['change', 'blur']
          }
        ],
        mobileTel: [
          {
            required: true,
            validator: this.$msValidate.mobilePhone,
            trigger: ['change', 'blur']
          }
        ],
        'generalInfo.maritalStatus': [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择婚姻状况')
            },
            trigger: ['change', 'blur']
          }
        ],
        curAddrZoneCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入现住址')
            },
            trigger: ['change', 'blur']
          }
        ],
        certType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择发证类别')
            },
            trigger: ['change', 'blur']
          }
        ],
        peCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ],
        perCrpt: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入企业名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        workCrpt: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入用工单位')
            },
            trigger: ['change', 'blur']
          }
        ],
        moniType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择监测类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        workState: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择在岗状态')
            },
            trigger: ['change', 'blur']
          }
        ],
        workType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择工种')
            },
            trigger: ['change', 'blur']
          }
        ],
        badrsnList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择危害因素类别')
            },
            trigger: ['change', 'blur']
          }
        ],
        expoHazards: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return Tool.validateExpoHazards(rule, value, callback, 1)
            },
            trigger: ['change', 'blur']
          }
        ],
        expoRaHazards: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return Tool.validateExpoHazards(rule, value, callback, 2)
            },
            trigger: ['change', 'blur']
          }
        ],

        prfraysrtList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return Tool.validatorprfraysrtList(rule, value, callback, this)
            },
            trigger: ['change', 'blur']
          }
        ],
        examinePurpose: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择检查目的')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      fsAgeLimit: '',
      zyAgeLimit: '',
      canClearDepartmentOrder: true // 是否可清空部门和工号（详情回显时，应该禁止）
    }
  },
  watch: {
    msForm: {
      handler(v) {
        // 保存复用可能用到的信息
        this.copyForm = { generalInfo: {}, businessInfo: {} }
        this.copyForm.generalInfo.cardType = this.msForm.generalInfo.cardType
        this.copyForm.generalInfo.idc = this.msForm.generalInfo.idc
        this.copyForm.generalInfo.personName = this.msForm.generalInfo.personName
        this.copyForm.generalInfo.sex = this.msForm.generalInfo.sex
        this.copyForm.generalInfo.age = this.msForm.generalInfo.age
        this.copyForm.generalInfo.birthday = this.msForm.generalInfo.birthday
        this.copyForm.generalInfo.mobileTel = this.msForm.generalInfo.mobileTel
        this.copyForm.generalInfo.country = this.msForm.generalInfo.country
        this.copyForm.generalInfo.userNation = this.msForm.generalInfo.userNation
        this.copyForm.generalInfo.maritalStatus = this.msForm.generalInfo.maritalStatus
        this.copyForm.generalInfo.familyAddr = this.msForm.generalInfo.familyAddr
        this.copyForm.generalInfo.curAddrZoneCode = this.msForm.generalInfo.curAddrZoneCode
        this.copyForm.generalInfo.labelList = this.msForm.generalInfo.labelList
        this.copyForm.businessInfo.degreeEdu = this.msForm.businessInfo.degreeEdu

        this.$emit('validateMsForm')
        // 从业体检
        if (!v.businessInfo.certType.value && this.PeTypeList.indexOf(CodeEnum.PE_EMPLOYED.key) !== -1) {
          // 清空消息提示
          this.$emit('eventMessageRemind', [], true)
        }
        if (!v.businessInfo.certType.value || !v.generalInfo.idc || !v.generalInfo.cardType) return
        // 获取健康证的接口
        Tool.healthCertificate(this)
      },
      deep: true
    },
    // 证件类型
    'msForm.generalInfo.cardType'(newValue, oldValue) {
      if (newValue !== CodeEnum.CODE_TYPE_IDC.key && this.disabled) {
        // 切换证件类型非身份证，解除禁止
        this.disabled = false
      }

      // 证件类型从护照、其他切回身份证等 默认赋值国籍、民族
      if ((oldValue === CodeEnum.CODE_TYPE_PASSPORT.key || oldValue === CodeEnum.CODE_TYPE_OTHER.key) && newValue) {
        this.msForm.generalInfo.country = CodeEnum.CODE_TYPE_COUNTRY.key
        this.msForm.generalInfo.userNation = CodeEnum.CODE_TYPE_USER_NATION.key
        this.$refs.country.setEchoCodeNo(this.msForm.generalInfo.country)
      }
      // 取消校验
      this.$nextTick(() => {
        this.$refs['msForm'].clearValidate([`generalInfo.idc`])
      })
    },
    // 证件号码
    'msForm.generalInfo.idc'(newValue, oldValue) {
      this.disabled = false
      if (!newValue) {
        if (this.msForm.generalInfo.cardType === CodeEnum.CODE_TYPE_IDC.key || /(^\d{15}$)|(^\d{17}(\d|X)$)/.test(oldValue)) {
          // 清除身份证号码 要同时清除性别、出生日期、年龄
          this.msForm.generalInfo.sex = ''
          this.$refs.sex.setEchoCodeNo(this.msForm.generalInfo.sex)
          this.msForm.generalInfo.birthday = ''
        }
        return
      }
      if (!CommonJs.ifIdcCode(newValue)) return
      // 证件类型(身份证)
      this.msForm.generalInfo.cardType = CodeEnum.CODE_TYPE_IDC.key
      this.$refs.cardType.setEchoCodeNo(this.msForm.generalInfo.cardType)
      // 获取出生日期
      const birthday = newValue.substring(6, 10) + '-' + newValue.substring(10, 12) + '-' + newValue.substring(12, 14)
      //  获取性别
      this.msForm.generalInfo.sex = newValue.substr(16, 1) % 2 == 1 ? CodeEnum.CODE_SEX_MAN.key : CodeEnum.CODE_SEX_WOMAN.key
      this.$set(this.msForm.generalInfo, 'birthday', birthday === '--' ? '' : birthday)
      this.$refs.sex.setEchoCodeNo(this.msForm.generalInfo.sex)
      this.disabled = true
    },
    // 通过出生日期获取年龄
    'msForm.generalInfo.birthday'(newValue) {
      this.msForm.generalInfo.age = Tools.getAge(newValue)
      this.$set(this.msForm.generalInfo, 'age', this.msForm.generalInfo.age)
      if (newValue) {
        CommonJs.ageLimitNoticeMessage(this, this.PeTypeList, this.msForm.generalInfo.age, this.fsAgeLimit, this.zyAgeLimit)
        if ((this.PeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 || this.PeTypeList.indexOf(CodeEnum.PE_RADIATION.key) !== -1) && Number(this.msForm.generalInfo.age) > 65) {
          // 消息提醒
          this.$emit('eventMessageRemind', [`当前人员年龄超过65周岁，请确认是否进行职业体检登记`] || [], true)
        } else {
          this.$emit('eventMessageRemind', [], true)
        }
      }
    },
    // 国籍
    'msForm.generalInfo.country'(newValue) {
      if (newValue !== CodeEnum.CODE_TYPE_COUNTRY.key) {
        this.msForm.generalInfo.userNation = ''
      }
      // 民族赋值
      this.$refs.userNation.setEchoCodeNo(this.msForm.generalInfo.userNation)
    },
    // 监听原始数据sex vuex赋值
    'msForm.generalInfo.sex'(newValue) {
      // 原始数据与vuex中的数据相同 return
      if (newValue === this.registerSex) return
      this.$store.commit('REGISTER_USER_INFO', { sex: newValue })
    },
    // 监听vuex中的sex，赋值给原始数据
    registerSex(newValue) {
      // 原始数据与vuex中的数据相同 return
      if (newValue === this.msForm.generalInfo.sex) return
      this.msForm.generalInfo.sex = newValue
      // 组件赋值
      this.$nextTick(() => {
        this.$refs.sex.setEchoCodeNo(newValue)
      })
    },
    // 监听原始数据在岗状态 vuex赋值
    'msForm.businessInfo.workState.value'(newValue) {
      // 清除vuex中的后加的在岗状态不符合的项目组合
      CommonJs.removeAfterWorkState(this, newValue, this.$store.state.Register.registerBhkitmcombi.afterList, 'REGISTER_BHKITMCOMBI')
      // 原始数据与vuex中的数据相同 return
      if (newValue === this.registerWorkState) return
      // 转岗
      if (this.ifTransfer) return
      this.$store.commit('REGISTER_USER_INFO', { workState: newValue })
      // 判断是否存在职业或放射套餐
      if (CommonJs.ifPeBhkSchList(this.registerBhkschList)) {
        // 清除所有的vuex中的危害因素
        this.$store.commit('REGISTER_USER_INFO', { expoHazardsList: [] })
        // 清除vuex中的职业和放射的套餐-套餐中项目组合-套餐中收费项目-恢复vuex中的套餐中的项目组合的是否被替换ifReplaced：false-清除vuex中的替换的项目组合
        ToolsR.removePeTypeBhkschList(this, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
      } else {
        // 清除非体检费的保存
        this.$store.commit('REGISTER_CHGITM', { nonMiffeList: [] })
        // 调取危害因素获取对应项目组合接口
        ToolsR.getHazardList(this)
      }
    },
    // 监听vuex在岗状态 赋值给原始数据
    registerWorkState(newValue) {
      // 原始数据与vuex中的数据相同 return
      if (newValue === this.msForm.businessInfo.workState.value) return
      this.msForm.businessInfo.workState.value = newValue
      this.$nextTick(() => {
        this.$refs.wrksta && this.$refs.wrksta.setEchoWrkstaCode(newValue)
      })
    },
    // 监听原始数据中危害因素 vuex赋值
    'msForm.businessInfo.badrsnList.value': {
      handler(v) {
        this.badrsn = v.map(item => item.badrsnName).join('、')
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.hazardsSame(this, v, this.registerBadrsnList)) return
        // 转岗
        if (this.ifTransfer) return
        this.$store.commit('REGISTER_USER_INFO', {
          expoHazardsList: ToolsR.hazardsHandler(v)
        })
        // 清除vuex中的职业和放射的套餐-套餐中项目组合-套餐中收费项目-恢复vuex中的套餐中的项目组合的是否被替换ifReplaced：false-清除vuex中的替换的项目组合
        ToolsR.removePeTypeBhkschList(this, [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key])
        // 调取危害因素获取对应项目组合接口
        ToolsR.getHazardList(this)
        // 清除非体检费
        if (!v.length) {
          CommonJs.removeEquList(this, this.$store.state.Register.registerBhkitmcombi.afterList, 'REGISTER_BHKITMCOMBI')
        }
      },
      deep: true
    },
    // 监听vuex中的危害因素，赋值给原始数据
    registerBadrsnList: {
      handler(v) {
        if (!v.length) {
          this.setExpoHazardInfo({ expoHazards: '', expoRaHazards: '' })
        }
        // 如果原始数据与vuex中的数据相同，则return
        if (CommonJs.hazardsSame(this, this.msForm.businessInfo.badrsnList.value, v)) return
        // 赋值vuex中的危害因素集合去除套餐ID之后给原始数据
        this.msForm.businessInfo.badrsnList.value = []
        this.msForm.businessInfo.badrsnList.value = ToolsR.hazardsHandler(v)
        // 危害因素回显、危害因素类别赋值
        this.setHazards()
      },
      deep: true
    },
    ifTransfer() {
      Tool.msFormClearValidate(this)
    },
    // 监听体检类型变化
    PeTypeList: {
      handler(v, oldV) {
        // 获取当前登录人的地区编码-市(公卫主检)
        if (v.indexOf(CodeEnum.PE_PUBLIC.key) !== -1) {
          const subZoneCode12 = !this.msForm.generalInfo.curAddrZoneCode ? CommonJs.subZoneCode(this, this.users) : this.msForm.generalInfo.curAddrZoneCode
          this.$nextTick(() => {
            this.$refs.zoneCodeArea && this.$refs.zoneCodeArea.initSearch(subZoneCode12)
          })
        } else {
          this.msForm.generalInfo.curAddrZoneCode = ''
        }
        // 联系方式根据参数控制是否必填
        this.$msApiCache.parameterCacheValue(this, 'PETYPE_PHONE_MUST', data => {
          this.ifRequiredMobile = this.hasIntersection(data, v)
        })
        // 婚姻状况根据参数控制是否必填
        this.$msApiCache.parameterCacheValue(this, 'PETYPE_MARITAL_MUST', data => {
          this.ifRequiredMarital = this.hasIntersection(data, v)
        })
        // 企业名称根据参数控制是否必填
        this.$msApiCache.parameterCacheValue(this, 'PETYPE_CRPT_MUST', data => {
          this.ifRequiredPerCrpt = this.hasIntersection(data, v)
        })
        // 工种根据参数控制是否必填
        this.$msApiCache.parameterCacheValue(this, 'PETYPE_WORK_TYPE_MUST', data => {
          this.ifRequiredWorkType = this.hasIntersection(data, v)
        })
        // 在岗状态组件过滤（职业、放射）
        CommonJs.filterWrkstaList(this, this.PeTypeList, 'wrksta', 1)
        // 职业、放射危害因素组件过滤显示
        CommonJs.filterhazardList(this, this.PeTypeList, 'hazardIndex')

        // 职业、放射体检
        if (v.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 || v.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
          // 用工单位显示
          this.$nextTick(() => {
            const ifActive = this.msForm.businessInfo.moniType.value !== CodeEnum.MON_INITIATIVE.key ? false : true
            this.$refs.workCrpt && this.$refs.workCrpt.setCrpt(this.msForm.businessInfo.perCrpt, ifActive)
            // 用工单位
            this.$nextTick(() => {
              this.$refs.workCrpt && this.$refs.workCrpt.setEchoCrptId(this.msForm.businessInfo.workCrpt.value)
            })
          })
          // 在岗状态
          this.$nextTick(() => {
            this.$refs.wrksta && this.$refs.wrksta.setEchoWrkstaCode(this.msForm.businessInfo.workState.value)
          })
          if (!this.msForm.generalInfo.examinePurpose) {
            this.msForm.generalInfo.examinePurpose = 1
          }
          // 监测类型-默认值 CodeEnum.MON_CONVENTIONAL.key
          if (this.msForm.businessInfo.moniType.value) return
          // 默认值
          this.msForm.businessInfo.moniType.value = CodeEnum.MON_CONVENTIONAL.key
          this.$refs.monitor && this.$refs.monitor.setKey(this.msForm.businessInfo.moniType.value)
        } else {
          this.msForm.generalInfo.examinePurpose = ''
        }
        Tool.msFormClearValidate(this)
      },
      deep: true
    },
    // 监听套餐-获取发证类别
    registerBhkschList: {
      handler(newVlue, oldValue) {
        this.disableCertType = false
        // 套餐改变之后是否存在从业套餐-否/清除发证类别
        if (!CommonJs.ifEmpBhkSchList(newVlue, oldValue)) return CommonJs.clearCertType(this, 'certType')
        const obj = newVlue.find(item => item.certType)
        if (!obj) return
        // 套餐回显发证类别禁用
        this.disableCertType = true
        // 父组件调用，根据套餐选择回显发证类别
        this.msForm.businessInfo.certType.value = obj.certType
        this.$nextTick(() => {
          this.$refs.certType && this.$refs.certType.setEchoCodeNo(obj.certType)
        })
      },
      deep: true
    },
    'msForm.businessInfo.moniType.value': {
      async handler(newValue) {
        // 设置vuex中监测危害因素的值
        this.$store.commit('REGISTER_MONI_TYPE', newValue)
        const ifActive = newValue !== CodeEnum.MON_INITIATIVE.key ? false : true
        // 主动监测 过滤是否主动监测企业
        this.$refs.perCrpt && this.$refs.perCrpt.setIfActiveCrpt(ifActive)
        // 判断当前选择企业是否是主动监测企业
        const flag = await CommonJs.ifActiveCrpt(this, this.msForm.businessInfo.perCrpt.rid)
        if ((!flag && ifActive) || (flag && newValue && !ifActive)) {
          this.msForm.businessInfo.perCrpt.value = ''
          this.msForm.businessInfo.perCrpt.rid = ''
          this.msForm.businessInfo.workCrpt.value = ''
          this.msForm.businessInfo.workCrpt.rid = ''
          this.$refs.perCrpt && this.$refs.perCrpt.setEchoCrptId(null)
          this.$refs.workCrpt && this.$refs.workCrpt.setCrpt(this.msForm.businessInfo.perCrpt, ifActive)
        }
        this.$refs.perCrpt && this.$refs.perCrpt.setEchoCrptId(this.msForm.businessInfo.perCrpt.value)
        // 更新工种
        this.$nextTick(() => {
          this.$refs.workType && this.$refs.workType.setActiveMonCodeList(ifActive, this.msForm.businessInfo.workCrpt.value, this.msForm.businessInfo.workType.value, this.msForm.businessInfo.workOther.value)
          // this.$refs.workType && this.$refs.workType.setEchoCodeNo(this.msForm.businessInfo.workType.value, this.msForm.businessInfo.workOther.value)
        })
        // 转岗
        if (this.ifTransfer) return
      },
      deep: true,
      immediate: true
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    displayItem() {
      if (!this.ifTransfer && Tool.accordPeType(this.PeTypeList, this.msForm.businessInfo.prfraysrtList.key)) return 'display: inline-block !important'
      return 'display: none !important'
    },
    // 危害因素组件禁用
    hazardDisabled() {
      let flag = false
      // 复检、已主检  有职业、放射套餐且收费不能修改
      if (this.differenceType === 2 || this.registerIfDgn || (CommonJs.ifPeBhkSchList(this.registerBhkschList) && (this.registerIfSett || this.registerIfChgdhx || this.registerIfExve || this.registerIfCollection))) {
        flag = true
      }
      // 在岗状态是职业和放射不通用在岗状态 且已收费等（不包含套餐）
      if (this.msForm.businessInfo.workState.value && !CommonJs.CommonWorkStateList().includes(this.msForm.businessInfo.workState.value) && (this.registerIfSett || this.registerIfChgdhx || this.registerIfExve || this.registerIfCollection)) {
        flag = true
      }
      return flag
    },
    // 获取vuex中预约、复检、今日登记
    differenceType() {
      return this.$store.state.Register.registerDiff
    },
    // 获取vuex中是否已主检
    registerIfDgn() {
      return this.$store.state.Register.registerIfDgn
    },
    // 获取vuex中的套餐
    registerBhkschList() {
      return this.$store.state.Register.registerBhkschList
    },
    // 获取vuex中的项目组合
    duplicateList() {
      return this.$store.state.Register.registerBhkitmcombi.duplicateList
    },
    // 获取vuex中是否已结算
    registerIfSett() {
      return this.$store.state.Register.registerConditions.registerIfSett
    },
    // 获取vuex中是否合成通知单
    registerIfChgdhx() {
      return this.$store.state.Register.registerConditions.registerIfChgdhx
    },
    // 获取vuex中是否单科录入
    registerIfExve() {
      return this.$store.state.Register.registerConditions.registerIfExve
    },
    // 获取vuex中是否是否前置完成
    registerIfCollection() {
      return this.$store.state.Register.registerConditions.registerIfCollection
    },
    // 获取vuex中的体检类型
    PeTypeList() {
      return this.$store.state.Register.registerPeTypeList
    },
    // 获取vuex中的转岗信息
    ifTransfer() {
      return this.$store.state.Register.registerIfTransfer
    },
    // 获取vuex中的性别
    registerSex() {
      return this.$store.state.Register.registerUserInfo.sex
    },
    // 获取vuex中的在岗状态
    registerWorkState() {
      return this.$store.state.Register.registerUserInfo.workState
    },
    // 获取vuex中的危害因素
    registerBadrsnList() {
      return this.$store.state.Register.registerUserInfo.expoHazardsList
    }
  },
  created() {
    this.$msApiCache.parameterCacheValue(this, 'REGISTER_RMK_NUM', data => {
      if (data >= 2) {
        this.rmkNum = data
        for (let i = 1; i < data; i++) {
          this.$set(this.msForm.generalInfo, '备注' + (i + 1), '')
        }
      }
    })
    // 获取职业放射卫生登记年龄
    Tools.registerAgeLimit(this, res => {
      this.fsAgeLimit = res.fsAgeLimit
      this.zyAgeLimit = res.zyAgeLimit
    })
  },
  mounted() {
    Tool.addEnterListener()
    this.$nextTick(() => {
      this.idcfocue()
    })
    // 获取民族码表数据
    this.getNationalList()
    // 联系方式是否必输在线参数配置 1必输
    // this.phoneRequired()
    // 初始化数据
    this.setInitTimeout()
  },
  methods: {
    // 判断是否有交集
    hasIntersection(str, arr) {
      if (!str) return false
      // 将字符串拆分为数组，并转换为数字
      const numsFromString = str?.split(',').map(Number)
      // 检查是否有交集
      return numsFromString?.some(num => arr.includes(num))
    },
    //初始化校验
    clearValidate() {
      this.$nextTick(() => {
        this.$refs['msForm'] && this.$refs['msForm'].clearValidate([`businessInfo.badrsnList.value`, 'businessInfo.prfraysrtList.value'])
      })
    },
    // 数据初始化
    initOldMsForm() {
      Tool.initMsForm(this)
    },
    // 光标自动定位到证件号码输入框
    idcfocue() {
      this.$nextTick(() => {
        this.$refs.idc && this.$refs.idc.focus()
      })
    },
    // 数据初始化
    setInitTimeout() {
      this.clearInitTimeout()
      this.timer = setTimeout(() => {
        this.initOldMsForm()
      }, 1000)
    },
    // 清除
    clearInitTimeout() {
      if (this.timer === null) return
      clearTimeout(this.timer)
      this.timer = null
    },
    // 出生日期获取光标
    changeDateFocus() {
      Tool.changeDateFocus(this)
    },
    // 身份证手动读卡
    idcManualReadInfo() {
      if (this.differenceType !== 0 || this.originalMsForm.rid) return
      this.$refs[`${this.wsAutoDllIdcRef}`] &&
        this.$refs[`${this.wsAutoDllIdcRef}`].send({
          apuType: 'IDC',
          operate: 'readIDC',
          port: '1001'
        })
    },
    // 身份证读卡信息回显
    idcReadInfo(result) {
      if (result['state'] !== undefined || result['content'] === undefined) return
      const data = result['content']
      if (data.success != '1') return
      // 数据相同，返回
      if (this.msForm.generalInfo.idc === data.IDCard) return
      this.msForm.generalInfo.idc = data.IDCard
      this.msForm.generalInfo.personName = data.Name
      this.msForm.generalInfo.rmk = data.rmk
      this.msForm.generalInfo.sex = data.Sex
      this.msForm.generalInfo.birthday = data.BirthDay
      this.msForm.generalInfo.familyAddr = data.Address
      this.msForm.generalInfo.mobileTel = ''
      // 证件类型修改
      this.msForm.generalInfo.cardType = CodeEnum.CODE_TYPE_IDC.key
      this.$refs.cardType.setEchoCodeNo(CodeEnum.CODE_TYPE_IDC.key)
      // 国籍修改
      this.msForm.generalInfo.country = CodeEnum.CODE_TYPE_COUNTRY.key
      this.$refs.country.setEchoCodeNo(CodeEnum.CODE_TYPE_COUNTRY.key)
      // 获取民族信息codeNo、民族组件回显
      Tool.unationalCodeNo(this, data.Nation)
      // 获取人员历史信息
      Tool.empInfoAndBhkInfo(this, true, data.PhotoPath)
      // 图片回显
      this.$emit('eventRegisterPortrait', data.PhotoPath, true)
    },

    // 获取民族码表数据
    getNationalList() {
      // 从本地磁盘没有获取到在码表配置时，请求在线参数的接口数据
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_NATIONAL.key, data => {
        this.unationalList = data
      })
    },

    // 证件号码输入框校验（身份证）
    idcOnKeyUp(e) {
      // 小写字母自动转为大写 toUpperCase()
      this.msForm.generalInfo.idc = this.msForm.generalInfo.idc.toUpperCase()
      // 身份证校验
      if (this.msForm.generalInfo.cardType === CodeEnum.CODE_TYPE_IDC.key) {
        this.msForm.generalInfo.idc = this.msForm.generalInfo.idc.replace(/[^(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)]/g, '')
      }
    },
    // 获取联系方式的在线配置参数
    phoneRequired() {
      this.$msApiCache.parameterCacheValue(this, CodeEnum.REGISTRATION_PHONE.key, parameterValue => {
        this.ifRequiredMobile = parameterValue === '1' ? true : false
      })
    },
    // 现住址
    changeArea() {
      this.msForm.generalInfo.curAddrZoneCode = this.$refs.zoneCodeArea && this.$refs.zoneCodeArea.getChooseArea() && this.$refs.zoneCodeArea.getChooseArea().zoneCode12
    },

    // 证件类型
    simpleCodeChangeCardType() {
      this.msForm.generalInfo.cardType = (this.$refs.cardType && this.$refs.cardType.getSimpleCode() && this.$refs.cardType.getSimpleCode().codeNo) || ''
      // 证件类型是护照、其他 清除国籍、民族
      if (this.msForm.generalInfo.cardType === CodeEnum.CODE_TYPE_PASSPORT.key || this.msForm.generalInfo.cardType === CodeEnum.CODE_TYPE_OTHER.key) {
        // 清除国籍、民族
        this.msForm.generalInfo.country = ''
        this.$refs.country.setEchoCodeNo(this.msForm.generalInfo.country)
      }
    },
    // 性别
    simpleCodeChangeSex(ifCopy) {
      const newSex = (this.$refs.sex && this.$refs.sex.getSimpleCode() && this.$refs.sex.getSimpleCode().codeNo) || ''
      // 判断是否有相关性别的信息要清除
      if (CommonJs.ifSexClearInfo(newSex, this.registerBhkschList, this.duplicateList, this.$store.state.Register.registerBhkitmcombi.bhkschList)) {
        // 有相关性别需要清除（弹框提示）
        Tool.messageSexPromptInfo(this, newSex, this.msForm.generalInfo.sex, ifCopy)
      } else {
        this.msForm.generalInfo.sex = (this.$refs.sex && this.$refs.sex.getSimpleCode() && this.$refs.sex.getSimpleCode().codeNo) || ''
      }
    },
    // 国籍
    simpleCodeChangeCountry() {
      this.msForm.generalInfo.country = this.$refs.country && this.$refs.country.getSimpleCode() && this.$refs.country.getSimpleCode().codeNo
    },
    // 民族
    simpleCodeChangeUserNation() {
      this.msForm.generalInfo.userNation = this.$refs.userNation && this.$refs.userNation.getSimpleCode() && this.$refs.userNation.getSimpleCode().codeNo
    },
    // 婚姻状况
    simpleCodeChangeMaritalStatus() {
      this.msForm.generalInfo.maritalStatus = this.$refs.maritalStatus && this.$refs.maritalStatus.getSimpleCode() && this.$refs.maritalStatus.getSimpleCode().codeNo
    },
    // 人员标签选择
    eventTagConfirm() {
      const labelList = this.$refs.registerTagIndex && this.$refs.registerTagIndex.getCheckDataList()
      this.msForm.generalInfo.labelList = labelList.map(e => e.labelCode)
    },
    // 文化程度
    simpleCodeChangeDegreeEdu() {
      this.msForm.businessInfo.degreeEdu.value = this.$refs.degreeEdu && this.$refs.degreeEdu.getSimpleCode() && this.$refs.degreeEdu.getSimpleCode().codeNo
    },
    // 发证类别
    simpleCodeChangeCertType() {
      this.msForm.businessInfo.certType.value = this.$refs.certType && this.$refs.certType.getSimpleCode() && this.$refs.certType.getSimpleCode().codeNo
    },
    // 监测类型
    eventMonitorChange() {
      this.msForm.businessInfo.moniType.value = (this.$refs.monitor && this.$refs.monitor.getKey()) || ''
    },
    // 部门
    eventInputContentChange() {
      this.msForm.businessInfo.orgName.value = (this.$refs.afterOrgan && this.$refs.afterOrgan.getInput()) || ''
    },
    // 在岗状态
    eventWrkstaChange() {
      this.msForm.businessInfo.workState.value = this.$refs.wrksta && this.$refs.wrksta.getWrksta() && this.$refs.wrksta.getWrksta().wrkstaCode
    },
    // 清除危害因素
    setclearHazardList() {
      this.msForm.businessInfo.badrsnList.value = []
      this.$refs.hazardIndex && this.$refs.hazardIndex.setEchoCheckDataCodeList([])
      Tool.expoHazards(this)
      // 清除form表单校验
      this.$nextTick(() => {
        this.$refs['msForm'].clearValidate([`businessInfo.badrsnList.value`])
      })
    },
    // 工种
    simpleCodeChangeWorkType(res) {
      this.msForm.businessInfo.workType.value = res?.codeNo || ''
      this.msForm.businessInfo.workOther.value = res?.otherValue || ''
      this.$nextTick(() => {
        this.$refs.msForm.validateField('businessInfo.workType.value')
      })
    },
    // 企业
    eventCrptChange() {
      // 判断是否有要清除的企业套餐
      if (CommonJs.ifCompanyClearInfo(this.registerBhkschList)) {
        // 清除企业套餐
        Tool.messageCompanyPromptInfo(this, this.msForm.businessInfo.perCrpt.value, 1)
      } else {
        Tool.eventChangeCrpt(this)
      }
      // 清空部门和工号
      Tool.clearDepartmentOrder(this)
    },
    // 用工
    eventWorkCrptChange() {
      // 判断是否有要清除的企业套餐
      if (CommonJs.ifCompanyClearInfo(this.registerBhkschList) && this.msForm.businessInfo.perCrpt.value !== this.msForm.businessInfo.workCrpt.value) {
        // 清除企业套餐
        Tool.messageCompanyPromptInfo(this, this.msForm.businessInfo.workCrpt.value, 2)
      } else {
        Tool.eventChageWorkPt(this)
      }
      // 清空部门和工号
      Tool.clearDepartmentOrder(this)
    },
    // 设置部门下拉选择，传出企业rid
    setParameters() {
      this.msForm.businessInfo.workCrpt.value = this.$refs.workCrpt && this.$refs.workCrpt.getCrpt() && this.$refs.workCrpt.getCrpt().rid
      const rid = this.msForm.businessInfo.workCrpt.value ? this.msForm.businessInfo.workCrpt.value : this.msForm.businessInfo.perCrpt.value
      // 部门下拉框的选择(根据企业rid或用工单位rid)
      this.$refs.afterOrgan && this.$refs.afterOrgan.setCrptId(rid)
      // 设置企业rid
      this.$emit('eventChangePerCrptRid', {
        perCrptRid: this.msForm.businessInfo.perCrpt.value,
        workCrptRid: this.msForm.businessInfo.workCrpt.value
      })
    },
    // 危害因素
    eventHazardConfirm(checkDataList) {
      if (!this.originalMsForm.rid || (!this.registerIfSett && !this.registerIfChgdhx && !this.registerIfExve && !this.registerIfCollection)) {
        // 关闭危害因素弹框
        this.closeHazardConfirm()
      } else {
        // 获取危害因素和在岗状态
        const hazards = Tool.getEventHazards(this, checkDataList)
        // 判断危害因素是否可以修改
        ToolsR.ifChangeHazardList(this, hazards)
      }
    },
    // 点X按钮清除危害因素
    // eventHazardClear() {
    //   this.$refs.hazardIndex && this.$refs.hazardIndex.setClear()
    // },
    // 关闭危害因素弹框
    closeHazardConfirm() {
      this.$refs.hazardIndex && this.$refs.hazardIndex.finalConfirm()
      // 职业、放射危害因素类别
      Tool.expoHazards(this)
    },
    // 危害因素组件回显
    setHazards() {
      this.$nextTick(() => {
        // 组件回显
        this.$refs.hazardIndex && this.$refs.hazardIndex.setEchoCheckDataCodeList(this.msForm.businessInfo.badrsnList.value.map(item => item.badrsnCode))
        this.$nextTick(() => {
          this.$refs.msForm.clearValidate([`businessInfo.badrsnList.value`])
        })
      })
    },

    // 放射照射种类
    eventExposureConfirm() {
      this.msForm.businessInfo.prfraysrtList.value = (this.$refs.exposureIndex && this.$refs.exposureIndex.getCheckDataList()) || []
    },
    // 获取历史人员信息（证件号码）
    empInfoAndBhkInfo(index) {
      if (!this.msForm.generalInfo.idc) return
      if (!index && this.idcOld === this.msForm.generalInfo.idc) return
      if (this.msForm.generalInfo.cardType === CodeEnum.CODE_TYPE_IDC.key && !CommonJs.ifIdcCode(this.msForm.generalInfo.idc)) return
      // 护照
      if (this.msForm.generalInfo.cardType === CodeEnum.CODE_TYPE_PASSPORT.key && !/^([A-Z]|[0-9]){5,17}$/g.test(this.msForm.generalInfo.idc)) return
      // 港澳台居民通行证
      const patt4 = /^[HM]{1}\d{8}$/
      const patt5 = /^[HM]{1}\d{10}$/
      const patt = /^(?:\d{8}|\d{10}|\d{18})$/
      if (this.msForm.generalInfo.cardType === CodeEnum.CODE_TYPE_PASS.key && !(patt4.test(this.msForm.generalInfo.idc) || patt5.test(this.msForm.generalInfo.idc) || patt.test(this.msForm.generalInfo.idc))) return
      // 军官证
      if (this.msForm.generalInfo.cardType === CodeEnum.CODE_TYPE_COME.key && !/^[\u4E00-\u9FA5](字第)([0-9A-Z]{4,8})(号?)$/g.test(this.msForm.generalInfo.idc)) return
      Tool.empInfoAndBhkInfo(this, false)
    },

    // 父组件调用，套餐等回显接触职业、放射危害因素类别
    setExpoHazardInfo({ expoHazards, expoRaHazards }) {
      // 职业
      this.msForm.businessInfo.expoHazards.value = expoHazards
      // 放射
      this.msForm.businessInfo.expoRaHazards.value = expoRaHazards
    },
    // 父组件调用，历史人员信息赋值
    setHistoryInfo() {
      Tool.setHistoryInfo(this)
    },
    // 微信扫码-历史人员信息赋值
    setWxEmpHistoryInfo(empInfo) {
      if (!empInfo) return
      Tool.setEmpInfo(empInfo)
    },
    // 父组件调用，给人员信息msForm赋值
    setData(emplyInfo, businessInfo, workInfoList, ifReadIdcInfo, ifCopy) {
      this.ifIdcReadInfo = ifReadIdcInfo === false ? ifReadIdcInfo : this.ifIdcReadInfo
      Tool.setEmplyInfo(this, emplyInfo, businessInfo, workInfoList, ifCopy)
    },

    setNum(num) {
      this.originalMsForm.num = num
      // this.msForm.generalInfo.num = num
    },
    // 父组件调用，给在岗状态、危害因素赋值
    setBadrsnList(workInfoList) {
      // 在岗状态赋值
      for (let i = 0; i < workInfoList.length; i++) {
        if (workInfoList[i].workState) {
          this.msForm.businessInfo.workState.value = workInfoList[i].workState
          break
        }
      }
      this.$nextTick(() => {
        this.$refs.wrksta && this.$refs.wrksta.setEchoWrkstaCode(this.msForm.businessInfo.workState.value)
      })

      // 获取危害因素
      const badrsnList = []
      workInfoList.map(item => {
        if (item.badrsnList && item.badrsnList.length) {
          item.badrsnList.map(val => {
            badrsnList.push(val)
          })
        }
      })
      // 设置危害因素组件回显
      this.$nextTick(() => {
        this.$refs.hazardIndex.setEchoCheckDataCodeList(badrsnList.map(item => item.hazards))
        // 职业、放射危害因素类别
        Tool.expoHazards(this)
      })
    },
    // 父组件调用，清除对应的体检类型的信息
    setClearRelatedPeTypeInfo(peType, mutexPeTypeList) {
      for (const i in this.msForm.businessInfo) {
        const intersectionArr = this.msForm.businessInfo[i].key.filter(v => mutexPeTypeList && mutexPeTypeList.length && mutexPeTypeList.includes(v))
        if (intersectionArr.length) {
          if (mutexPeTypeList.length && mutexPeTypeList.indexOf(peType) !== -1 && this.msForm.businessInfo[i].key.indexOf(peType) !== -1) {
            const newarr = this.msForm.businessInfo[i].key.filter(v => this.PeTypeList.includes(v))
            if (!newarr.length) {
              this.msForm.businessInfo[i].value = i === 'badrsnList' || i === 'prfraysrtList' ? [] : ''
              // 企业、用工单位rid
              Tool.removeRid(this, i)
            }
          } else if (this.msForm.businessInfo[i].key.indexOf(peType) === -1) {
            if (~~peType === 7) {
              // 转岗不清除企业、用工单位、监测类型、职务信息
              if (i !== 'perCrpt' && i !== 'workCrpt' && i !== 'moniType' && i !== 'position') {
                this.msForm.businessInfo[i].value = i === 'badrsnList' || i === 'prfraysrtList' ? [] : ''
              }
            } else {
              this.msForm.businessInfo[i].value = i === 'badrsnList' || i === 'prfraysrtList' ? [] : ''
              // 企业、用工单位rid
              Tool.removeRid(this, i)
            }
          }
        }
      }
      // 清除校验
      Tool.msFormClearValidate(this)
    },
    // 父组件调用，清空人员信息
    setClearUserInfo() {
      Tool.clearUserInfo(this)
      if (CommonJs.ifSexClearInfo('', this.registerBhkschList, this.duplicateList)) {
        // 清除vuex中对应的性别套餐、项目组合
        ToolsR.removeSexBhkschList(this, '')
      }
      // 清除form表单校验
      Tool.msFormClearValidate(this)
    },

    // 父组件调用，清空业务信息
    setClearBusiniessInfo() {
      Tool.clearBusiniessInfo(this)
    },

    // 父组件调用，判断是否有对应的体检类型的信息要清除
    getIfClearPeTypeInfo(peType, mutexPeTypeList, ifTransfer) {
      return Tool.ifClearPeTypeInfo(this, peType, mutexPeTypeList, ifTransfer)
    },

    // 父组件调用，清除在岗状态、危害因素等
    setClearHzards() {
      Tool.clearClearHzards(this)
    },

    // 父组件调用，获取原始数据
    getOldUserInfo() {
      return this.oldMsForm
    },

    // 父组件调用，获取岗位信息(非转岗)
    getWorkInfoList() {
      return Tool.getWorkInfoList(this)
    },

    // 父组件调用，获取危害因素
    getHazardList() {
      const workInfoList = Tool.getWorkInfoList(this)
      const hazardList = workInfoList.filter(item => item.peType === CodeEnum.PE_PROFESSIONAL.key || item.peType === CodeEnum.PE_RADIATION.key)
      return hazardList
    },

    // 父组件调用，获取人员信息msForm
    getData() {
      const obj = Object.assign({}, this.originalMsForm, this.msForm.generalInfo)
      const obj1 = {
        perCrpt: { rid: this.msForm.businessInfo.perCrpt.value || null },
        workCrpt: { rid: this.msForm.businessInfo.workCrpt.value || null },
        certType: this.msForm.businessInfo.certType.value,
        peCode: this.msForm.businessInfo.peCode.value,
        degreeEdu: this.msForm.businessInfo.degreeEdu.value,
        moniType: this.msForm.businessInfo.moniType.value,
        position: this.msForm.businessInfo.position.value
      }
      obj.workInfoList = this.getWorkInfoList()
      return Object.assign(obj, obj1)
    },

    // 父组件调用，提交必填验证
    getUserInfoValidate() {
      return Tool.userInfoValidate(this)
    },
    // 获取体检信息rid
    getBhkId() {
      return this.originalMsForm.rid
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {
    Tool.removeEnterListener()
    this.clearInitTimeout()
  }
}
</script>

<style lang="less" scoped>
.task {
  position: absolute;
  top: 255px;
  left: 18px;
}
/deep/.textformitem {
  .el-form-item__label {
    height: 43px !important;
    line-height: 48px !important;
  }
}
/deep/ .el-textarea__inner {
  max-height: 65px !important;
}
.register-user-index {
  /deep/ .ms-input-append-button-style {
    .el-input-group__append {
      padding: 1px 12px 0 24px !important;
    }
  }
  /deep/.ms-textarea .el-textarea__inner {
    overflow-y: auto !important;
  }
  /deep/.ms-select {
    .el-input__suffix {
      .el-icon-circle-close {
        line-height: 28px !important;
      }
    }
  }
  .register-user-index-info {
    box-sizing: border-box;
    display: flex;
    padding: 10px 18px 0;
    &-image {
      min-width: 155px;
    }
    &-box {
      flex-grow: 1;
      /deep/.ms-cascader-area .ms-input {
        width: 370px !important;
      }
    }
  }
  /deep/ .el-textarea__inner {
    height: 20px;
    max-height: 36px !important;
  }
}
</style>

<style lang="less"></style>
