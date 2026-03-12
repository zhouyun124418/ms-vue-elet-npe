<template>
  <div class="personnel-import-index">
    <div class="personnel-import-index-query-box">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-position="right" inline>
        <el-form-item width="0" prop="peType" :rules="rules.peType">
          <!-- 体检类型选择 -->
          <register-pe-index :ref="peTypeRef" peTypeStoreName="BATCH_PE_CONFIG" :appointment="1" @eventPeTypeList="changePeType"></register-pe-index>
        </el-form-item>
        <el-form-item>
          <template>
            <div style="display: flex">
              <el-button class="ms-button ms-button-text-icon-28 ms-button-radius-fir" icon="iconfont icon_op-download-F" @click="downloadTemplate">
                下载
              </el-button>
              <el-upload ref="msUpload" :http-request="httpRequest" accept=".xlsx,.xls" :on-change="changeFiles" :show-file-list="false" :auto-upload="false" :multiple="false" action="">
                <el-button class="ms-button ms-button-text-icon-28 ms-button-radius-sec" icon="iconfont icon_op-Upload-F">
                  上传
                </el-button>
              </el-upload>
            </div>
          </template>
        </el-form-item>
        <el-form-item label="项目组合" prop="ifPortfolio" v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession) && !ifTransfer">
          <el-radio-group v-model="msForm.ifPortfolio" style="display: flex; align-items: center" @input="portfolioChange">
            <el-radio class="ms-radio" :label="1" value="接触危害因素+在岗状态">接触危害因素+在岗状态</el-radio>
            <el-radio class="ms-radio" :label="2" value="套餐匹配">套餐匹配</el-radio>
          </el-radio-group>
        </el-form-item>
        <br />
        <el-form-item v-if="ifPublicPeTypePerCrpt" label="企业名称" prop="perCrpt" :rules="!ifRequiredPerCrpt ? [{ required: false }] : rules.perCrpt">
          <register-unit-index ref="unitPerCrpt" :ifPrepared="true" :innerWidth="480" @eventCrptChange="eventCrptChange"></register-unit-index>
        </el-form-item>
        <el-form-item v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" label="用工单位" prop="workCrpt" :rules="rules.workCrpt">
          <register-recruit-index ref="workCrpt" :innerWidth="480" @eventCrptChange="eventWorkCrptChange"></register-recruit-index>
        </el-form-item>

        <el-form-item label="付费方式" prop="settMethod" :rules="rules.settMethod">
          <el-radio-group v-model="msForm.settMethod" style="display: flex; align-items: center">
            <el-radio class="ms-radio" :label="item.key" :key="item.key" :value="item.key" v-for="item in commonJs.settMethods">
              {{ item.value }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="是否外出体检" prop="ifOut">
          <el-radio-group v-model="msForm.ifOut" style="display: flex; align-items: center">
            <el-radio class="ms-radio" :label="true" value="是">是</el-radio>
            <el-radio class="ms-radio" :label="false" value="否">否</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div class="query-box-right">
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="stepSubmit">
          下一步
        </el-button>
      </div>
    </div>
    <div class="personnel-import-index-table-box">
      <el-table class="ms-table" height="100%" @row-dblclick="rowdblClick" style="width: 100%" :data="currentTableList" border stripe :row-class-name="ifQualifiedRow" row-key="key" :key="isIndex">
        <!-- 空状态 -->
        <template slot="empty">
          <empty-index style="margin: 50px auto !important" v-if="true" :type="2"></empty-index>
        </template>
        <el-table-column prop="numStr" label="序号" width="90" header-align="center" align="center">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`numStr${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'numStr'">{{ item.value }}</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="personName" label="人员姓名" width="100" header-align="center" align="left" show-overflow-tooltip>
          <template slot="header">
            <i class="ms-table-icon">*</i>
            人员姓名
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`personName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'personName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="cardTypeName" label="证件类型" width="110" header-align="center" align="left">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            证件类型
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`cardTypeName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'cardTypeName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="idc" label="证件号码" width="300" header-align="center" align="left">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            证件号码
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`idc${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'idc'">
                {{ item.value }}
              </span>
              <span v-if="item.key === 'zybLabelList'">
                <ms-sign style="margin-right: 3px" :innerBgColor="it == '疑似职业病' ? '#e75d55' : '#ffaf01'" v-for="(it, idx) in getLable(item.value)" :key="idx">{{ it }}</ms-sign>
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="zybStr" label="疑似职业病" width="200" header-align="center" align="center" show-overflow-tooltip>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`zybStr${index}`">
              <span v-if="item.key === 'zybStr'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="jjzStr" label="职业禁忌证" width="200" header-align="center" align="center" show-overflow-tooltip>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`jjzStr${index}`">
              <span v-if="item.key === 'jjzStr'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="sexName" label="性别" width="70" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            性别
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`sexName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'sexName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="ageStr" label="年龄" width="70" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            年龄
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`ageStr${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'ageStr'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="birthdayStr" label="出生日期" width="100" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            出生日期
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`birthdayStr${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'birthdayStr'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="maritalStatusName" label="婚姻状况" width="100" header-align="center" align="center">
          <template slot="header">
            <i v-if="ifRequiredMarital" class="ms-table-icon">*</i>
            婚姻状况
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`maritalStatusName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'maritalStatusName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="countryName" label="国籍" width="90" header-align="center" align="center">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`countryName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'countryName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="userNationName" label="民族" width="80" header-align="center" align="center">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`userNationName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'userNationName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <!-- 烟酒史 -->
        <template v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)">
          <el-table-column prop="smkstaStr" label="吸烟情况" width="180" header-align="center" align="center">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`smkstaStr${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'smkstaStr'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="smkdaybleStr" label="吸烟量（支/天）" width="120" header-align="center" align="center">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`smkdaybleStr${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'smkdaybleStr'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="smkyerqtyStr" label="烟龄（年）" width="120" header-align="center" align="center">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`smkyerqtyStr${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'smkyerqtyStr'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="smkmonthStr" label="烟龄（月）" width="120" header-align="center" align="center">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`smkmonthStr${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'smkmonthStr'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="winstaStr" label="饮酒情况" width="180" header-align="center" align="center">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`winstaStr${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'winstaStr'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="windaymlxStr" label="饮酒量（ml/天）" width="150" header-align="center" align="center">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`windaymlxStr${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'windaymlxStr'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="winyerqtyStr" label="酒龄（年）" width="120" header-align="center" align="center">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`winyerqtyStr${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'winyerqtyStr'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
        </template>
        <!-- 烟酒史 end -->
        <!-- 危害因素+在岗状态 -->
        <template v-if="msForm.ifPortfolio === 1">
          <el-table-column prop="workStateName" label="在岗状态" width="180" header-align="center" align="center">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`workStateName${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'workStateName'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="badrsnNames" label="接触危害因素" width="180" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`badrsnNames${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'badrsnNames'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
        </template>
        <el-table-column prop="familyAddr" label="家庭地址" width="180" header-align="center" align="left" show-overflow-tooltip>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`familyAddr${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'familyAddr'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.pePublic)" prop="curAddrZoneCode" label="现住址" width="180" header-align="center" align="left" show-overflow-tooltip>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`curAddrZoneCode${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'curAddrZoneCode'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="mobileTel" label="联系电话" width="130" header-align="center" align="center">
          <template slot="header">
            <i v-if="ifRequiredMobile" class="ms-table-icon">*</i>
            联系电话
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`mobileTel${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'mobileTel'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.pePublic)" prop="peCode" label="社保编号" width="110" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            社保编号
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`peCode${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'peCode'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="labelList" label="人员标签" width="100" header-align="center" align="center" show-overflow-tooltip>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`labelList${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'labelList'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="signTypeName" label="套餐名称" width="200" header-align="center" align="left" show-overflow-tooltip>
          <template slot="header">
            <i v-if="msForm.ifPortfolio === 2" class="ms-table-icon">*</i>
            套餐名称
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`signTypeName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'signTypeName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <template v-if="!ifTransfer">
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peEcept)" prop="orgName" label="部门" min-width="150" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`orgName${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'orgName'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peEcept)" prop="workNum" label="工号" width="100" header-align="center" align="center" show-overflow-tooltip>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`workNum${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'workNum'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="workTypeName" label="工种" width="100" header-align="center" align="left">
            <template slot="header">
              <i v-if="ifRequiredWorkType" class="ms-table-icon">*</i>
              工种
            </template>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`workTypeName${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'workTypeName'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="workOther" label="工种其他说明" width="120" header-align="center" align="left">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`workOther${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'workOther'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
        </template>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="moniTypeStr" label="监测类型" width="90" header-align="center" align="center">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            监测类型
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`moniTypeStr${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'moniTypeStr'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peRadiation)" prop="positionName" label="职务" width="120" header-align="center" align="left" show-overflow-tooltip>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`positionName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'positionName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="degreeEduName" label="文化程度" width="100" header-align="center" align="left">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`degreeEduName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'degreeEduName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peEmplyed)" prop="certTypeName" label="发证类别" min-width="120" header-align="center" align="left">
          <template slot="header">
            <i class="ms-table-icon">*</i>
            发证类别
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`certTypeName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'certTypeName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="workYearStr" label="总工龄（年）" width="105" header-align="center" align="center">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`workYearStr${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'workYearStr'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="workMonthStr" label="总工龄（月）" width="105" header-align="center" align="center">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`workMonthStr${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'workMonthStr'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="touchBadWorkYearStr" label="接害工龄（年）" width="120" header-align="center" align="center">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`touchBadWorkYearStr${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'touchBadWorkYearStr'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="touchBadWorkMonthStr" label="接害工龄（月）" width="120" header-align="center" align="center">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`touchBadWorkMonthStr${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'touchBadWorkMonthStr'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="startTouchBadDateStr" label="开始接害日期" width="120" header-align="center" align="center">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`startTouchBadDateStr${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'startTouchBadDateStr'">
                {{ item.value && !item.error && $msSystem.formatDate(item.value, 'YYYY-MM-DD') !== 'Invalid Date' ? $msSystem.formatDate(item.value, 'YYYY-MM-DD') : item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peRadiation)" prop="emitchkunit" label="剂量检测单位" min-width="200" header-align="center" align="left" show-overflow-tooltip>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`emitchkunit${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'emitchkunit'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peRadiation)" prop="trainunit" label="知识培训单位" min-width="200" header-align="center" align="left" show-overflow-tooltip>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`trainunit${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'trainunit'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <!-- <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="expoHazards" label="接触危害因素" min-width="200" header-align="center" align="left" show-overflow-tooltip>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`expoHazards${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'expoHazards'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column> -->
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peRadiation)" prop="prfraysrtName" label="照射种类" min-width="200" header-align="center" align="left" show-overflow-tooltip>
          <template slot="header">
            <i class="ms-table-icon">*</i>
            照射种类
          </template>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`prfraysrtName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'prfraysrtName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <!-- 转岗 -->
        <template v-if="ifTransfer">
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peEcept)" prop="preOrgName" label="转岗前部门" width="120" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`preOrgName${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'preOrgName'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peEcept)" prop="preWorkNum" label="转岗前工号" width="120" header-align="center" align="center" show-overflow-tooltip>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`preWorkNum${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'preWorkNum'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="preWorkTypeName" label="转岗前工种" width="120" header-align="center" align="left">
            <template slot="header">
              <!-- <i class="ms-table-icon">*</i> -->
              转岗前工种
            </template>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`preWorkTypeName${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'preWorkTypeName'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="preWorkOther" label="转岗前工种其他说明" width="160" header-align="center" align="left">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`preWorkOther${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'preWorkTypeName'">
                  {{ item.workOther }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="preExpoHazards" label="转岗前接触危害原因" min-width="160" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`preExpoHazards${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'preExpoHazards'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peEcept)" prop="afterOrgName" label="转岗后部门" width="120" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`afterOrgName${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'afterOrgName'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peEcept)" prop="afterWorkNum" label="转岗后工号" width="120" header-align="center" align="center" show-overflow-tooltip>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`afterWorkNum${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'afterWorkNum'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="afterWorkTypeName" label="转岗后工种" width="120" header-align="center" align="left">
            <template slot="header">
              <!-- <i class="ms-table-icon">*</i> -->
              转岗后工种
            </template>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`afterWorkTypeName${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'afterWorkTypeName'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="afterWorkOther" label="转岗后工种其他说明" width="160" header-align="center" align="left">
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`afterWorkOther${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'afterWorkTypeName'">
                  {{ item.workOther }}
                </span>
              </span>
            </template>
          </el-table-column>
          <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="afterExpoHazards" label="转岗后接触危害原因" min-width="160" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scoped">
              <span v-for="(item, index) in scoped.row.verList" :key="`afterExpoHazards${index}`">
                <span :class="errorClass(item.error)" v-if="item.key === 'afterExpoHazards'">
                  {{ item.value }}
                </span>
              </span>
            </template>
          </el-table-column>
        </template>

        <!-- 检查目的 -->
        <el-table-column v-if="commonJs.accordPeType(msForm.peType, accordingForm.peProFession)" prop="examinePurposeName" label="检查目的" min-width="150" header-align="center" align="center" show-overflow-tooltip>
          <template slot="header">
            <i class="ms-table-icon">*</i>
            检查目的
          </template>
          <template slot-scope="scope">
            <span v-for="(item, index) in scope.row.verList" :key="`examinePurposeName${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'examinePurposeName'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <!-- 转岗 -->
        <el-table-column prop="rmk" label="备注" min-width="150" header-align="center" align="left" show-overflow-tooltip>
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`rmk${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'rmk'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="rmk2" label="备注2" width="150" header-align="center" align="left" show-overflow-tooltip v-if="rmkLength > 1">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`rmk2${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'rmk2'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="rmk3" label="备注3" width="150" header-align="center" align="left" show-overflow-tooltip v-if="rmkLength > 2">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`rmk3${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'rmk3'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="rmk4" label="备注4" width="150" header-align="center" align="left" show-overflow-tooltip v-if="rmkLength > 3">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`rmk4${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'rmk4'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="rmk5" label="备注5" width="150" header-align="center" align="left" resizable show-overflow-tooltip v-if="rmkLength > 4">
          <template slot-scope="scoped">
            <span v-for="(item, index) in scoped.row.verList" :key="`rmk5${index}`">
              <span :class="errorClass(item.error)" v-if="item.key === 'rmk5'">
                {{ item.value }}
              </span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="zhanwei" label="" min-width="1" header-align="center" align="left" show-overflow-tooltip></el-table-column>
      </el-table>
    </div>
    <el-pagination class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="totalNum">
      <span>查询到 {{ totalNum }} 条记录</span>
    </el-pagination>
    <div class="personnel-import-index-tips-box">
      <div>
        共{{ batchVerList.length }}条数据
        <span v-show="errorList.length > 0">
          ,
          <i class="personnel-import-index-tips-box-num">{{ errorList.length }}</i>
          条错误
        </span>
        <!-- 文档下载 -->
        <span class="personnel-import-index-tips-box-span" v-show="errorList.length" @click.stop="exportFile">
          <img class="personnel-import-index-tips-box-icon" src="@/assets/ico/ic_wenjiancuowu.svg" />
          错误文件下载
        </span>
        <span class="personnel-import-index-tips-box-span" v-show="batchVerList.length > 0" @click.stop="exportFile2">
          <img class="personnel-import-index-tips-box-icon" src="@/assets/ico/ic_wenjiancuowu.svg" />
          导出历史职业病、禁忌证清单
        </span>
      </div>
      <div>
        <i class="iconfont icon_op-Message-F"></i>
        <span class="personnel-import-index-tips-box-info">双击列表可修改信息</span>
      </div>
    </div>
    <!-- 文件导入进度条 -->
    <register-batch-progress-index ref="registerBatchProgress"></register-batch-progress-index>
    <children-modify-info-index ref="childrenModifyInfo" @updataList="updataList" :rmkLength="rmkLength"></children-modify-info-index>
  </div>
</template>

<script>
import RegisterPeIndex from '@/views/medical/components/pe/Index.vue'
import RegisterBatchProgressIndex from '@/views/medical/components/batchProgress/Index.vue'
import ChildrenModifyInfoIndex from '../modify/Index.vue'
import { CodeEnum } from '@/assets/js/enum.js'
import CommonJs from '@/views/medical/js/common'
import Tool from './js/tool'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'ChildrenImportIndex',
  components: {
    RegisterBatchProgressIndex,
    ChildrenModifyInfoIndex,
    RegisterPeIndex
  },
  data() {
    return {
      codeEnum: CodeEnum,
      commonJs: CommonJs,
      tool: Tool,
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      baseUrl: this.$store.state.baseUrl,
      peTypeRef: 'peTypeRef' + this.$msSystem.uuid(),
      peTypeList: [],
      ifTransfer: false,
      peTypeTemplate: {},
      fileData: undefined,
      // ifRequiredMobile: false,
      // ifRequiredMarital: false,
      uploadFiles: [],
      excelUid: '',
      isIndex: 0,
      msForm: {
        peType: '',
        settMethod: CodeEnum.PAY_AFTER.key,
        ifOut: false,
        perCrpt: null,
        workCrpt: null,
        ifPortfolio: 2 // 项目组合 1:危害因素 2:在岗状态
      },
      rules: {
        peType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择体检类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        settMethod: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择收费方式')
            },
            trigger: ['change', 'blur']
          }
        ],
        perCrpt: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择企业单位名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        workCrpt: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择用工单位名称')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      accordingForm: {
        peEmplyed: [CodeEnum.PE_EMPLOYED.key],
        pePublic: [CodeEnum.PE_PUBLIC.key],
        peEcept: [CodeEnum.PE_EMPLOYED.key, CodeEnum.PE_HIRE.key, CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key, CodeEnum.PE_WELFARE.key],
        peProFession: [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key],
        peRadiation: [CodeEnum.PE_RADIATION.key]
      },
      excelList: [],
      batchVerList: [],
      currentTableList: [],
      dataList: [],
      errorList: [],
      tabIndex: 0,
      editFlag: false,
      progressNum: 0,
      progressIndex: 0,
      isError: false,
      currentPage: 1,
      pageSize: 30,
      totalNum: 0,
      submitDataList: [],
      rmkLength: 1,
      fsAgeLimit: '',
      zyAgeLimit: '',
      phoneMustList: '',
      maritalMustList: '',
      crptMustList: '',
      workTypeMustList: ''
    }
  },
  watch: {
    msForm: {
      handler(v) {
        this.editFlag = true
      },
      deep: true
    },
    'msForm.settMethod': {
      handler(newValue) {
        // 设置vuex中套餐收费方式
        this.$store.commit('REGISTRATION_SETT_METHOD', newValue)
      },
      immediate: true
    },
    batchVerList: {
      handler(v) {
        this.isIndex++
        this.editFlag = true
        this.$store.state.currentTableList1 = this.batchVerList
      },
      deep: true
    }
  },
  created() {
    this.$msApiCache.parameterCacheValue(this, 'REGISTER_RMK_NUM', parameterValue => {
      if (parameterValue != 1 && parameterValue != 2 && parameterValue != 3 && parameterValue != 4 && parameterValue != 5) {
        this.rmkLength = 1
      } else {
        this.rmkLength = Number(parameterValue)
      }
    })
    // 获取职业放射卫生登记年龄
    Tools.registerAgeLimit(this, res => {
      this.fsAgeLimit = res.fsAgeLimit
      this.zyAgeLimit = res.zyAgeLimit
    })
    this.$msApiCache.parameterCacheValue(this, 'PETYPE_PHONE_MUST', data => {
      this.phoneMustList = data
    })
    this.$msApiCache.parameterCacheValue(this, 'PETYPE_MARITAL_MUST', data => {
      this.maritalMustList = data
    })
    this.$msApiCache.parameterCacheValue(this, 'PETYPE_CRPT_MUST', data => {
      this.crptMustList = data
    })
    this.$msApiCache.parameterCacheValue(this, 'PETYPE_WORK_TYPE_MUST', data => {
      this.workTypeMustList = data
    })
    // 获取职业放射卫生登记年龄
    Tools.registerAgeLimit(this, res => {
      this.fsAgeLimit = res.fsAgeLimit
      this.zyAgeLimit = res.zyAgeLimit
    })
  },
  computed: {
    // 联系方式根据参数控制是否必填
    ifRequiredMobile() {
      const peType = this.msForm.peType
      return this.hasIntersection(this.phoneMustList, peType || [])
    },
    // 婚姻状况根据参数控制是否必填
    ifRequiredMarital() {
      const peType = this.msForm.peType
      return this.hasIntersection(this.maritalMustList, peType || [])
    },
    // 企业名称根据参数控制是否必填
    ifRequiredPerCrpt() {
      const peType = this.msForm.peType
      return this.hasIntersection(this.crptMustList, peType || [])
    },
    // 工种根据参数控制是否必填
    ifRequiredWorkType() {
      const peType = this.msForm.peType
      return this.hasIntersection(this.workTypeMustList, peType || [])
    },
    // 判断公卫体检是否显示企业名称
    ifPublicPeTypePerCrpt() {
      if (this.msForm.peType && this.msForm.peType.length === 1 && this.msForm.peType.indexOf(CodeEnum.PE_PUBLIC.key) !== -1) return false
      return true
    },
    // // 职业、放射、招工，企业必填
    // ifRequiredPerCrpt() {
    //   return this.msForm.peType.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 || this.msForm.peType.indexOf(CodeEnum.PE_RADIATION.key) !== -1 || this.msForm.peType.indexOf(CodeEnum.PE_HIRE.key) !== -1 ? true : false
    // },
    // 获取vuex中存储的用工单位rid
    registrationPerCrpt() {
      return this.$store.state.Registration.registrationPerCrpt
    }
  },
  mounted() {
    // 获取体检类型宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('personnel-import-index-query-box'), (offsetWidth, offsetHeight) => {
      const width = offsetWidth - 270
      // 设置体检类型展示最大宽度
      this.$refs[this.peTypeRef] && this.$refs[this.peTypeRef].setWidth(width)
    })
    // 获取本地下载模板
    Tool.peTypeLocalTemplate(this)
    this.uploadFiles = this.$refs.msUpload.uploadFiles
    setTimeout(() => {
      this.isIndex++
    }, 1000)
    // 联系电话是否必填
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
    // 项目组合切换
    portfolioChange(value) {
      if (!this.currentTableList.length) return
      this.$msSystem
        .windowTop()
        .vm.$confirm('请确认是否切换，切换将清空当前数据！', '信息提示', {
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
          this.currentTableList = []
        })
        .catch(() => {
          this.msForm.ifPortfolio = value === 1 ? 2 : 1
        })
    },
    // 获取联系方式的在线配置参数
    phoneRequired() {
      this.$msApiCache.parameterCacheValue(this, CodeEnum.REGISTRATION_PHONE.key, parameterValue => {
        this.ifRequiredMobile = parameterValue === '1' ? true : false
      })
    },
    // 错误文字变色
    errorClass(error) {
      if (error && error.length) return 'error-class'
    },

    getLable(label) {
      if (!label) return []
      if (label.indexOf('、') != -1) {
        return label.split('、')
      } else {
        return [label]
      }
    },
    // 选择体检类型
    async changePeType({ peType, ifTransfer }) {
      this.progressNum = 0
      this.progressIndex = 0
      this.ifTransfer = ifTransfer
      this.msForm.peType = peType
      // 设置本地磁盘缓存
      Tool.setDefaultPeType(this)
      // 职业、放射体检
      if (this.msForm.peType.indexOf(CodeEnum.PE_PROFESSIONAL.key) !== -1 || this.msForm.peType.indexOf(CodeEnum.PE_RADIATION.key) !== -1) {
        // 用工单位显示
        await this.$nextTick()
        this.$refs.workCrpt && this.$refs.workCrpt.setCrpt(this.msForm.perCrpt)
        // 用工单位
        await this.$nextTick()
        this.$refs.workCrpt && this.$refs.workCrpt.setEchoCrptId(this.msForm.workCrpt?.rid)

        if (this.ifTransfer) {
          this.msForm.ifPortfolio = 2
        }
      } else {
        this.msForm.ifPortfolio = 2
      }

      // 清除列表数据
      await Tool.clearData(this, false)
      // 体检类型变化、重新校验上传数据 | 批量校验导入
      this.submitDataList = (await Tool.handlerDataList(this)) || []
      await this.importVerification()
    },
    // 根据体检类型下载模板
    downloadTemplate() {
      let url = this.api + `/npe/downLoadTemplateExcel-0?templateType=xxpl&types=` + this.msForm.peType.join(',') + '&combiChoose=' + this.msForm.ifPortfolio
      if (this.ifTransfer) {
        url = url + '&subType=1'
      }
      if (!this.msForm.peType || (this.msForm.peType && !this.msForm.peType.length)) return
      this.$msSystem.downloadUrlFile(`${this.peTypeTemplate.name}.xlsx`, url)
      // this.$msSystem.downloadUrlFile(`${this.peTypeTemplate.name}.xlsx`, this.peTypeTemplate.path)
    },
    // 重新上传文件
    changeFiles(file) {
      if (!file) return
      this.progressNum = 0
      this.progressIndex = 0
      // 生成Excel解析UID
      Tool.generateUid(this)
    },
    // 提交
    submit() {
      this.fileData = new FormData()
      this.$refs.msUpload.submit()
      Tool.excelAnalytical(this)
    },
    // 批量校验导入
    async importVerification() {
      try {
        const data = await Tool.importVerificationRequestApi(this)
        if (!data) return
        this.progressNum += 500
        this.isError = false
        this.batchVerList.push(...data)
      } catch (err) {
        this.isError = true
        if (!err) return
        this.$msSystem.message(err, 'error')
      }
      if (this.progressIndex === this.submitDataList.length - 1) {
        this.progressNum = this.totalNum
        // 设置进度条
        this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.setData(this.progressNum, this.isError)
        // 错误文件排到最前面
        this.batchVerList = CommonJs.handlerErrorCompare(this.batchVerList)
        this.currentTableList = this.batchVerList.slice(0, this.currentPage * this.pageSize)
        // 列表数据有错误处理
        this.errorList = CommonJs.handlerTableList(this.batchVerList)
        // 关闭当前弹框
        this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.cancel()
        return
      }
      // 设置进度条
      this.$refs.registerBatchProgress && this.$refs.registerBatchProgress.setData(this.progressNum, this.isError)
      this.progressIndex += 1
      this.importVerification()
    },
    currentChange(page) {
      this.currentPage = page
      this.currentTableList = this.batchVerList.slice((this.currentPage - 1) * this.pageSize, this.currentPage * this.pageSize)
    },
    // 获取企业rid
    eventCrptChange() {
      this.msForm.perCrpt = (this.$refs.unitPerCrpt && this.$refs.unitPerCrpt.getCrpt()) || null
      // 设置用工单位
      this.$refs.workCrpt && this.$refs.workCrpt.setCrpt(this.msForm.perCrpt)
      // 人资企业
      if (this.msForm.perCrpt && this.msForm.perCrpt?.ifHuman) {
        this.msForm.workCrpt = null
        this.$nextTick(() => {
          this.$refs.msForm.clearValidate([`workCrpt`])
        })
      }
      // 设置vuex中企业rid
      this.$store.commit('REGISTRATION_PER_CRPT', this.msForm.perCrpt)
    },
    // 用工
    async eventWorkCrptChange() {
      const obj = (this.$refs.workCrpt && this.$refs.workCrpt.getCrpt()) || null
      this.msForm.workCrpt = Object.assign({}, obj)
      if (this.msForm.workCrpt?.rid == this.registrationPerCrpt?.rid) return
      this.$store.commit('REGISTRATION_PER_CRPT', this.msForm.workCrpt)
      // 清除列表数据
      await Tool.clearData(this, false)
      // 体检类型变化、重新校验上传数据 | 批量校验导入
      this.submitDataList = (await Tool.handlerDataList(this)) || []
      await this.importVerification()
      // // 用工单位修改-重新校验数据 | 批量校验导入
      // this.submitDataList = (await CommonJs.handlerbBatchList(this, this.batchVerList || [])) || []
      // // 列表数据初始化
      // await Tool.clearData(this, false, false, true)
      // await this.importVerification()
    },
    // 上传文件
    httpRequest(params) {
      this.fileData.append('file', params.file)
    },
    // 下一步校验-套餐选择
    formValidate() {
      let flag = false
      this.$refs.msForm.validate(valid => {
        if (valid) {
          flag = valid
        }
      })
      return flag
    },
    // 下一步 跳转到套餐选择
    stepSubmit() {
      // 必填校验
      if (this.msForm.ifPortfolio === 1) {
        if (!this.currentTableList.length || !this.formValidate() || !Tool.asignByWorkSateList(this).length) return
      } else {
        if (!this.currentTableList.length || !this.formValidate() || !Tool.asignList(this).length) return
      }
      this.$emit('nextStep', this.editFlag, this.msForm.ifPortfolio)
    },
    // 双击行修改
    rowdblClick(row) {
      this.tabIndex = row.index
      this.$refs.childrenModifyInfo.setShow(this.msForm.peType, row, this.msForm.ifPortfolio, this.fsAgeLimit, this.zyAgeLimit)
    },
    // 修改数据更新
    updataList(obj) {
      if (!obj) return
      this.editFlag = true
      // 更新列表
      const index = (this.currentPage - 1) * this.pageSize + this.tabIndex
      this.batchVerList[index] = obj
      this.$set(this.currentTableList, this.tabIndex, obj)
      // 更新错误文件
      this.errorList = CommonJs.handlerTableList(this.batchVerList)
    },
    // 导出错误文件
    exportFile() {
      Tool.exportErrorFile(this)
    },
    // 导出历史职业病、禁忌证清单
    exportFile2() {
      //TODO
    },
    // 设置编辑
    setEditFlag(flag) {
      this.editFlag = flag
    },
    // 获取人群分类
    getAsignList() {
      return this.msForm.ifPortfolio === 1 ? Tool.asignByWorkSateList(this) : Tool.asignList(this)
    },
    // 获取人员信息
    getImportInfoList() {
      return this.batchVerList.filter(e => !e.hasError)
    },
    // 获取企业、用工单位信息
    getFormInfo() {
      return this.msForm
    },
    // 父组件调取，清除初始数据
    setClear() {
      this.msForm.settMethod = CodeEnum.PAY_AFTER.key
      this.msForm.perCrpt = null
      this.msForm.workCrpt = null
      this.msForm.ifOut = false
      this.$store.commit('REGISTRATION_PER_CRPT', null)
      // 企业、用工
      this.$refs.unitPerCrpt && this.$refs.unitPerCrpt.setEchoCrptId(null)
      this.$refs.workCrpt && this.$refs.workCrpt.setCrpt(null)
      this.$nextTick(() => {
        this.$refs.msForm && this.$refs.msForm.clearValidate()
      })
      // 清除列表数据
      Tool.clearData(this, true)
    },
    // 导入错误信息显示背景色
    ifQualifiedRow({ row, rowIndex }) {
      row.index = rowIndex
      return !row.hasError ? '' : 'qualify-class'
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message('网络连接失败', 'error')
    }
  }
}
</script>

<style lang="less" scoped>
.personnel-import-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-query-box {
    display: flex;
    justify-content: space-between;
    padding: 0 18px;
    .ms-form {
      margin: 12px 0 4px;
      /deep/.select-work-state-index .select-work-state-select {
        width: 90px !important;
      }
    }
    .upload-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      i {
        margin-right: 5px;
        color: #2683eb;
      }
    }
    .el-divider {
      height: 20px;
      margin: 4px 10px 0 0;
      background: #c6cfde;
    }
    .query-box-right {
      display: flex;
      align-items: center;
    }
    /deep/.ms-button-radius-fir {
      color: #000 !important;
      border-right: 1px solid transparent !important;
      border-radius: 3px 0 0 3px !important;
      &:hover {
        border-right: 1px solid var(--buttonTextIcon28HoverBorderColor) !important;
      }
    }
    /deep/ .ms-button-radius-sec {
      border-radius: 0 3px 3px 0 !important;
    }
    /deep/.ms-button-radius-fir {
      .icon_op-download-F {
        margin-right: 4px;
        font-size: 13px !important;
      }
    }
  }
  &-table-box {
    position: relative;
    flex: 1;
    width: 100%;
    overflow-y: auto;
  }
  &-tips-box {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 45px;
    padding: 0 18px;
    border-top: 1px solid #c6cfde;
    &-num {
      color: #ff404f;
    }
    &-span {
      margin-left: 12px;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
      font-size: 12px;
      font-weight: 400;
      line-height: 12px;
      color: #1369c9;
      cursor: pointer;
    }
    &-icon {
      width: 16px;
      height: 16px;
      vertical-align: middle;
    }
    .icon_op-Message-F {
      margin-right: 4px;
      color: #ed9642;
      vertical-align: middle;
    }
    &-inf0 {
      margin: 0 8px 0 5px;
      color: #58708e;
    }
  }
  // table列表错误行背景色
  /deep/.ms-table {
    thead tr > th {
      border-top: 1px solid #e3e7ed !important;
    }
    &-icon {
      margin-right: 1 px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 14px !important;
      font-weight: 400 !important;
      line-height: 26px !important;
      color: #f00 !important;
      vertical-align: middle !important;
    }
    &::before {
      height: 1px !important;
      background-color: #e3e7ed;
    }
    .el-table__body-wrapper {
      height: calc(100% - 32px) !important;
    }
    .el-table__body tr {
      &.qualify-class td,
      &.el-table__row--striped.qualify-class td {
        background-color: #ffebf0 !important;
      }
    }
    .error-class {
      color: #ff404f !important;
    }
  }
  .ms-button {
    line-height: 1 !important;
  }
}
.ms-sign {
  line-height: 16px !important;
}
</style>
