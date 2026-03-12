<template>
  <div class="children-modify-info-index">
    <el-dialog custom-class="ms-dialog" title="修改信息" width="870px" :visible.sync="dialogVisible" :close-on-click-modal="false" append-to-body>
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" :rules="rules">
        <div class="children-modify-info-index-content">
          <el-form-item label-width="86px" prop="numStr.value" label="序号">
            <el-input class="ms-input" style="width: 160px !important" v-model="msForm.numStr.value" placeholder="" maxlength="50" clearable @input="$msValidate.number(msForm.numStr, 'value', 30000, 1, 0, 100000000000)"></el-input>
          </el-form-item>
          <br />
          <el-form-item label-width="86px" label="体检类型">
            <ms-select-business-multiple v-if="dialogVisible" :ref="peTypeRef" :innerWidth="160" dataKeyField="key" dataLabelField="value" :disabled="true"></ms-select-business-multiple>
          </el-form-item>
          <el-form-item label-width="70px" label="人员姓名" prop="personName.value" :rules="rules.personName">
            <el-input class="ms-input" v-model="msForm.personName.value" style="width: 70px !important" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="73px" label="证件类型" prop="cardTypeName.other" :rules="rules.cardType">
            <ms-select-simple ref="cardType" :defaultCodeNo="msForm.cardTypeName.other" @eventSimpleCodeChange="simpleCodeChangeCardType" codeTypeCode="1003" :innerWidth="130" :clearable="false"></ms-select-simple>
          </el-form-item>
          <el-form-item label-width="73px" label="证件号码" prop="idc.value" :rules="rules.idc">
            <el-input class="ms-input" style="width: 165px !important; text-transform: uppercase" ref="idc" @keyup.native="idcOnKeyUp" v-model.trim="msForm.idc.value" clearable :maxlength="msForm.cardTypeName.other && msForm.cardTypeName.other != codeEnum.CODE_TYPE_OTHER.key ? 18 : ''"></el-input>
          </el-form-item>
          <br />
          <el-form-item label-width="86px" label="出生日期" prop="birthdayStr.value" :error="msForm.birthdayStr.error" :rules="rules.birthday">
            <el-date-picker style="width: 160px !important" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.birthdayStr.value" align="left" type="date" placeholder="" format="yyyy-MM-dd" value-format="yyyy-MM-dd" :picker-options="$msValidate.noOverToday()" @change="changeDate" :disabled="disabled"></el-date-picker>
          </el-form-item>
          <el-form-item label-width="70px" label="年龄" prop="ageStr.value" :error="msForm.ageStr.error" :rules="rules.age">
            <el-input class="ms-input" v-model="msForm.ageStr.value" style="width: 70px !important" placeholder="" clearable @input="$msValidate.number(msForm.ageStr, 'value', 3, 1, 0, 100)" @change="changeAge" :disabled="disabled"></el-input>
          </el-form-item>
          <el-form-item label-width="73px" label="性别" prop="sexName.other" :error="msForm.sexName.error" :rules="rules.sex">
            <ms-select-simple ref="sex" @eventSimpleCodeChange="simpleCodeChangeSex" codeTypeCode="1001" :innerWidth="130" :disabled="disabled"></ms-select-simple>
          </el-form-item>
          <el-form-item label-width="73px" label="国籍" prop="countryName.other" :error="msForm.countryName.error">
            <ms-select-simple ref="country" :defaultCodeNo="msForm.countryName.other" @eventSimpleCodeChange="simpleCodeChangeCountry" codeTypeCode="1013" :innerWidth="165"></ms-select-simple>
          </el-form-item>
          <br />
          <el-form-item label-width="86px" label="联系电话" prop="mobileTel.value" :rules="ifRequiredMobile ? rules.mobileTel : rules.noMobileTel">
            <el-input style="width: 160px !important" class="ms-input" v-model="msForm.mobileTel.value" placeholder="" clearable></el-input>
          </el-form-item>
          <!-- :rules="rules.maritalStatus" -->
          <el-form-item label-width="70px" label="婚姻状况" prop="maritalStatusName.other" :rules="ifRequiredMarital ? rules.maritalStatusName : [{ required: false }]">
            <ms-select-simple ref="maritalStatus" @eventSimpleCodeChange="simpleCodeChangeMaritalStatus" codeTypeCode="1007" :innerWidth="70"></ms-select-simple>
          </el-form-item>
          <el-form-item label-width="73px" label="民族" prop="userNationName.other" :error="msForm.userNationName.error">
            <ms-select-simple ref="userNation" :defaultCodeNo="msForm.userNationName.other" @eventSimpleCodeChange="simpleCodeChangeUserNation" codeTypeCode="1002" :innerWidth="130"></ms-select-simple>
          </el-form-item>
          <el-form-item
            label-width="73px"
            label="套餐名称"
            prop="signTypeName.value"
            :rules="[
              {
                required: ifPortfolio === 2,
                validator: (rule, value, callback) => {
                  return this.$msValidate.message(rule, value, callback, '请选择套餐名称')
                },
                trigger: ['change', 'blur']
              }
            ]"
            key="signTypeName"
          >
            <el-tooltip :content="msForm.signTypeName.value" placement="top-start" :disabled="msForm.signTypeName.value === undefined || msForm.signTypeName.value === null || msForm.signTypeName.value.trim() === ''">
              <el-input style="width: 165px !important" class="ms-input" v-model.trim="msForm.signTypeName.value" placeholder="" clearable></el-input>
            </el-tooltip>
          </el-form-item>
          <!-- 烟酒史 -->
          <template v-if="commonJs.accordPeType(peType, accordingForm.peProFession)">
            <el-form-item label-width="86px" label="吸烟情况" prop="smkstaStr.other">
              <el-select class="ms-select" popper-class="ms-select-popper" style="width: 160px !important" v-model="msForm.smkstaStr.other" placeholder="" @change="smkstaStrChange">
                <el-option v-for="item in exmitmsmkwin.smkstaList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item
              label-width="70px"
              label="吸烟量"
              prop="smkdaybleStr.value"
              :rules="[
                {
                  required: msForm.smkstaStr.other !== '1' && msForm.smkstaStr.other != '',
                  validator: (rule, value, callback) => {
                    return this.$msValidate.message(rule, value, callback, '请输入吸烟量')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input style="width: 120px !important" class="ms-input ms-input-composite" v-model="msForm.smkdaybleStr.value" @input="$msValidate.number($data['msForm']['smkdaybleStr'], 'value', -1, 0, 0)" clearable :disabled="msForm.smkstaStr.other === '1'">
                <template slot="append">支/天</template>
              </el-input>
            </el-form-item>
            <el-form-item
              label-width="60px"
              label="烟龄"
              prop="smkyerqtyStr.value"
              :rules="[
                {
                  required: msForm.smkstaStr.other !== '1' && msForm.smkstaStr.other != '',
                  validator: (rule, value, callback) => {
                    return this.$msValidate.message(rule, value, callback, '请输入烟龄')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-input ms-input-composite" style="width: 100px !important" v-model="msForm.smkyerqtyStr.value" @input="$msValidate.number($data['msForm']['smkyerqtyStr'], 'value', -1, 0, 0)" clearable :disabled="msForm.smkstaStr.other === '1'">
                <template slot="append">年</template>
              </el-input>
            </el-form-item>
            <span style="padding-left: 16px"></span>
            <el-form-item
              label-width="16px"
              label=" "
              prop="smkmonthStr.value"
              :rules="[
                {
                  required: msForm.smkstaStr.other !== '1' && msForm.smkstaStr.other != '',
                  validator: (rule, value, callback) => {
                    return this.$msValidate.message(rule, value, callback, '请输入烟龄')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-input ms-input-composite" style="width: 100px !important" v-model="msForm.smkmonthStr.value" @input="$msValidate.number($data['msForm']['smkmonthStr'], 'value', -1, 0, 0)" clearable :disabled="msForm.smkstaStr.other === '1'">
                <template slot="append">月</template>
              </el-input>
            </el-form-item>
            <el-form-item label-width="86px" label="饮酒情况" prop="winstaStr.other">
              <el-select class="ms-select" popper-class="ms-select-popper" style="width: 160px !important" v-model="msForm.winstaStr.other" placeholder="" @change="winstaStrChange">
                <el-option v-for="item in exmitmsmkwin.winstaList" :key="item.key" :label="item.value" :value="item.key"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item
              label-width="70px"
              label="饮酒量"
              prop="windaymlxStr.value"
              :rules="[
                {
                  required: msForm.winstaStr.other !== '1' && msForm.winstaStr.other != '',
                  validator: (rule, value, callback) => {
                    return this.$msValidate.message(rule, value, callback, '请输入饮酒量')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input style="width: 120px !important" class="ms-input ms-input-composite" v-model="msForm.windaymlxStr.value" @input="$msValidate.number($data['msForm']['windaymlxStr'], 'value', -1, 0, 0)" clearable :disabled="msForm.winstaStr.other === '1'">
                <template slot="append">ml/天</template>
              </el-input>
            </el-form-item>
            <el-form-item
              label-width="60px"
              label="酒龄"
              prop="winyerqtyStr.value"
              :rules="[
                {
                  required: msForm.winstaStr.other !== '1' && msForm.winstaStr.other != '',
                  validator: (rule, value, callback) => {
                    return this.$msValidate.message(rule, value, callback, '请输入酒龄')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-input ms-input-composite" style="width: 100px !important" v-model="msForm.winyerqtyStr.value" @input="$msValidate.number($data['msForm']['winyerqtyStr'], 'value', -1, 0, 0)" clearable :disabled="msForm.winstaStr.other === '1'">
                <template slot="append">年</template>
              </el-input>
            </el-form-item>
            <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peProFession)" label-width="70px" label="文化程度" prop="degreeEduName.other" :error="msForm.degreeEduName.error">
              <ms-select-simple ref="degreeEdu" @eventSimpleCodeChange="simpleCodeChangeDegreeEdu" codeTypeCode="1005" :innerWidth="162"></ms-select-simple>
            </el-form-item>
          </template>
          <template v-if="ifPortfolio === 1">
            <br />
            <el-form-item class="el-form-item--focus" label-width="86px" label="在岗状态" prop="workStateName.other" :rules="rules.workState">
              <wrksta-index ref="wrksta" :innerWidth="160" @eventWrkstaChange="eventWrkstaChange"></wrksta-index>
            </el-form-item>
            <el-form-item label-width="86px" label="接触危害因素" prop="badrsnNames.value" :rules="rules.badrsnNames">
              <el-input class="ms-input" style="width: 495px !important" v-model="msForm.badrsnNames.value"></el-input>
            </el-form-item>
            <br />
          </template>
          <el-form-item label-width="86px" label="人员标签" prop="labelNames.other" :error="msForm.labelNames.error">
            <tag-index ref="managerTagIndex" :innerWidth="742" @eventConfirm="eventTagConfirm"></tag-index>
          </el-form-item>
          <el-form-item label-width="86px" label="家庭住址">
            <el-input
              :style="{
                width: commonJs.accordPeType(peType, accordingForm.pePublic) || commonJs.accordPeType(peType, accordingForm.peEmplyed) ? '300px !important' : '741px !important'
              }"
              class="ms-input"
              v-model="msForm.familyAddr.value"
            ></el-input>
          </el-form-item>
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.pePublic)" label-width="73px" label="现住址" prop="curAddrZoneCode.other" :error="msForm.curAddrZoneCode.error" :rules="rules.curAddrZoneCode">
            <ms-cascader-area ref="zoneCodeArea" zoneCode12From="000000000000" :showFullName="true" zoneTypeMax="1" zoneTypeMin="5" :disabled="false" :clearable="true" @change="changeArea" />
          </el-form-item>
          <!-- :rules="rules.peCode" -->
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.pePublic)" label-width="86px" label="社保编号" prop="peCode.value" :rules="rules.peCode">
            <el-input style="width: 300px !important" class="ms-input" v-model="msForm.peCode.value" placeholder="" clearable></el-input>
          </el-form-item>
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peEmplyed)" :label-width="`${certLableWidth}px`" label="发证类别" prop="certTypeName.other" :rules="rules.certType" key="certType">
            <ms-select-simple ref="certType" @eventSimpleCodeChange="simpleCodeChangeCertType" codeTypeCode="1012" :innerWidth="certTypeWidth"></ms-select-simple>
          </el-form-item>
          <template v-if="!ifTransfer">
            <el-form-item prop="orgName.value" :label-width="`${organLabelWidth}px`" label="部门" key="orgName" :error="msForm.orgName.error">
              <organ-index ref="organRef" :innerWidth="organWidth" @eventInputContentChange="eventInputContentChange"></organ-index>
            </el-form-item>
            <el-form-item :label-width="`${workNumLabelWidth}px`" prop="workNum.value" label="工号" :error="msForm.workNum.error">
              <el-input class="ms-input" :style="`width: ${workNumWidth}px !important;`" v-model="msForm.workNum.value" placeholder="" maxlength="50" clearable></el-input>
            </el-form-item>
            <!-- :rules="rules.workType" -->
            <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peProFession)" :label-width="`${workTypeLabelWidth}px`" label="工种" prop="workTypeName.other" :rules="ifRequiredWorkType ? rules.workType : [{ required: false }]">
              <compre-work-type-index ref="workType" @eventSimpleCodeChange="simpleCodeChangeWorkType" :innerWidth="workTypeWidth"></compre-work-type-index>
            </el-form-item>
          </template>
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peProFession)" prop="moniTypeStr.other" :label-width="!ifTransfer ? '73px' : '86px'" label="监测类型" :rules="rules.moniType">
            <monitor-index ref="monitor" :defaultKey="msForm.moniTypeStr.value" :innerWidth="!ifTransfer ? 165 : 300" @eventMonitorChange="eventMonitorChange"></monitor-index>
          </el-form-item>
          <br v-if="commonJs.accordPeType(peType, accordingForm.peEcept)" />
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peRadiation)" label-width="86px" label="职务" prop="positionName.value" :error="msForm.positionName.error">
            <el-input style="width: 160px !important" class="ms-input" v-model="msForm.positionName.value" placeholder="" maxlength="50" clearable></el-input>
          </el-form-item>

          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peRadiation)" label-width="70px" label="照射种类" key="random" prop="prfraysrtName.other" :rules="rules.prfraysrtList">
            <exposure-index ref="exposureIndex" :innerWidth="510" @eventConfirm="eventExposureConfirm"></exposure-index>
          </el-form-item>
          <!-- <br v-if="commonJs.accordPeType(peType, accordingForm.peRadiation) && !ifTransfer" /> -->
          <!-- <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peProFession) && !ifTransfer" label-width="86px" label="接触危害因素" prop="expoHazards.value" :rules="rules.expoHazards">
            <el-input class="ms-textarea" style="width: 742px !important" type="textarea" v-model="msForm.expoHazards.value" :autosize="{ minRows: 1, maxRows: 5 }" clearable></el-input>
          </el-form-item> -->
          <!-- <br v-if="commonJs.accordPeType(peType, accordingForm.peProFession) && !ifTransfer" /> -->
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peProFession)" label-width="86px" label="总工龄" prop="workYearStr.value" :rules="rules.workYear">
            <el-input class="ms-input ms-input-composite" style="width: 100px !important" v-model="msForm.workYearStr.value" clearable @input="$msValidate.number(msForm.workYearStr, 'value', -1, 0, 0)" @change="workYearChange">
              <template slot="append">年</template>
            </el-input>
          </el-form-item>
          <span class="divider-line" v-if="commonJs.accordPeType(peType, accordingForm.peProFession)"></span>
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peProFession)" label-width="0" label="" prop="workMonthStr.value" :rules="rules.workMonth">
            <el-input class="ms-input ms-input-composite" style="width: 100px !important" v-model="msForm.workMonthStr.value" clearable @input="$msValidate.number(msForm.workMonthStr, 'value', -1, 0, 0)" @change="workMonthChange">
              <template slot="append">月</template>
            </el-input>
          </el-form-item>
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peProFession)" label-width="73px" label="接害工龄" prop="touchBadWorkYearStr.value" :rules="rules.touchBadWorkYear">
            <el-input class="ms-input ms-input-composite" style="width: 100px !important" v-model="msForm.touchBadWorkYearStr.value" clearable @input="$msValidate.number(msForm.touchBadWorkYearStr, 'value', -1, 0, 0)" @change="touchBadWorkYearChange">
              <template slot="append">年</template>
            </el-input>
          </el-form-item>
          <span class="divider-line" v-if="commonJs.accordPeType(peType, accordingForm.peProFession)"></span>
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peProFession)" label-width="0" label="" prop="touchBadWorkMonthStr.value" :rules="rules.touchBadWorkMonth">
            <el-input class="ms-input ms-input-composite" style="width: 100px !important" v-model="msForm.touchBadWorkMonthStr.value" clearable @input="$msValidate.number(msForm.touchBadWorkMonthStr, 'value', -1, 0, 0)">
              <template slot="append">月</template>
            </el-input>
          </el-form-item>
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peProFession)" label-width="86px" label="开始接害日期" prop="startTouchBadDateStr.value" :rules="rules.startTouchBadDateStr">
            <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" style="width: 150px !important;" v-model="msForm.startTouchBadDateStr.value" :picker-options="$msValidate.noSmallDateNoOverToday(msForm.birthdayStr, 'value', true)" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="" clearable></el-date-picker>
          </el-form-item>
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peRadiation)" label-width="86px" label="剂量检测单位" prop="emitchkunit.other" :error="msForm.emitchkunit.error">
            <ms-select-simple ref="meterCodeRef" class="select-simple-change-style" innerWidth="300" :codeTypeCode="codeEnum.CODE_METER_TYPE.key" placeholder="请选择" @eventSimpleCodeChange="eventSimpleCodeMeterChange" clearable></ms-select-simple>
          </el-form-item>
          <el-form-item v-if="commonJs.accordPeType(peType, accordingForm.peRadiation)" label-width="90px" label="知识培训单位" prop="trainunit.other" :error="msForm.trainunit.error">
            <ms-select-simple ref="knowledgeCodeRef" class="select-simple-change-style" innerWidth="351" :codeTypeCode="codeEnum.CODE_KNOWLEDGE_TYPE.key" placeholder="请选择" @eventSimpleCodeChange="eventSimpleCodeKnowledgeChange" clearable></ms-select-simple>
          </el-form-item>
          <br v-if="commonJs.accordPeType(peType, accordingForm.peProFession)" />
        </div>
        <!-- 转岗信息 -->
        <template v-if="ifTransfer">
          <el-divider class="ms-divider"></el-divider>
          <ms-headline title="转岗信息" class="ms-headline"></ms-headline>
          <div class="children-modify-info-index-content">
            <span class="children-modify-info-index-content-title">转岗前类型</span>
            <el-form-item prop="preOrgName.value" label-width="60px" label="部门" key="preOrgName" :error="msForm.preOrgName.error">
              <organ-index ref="preOrg" :innerWidth="160" @eventInputContentChange="eventInputPreContentChange"></organ-index>
            </el-form-item>
            <el-form-item label-width="60px" prop="preWorkNum.value" label="工号" :error="msForm.preWorkNum.error">
              <el-input class="ms-input" style="width: 165px !important" v-model="msForm.preWorkNum.value" placeholder="" maxlength="50" clearable></el-input>
            </el-form-item>
            <!-- :rules="rules.preWorkType" -->
            <el-form-item label-width="60px" label="工种" prop="preWorkTypeName.other">
              <compre-work-type-index ref="preWorkType" @eventSimpleCodeChange="simpleCodeChangePreWorkType" :innerWidth="263"></compre-work-type-index>
            </el-form-item>
            <br />
            <el-form-item label-width="86px" label="接触危害因素" prop="preExpoHazards.value" :rules="rules.preExpoHazards">
              <el-input class="ms-textarea" style="width: 742px !important" type="textarea" v-model="msForm.preExpoHazards.value" :autosize="{ minRows: 1, maxRows: 5 }" clearable></el-input>
            </el-form-item>
            <span class="children-modify-info-index-content-title">转岗后类型</span>
            <el-form-item prop="afterOrgName.value" label-width="60px" label="部门" key="afterOrgName" :error="msForm.afterOrgName.error">
              <organ-index ref="afterOrg" :innerWidth="160" @eventInputContentChange="eventInputAfterContentChange"></organ-index>
            </el-form-item>
            <el-form-item label-width="60px" prop="afterWorkNum.value" label="工号" :error="msForm.afterWorkNum.error">
              <el-input class="ms-input" style="width: 165px !important" v-model="msForm.afterWorkNum.value" placeholder="" maxlength="50" clearable></el-input>
            </el-form-item>
            <!-- :rules="rules.afterWorkType" -->
            <el-form-item label-width="60px" label="工种" prop="afterWorkTypeName.other">
              <compre-work-type-index ref="afterWorkType" @eventSimpleCodeChange="simpleCodeChangeAfterWorkType" :innerWidth="263"></compre-work-type-index>
            </el-form-item>
            <br />
            <el-form-item label-width="86px" label="接触危害因素" prop="afterExpoHazards.value" :rules="rules.afterExpoHazards">
              <el-input class="ms-textarea" style="width: 742px !important" type="textarea" v-model="msForm.afterExpoHazards.value" :autosize="{ minRows: 1, maxRows: 5 }" clearable></el-input>
            </el-form-item>
          </div>
        </template>

        <div class="children-modify-info-index-content" style="padding-top: 0">
          <el-form-item label-width="86px" v-if="commonJs.accordPeType(peType, accordingForm.peProFession)" label="检查目的" key="examinePurposeName" prop="examinePurposeName.value" :rules="rules.examinePurposeName">
            <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.examinePurposeName.value" placeholder="请选择" clearable>
              <el-option label="定期监护" value="定期监护"></el-option>
              <el-option label="诊断" value="诊断"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label-width="86px" label="备注">
            <el-input class="ms-textarea" style="width: 742px !important" type="textarea" v-model="msForm.rmk.value" :autosize="{ minRows: 1, maxRows: 5 }" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="86px" label="备注2" v-if="rmkLength > 1">
            <el-input class="ms-textarea" style="width: 742px !important" type="textarea" v-model="msForm.rmk2.value" :autosize="{ minRows: 1, maxRows: 5 }" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="86px" label="备注3" v-if="rmkLength > 2">
            <el-input class="ms-textarea" style="width: 742px !important" type="textarea" v-model="msForm.rmk3.value" :autosize="{ minRows: 1, maxRows: 5 }" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="86px" label="备注4" v-if="rmkLength > 3">
            <el-input class="ms-textarea" style="width: 742px !important" type="textarea" v-model="msForm.rmk4.value" :autosize="{ minRows: 1, maxRows: 5 }" clearable></el-input>
          </el-form-item>
          <el-form-item label-width="86px" label="备注5" v-if="rmkLength > 4">
            <el-input class="ms-textarea" style="width: 742px !important" type="textarea" v-model="msForm.rmk5.value" :autosize="{ minRows: 1, maxRows: 5 }" clearable></el-input>
          </el-form-item>
        </div>
      </el-form>

      <div slot="footer" class="dialog-footer children-modify-info-index-footer" :class="{ 'children-modify-info-index-footer-flex': errorMessage }">
        <!-- 错误提示消息 -->
        <el-popover v-show="errorMessage" placement="bottom" title="" trigger="hover" :content="errorMessage" :popper-options="boundaries">
          <span slot="reference" class="err-tip">
            <i class="iconfont icon_td-msgerror-F"></i>
            {{ errorMessage }}
          </span>
        </el-popover>
        <div>
          <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import CommonJS from '../../../../../js/common'
import Tool from './js/tool'
export default {
  name: 'ChildrenModifyInfoIndex',
  components: {},
  props: {
    rmkLength: { type: Number, required: false, default: 1 }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      commonJs: CommonJS,
      codeEnum: CodeEnum,
      peTypeRef: 'peTypeModRef' + this.$msSystem.uuid(),
      dialogVisible: false,
      ifRequiredMobile: false,
      ifRequiredMarital: false,
      ifRequiredWorkType: false,
      disabled: false,
      boundaries: null,
      accordingForm: {
        peEmplyed: [CodeEnum.PE_EMPLOYED.key],
        pePublic: [CodeEnum.PE_PUBLIC.key],
        peEcept: [CodeEnum.PE_EMPLOYED.key, CodeEnum.PE_HIRE.key, CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key, CodeEnum.PE_WELFARE.key],
        peProFession: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
        peRadiation: [CodeEnum.PE_RADIATION.key]
      },
      peTypeList: [],
      peType: null,
      msForm: {
        numStr: {
          key: 'num',
          value: ''
        },
        cardTypeName: {
          key: 'cardType',
          value: '',
          other: ''
        },
        idc: {
          key: 'idc',
          value: ''
        },
        personName: {
          key: 'personName',
          value: ''
        },
        sexName: {
          key: 'sex',
          value: '',
          other: ''
        },
        ageStr: {
          key: 'age',
          value: ''
        },
        birthdayStr: {
          key: 'birthday',
          value: ''
        },
        maritalStatusName: {
          key: 'maritalStatus',
          value: '',
          other: ''
        },
        mobileTel: {
          key: 'mobileTel',
          value: ''
        },
        countryName: {
          key: 'country',
          value: '',
          other: CodeEnum.CODE_TYPE_COUNTRY.key
        },
        userNationName: {
          key: 'userNation',
          value: '',
          other: CodeEnum.CODE_TYPE_USER_NATION.key
        },
        smkstaStr: {
          key: 'smkstaStr',
          value: '',
          other: ''
        },
        smkdaybleStr: {
          key: 'smkdaybleStr',
          value: ''
        },
        smkyerqtyStr: {
          key: 'smkyerqtyStr',
          value: ''
        },
        smkmonthStr: {
          key: 'smkmonthStr',
          value: ''
        },
        winstaStr: {
          key: 'winstaStr',
          value: '',
          other: ''
        },
        windaymlxStr: {
          key: 'windaymlxStr',
          value: ''
        },
        winyerqtyStr: {
          key: 'winyerqtyStr',
          value: ''
        },
        workStateName: {
          key: 'workStateName',
          value: '',
          other: ''
        },
        badrsnNames: {
          key: 'badrsnNames',
          value: ''
        },
        familyAddr: {
          key: 'familyAddr',
          value: ''
        },
        curAddrZoneCode: {
          key: 'curAddrZoneCode',
          value: '',
          other: ''
        },
        labelNames: {
          key: 'labelList',
          value: '',
          other: ''
        },
        signTypeName: {
          key: 'signTypeName',
          value: ''
        },
        rmk: {
          key: 'rmk',
          value: ''
        },
        rmk2: {
          key: 'rmk2',
          value: ''
        },
        rmk3: {
          key: 'rmk3',
          value: ''
        },
        rmk4: {
          key: 'rmk4',
          value: ''
        },
        rmk5: {
          key: 'rmk5',
          value: ''
        },
        orgName: {
          key: 'orgName',
          value: ''
        },
        certTypeName: {
          key: 'certType',
          value: '',
          other: ''
        },
        peCode: {
          key: 'peCode',
          value: ''
        },
        degreeEduName: {
          key: 'degreeEdu',
          value: '',
          other: ''
        },
        moniTypeStr: {
          key: 'moniType',
          value: '',
          other: ''
        },
        positionName: {
          key: 'position',
          value: ''
        },
        workNum: {
          key: 'workNum',
          value: ''
        },
        workTypeName: {
          key: 'workType',
          value: '',
          other: '',
          workOther: ''
        },
        // expoHazards: {
        //   key: 'expoHazards',
        //   value: ''
        // },
        prfraysrtName: {
          key: 'prfraysrtList',
          value: '',
          other: []
        },
        workYearStr: {
          key: 'workYearStr',
          value: ''
        },
        workMonthStr: {
          key: 'workMonthStr',
          value: ''
        },
        touchBadWorkYearStr: {
          key: 'touchBadWorkYearStr',
          value: ''
        },
        touchBadWorkMonthStr: {
          key: 'touchBadWorkMonthStr',
          value: ''
        },
        startTouchBadDateStr: {
          key: 'startTouchBadDateStr',
          value: ''
        },
        emitchkunit: {
          key: 'emitchkunit',
          value: '',
          other: ''
        },
        trainunit: {
          key: 'trainunit',
          value: '',
          other: ''
        },
        preOrgName: {
          key: 'preOrgName',
          value: ''
        },
        preWorkNum: {
          key: 'preWorkNum',
          value: ''
        },
        preWorkTypeName: {
          key: 'workType',
          value: '',
          other: '',
          workOther: ''
        },
        preExpoHazards: {
          key: 'preExpoHazards',
          value: ''
        },
        afterOrgName: {
          key: 'afterOrgName',
          value: ''
        },
        afterWorkNum: {
          key: 'afterWorkNum',
          value: ''
        },
        afterWorkTypeName: {
          key: 'workType',
          value: '',
          other: '',
          workOther: ''
        },
        afterExpoHazards: {
          key: 'afterExpoHazards',
          value: ''
        },
        examinePurposeName: {
          key: 'examinePurposeName',
          value: ''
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
            validator: (rule, value, callback) => {
              return Tool.validatorTypeIdc(rule, value, callback, this.msForm.cardTypeName.other, this)
            },
            trigger: ['change', 'blur']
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
        sex: [{ required: true, validator: Tool.sex, trigger: ['change', 'blur'] }],
        age: [{ required: true, validator: Tool.age, trigger: ['change', 'blur'] }],
        birthday: [{ required: true, validator: Tool.birthday, trigger: ['change', 'blur'] }],
        mobileTel: [
          {
            required: true,
            validator: this.$msValidate.mobilePhone,
            trigger: ['change', 'blur']
          }
        ],
        noMobileTel: [
          {
            required: false,
            validator: this.$msValidate.mobilePhone,
            trigger: ['change', 'blur']
          }
        ],
        maritalStatusName: [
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
              return this.$msValidate.message(rule, value, callback, '请选择现住址')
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
        noPerCrpt: [{ required: false }],
        moniType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择监测类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        prfraysrtList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择照射种类')
            },
            trigger: ['change', 'blur']
          }
        ],
        workYear: [{ required: false, validator: Tool.workYear, trigger: ['change', 'blur'] }],
        workMonth: [{ required: false, validator: Tool.workMonth, trigger: ['change', 'blur'] }],
        touchBadWorkYear: [
          {
            required: false,
            validator: Tool.touchBadWorkYear,
            trigger: ['change', 'blur']
          }
        ],
        touchBadWorkMonth: [
          {
            required: false,
            validator: Tool.touchBadWorkMonth,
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
        preWorkType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              Tool.validatorWorkType(rule, value, callback, this, 'preWorkTypeName')
            },
            trigger: ['change', 'blur']
          }
        ],
        afterWorkType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              Tool.validatorWorkType(rule, value, callback, this, 'afterWorkTypeName')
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
        badrsnNames: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入接触危害因素')
            },
            trigger: ['change', 'blur']
          }
        ],
        examinePurposeName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择检查目的')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      originRow: {},
      certLableWidth: 86, // 发证类别
      certTypeWidth: 300,
      organLabelWidth: 73, // 部门
      organWidth: 130,
      workNumLabelWidth: 73, // 工号
      workNumWidth: 165,
      workTypeLabelWidth: 86, //工种
      workTypeWidth: 160,
      exmitmsmkwin: {
        smkstaList: [
          { key: '1', value: '从不吸' },
          { key: '2', value: '现在吸，但不是每天吸' },
          { key: '3', value: '现在每天吸' },
          { key: '4', value: '过去吸，现在不吸' }
        ],
        winstaList: [
          { key: '1', value: '不饮酒' },
          { key: '2', value: '偶饮酒' },
          { key: '3', value: '经常饮' }
        ]
      },
      ifPortfolio: 2,
      fsAgeLimit: '',
      zyAgeLimit: ''
    }
  },
  watch: {
    'msForm.cardTypeName.value'(newValue) {
      if (newValue !== CodeEnum.CODE_TYPE_IDC.key) {
        // 切换证件类型非身份证，解除禁止
        this.disabled = false
      }
      // 取消校验
      this.$nextTick(() => {
        this.$refs['msForm'].clearValidate([`idc.value`])
      })
    },
    // 证件号码
    'msForm.idc.value': {
      handler(newValue, oldValue) {
        this.disabled = false
        if (!newValue) {
          if (this.msForm.cardTypeName.other === CodeEnum.CODE_TYPE_IDC.key || /(^\d{15}$)|(^\d{17}(\d|X)$)/.test(oldValue)) {
            // 清除身份证号码 要同时清除性别、出生日期、年龄
            this.msForm.sexName.value = ''
            this.msForm.sexName.other = ''
            this.$refs.sex.setEchoCodeNo(this.msForm.sexName.other)
            this.msForm.birthdayStr.value = ''
            this.msForm.ageStr.value = ''
          }
          return
        }
        if (!CommonJS.ifIdcCode(newValue) && this.msForm.ageStr.value) return this.changeAge(this.msForm.ageStr.value)
        // 解析身份证号码
        this.analysisIdcInfo(newValue)
      },
      deep: true,
      immediate: true
    },
    // 通过出生日期获取年龄
    // 'msForm.birthdayStr.value'(newValue) {
    //   this.msForm.ageStr.value = Tools.getAge(newValue)
    //   this.$set(this.msForm.ageStr, 'value', this.msForm.ageStr.value)
    //   // 清除年龄校验
    //   this.changeAge(this.msForm.ageStr.value)
    //   if (newValue) {
    //     CommonJS.ageLimitNoticeMessage(this, Array.of(this.peType), this.msForm.ageStr.value, this.fsAgeLimit, this.zyAgeLimit)
    //   }
    // },
    // 监听体检类型 计算label | input 宽度
    peType: {
      handler(v) {
        if (!v) return
        // 联系方式根据参数控制是否必填
        this.$msApiCache.parameterCacheValue(this, 'PETYPE_PHONE_MUST', data => {
          this.ifRequiredMobile = this.hasIntersection(data, v)
        })
        // 婚姻状况根据参数控制是否必填
        this.$msApiCache.parameterCacheValue(this, 'PETYPE_MARITAL_MUST', data => {
          this.ifRequiredMarital = this.hasIntersection(data, v)
        })
        // 工种根据参数控制是否必填
        this.$msApiCache.parameterCacheValue(this, 'PETYPE_WORK_TYPE_MUST', data => {
          this.ifRequiredWorkType = this.hasIntersection(data, v)
        })
        if (v.indexOf(CodeEnum.PE_EMPLOYED.key) !== -1 && v.indexOf(CodeEnum.PE_PUBLIC.key) !== -1) {
          // 发证类别
          this.certLableWidth = 73
          this.certTypeWidth = 368
        }
        if ((v.indexOf(CodeEnum.PE_EMPLOYED.key) !== -1 && v.indexOf(CodeEnum.PE_PUBLIC.key) !== -1) || (v.indexOf(CodeEnum.PE_EMPLOYED.key) === -1 && v.indexOf(CodeEnum.PE_PUBLIC.key) === -1)) {
          // 部门
          this.organLabelWidth = 86
          this.organWidth = 160
          // 工号
          this.workNumLabelWidth = 70
          this.workNumWidth = 70
          // 工种
          this.workTypeLabelWidth = 73
          this.workTypeWidth = 130
        }
        // 项目组合-- 在岗状态+接触危害因素
        if (this.ifPortfolio === 1) {
          // 在岗状态组件过滤（职业、放射）
          Tool.filterWrkstaList(this)
          // 在岗状态
          this.$nextTick(() => {
            this.$refs.wrksta && this.$refs.wrksta.setEchoWrkstaCode(this.msForm.workStateName.other)
          })
        }
      },
      immediate: true,
      deep: true
    }
  },
  computed: {
    // vuex中获取转岗
    ifTransfer() {
      return this.$store.state.Registration.registrationIfTransfer
    },
    // 错误提示文字
    errorMessage() {
      if (!this.originRow || (this.originRow && !this.originRow.hasError)) return
      return this.originRow.verList
        .filter(item => item.error)
        .map(item => item.error)
        .join('、')
    },
    // 获取vuex中的企业信息
    registrationPerCrpt() {
      return this.$store.state.Registration.registrationPerCrpt
    }
  },
  mounted() {
    // 获取配置的体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
      this.$nextTick(() => {
        // 体检类型组件下拉数据渲染
        this.$refs[this.peTypeRef] && this.$refs[this.peTypeRef].setDataList(this.peTypeList)
      })
    })
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    // 设置that
    Tool.setThat(this)
    // 联系方式是否必输在线参数配置 1必输
    // this.phoneRequired()
  },
  methods: {
    // 判断是否有交集
    hasIntersection(str, arr) {
      if (!str) return false
      // 将字符串拆分为数组，并转换为数字
      const numsFromString = str.split(',').map(Number)

      // 检查是否有交集
      return numsFromString.some(num => arr.includes(num))
    },
    // 在岗状态
    eventWrkstaChange() {
      const { wrksta, wrkstaCode } = this.$refs.wrksta.getWrksta()
      this.msForm.workStateName.value = wrksta
      this.msForm.workStateName.other = wrkstaCode
      this.$refs['msForm'] && this.$refs['msForm'].validateField('workStateName.other')
    },
    // 吸烟情况
    smkstaStrChange(id) {
      const value = this.exmitmsmkwin.smkstaList.find(item => item.key === id)?.value
      this.msForm.smkstaStr.value = value
      this.msForm.smkstaStr.other = id

      if (id === '1') {
        this.msForm.smkdaybleStr.value = ''
        this.msForm.smkyerqtyStr.value = ''
        this.msForm.smkmonthStr.value = ''
        this.$nextTick(() => {
          this.$refs['msForm'] && this.$refs['msForm'].validateField('smkdaybleStr.value')
          this.$refs['msForm'] && this.$refs['msForm'].validateField('smkyerqtyStr.value')
          this.$refs['msForm'] && this.$refs['msForm'].validateField('smkmonthStr.value')
        })
      }
    },
    // 饮酒情况
    winstaStrChange(id) {
      const value = this.exmitmsmkwin.winstaList.find(item => item.key === id)?.value
      this.msForm.winstaStr.value = value
      this.msForm.winstaStr.other = id

      if (id === '1') {
        this.msForm.windaymlxStr.value = ''
        this.msForm.winyerqtyStr.value = ''
        this.$nextTick(() => {
          this.$refs['msForm'] && this.$refs['msForm'].validateField('windaymlxStr.value')
          this.$refs['msForm'] && this.$refs['msForm'].validateField('winyerqtyStr.value')
        })
      }
    },
    // 解析身份证
    analysisIdcInfo(newValue) {
      // && this.msForm.cardTypeName.other === CodeEnum.CODE_TYPE_IDC.key
      if (CommonJS.ifIdcCode(newValue)) {
        const birthday = newValue.substring(6, 10) + '-' + newValue.substring(10, 12) + '-' + newValue.substring(12, 14)
        //  获取性别
        this.msForm.sexName.value = newValue.substr(16, 1) % 2 == 1 ? '男' : '女'
        this.msForm.sexName.other = newValue.substr(16, 1) % 2 == 1 ? CodeEnum.CODE_SEX_MAN.key : CodeEnum.CODE_SEX_WOMAN.key
        this.$set(this.msForm.birthdayStr, 'value', birthday === '--' ? '' : birthday)
        this.$refs.sex && this.$refs.sex.setEchoCodeNo(this.msForm.sexName.other)
        // 清除出生日期、性别校验
        this.msForm.sexName.error = null
        Tool.msFormItemClearValidate(this, 'sexName')
        this.changeDate(this.msForm.birthdayStr.value)
        this.disabled = this.msForm.cardTypeName.other === CodeEnum.CODE_TYPE_IDC.key ? true : false
      }
    },
    // 获取联系方式的在线配置参数
    phoneRequired() {
      this.$msApiCache.parameterCacheValue(this, CodeEnum.REGISTRATION_PHONE.key, parameterValue => {
        this.ifRequiredMobile = parameterValue === '1' ? true : false
      })
    },
    // 证件号码输入框校验（身份证）
    idcOnKeyUp(e) {
      // 小写字母自动转为大写 toUpperCase()
      e.target.value = e.target.value.toUpperCase()
      // 身份证校验
      if (this.msForm.cardType === CodeEnum.CODE_TYPE_IDC.key) {
        e.target.value = e.target.value.replace(/[^(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)]/g, '')
        this.disabled = true
      }
      if (!CommonJS.ifIdcCode(e.target.value)) return
      this.disabled = true
      // 证件类型(身份证)
      this.msForm.cardTypeName.value = '居民身份证'
      this.msForm.cardTypeName.other = CodeEnum.CODE_TYPE_IDC.key
      this.$refs.cardType && this.$refs.cardType.setEchoCodeNo(this.msForm.cardTypeName.other)
    },
    // 出生日期
    changeDate(value) {
      this.msForm.ageStr.value = Tools.getAge(value)
      this.$set(this.msForm.ageStr, 'value', this.msForm.ageStr.value)
      // 清除年龄校验
      this.changeAge(this.msForm.ageStr.value)
      if (value) {
        // CommonJS.ageLimitNoticeMessage(this, this.peType, this.msForm.ageStr.value, this.fsAgeLimit, this.zyAgeLimit)
        this.msForm.birthdayStr.error = null
        this.$refs.msForm && this.$refs.msForm.clearValidate([`birthdayStr.value`])
      }
    },
    // 年龄
    changeAge(value) {
      if (value) {
        CommonJS.ageLimitNoticeMessage(this, this.peType, this.msForm.ageStr.value, this.fsAgeLimit, this.zyAgeLimit)
        this.msForm.ageStr.error = null
        this.$refs.msForm && this.$refs.msForm.clearValidate([`ageStr.value`])
      }
    },
    // 现住址
    changeArea() {
      const obj = this.$refs.zoneCodeArea && this.$refs.zoneCodeArea.getChooseArea()
      this.msForm.curAddrZoneCode.value = obj && obj.fullName
      this.msForm.curAddrZoneCode.other = obj && obj.zoneCode12
      // 清除校验
      Tool.msFormItemClearValidate(this, 'curAddrZoneCode')
    },
    // 证件类型
    simpleCodeChangeCardType() {
      const obj = this.$refs.cardType && this.$refs.cardType.getSimpleCode()
      this.msForm.cardTypeName.value = obj && obj.codeName
      this.msForm.cardTypeName.other = obj && obj.codeNo
      // 清除校验
      Tool.msFormItemClearValidate(this, 'cardTypeName')
    },
    // 性别
    simpleCodeChangeSex() {
      const obj = this.$refs.sex && this.$refs.sex.getSimpleCode()
      this.msForm.sexName.value = obj && obj.codeName
      this.msForm.sexName.other = obj && obj.codeNo
      // 清除校验
      Tool.msFormItemClearValidate(this, 'sexName')
    },
    // 国籍
    simpleCodeChangeCountry() {
      const obj = this.$refs.country && this.$refs.country.getSimpleCode()
      this.msForm.countryName.value = obj && obj.codeName
      this.msForm.countryName.other = obj && obj.codeNo
      // 清除校验
      Tool.msFormItemClearValidate(this, 'countryName')
    },
    // 民族
    simpleCodeChangeUserNation() {
      const obj = this.$refs.userNation && this.$refs.userNation.getSimpleCode()
      this.msForm.userNationName.value = obj && obj.codeName
      this.msForm.userNationName.other = obj && obj.codeNo
      // 清除校验
      Tool.msFormItemClearValidate(this, 'userNationName')
    },
    // 婚姻状况
    simpleCodeChangeMaritalStatus() {
      const obj = this.$refs.maritalStatus && this.$refs.maritalStatus.getSimpleCode()
      this.msForm.maritalStatusName.value = obj && obj.codeName
      this.msForm.maritalStatusName.other = obj && obj.codeNo
      // 清除校验
      Tool.msFormItemClearValidate(this, 'maritalStatusName')
    },
    // 人员标签
    eventTagConfirm() {
      const labelList = this.$refs.managerTagIndex && this.$refs.managerTagIndex.getCheckDataList()
      this.msForm.labelNames.value = labelList.map(e => e.labelName).join('、')
      this.msForm.labelNames.other = labelList.map(e => e.labelCode)
    },
    // 文化程度
    simpleCodeChangeDegreeEdu() {
      const obj = this.$refs.degreeEdu && this.$refs.degreeEdu.getSimpleCode()
      this.msForm.degreeEduName.value = obj && obj.codeName
      this.msForm.degreeEduName.other = obj && obj.codeNo
      // 清除校验
      Tool.msFormItemClearValidate(this, 'degreeEduName')
    },
    // 发证类别
    simpleCodeChangeCertType() {
      const obj = this.$refs.certType && this.$refs.certType.getSimpleCode()
      this.msForm.certTypeName.value = obj && obj.codeName
      this.msForm.certTypeName.other = obj && obj.codeNo
      // 清除校验
      Tool.msFormItemClearValidate(this, 'certTypeName')
    },
    // 监测类型
    eventMonitorChange() {
      const oldMoniTypeStr = JSON.parse(JSON.stringify(this.msForm.moniTypeStr.other))
      this.msForm.moniTypeStr.other = this.$refs.monitor && this.$refs.monitor.getKey()
      this.msForm.moniTypeStr.value = Tool.monitorStr(this.msForm.moniTypeStr.other)
      const ifActive = this.msForm.moniTypeStr.other === CodeEnum.MON_INITIATIVE.key ? true : false
      if (ifActive || oldMoniTypeStr === CodeEnum.MON_INITIATIVE.key) {
        this.msForm.workTypeName.other = ''
        this.msForm.workTypeName.workOther = ''
        this.msForm.workTypeName.workTypeName = ''
      }
      // 设置工种组件
      this.setWorkTypeCom()
      // 清除校验
      Tool.msFormItemClearValidate(this, 'moniTypeStr')
    },
    // 设置工种
    setWorkTypeCom() {
      const ifActive = this.msForm.moniTypeStr.other === CodeEnum.MON_INITIATIVE.key ? true : false
      // 主动监测工种
      if (!this.ifTransfer) {
        // 非转岗 主动监测工种
        this.$refs.workType && this.$refs.workType.setActiveMonCodeList(ifActive, this.registrationPerCrpt?.rid, this.msForm.workTypeName.other, this.msForm.workTypeName.workOther)
        if (!ifActive) {
          this.$refs.workType && this.$refs.workType.setEchoCodeNo(this.msForm.workTypeName.other, this.msForm.workTypeName.workOther)
        }
      } else {
        // 转岗
        this.$refs.preWorkType && this.$refs.preWorkType.setActiveMonCodeList(ifActive, this.registrationPerCrpt?.rid, this.msForm.preWorkTypeName.other, this.msForm.preWorkTypeName.workOther)
        this.$refs.afterWorkType && this.$refs.afterWorkType.setActiveMonCodeList(ifActive, this.registrationPerCrpt?.rid, this.msForm.afterWorkTypeName.other, this.msForm.afterWorkTypeName.workOther)
        if (!ifActive) {
          this.$refs.preWorkType && this.$refs.preWorkType.setEchoCodeNo(this.msForm.preWorkTypeName.other, this.msForm.preWorkTypeName.workOther)
          this.$refs.afterWorkType && this.$refs.afterWorkType.setEchoCodeNo(this.msForm.afterWorkTypeName.other, this.msForm.afterWorkTypeName.workOther)
        }
      }
    },
    // 部门
    eventInputContentChange() {
      this.msForm.orgName.value = (this.$refs.organRef && this.$refs.organRef.getInput()) || ''
    },
    // 工种
    simpleCodeChangeWorkType(obj) {
      this.msForm.workTypeName.value = obj?.codeName || ''
      this.msForm.workTypeName.other = obj?.codeNo || ''
      this.msForm.workTypeName.workOther = obj?.otherValue || ''
      // 清除校验
      Tool.msFormItemClearValidate(this, 'workTypeName')
    },
    // 放射照射种类
    eventExposureConfirm() {
      const arr = (this.$refs.exposureIndex && this.$refs.exposureIndex.getCheckDataList()) || []
      this.msForm.prfraysrtName.value = arr.map(item => item.codeName).join('、')
      this.msForm.prfraysrtName.other = arr.map(item => item.codeNo).join('、')
      // 清除校验
      Tool.msFormItemClearValidate(this, 'prfraysrtName')
    },
    // 总工龄（年）改变事件
    workYearChange() {
      this.$nextTick(() => {
        if (this.msForm.touchBadWorkYearStr.value !== undefined && this.msForm.touchBadWorkYearStr.value !== null && this.msForm.touchBadWorkYearStr.value !== '') {
          this.$refs['msForm'] && this.$refs['msForm'].validateField(['touchBadWorkYearStr.value'])
        }
        if (this.msForm.touchBadWorkMonthStr.value !== undefined && this.msForm.touchBadWorkMonthStr.value !== null && this.msForm.touchBadWorkMonthStr.value !== '') {
          this.$refs['msForm'] && this.$refs['msForm'].validateField(['touchBadWorkMonthStr.value'])
        }
      })
    },
    // 总工龄（月）改变事件
    workMonthChange() {
      this.$nextTick(() => {
        if (this.msForm.touchBadWorkMonthStr.value !== undefined && this.msForm.touchBadWorkMonthStr.value !== null && this.msForm.touchBadWorkMonthStr.value !== '') {
          this.$refs['msForm'] && this.$refs['msForm'].validateField(['touchBadWorkMonthStr.value'])
        }
      })
    },
    // 接害工龄（年）改变事件
    touchBadWorkYearChange() {
      this.$nextTick(() => {
        if (this.msForm.touchBadWorkMonthStr.value !== undefined && this.msForm.touchBadWorkMonthStr.value !== null && this.msForm.touchBadWorkMonthStr.value !== '') {
          this.$refs['msForm'] && this.$refs['msForm'].validateField(['touchBadWorkMonthStr.value'])
        }
      })
    },
    // 剂量检测单位
    eventSimpleCodeMeterChange() {
      const res = this.$refs.meterCodeRef && this.$refs.meterCodeRef.getSimpleCode()
      this.msForm.emitchkunit.value = (res && res.codeName) || ''
      this.msForm.emitchkunit.other = (res && res.codeNo) || ''
      // 清除校验
      Tool.msFormItemClearValidate(this, 'emitchkunit')
    },
    // 知识培训单位
    eventSimpleCodeKnowledgeChange() {
      const res = this.$refs.knowledgeCodeRef && this.$refs.knowledgeCodeRef.getSimpleCode()
      this.msForm.trainunit.value = (res && res.codeName) || ''
      this.msForm.trainunit.other = (res && res.codeNo) || ''
      // 清除校验
      Tool.msFormItemClearValidate(this, 'trainunit')
    },
    // 转岗前部门
    eventInputPreContentChange() {
      this.msForm.preOrgName.value = (this.$refs.preOrg && this.$refs.preOrg.getInput()) || ''
    },
    // 转岗前工种
    simpleCodeChangePreWorkType(obj) {
      this.msForm.preWorkTypeName.value = obj?.codeName || ''
      this.msForm.preWorkTypeName.other = obj?.codeNo || ''
      this.msForm.preWorkTypeName.workOther = obj?.otherValue
      // 清除校验
      Tool.msFormItemClearValidate(this, 'preWorkTypeName')
    },
    // 转岗后部门
    eventInputAfterContentChange() {
      this.msForm.afterOrgName.value = (this.$refs.afterOrg && this.$refs.afterOrg.getInput()) || ''
    },
    // 转岗后工种
    simpleCodeChangeAfterWorkType(obj) {
      this.msForm.afterWorkTypeName.value = obj?.codeName || ''
      this.msForm.afterWorkTypeName.other = obj?.codeNo || ''
      this.msForm.afterWorkTypeName.workOther = obj?.otherValue
      // 清除校验
      Tool.msFormItemClearValidate(this, 'afterWorkTypeName')
    },
    // 确认提交
    async confirm() {
      const flag = await Tool.userInfoValidate(this, true)
      if (!flag) return
      Tool.importVerification(this)
    },
    // 父组件调用，给originRow赋值
    setShow(peType, row, ifPortfolio, fsAgeLimit, zyAgeLimit) {
      Tool.initFormData(this)
      this.dialogVisible = true
      this.peType = peType
      this.originRow = row || null
      this.ifPortfolio = ifPortfolio
      this.fsAgeLimit = fsAgeLimit
      this.zyAgeLimit = zyAgeLimit
      Tool.handlerDialogData(this)
    },
    // 设置部门下拉选择，传出企业rid
    setParameters() {
      const rid = this.registrationPerCrpt?.rid
      // 主动监测工种
      this.setWorkTypeCom()
      if (!rid) return
      // 部门下拉框的选择(根据企业rid或用工单位rid)
      if (!this.ifTransfer) return this.$refs.organRef && this.$refs.organRef.setCrptId(rid)
      // 转岗
      this.$refs.preOrg && this.$refs.preOrg.setCrptId(rid)
      this.$refs.afterOrg && this.$refs.afterOrg.setCrptId(rid)
    }
  }
}
</script>

<style lang="less" scoped>
.children-modify-info-index {
  &-content {
    box-sizing: border-box;
    padding: 12px 17px 0 12px;
    overflow-y: auto;
    &::-webkit-scrollbar {
      width: 0 !important;
    }
    /deep/.ms-cascader-area .ms-input {
      width: 369px !important;
    }
    .divider-line {
      display: inline-block;
      width: 8px;
      height: 1px;
      margin: auto 4px;
      vertical-align: middle;
      background: #202937;
    }
    /deep/.ms-slect-medical .select-work-state-select {
      width: 160px !important;
    }
    &-title {
      font-size: 12px;
      font-weight: bold;
      color: #3953b3;
    }
  }
  .el-dialog__footer {
    width: 100% !important;
  }
}
/deep/.ms-divider {
  margin: 0 !important;
  background-color: #d3dce6 !important;
}
</style>
<style lang="less">
.children-modify-info-index-footer {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 100%;
  & > span {
    display: inline-block;
    width: calc(100% - 190px);
    text-align: left;
  }
  .err-tip {
    display: inline-block;
    max-width: 100%;
    margin-left: 12px;
    overflow: hidden;
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
    i {
      color: #ec5156;
    }
  }
}
.children-modify-info-index-footer-flex {
  justify-content: space-between;
}
</style>
