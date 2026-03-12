<template>
  <div class="basic-info-index">
    <!-- <ms-scrollbar-y style="height:100%" ref="scrollbarRef"> -->
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
      <div v-show="activeIndex === 0">
        <div style="margin-top:8px">
          <el-form-item label-width="100px" label="人力资源单位">
            <el-radio-group class="ms-radio-group" v-model="msForm.ifHuman" @change="ifHumanChange">
              <el-radio class="ms-radio" :label="true" border>是</el-radio>
              <el-radio class="ms-radio" :label="false" border>否</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label-width="130px" label="客户单位">
            <el-radio-group class="ms-radio-group" v-model="msForm.ifClientUnit" :disabled="isDisabled">
              <el-radio class="ms-radio" :label="false" border>否</el-radio>
              <el-radio class="ms-radio" :label="true" border>是</el-radio>
            </el-radio-group>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="100px" label="企业名称" prop="crptName">
            <el-input class="ms-input" style="width:361px !important;" v-model="msForm.crptName" clearable maxlength="50" placeholder="请输入" @input="crptNameChange"></el-input>
          </el-form-item>
          <el-form-item label-width="100px" label="业务类型" prop="peTypes">
            <el-checkbox-group v-model="msForm.peTypes" @change="peTypesChange">
              <el-checkbox class="ms-checkbox" :label="item.key" v-for="(item, index) in peTypeList" :key="item.key">{{ item.value }}</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="100px" label="社会信用代码" prop="socialCode" :rules="induClasFlag && !ifCrptinfo ? rules.socialCode : rules.socialCode1">
            <el-input class="ms-input" style="width:180px !important" v-model.trim="msForm.socialCode" clearable maxlength="50" placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item label-width="50px" label="编码">
            <el-tooltip class="item" :content="msForm.crptCode" placement="top-start" :disabled="msForm.crptCode == ''">
              <el-input class="ms-input" style="width:131px !important" v-model="msForm.crptCode" clearable maxlength="50" disabled></el-input>
            </el-tooltip>
          </el-form-item>

          <el-form-item label-width="100px" label="上级企业">
            <!-- <unit-index ref="companySelect" :innerWidth="383" placeholder="请选择" @eventCrptChange="eventCompanySelect" :paramRid="selectRow.rid"></unit-index> -->
            <unit-tree-index ref="companySelect" :innerWidth="383" placeholder="请选择" @eventCrptChange="eventCompanySelect" :paramRid="selectRow.rid"></unit-tree-index>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="100px" label="企业简称" :rules="!ifCrptinfo ? rules.crptAbb : [{ required: false }]">
            <el-input class="ms-input" style="width:180px !important" v-model="msForm.crptAbb" clearable maxlength="50" placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item label-width="50px" label="拼音" :rules="!ifCrptinfo ? rules.pyxName : [{ required: false }]">
            <el-input class="ms-input" style="width:131px !important" v-model="msForm.pyxName" clearable maxlength="50" placeholder="请输入" @input="pyxNameChange"></el-input>
          </el-form-item>
          <el-form-item label-width="100px" label="邮编" prop="postCode">
            <el-input class="ms-input" v-model="msForm.postCode" clearable maxlength="50" placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item label-width="63px" label="档案号">
            <el-input class="ms-input" v-model="msForm.crptFileNum" clearable placeholder="请输入"></el-input>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="100px" label="行业类别" prop="induClas" :rules="induClasFlag && !ifCrptinfo ? rules.induClas : rules.induClas1">
            <el-cascader ref="cascaderRef" class="ms-cascader" popper-class="ms-cascader-popper" :options="typeCodeLists" :props="typeProps" :clearable="true" v-model="msForm.induClas" @change="cascaderChange" filterable @input="validateField('induClas')"></el-cascader>
          </el-form-item>
          <el-form-item label-width="100px" label="职工人数" v-if="induClasFlag" :rules="!ifCrptinfo ? rules.numEmp : [{ required: false }]" prop="numEmp">
            <el-input class="ms-input" style="width:160px !important" v-model="msForm.numEmp" clearable placeholder="请输入" @input="$msValidate.positiveInteger($data['msForm'], 'numEmp')"></el-input>
          </el-form-item>
          <el-form-item label-width="122px" label="接触危害因素人数" :rules="!ifCrptinfo ? rules.expoHazardsNum : rules.expoHazardsNum1" v-if="induClasFlag" prop="expoHazardsNum">
            <el-input class="ms-input" style="width:101px !important" v-model="msForm.expoHazardsNum" clearable placeholder="请输入" @input="$msValidate.positiveInteger($data['msForm'], 'expoHazardsNum')"></el-input>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="100px" label="所属地区" prop="crptZone12" :rules="induClasFlag && !ifCrptinfo ? rules.crptZone12 : rules.crptZone121">
            <ms-cascader-area class="cascader-area" ref="msCascaderAreaRef" zoneCode12From="000000000000" zoneTypeMax="1" zoneTypeMin="4" :clearable="true" :disabled="false" placeholder="请选择" @change="eventAreaChange" @input="validateField('crptZone12')"></ms-cascader-area>
          </el-form-item>
          <el-form-item label-width="100px" label="客户经理">
            <el-select class="ms-select" style="width:383px !important" popper-class="ms-select-popper" v-model="msForm.accountManagerUid" placeholder="请选择" clearable @change="accountManagerChange" filterable>
              <el-option v-for="item in userInfoList" :key="item.uid" :label="item.userName" :value="item.uid"></el-option>
            </el-select>
          </el-form-item>
        </div>
        <div>
          <el-form-item label-width="100px" label="企业地址" prop="crptAddr" :rules="induClasFlag && !ifCrptinfo ? rules.crptAddr : [false]">
            <el-input class="ms-input" style="width:361px !important" v-model="msForm.crptAddr" clearable maxlength="50" placeholder="请输入" @input="crptAddrChange"></el-input>
          </el-form-item>
          <el-form-item v-if="induClasFlag" label-width="100px" label="生产人数" prop="proNum">
            <el-input class="ms-input" @input="$msValidate.number($data['msForm'], 'proNum', -1, 0, 0)" v-model="msForm.proNum" clearable maxlength="50" placeholder="请输入"></el-input>
          </el-form-item>
          <el-form-item label-width="63px" label="状态">
            <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="1">启用</el-radio>
            <el-radio class="ms-radio" v-model="msForm.ifEnable" :label="0">停用</el-radio>
          </el-form-item>
          <el-form-item label-width="140px" label="查询登录密码：" v-if="selectRow.rid">
            <div style="display: flex;align-items: center;padding-top: 2px;">
              <span style="font-size: 12px;">{{ !showPassword ? '*******' : bhkPassword }}</span>
              <span @click="showPassword = !showPassword" style="margin-left: 20px;font-size: 12px;color: rgb(38, 131, 235);cursor: pointer;">{{ !showPassword ? '查看' : '加密' }}</span>
            </div>
          </el-form-item>
        </div>
        <div v-if="induClasFlag">
          <el-form-item label-width="100px" label="经济类型" prop="econType" :rules="induClasFlag && !ifCrptinfo ? rules.econType : rules.econType1">
            <el-cascader ref="econTypeRef" class="ms-cascader econ-cascader" popper-class="ms-cascader-popper" :options="econTypeList" :props="typeProps" :clearable="true" v-model="msForm.econType" @change="econTypeChange" filterable @input="validateField('econType')"></el-cascader>
          </el-form-item>
          <el-form-item label-width="60px" label="企业规模" prop="enteScale" :rules="induClasFlag && !ifCrptinfo ? rules.enteScale : [false]">
            <ms-select-simple ref="enteScaleRef" class="select-simple-change-style" :innerWidth="120" :codeTypeCode="codeTypeCodeEnteScale" placeholder="请选择" @eventSimpleCodeChange="eventSimpleCodeEnteScaleChange"></ms-select-simple>
          </el-form-item>
        </div>
        <ms-subtitle title="缴费信息"></ms-subtitle>
        <div class="info-box">
          <div>
            <el-form-item label-width="100px" label="缴费抬头">
              <el-input class="ms-input" style="width:361px !important;" v-model="msForm.crptInvoice.payTitle" clearable maxlength="50" placeholder="请输入"></el-input>
            </el-form-item>
            <el-form-item label-width="100px" label="税号">
              <el-input class="ms-input" style="width:361px !important;" v-model="msForm.crptInvoice.dutyParagraph" clearable maxlength="50" placeholder="请输入"></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="100px" label="单位地址">
              <el-input class="ms-input" style="width:361px !important;" v-model="msForm.crptInvoice.crptAddr" clearable maxlength="50" placeholder="请输入"></el-input>
            </el-form-item>
            <el-form-item label-width="100px" label="电话号码" prop="crptInvoice.crptTel" :rules="[{ validator: $msValidate.mbPeLdline }]">
              <el-input class="ms-input" style="width: 361px !important" v-model="msForm.crptInvoice.crptTel" clearable maxlength="50" placeholder="请输入"></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="100px" label="开户银行">
              <el-input class="ms-input" style="width:361px !important;" v-model="msForm.crptInvoice.bank" clearable maxlength="50" placeholder="请输入"></el-input>
            </el-form-item>
            <el-form-item label-width="100px" label="银行账号">
              <el-input class="ms-input" style="width:361px !important;" v-model="msForm.crptInvoice.bankAccount" clearable maxlength="50" placeholder="请输入"></el-input>
            </el-form-item>
          </div>
        </div>
        <ms-subtitle title="联系人信息"></ms-subtitle>
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="msForm.crptLinkinfoList" border stripe>
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column prop="userNo" label="业务类型" header-align="center" align="center" width="100">
            <template slot-scope="scope">
              {{ peTypeName(scope.row.peType) }}
            </template>
          </el-table-column>
          <el-table-column prop="requestIp" label="企业联系人" header-align="center" align="left" width="190">
            <template slot-scope="scope">
              <el-form-item :prop="`crptLinkinfoList.${scope.$index}.linkMan`" style="width:100% !important" :rules="scope.row.ifLinkPer ? rules.linkMan : [false]">
                <el-input class="ms-input" style="width:100% !important;margin:4px 0 !important" v-model="scope.row.linkMan" placeholder="请输入" clearable @input="validateField(`crptLinkinfoList.${scope.$index}.linkMan`)"></el-input>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column prop="requestIp" width="190" label="联系方式" header-align="center" align="left">
            <template slot-scope="scope">
              <el-form-item :prop="`crptLinkinfoList.${scope.$index}.linkTel`" :rules="scope.row.ifLinkPer ? rules.linkTel2 : rules.linkTel" style="width:100% !important">
                <el-input class="ms-input" style="width:100% !important;margin:4px 0 !important" v-model="scope.row.linkTel" placeholder="请输入" clearable></el-input>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column prop="requestIp" width="190" label="电子邮箱" header-align="center" align="left">
            <template slot-scope="scope">
              <el-form-item :prop="`crptLinkinfoList.${scope.$index}.email`" style="width:100% !important">
                <el-input class="ms-input" style="width:100% !important;margin:4px 0 !important" v-model="scope.row.email" placeholder="请输入" clearable></el-input>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column prop="requestIp" width="190" label="传真" header-align="center" align="left">
            <template slot-scope="scope">
              <el-form-item :prop="`crptLinkinfoList.${scope.$index}.fax`" style="width:100% !important">
                <el-input class="ms-input" style="width:100% !important;margin:4px 0 !important" v-model="scope.row.fax" placeholder="请输入" clearable></el-input>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column prop="requestIp" label="企业联系人" header-align="center" align="center" width="90">
            <template slot-scope="scope">
              <el-checkbox
                class="ms-checkbox"
                v-model="scope.row.ifLinkPer"
                @change="
                  val => {
                    ifLinkPerChange(val, scope.$index)
                  }
                "
              ></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column prop="requestIp" label="联系说明" header-align="center" align="left">
            <template slot-scope="scope">
              <el-form-item :prop="`crptLinkinfoList.${scope.$index}.linkExplain`" :rules="rules.linkExplain" style="width:100% !important">
                <el-input class="ms-input" style="width:100% !important;margin:4px 0 !important" v-model="scope.row.linkExplain" placeholder="请输入" maxlength="50" clearable></el-input>
              </el-form-item>
            </template>
          </el-table-column>
        </el-table>
        <ms-subtitle title="部门信息">
          <div class="add-box" @click="eventAddDept">
            <i class="iconfont icon_op-Add-F choose"></i>
            <span style="font-size:12px">新增</span>
          </div>
        </ms-subtitle>
        <div class="symptom-box">
          <div class="symptom-box-title symptom-box-row">
            <div class="symptom-box-col" style="flex:1">序号</div>
            <div class="symptom-box-col" style="flex:3">部门名称</div>
            <div class="symptom-box-col" style="flex:1">操作</div>
            <div class="symptom-box-col" style="flex:1">序号</div>
            <div class="symptom-box-col" style="flex:3">部门名称</div>
            <div class="symptom-box-col" style="flex:1">操作</div>
          </div>
          <div class="symptom-box-content" v-if="msForm.crptDeptList.length > 0" :class="{ evenLine: msForm.crptDeptList.length % 2 === 0 }">
            <div class="symptom-box-row" v-for="(item, index) in msForm.crptDeptList" :key="index" style="width:50%">
              <div class="symptom-box-col" style="flex:1">
                <el-form-item style="width: 100% !important;margin-bottom:0 !important" label-width="0px" label="" :prop="'crptDeptList.' + index + '.num'" :rules="rules.num">
                  <el-input style="width: 100% !important" class="ms-input" clearable placeholder="请输入" v-model.number="item.num" @input="$msValidate.positiveInteger(item, 'num')"></el-input>
                </el-form-item>
              </div>
              <div class="symptom-box-col" style="flex:3">
                <el-form-item style="width: 100% !important;margin-bottom:0 !important" label-width="0px" label="" :prop="'crptDeptList.' + index + '.deptName'" :rules="rules.deptName">
                  <el-input style="width: 100% !important" class="ms-input" clearable placeholder="请输入" v-model="item.deptName"></el-input>
                </el-form-item>
              </div>

              <div class="symptom-box-col" style="flex:1" :class="{ 'flex-line': (index + 1) % 2 != 0 }">
                <div class="table-action" style="height:100%;" @click="deleteDept(index)">
                  <i :class="`iconfont icon_op-Delete-L`"></i>
                </div>
              </div>
            </div>
          </div>
          <empty-index v-if="msForm.crptDeptList.length === 0" style="height: 150px !important;background: rgb(242, 247, 249);" :type="2"></empty-index>
        </div>
        <ms-subtitle title="用工单位" v-if="isShow">
          <div class="add-box" @click="eventAddCrpt">
            <i class="iconfont icon_op-Add-F choose"></i>
            <span>新增</span>
          </div>
        </ms-subtitle>
        <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="msForm.workCrptList" border stripe v-if="isShow">
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column prop="crptName" label="企业名称" header-align="center" align="left" width="200px">
            <template slot-scope="scope">
              <el-form-item
                style="width:100% !important;padding:3px 0"
                :prop="`workCrptList.${scope.$index}.rid`"
                :rules="[
                  {
                    required: true,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请选择')
                    },
                    trigger: ['blur', 'change']
                  }
                ]"
              >
                <el-select :ref="'crptSelectRef' + scope.$index" style="width:100% !important" class="ms-select" popper-class="ms-select-popper" @change="val => componyChange(val, scope.$index)" filterable v-model="scope.row.rid" placeholder="请选择" clearable>
                  <el-option :disabled="selectedComponyList.includes(item.rid)" :label="item.crptName" :value="item.rid" v-for="(item, index) in companyList" :key="index"></el-option>
                </el-select>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column prop="socialCode" label="社会信用代码" header-align="center" align="left">
            <template slot-scope="scope">
              {{ scope.row.socialCode || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="业务类型" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.peTypeNames || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="行业分类" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.induClasName || '--' }}
            </template>
          </el-table-column>
          <el-table-column prop="enteScaleName" label="企业规模" header-align="center" align="left">
            <template slot-scope="scope">
              {{ scope.row.enteScaleName || '--' }}
            </template>
          </el-table-column>
          <el-table-column prop="econTypeName" label="经济类型" header-align="center" align="left">
            <template slot-scope="scope">
              {{ scope.row.econTypeName || '--' }}
            </template>
          </el-table-column>
          <el-table-column prop="crptZoneName" label="所属地区" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.crptZoneName || '--' }}
            </template>
          </el-table-column>
          <el-table-column prop="crptAddr" label="企业地址" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.crptAddr || '--' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" header-align="center" align="center" width="55px">
            <template slot-scope="scope">
              <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="eventDeleteWorkCrpt(scope.$index)"></el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-show="activeIndex === 1" style="box-sizing: border-box;padding: 12px;">
        <el-input class="ms-textarea" type="textarea" style="width:100% !important; height: 100%" :autosize="{ minRows: 12 }" v-model="msForm.introduction" clearable maxlength="4000" placeholder="请输入"></el-input>
      </div>
    </el-form>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import Tool from '@/views/basic/unit/js/tool.js'
import { CodeEnum } from '@/assets/js/enum.js'
import TooSelft from '../js/tool.js'
export default {
  name: 'BasicInfoIndex',
  components: {},
  props: {
    typeCodeList: {
      type: Array,
      default: () => []
    },
    econList: {
      type: Array,
      default: () => []
    },
    userInfoList: {
      type: Array,
      default: () => []
    },
    selectRow: {
      type: Object,
      default: () => {}
    },
    activeIndex: {
      type: Number,
      value: 0
    },
    ifCrptinfo: { type: Boolean, required: false, default: false }
  },
  data() {
    const toolFipFunction = (val = '请输入') => {
      return {
        required: true,
        validator: (rule, value, callback) => {
          return this.$msValidate.message(rule, value, callback, val)
        },
        trigger: ['change', 'blur']
      }
    }
    return {
      uid: this.$msSystem.uuid(),
      api: this.$store.state.api,
      users: this.$store.state.users,
      typeProps: {
        checkStrictly: true,
        expandTrigger: 'hover'
      },
      codeTypeCodeEconType: CodeEnum.CODE_ECON_TYPE.key,
      codeTypeCodeEnteScale: CodeEnum.CODE_ENTESCALE_TYPE.key,
      // zoneCode12From: '',
      companyList: [], //用工单位
      peTypeList: [],
      crptList: [],
      msForm: {
        crptCode: '', //编码
        rid: '',
        crptName: '', //企业名称
        crptAbb: '', //企业简称
        introduction: '', //企业简介
        pyxName: '', //拼音
        upCrptId: '', //上级单位id
        crptFileNum: '', //企业档案号
        crptAddr: '', //企业地址
        crptZone12: '', //所属地区
        socialCode: '', //统一社会信用代码
        induClasLevel: '', //行业分类层级编码
        induClas: '', //行业分类
        econType: '', //经济类型
        enteScale: '', //企业规模
        postCode: '', //邮编
        numEmp: '', //职工人数
        expoHazardsNum: '', //接触危害因素人数
        accountManagerUid: '', //客户经理uid
        accountManager: '', //客户经理
        linkTel: '', //客户经理联系电话
        ifHuman: false, //是否人资行业
        ifClientUnit: true, //是否客户单位
        ifEnable: 1, //是否启用
        peTypes: [], //业务类型，多个逗号隔开
        workCrptList: [], //用工单位集合
        crptLinkinfoList: [], //企业联系人列表
        crptInvoice: {
          payTitle: '', //缴费抬头
          crptAddr: '', //单位地址
          dutyParagraph: '', //税号
          crptTel: '', //电话号码
          bank: '', //开户行
          bankAccount: '' //开户银行卡号
        }, //企业缴费信息
        isDisabled: true,
        crptDeptList: [],
        proNum: ''
      },
      specicalIndustryList: [],
      bhkPassword: '',
      showPassword: false,
      areaObj: {},
      economicType: [],
      rules: {
        crptName: [toolFipFunction('请输入名称')],
        crptAbb: [toolFipFunction('请输入简称')],
        pyxName: [toolFipFunction('请输入拼音')],
        socialCode: [toolFipFunction('请输入信用代码'), { validator: this.$msValidate.creditCode }],
        socialCode1: [{ validator: this.$msValidate.creditCode }],
        econType: [
          toolFipFunction('请选择'),
          {
            validator: (rule, value, callback) => {
              if (this.economicType.length == 0) {
                return callback()
              }
              const arr = this.econList.filter(item => {
                return item.codeLevelNo.indexOf(this.economicType.join('.')) !== -1
              })
              if (arr.length <= 1) {
                callback()
              } else {
                callback(new Error('请选到最末级经济类型'))
              }
            },
            trigger: ['change', 'blur']
          }
        ],
        econType1: [
          {
            validator: (rule, value, callback) => {
              if (this.economicType.length == 0) {
                return callback()
              }
              const arr = this.econList.filter(item => {
                return item.codeLevelNo.indexOf(this.economicType.join('.')) !== -1
              })
              if (arr.length <= 1) {
                callback()
              } else {
                callback(new Error('请选到最末级经济类型'))
              }
            },
            trigger: ['change', 'blur']
          }
        ],
        enteScale: [toolFipFunction('请选择')],
        crptFileNum: [toolFipFunction()],
        induClas: [
          toolFipFunction('请选择'),
          {
            validator: (rule, value, callback) => {
              const arr = this.typeCodeList.filter(item => {
                return item.codeLevelNo.indexOf(this.msForm.induClasLevel) !== -1
              })
              if (arr.length !== 1) {
                callback(new Error('请选到最末级行业'))
              } else {
                callback()
              }
            },
            trigger: ['change', 'blur']
          }
        ],
        induClas1: [
          {
            validator: (rule, value, callback) => {
              const arr = this.typeCodeList.filter(item => {
                return item.codeLevelNo.indexOf(this.msForm.induClasLevel) !== -1
              })
              if (!value) {
                callback()
              }
              if (arr.length !== 1) {
                callback(new Error('请选到最末级行业'))
              } else {
                callback()
              }
            },
            trigger: ['change', 'blur']
          }
        ],
        peTypes: [toolFipFunction('至少选中一项')],
        crptZone12: [
          toolFipFunction('请选择'),
          {
            validator: (rule, value, callback) => {
              if (this.areaObj.childNum !== 0) {
                callback(new Error('请选到街道级别'))
              } else {
                callback()
              }
            },
            trigger: ['change', 'blur']
          }
        ],
        crptZone121: [
          toolFipFunction('请选择'),
          {
            validator: (rule, value, callback) => {
              if (this.areaObj.childNum !== 0) {
                callback(new Error('请选到街道级别'))
              } else {
                callback()
              }
            },
            trigger: ['change', 'blur']
          }
        ],
        crptAddr: [toolFipFunction()],
        accountManagerUid: [toolFipFunction('请选择')],
        linkMan: [toolFipFunction()],
        linkTel: [{ validator: this.$msValidate.mbPeLdline }],
        linkTel2: [{ validator: this.$msValidate.mbPeLdline }],
        postCode: [{ validator: this.$msValidate.zipCode }],
        numEmp: [toolFipFunction()],
        expoHazardsNum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['blur', 'change']
          },
          {
            validator: (rule, val, callback) => {
              if (~~val > ~~this.msForm.numEmp) {
                return callback(new Error('不能超过总职工人数!'))
              }
              callback()
            }
          }
        ],
        expoHazardsNum1: [
          {
            validator: (rule, val, callback) => {
              if (~~val > ~~this.msForm.numEmp) {
                return callback(new Error('不能超过总职工人数!'))
              }
              callback()
            }
          }
        ],
        num: [toolFipFunction('请输入序号')],
        deptName: [
          toolFipFunction('请输入部门名称'),
          {
            validator: (rule, val, callback) => {
              const arr = this.msForm.crptDeptList.filter(it => it.deptName === val)
              if (arr.length > 1) {
                return callback(new Error('存在重复名称的部门!'))
              }
              callback()
            },
            trigger: ['change', 'blur']
          }
        ],
        proNum: [
          {
            validator: (rule, val, callback) => {
              if (Number(val) > Number(this.msForm.numEmp)) {
                return callback(new Error('生产人数不能大于职工人数'))
              }
              callback()
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      parameterValue: ''
    }
  },
  created() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
    // 获取特殊行业
    Tools.getSpecialIndustryCodeNo(this).then(data => {
      this.specicalIndustryList = data
    })
  },
  watch: {
    msForm: {
      handler() {
        this.$nextTick(() => {
          // this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef'])
          this.$msSystem.formErrorDiv(this, document.querySelector('.basic-info-index'))
        })
      },
      deep: true
    },
    'msForm.peTypes'(list) {
      const flag = list.some(it => it == CodeEnum.PE_PROFESSIONAL.key || it == CodeEnum.PE_RADIATION.key)
      if (!flag) {
        this.$nextTick(() => {
          this.$refs.msForm.clearValidate(['crptZone12', 'induClas', 'crptAddr', 'socialCode'])
        })
      }
    },
    'msForm.ifHuman': {
      handler(val) {
        if (val) {
          this.msForm.ifClientUnit = true
          this.isDisabled = true
        } else {
          this.isDisabled = false
        }
      },
      immediate: true
    },
    includeProClasFlag: {
      handler(newValue) {
        const zoneCode12From = newValue ? TooSelft.subZoneCode(this, this.users) : '000000000000'
        const crptZone12 = this.msForm.crptZone12 ? this.msForm.crptZone12 : zoneCode12From
        this.$nextTick(() => {
          setTimeout(() => {
            this.$refs['msCascaderAreaRef'] && this.$refs['msCascaderAreaRef'].initSearch(crptZone12)
          }, 500)
        })
      },
      deep: true,
      immediate: true
    }
  },
  computed: {
    // 特殊行业
    specicalIndustryIncludesFlag() {
      const firstStr = this.msForm.induClasLevel.split('.')[0]
      return this.specicalIndustryList.includes(firstStr)
    },
    induClasFlag() {
      return this.msForm.peTypes.includes(CodeEnum.PE_PROFESSIONAL.key) || this.msForm.peTypes.includes(CodeEnum.PE_RADIATION.key)
    },
    typeCodeLists() {
      return Tool.generateSimpleCodeOptions(this.typeCodeList)
    },
    econTypeList() {
      return Tool.generateSimpleCodeOptions(this.econList)
    },
    isShow() {
      return this.msForm.ifHuman && this.msForm.ifClientUnit
    },
    //已经选中的用工单位不让选
    selectedComponyList() {
      return this.msForm.workCrptList.map(it => it.rid)
    },
    // 非人资行业企业地区要在体检机构地区内
    includeProClasFlag() {
      let flag = false
      if ((this.msForm.peTypes.includes(CodeEnum.PE_PROFESSIONAL.key) || this.msForm.peTypes.includes(CodeEnum.PE_RADIATION.key)) && !this.msForm.ifHuman) {
        flag = true
      }
      return flag
    }
  },
  methods: {
    //用工单位信息获取
    componyChange(val, idx) {
      let obj = this.companyList.find(it => it.rid === val)
      obj = obj ? { ...obj } : { rid: '', crptName: '', socialCode: '', peTypeNames: '', induClasName: '', enteScaleName: '', econTypeName: '', crptZoneName: '', crptAddr: '' }
      this.msForm.workCrptList.splice(idx, 1, obj)
    },
    //初始化地区
    init() {
      this.getHangye()
      this.getCompany()
      if (!this.selectRow?.rid) {
        this.$nextTick(() => {
          setTimeout(() => {
            this.$refs['msCascaderAreaRef'] && this.$refs['msCascaderAreaRef'].initSearch(TooSelft.subZoneCode(this, this.users))
          }, 1000)
        })
      }
      if (this.selectRow?.rid) {
        this.getCrptInfo()
      }
    },
    getHangye() {
      this.$msSystem.get(this.api + '/npe/getHumanResourcesCode-1', {}, true, true, res => {
        this.parameterValue = res.parameterValue
      })
    },
    //获取上级企业
    getCrptList() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, this.crptListSuccess)
    },
    // 获取企业名称列表成功
    crptListSuccess(data) {
      if (data.type !== '00') return
      this.crptList = data.crptList
    },
    //获取详情
    getCrptInfo() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCrpt-1',
        {
          rid: this.selectRow.rid
        },
        true,
        true,
        this.infoSuccess
      )
    },

    //获取用工单位列表
    getCompany() {
      this.$msSystem.get(
        this.api + '/npe/getCrptMaintainList-1',
        {
          ifHuman: false,
          ifClientUnit: false
        },
        true,
        true,
        res => {
          this.companyList = res.crptList
        }
      )
    },

    //编辑获取详情
    infoSuccess(res) {
      this.$store.commit('ROUTER_LOADING', false)
      if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
      const obj = res.crpt
      this.bhkPassword = this.$msSm.sm4JsDecrypt(obj.bhkPassword)
      this.msForm.rid = obj.rid
      this.msForm.crptName = obj.crptName ? obj.crptName : ''
      this.msForm.crptAbb = obj.crptAbb ? obj.crptAbb : ''
      this.msForm.introduction = obj?.introduction || ''
      this.msForm.pyxName = obj.pyxName ? obj.pyxName : ''
      this.msForm.crptCode = obj.crptCode ? obj.crptCode : ''
      this.msForm.upCrptId = obj.upCrptId ? obj.upCrptId : ''
      this.msForm.proNum = obj.proNum ? obj.proNum : ''
      this.$nextTick(() => {
        this.$refs.companySelect.setEchoCrptId(obj.upCrptId || null)
      })
      this.msForm.crptFileNum = obj.crptFileNum ? obj.crptFileNum : ''
      this.msForm.crptAddr = obj.crptAddr ? obj.crptAddr : ''
      this.msForm.crptZone12 = obj.crptZone12 ? obj.crptZone12 : ''
      setTimeout(() => {
        this.$refs['msCascaderAreaRef'].initSearch(obj.crptZone12 || TooSelft.subZoneCode(this, this.users))
      }, 1000)
      this.msForm.socialCode = obj.socialCode ? obj.socialCode : ''
      this.msForm.induClas = obj.induClas ? obj.induClas : ''
      this.msForm.induClasLevel = obj.induClasLevel ? obj.induClasLevel : ''
      this.msForm.econType = obj.econType ? obj.econType : ''
      this.msForm.enteScale = obj.enteScale ? obj.enteScale : ''
      this.$nextTick(() => {
        this.$refs.enteScaleRef && this.$refs.enteScaleRef.setEchoCodeNo(obj.enteScale || null)
      })
      this.msForm.postCode = obj.postCode ? obj.postCode : ''
      this.msForm.numEmp = obj.numEmp ? obj.numEmp : ''
      this.msForm.expoHazardsNum = obj.expoHazardsNum ? obj.expoHazardsNum : ''
      this.msForm.accountManagerUid = obj.accountManagerUid ? obj.accountManagerUid : ''
      this.msForm.accountManager = obj.accountManager ? obj.accountManager : ''
      this.msForm.linkTel = obj.linkTel ? this.$msSm.sm4JsDecrypt(obj.linkTel) : ''
      this.msForm.ifHuman = obj.ifHuman
      this.msForm.ifClientUnit = obj.ifClientUnit
      this.msForm.ifEnable = ~~obj.ifEnable
      this.msForm.peTypes = obj.peTypes ? (obj.peTypes.indexOf(',') !== -1 ? obj.peTypes.split(',').map(it => it - 0) : [obj.peTypes - 0]) : []
      this.msForm.workCrptList = obj.workCrptList ? obj.workCrptList : []
      this.msForm.crptDeptList = obj.crptDeptList
      obj.crptLinkinfoList &&
        obj.crptLinkinfoList.forEach(item => {
          item.linkTel = item.linkTel ? this.$msSm.sm4JsDecrypt(item.linkTel) : ''
        })
      this.msForm.crptLinkinfoList = obj.crptLinkinfoList ? obj.crptLinkinfoList : []
      this.msForm.crptInvoice = {
        payTitle: obj.crptInvoice.payTitle ? obj.crptInvoice.payTitle : '',
        crptAddr: obj.crptInvoice.crptAddr ? obj.crptInvoice.crptAddr : '',
        dutyParagraph: obj.crptInvoice.dutyParagraph ? obj.crptInvoice.dutyParagraph : '',
        crptTel: obj.crptInvoice.crptTel ? this.$msSm.sm4JsDecrypt(obj.crptInvoice.crptTel) : '',
        bank: obj.crptInvoice.bank ? obj.crptInvoice.bank : '',
        bankAccount: obj.crptInvoice.bankAccount ? this.$msSm.sm4JsDecrypt(obj.crptInvoice.bankAccount) : ''
      }
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },

    //上级企业选择
    eventCompanySelect() {
      const obj = this.$refs.companySelect.getCrpt()
      this.msForm.upCrptId = obj ? obj.rid : ''
    },
    //企业名称改变
    crptNameChange() {
      this.msForm.crptInvoice.payTitle = this.msForm.crptName
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.crptName).toUpperCase()
    },
    //企业拼音改变
    pyxNameChange() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.pyxName).toUpperCase()
    },
    //所属地区选择
    eventAreaChange() {
      const str = this.$refs.msCascaderAreaRef.getChooseArea()
      this.areaObj = str
      this.msForm.crptZone12 = str?.zoneCode12 || ''
      if (!this.msForm.crptAddr) this.msForm.crptAddr = str ? str.fullName.replaceAll('_', '/') : ''
      this.validateField('crptZone12')
    },
    //是否人资发生变化
    ifHumanChange(val) {
      if (val) {
        this.msForm.induClas = this.parameterValue
        this.$nextTick(() => {
          const obj = this.$refs.cascaderRef.getCheckedNodes()
          this.msForm.induClasLevel = obj[0].path.join('.')
          this.validateField('induClas')
        })
      } else {
        this.msForm.induClas = ''
        this.msForm.induClasLevel = ''
      }
    },
    cascaderChange(val) {
      this.$refs.cascaderRef.dropDownVisible = false
      if (val.length === 0) {
        this.msForm.induClas = ''
        this.msForm.induClasLevel = ''
        return
      }
      this.msForm.induClasLevel = val.join('.')
      this.msForm.induClas = val[val.length - 1]
      if (val.includes(this.parameterValue)) {
        this.msForm.ifHuman = true
      } else {
        this.msForm.ifHuman = false
      }
    },
    //经济类型改变
    econTypeChange(val) {
      this.$refs.econTypeRef.dropDownVisible = false
      if (val.length === 0) {
        this.msForm.econType = ''
        return
      }
      this.economicType = val
      this.msForm.econType = val[val.length - 1]
    },
    //企业规模发生改变
    eventSimpleCodeEnteScaleChange() {
      const obj = this.$refs.enteScaleRef.getSimpleCode()
      this.msForm.enteScale = obj ? obj.codeNo : ''
    },
    //业务类型选中
    peTypesChange() {
      this.msForm.crptLinkinfoList = this.msForm.crptLinkinfoList.filter(item => {
        if (this.msForm.peTypes.includes(item.peType)) {
          return item
        }
      })
      const peTypeArr = this.msForm.crptLinkinfoList.map(it => it.peType)
      this.msForm.peTypes.forEach(item => {
        if (!peTypeArr.includes(item)) {
          this.msForm.crptLinkinfoList.push({
            peType: item,
            linkMan: '',
            linkTel: '',
            email: '',
            fax: '',
            ifLinkPer: false,
            linkExplain: ''
          })
        }
      })
      if (!this.induClasFlag) {
        this.msForm.numEmp = ''
        this.msForm.expoHazardsNum = ''
        this.msForm.enteScale = ''
        this.msForm.econType = ''
      }
    },
    //客户经理改变
    accountManagerChange(val) {
      if (!val) return
      const obj = this.userInfoList.find(it => it.uid === val)
      this.msForm.accountManager = obj.userName
      // this.msForm.linkTel = obj.mobileTel && this.$msSm.sm4JsDecrypt(obj.mobileTel)
    },
    peTypeName(val) {
      return this.peTypeList.find(it => it.key == val)?.value
    },
    //手动检验表单
    validateField(type) {
      this.$refs.msForm.validateField(type)
    },
    //选择联系人改变消除对应行的校验
    ifLinkPerChange(val, index) {
      if (!val) {
        this.$refs.msForm.clearValidate([`crptLinkinfoList.${index}.linkMan`, `crptLinkinfoList.${index}.linkTel`])
      } else {
        this.msForm.crptLinkinfoList.forEach((item, idx) => {
          if (idx !== index) {
            this.$refs.msForm.clearValidate([`crptLinkinfoList.${idx}.linkMan`, `crptLinkinfoList.${idx}.linkTel`])
            item.ifLinkPer = false
          }
        })
      }
    },
    //企业地址发生改变
    crptAddrChange() {
      // this.msForm.crptInvoice.crptAddr = this.msForm.crptAddr
    },
    //用工单位新增
    eventAddCrpt() {
      // let arr = this.msForm.workCrptList.map(it => it.rid)
      // this.$refs.addCrptRef.exceptRids = arr.length ? arr.join(',') : ''
      // this.$refs.addCrptRef.dialogVisible = true
      this.msForm.workCrptList.push({
        rid: '',
        crptName: '',
        socialCode: '',
        peTypeNames: '',
        induClasName: '',
        enteScaleName: '',
        econTypeName: '',
        crptZoneName: '',
        crptAddr: ''
      })
    },
    //删除
    eventDeleteWorkCrpt(index) {
      this.msForm.workCrptList.splice(index, 1)
    },
    //提交表单
    async submit() {
      this.$nextTick(() => {
        // this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef'])
        this.$msSystem.formErrorDiv(this, document.querySelector('.basic-info-index'))
      })
      const val = await this.$refs.msForm.validate().catch(err => {
        return false
      })
      if (!val) return Promise.reject()
      return new Promise((resolve, reject) => {
        //职业、放射判断是否填写一位联系人
        // const linkPerArr = this.msForm.crptLinkinfoList.filter(it => it.ifLinkPer)
        // const flag = this.msForm.peTypes.some(it => it == CodeEnum.PE_PROFESSIONAL.key || it == CodeEnum.PE_RADIATION.key)
        // if (linkPerArr.length === 0 && flag) {
        //   return reject('至少填写一位联系人信息！')
        // }
        // 不显示用工岗位时候，清空用工岗位
        if (!this.isShow) {
          this.msForm.workCrptList = []
        }
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.postJson(
          this.api + '/npe/checkCrptNameDup-1',
          {
            rid: this.msForm.rid ?? '',
            crptName: this.msForm.crptName
          },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            if (res.type !== '00') return reject(res.mess)
            if (res.type == '00') {
              if (res.ifExists) {
                this.$msSystem
                  .windowTop()
                  .vm.$confirm('企业名称重复，请确认是否保存？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
                  .then(() => {
                    this.$store.commit('ROUTER_LOADING', true)
                    this.$msSystem.postJson(
                      this.api + '/npe/addOrModifyCrpt-1',
                      {
                        ...this.msForm,
                        // induClas: this.msForm.induClas[this.msForm.induClas.length - 1],
                        peTypes: this.msForm.peTypes.join(',')
                      },
                      true,
                      true,
                      res => {
                        this.$store.commit('ROUTER_LOADING', false)
                        if (res.type !== '00') {
                          return reject(res.mess)
                        }
                        resolve()
                      }
                    )
                  })
                  .catch(() => {})
              } else {
                this.$store.commit('ROUTER_LOADING', true)
                this.$msSystem.postJson(
                  this.api + '/npe/addOrModifyCrpt-1',
                  {
                    ...this.msForm,
                    // induClas: this.msForm.induClas[this.msForm.induClas.length - 1],
                    peTypes: this.msForm.peTypes.join(',')
                  },
                  true,
                  true,
                  res => {
                    this.$store.commit('ROUTER_LOADING', false)
                    if (res.type !== '00') {
                      return reject(res.mess)
                    }
                    resolve()
                  }
                )
              }
            }
          }
        )
      })
    },
    //重置表单
    reSet() {
      this.msForm = {
        crptCode: '',
        crptName: '', //企业名称
        crptAbb: '', //企业简称
        introduction: '', //企业简介
        pyxName: '', //拼音
        upCrptId: '', //上级单位id
        crptFileNum: '', //企业档案号
        crptAddr: '', //企业地址
        crptZone12: '', //所属地区
        socialCode: '', //统一社会信用代码
        induClasLevel: '', //行业分类层级编码
        induClas: '', //行业分类
        econType: '', //经济类型
        enteScale: '', //企业规模
        postCode: '', //邮编
        numEmp: '', //职工人数
        expoHazardsNum: '', //接触危害因素人数
        accountManagerUid: '', //客户经理uid
        accountManager: '', //客户经理
        linkTel: '', //客户经理联系电话
        ifHuman: false, //是否人资行业
        ifClientUnit: true, //是否客户单位
        ifEnable: 1, //是否启用
        peTypes: [], //业务类型，多个逗号隔开
        workCrptList: [], //用工单位集合
        crptLinkinfoList: [], //企业联系人列表
        crptDeptList: [],
        crptInvoice: {
          payTitle: '', //缴费抬头
          crptAddr: '', //单位地址
          dutyParagraph: '', //税号
          crptTel: '', //电话号码
          bank: '', //开户行
          bankAccount: '' //开户银行卡号
        }, //企业缴费信息
        proNum: ''
      }
      this.areaObj = {}
      this.economicType = []
      this.$refs.companySelect && this.$refs.companySelect.setEchoCrptId(null)
      this.$refs.enteScaleRef && this.$refs.enteScaleRef.setEchoCodeNo(null)
      this.$refs.msCascaderAreaRef && this.$refs.msCascaderAreaRef.clear()
      this.$nextTick(() => {
        this.$refs.msForm && this.$refs.msForm.clearValidate()
      })
    },
    eventAddDept() {
      if (this.msForm.crptDeptList.length === 0) {
        this.msForm.crptDeptList.push({ num: 1, deptName: '', ifEnable: true })
      } else {
        this.msForm.crptDeptList.push({ num: this.msForm.crptDeptList[this.msForm.crptDeptList.length - 1].num + 1, deptName: '', ifEnable: true })
      }
    },
    deleteDept(idx) {
      this.msForm.crptDeptList.splice(idx, 1)
    }
  }
}
</script>

<style lang="less" scoped>
.basic-info-index {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  // background: rgb(242, 247, 249);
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
    border-bottom: 1px solid #c6cfde;
    .flex-line {
      border-right: 1px solid #c6cfde;
    }
    .symptom-box-row:last-child {
      .symptom-box-col {
        border-bottom: none !important;
      }
    }
    &.evenLine {
      .symptom-box-row:nth-last-child(-n + 2) {
        .symptom-box-col {
          border-bottom: none !important;
        }
      }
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
      border-bottom: 1px solid #c6cfde;
      &:nth-child(n + 2) {
        border-left: 1px solid #c6cfde;
      }
    }
  }
}
/deep/.empty-index {
  padding-bottom: 20px;
}
.ms-form {
  /deep/.ms-cascader-area .ms-input {
    width: 361px !important;
  }
  .info-box {
    padding-top: 10px;
  }
  .add-box {
    display: flex;
    align-items: center;
    padding-left: 15px;
    cursor: pointer;
    i {
      margin-right: 4px;
      font-size: 16px;
      color: #2683eb;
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
      background: #fcfdff !important;
      border: 1px solid #a8b6cd !important;
      border-radius: 4px !important;
      &:hover {
        border-color: #2683eb !important;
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
          // content: '' !important;
          // font-size: 15px !important;
          color: #9caac2 !important;
        }
      }
    }
    .el-input {
      width: 361px !important;
    }
  }
  /deep/ .econ-cascader {
    .el-input {
      width: 180px !important;
    }
  }
}
/deep/ .ms-form .el-form-item.is-error .ms-cascader {
  .el-input__inner {
    border-color: #ff404f !important;
    box-shadow: 0 1px 1px 0 #ff404f33, 0 1px 2px 0 #ff404f4d inset !important;
  }
}
/deep/ .ms-table .el-table__body tr:last-child td {
  // border-bottom: 1px solid #c6cfde !important;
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
</style>
