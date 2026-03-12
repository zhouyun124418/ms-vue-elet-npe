<template>
  <div class="guardian-card">
    <ms-headline title="监护卡信息"></ms-headline>
    <div class="guardian-card-content">
      <ms-scrollbar-y style="width: 100%; height:100%;">
        <el-form class="ms-form" key="msqForm" ref="msqForm" :model="msqForm" :rules="msqFormRules" inline label-position="right" label-width="75px" @submit.native.prevent>
          <div style="padding:10px 0 0 ">
            <el-form-item label="体检机构" prop="insUnitUid">
              <el-select class="ms-select ms-full-row-select" style="width:256px !important" :disabled="ifEdit" popper-class="ms-select-popper" v-model="msqForm.insUnitUid" placeholder="请选择" clearable>
                <el-option v-for="item in physicalDepartmentList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="企业名称" prop="crptId">
              <ms-complex ref="companySelect" @eventConfirm="eventCompanyConfirm" :disabled="ifEdit" dataPyxNameFiled="pyxName" dataNameFiled="crptName" dataCodeFiled="rid" dataUpCodeFiled="upRid" :innerWidth="350" placeholder="请选择" :clearable="true" :maxSelectCount="1" :ifCanSelectAll="true" :ifStrictly="true" :ifLoading="true"></ms-complex>
            </el-form-item>
            <el-form-item>
              <el-checkbox style="margin-left:10px" class="ms-checkbox" :disabled="ifEdit" v-model="msqForm.ifUpCrpt">包含下级企业</el-checkbox>
            </el-form-item>
            <el-form-item>
              <el-checkbox style="margin-left:10px" class="ms-checkbox" :disabled="ifEdit" v-model="msqForm.ifCheck">只统计岗中</el-checkbox>
            </el-form-item>
          </div>
          <div>
            <el-form-item label="登记日期">
              <ms-date-range ref="rcdDateRef" placeholderStart="请选择开始时间" :disabled="ifEdit" placeholderEnd="请选择结束时间"></ms-date-range>
            </el-form-item>
            <el-form-item style="margin-left:15px">
              <el-button class="ms-button  ms-button-text-icon-28" :disabled="ifEdit" icon="iconfont icon_op-Import-F" @click="eventCreat">生成</el-button>
            </el-form-item>
          </div>
        </el-form>
        <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="msFormRules" inline label-position="right" label-width="75px" @submit.native.prevent>
          <ms-subtitle title="用人单位信息"></ms-subtitle>
          <div style="margin-top:10px">
            <el-form-item label="检测单位" prop="insUnitName">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.insUnitName" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="单位编码" prop="insUnitCode">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.insUnitCode" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label="用人单位">
              <el-input class="ms-input" disabled style="width: 256px !important;" v-model="msForm.crptName" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="企业编码" prop="crptCode">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.crptCode" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label="填卡单位" prop="fillUnit">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.fillUnit" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="填卡人" prop="fillUser">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.fillUser" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="填卡日期" prop="fillDate">
              <el-date-picker ref="fillDatePicker" :disabled="ifEdit" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.fillDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
            </el-form-item>
          </div>
          <div style=" width: 100%; height: 1px;background-color: #d1d6df;"></div>
          <div style="margin-top:10px">
            <el-form-item label="通讯地址" prop="crptAddr">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.crptAddr" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="邮编" prop="postCode">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.postCode" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </div>
          <div>
            <el-form-item label="行业分类" prop="induClas">
              <el-cascader ref="cascaderRef" :disabled="ifEdit" class="ms-cascader" popper-class="ms-cascader-popper" :options="typeCodeLists" :props="typeProps" :clearable="true" v-model="msForm.induClas" @change="cascaderChange" filterable @input="validateField('induClas')"></el-cascader>
            </el-form-item>
            <el-form-item label="经济类型" prop="econType">
              <el-cascader ref="econTypeRef" :disabled="ifEdit" class="ms-cascader econ-cascader" popper-class="ms-cascader-popper" :options="econTypeList" :props="typeProps" :clearable="true" v-model="msForm.econType" @change="econTypeChange" filterable @input="validateField('econType')"></el-cascader>
            </el-form-item>
          </div>
          <div>
            <el-form-item label="联系人" prop="linkMan">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.linkMan" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="联系电话" prop="linkTel">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.linkTel" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="企业规模" prop="enteScale">
              <ms-select-simple ref="enteScaleRef" :disabled="ifEdit" class="select-simple-change-style" :innerWidth="256" :codeTypeCode="codeTypeCodeEnteScale" placeholder="请选择" @eventSimpleCodeChange="eventSimpleCodeEnteScaleChange"></ms-select-simple>
            </el-form-item>
          </div>
          <div>
            <el-form-item label="职工总人数">
              <el-input class="ms-input " :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.worksNum" @input="$msValidate.number($data['msForm'], 'worksNum', -1, 0)" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="生产工人数">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.produceNum" @input="$msValidate.number($data['msForm'], 'produceNum', -1, 0)" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="接害总人数">
              <el-input class="ms-input" :disabled="ifEdit" style="width: 256px !important;" v-model="msForm.conjobNum" @input="$msValidate.number($data['msForm'], 'conjobNum', -1, 0)" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </div>

          <ms-subtitle title="职业健康监护情况" slotLayout="left">
            <el-button style="margin-left:15px;font-size:12px" type="text" :disabled="ifEdit" icon="iconfont icon_op-Edit-F" @click="eventSelectHazards">
              选择危害因素
            </el-button>
          </ms-subtitle>
          <el-table class="ms-table guardian-table" row-key="rid" :data="msForm.tdTjHarmSituationList" border stripe highlight-current-row>
            <template slot="empty">
              <empty-index style="" :type="2"></empty-index>
            </template>
            <el-table-column prop="badrsnName" label="危害因素" max-width="300px" header-align="center" align="center"></el-table-column>
            <el-table-column prop="workState" label="在岗状态" max-width="300px" header-align="center" align="center">
              <template slot-scope="scope">
                <el-form-item style="width:100% !important" label-width="0" :prop="'tdTjHarmSituationList.' + scope.$index + '.workState'" :rules="msFormRules.workState">
                  <el-select class="ms-select" :disabled="ifEdit" style="width:100% !important" popper-class="ms-select-popper" v-model="scope.row.workState" placeholder="请选择" clearable>
                    <el-option v-for="item in workStateList" :key="item.wrkstaCode" :label="item.wrksta" :value="item.wrkstaCode">
                      <span style="float: left">{{ item.wrksta }}</span>
                    </el-option>
                  </el-select>
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column prop="expoNum" label="接触人数" max-width="100" header-align="center" align="center">
              <template slot-scope="scope">
                <el-form-item label-width="0" style="width:100% !important" :prop="'tdTjHarmSituationList.' + scope.$index + '.expoNum'" :rules="msFormRules.expoNum">
                  <el-input :disabled="ifEdit" class="ms-input" style="width: 100% !important;" v-model="scope.row.expoNum" @input="$msValidate.number($data['msForm']['tdTjHarmSituationList'][scope.$index], 'expoNum', -1, 0)" maxlength="50" placeholder="请输入" clearable></el-input>
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column prop="checkNum" label="应检人数" header-align="center" align="center">
              <template slot-scope="scope">
                <el-form-item label-width="0" style="width: 100% !important;" :prop="'tdTjHarmSituationList.' + scope.$index + '.checkNum'" :rules="msFormRules.checkNum">
                  <el-input :disabled="ifEdit" class="ms-input" style="width: 100% !important;" v-model="scope.row.checkNum" @input="$msValidate.number($data['msForm']['tdTjHarmSituationList'][scope.$index], 'checkNum', -1, 0)" maxlength="50" placeholder="请输入" clearable></el-input>
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column prop="realNum" label="实检人数" max-width="90" header-align="center" align="center">
              <template slot-scope="scope">
                <el-form-item label-width="0" style="width: 100% !important;" :prop="'tdTjHarmSituationList.' + scope.$index + '.realNum'" :rules="msFormRules.realNum">
                  <el-input :disabled="ifEdit" class="ms-input" style="width: 100% !important;" v-model="scope.row.realNum" @input="$msValidate.number($data['msForm']['tdTjHarmSituationList'][scope.$index], 'realNum', -1, 0)" maxlength="50" placeholder="请输入" clearable></el-input>
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column prop="zybNum" label="疑似职业病人数" max-width="90" header-align="center" align="center">
              <template slot-scope="scope">
                <el-form-item label-width="0" style="width: 100% !important;" :prop="'tdTjHarmSituationList.' + scope.$index + '.zybNum'" :rules="msFormRules.zybNum">
                  <el-input :disabled="ifEdit" class="ms-input" style="width: 100% !important;" v-model="scope.row.zybNum" @input="$msValidate.number($data['msForm']['tdTjHarmSituationList'][scope.$index], 'zybNum', -1, 0)" maxlength="50" placeholder="请输入" clearable></el-input>
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column prop="leaveNum" label="调离人数" max-width="90" header-align="center" align="center">
              <template slot-scope="scope">
                <el-form-item label-width="0" style="width: 100% !important;" :prop="'tdTjHarmSituationList.' + scope.$index + '.leaveNum'" :rules="msFormRules.leaveNum">
                  <el-input :disabled="ifEdit" class="ms-input" style="width: 100% !important;" v-model="scope.row.leaveNum" @input="$msValidate.number($data['msForm']['tdTjHarmSituationList'][scope.$index], 'leaveNum', -1, 0)" maxlength="50" placeholder="请输入" clearable></el-input>
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column prop="jjzNum" label="职业禁忌证人数" max-width="90" header-align="center" align="center">
              <template slot-scope="scope">
                <el-form-item label-width="0" style="width: 100% !important;" :prop="'tdTjHarmSituationList.' + scope.$index + '.jjzNum'" :rules="msFormRules.jjzNum">
                  <el-input :disabled="ifEdit" class="ms-input" style="width: 100% !important;" v-model="scope.row.jjzNum" @input="$msValidate.number($data['msForm']['tdTjHarmSituationList'][scope.$index], 'jjzNum', -1, 0)" maxlength="50" placeholder="请输入" clearable></el-input>
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column label="操作" header-align="center" align="center" width="80">
              <template slot-scope="scope">
                <el-button :disabled="ifEdit" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deletetdTjHarm(scope.$index)"></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-form>
      </ms-scrollbar-y>
    </div>
    <hazard-dialog ref="hazardDialogRef" :dept-list="treeList" @eventStdcombiConfirm="eventStdcombiConfirm"></hazard-dialog>
  </div>
</template>

<script>
import Tool from '@/views/statis/statisguardiancard/js/Index.js'
import { CodeEnum } from '@/assets/js/enum.js'
import HazardDialog from './HazardDialog.vue'

export default {
  name: 'GuardianCard',
  props: {
    physicalDepartmentList: {
      type: Array,
      default: () => []
    },
    ifEdit: {
      type: Boolean,
      default: true
    }
  },
  components: { HazardDialog },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      codeTypeCodeEnteScale: CodeEnum.CODE_ENTESCALE_TYPE.key,
      msqForm: {
        crptId: '',
        insUnitUid: '',
        ifUpCrpt: false,
        rcdDateStart: '',
        rcdDateEnd: '',
        ifCheck: false
      },
      msqFormRules: {
        insUnitUid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择体检机构')
            },
            trigger: ['change', 'blur']
          }
        ],
        crptId: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择企业')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      msForm: {
        insUnitName: '',
        insUnitUid: '',
        insUnitCode: '',
        crptId: '',
        crptName: '',
        crptCode: '',
        crptAddr: '',
        induClas: '',
        induClasLevel: '',
        econType: '',
        enteScale: '',
        postCode: '',
        linkMan: '',
        linkTel: '',
        worksNum: '',
        produceNum: '',
        conjobNum: '',
        peDateRange: '',
        fillUnit: '',
        fillUser: '',
        fillDate: '',
        tdTjHarmSituationList: []
      },
      isEdit: false,
      msFormRules: {
        insUnitName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入检测单位')
            },
            trigger: ['change', 'blur']
          }
        ],
        insUnitCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入单位编码')
            },
            trigger: ['change', 'blur']
          }
        ],
        crptCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入企业编码')
            },
            trigger: ['change', 'blur']
          }
        ],
        fillUnit: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入填卡单位')
            },
            trigger: ['change', 'blur']
          }
        ],
        fillUser: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入填卡人')
            },
            trigger: ['change', 'blur']
          }
        ],
        fillDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择填卡日期')
            },
            trigger: ['change', 'blur']
          }
        ],
        crptAddr: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入通讯地址')
            },
            trigger: ['change', 'blur']
          }
        ],
        linkMan: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入联系人')
            },
            trigger: ['change', 'blur']
          }
        ],
        linkTel: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入联系方式')
            },
            trigger: ['change', 'blur']
          },
          { validator: this.$msValidate.mbPeLdline }
        ],
        enteScale: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择企业规模')
            },
            trigger: ['change', 'blur']
          }
        ],
        postCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入邮编')
            },
            trigger: ['change', 'blur']
          },
          { validator: this.$msValidate.zipCode }
        ],
        econType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择经济类型')
            },
            trigger: ['change', 'blur']
          },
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
        induClas: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择行业')
            },
            trigger: ['change', 'blur']
          },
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
        workState: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择在岗状态')
            },
            trigger: ['change', 'blur']
          }
        ],
        expoNum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入接触人数')
            },
            trigger: ['change', 'blur']
          }
        ],
        checkNum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入应检人数')
            },
            trigger: ['change', 'blur']
          }
        ],
        realNum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入实检人数')
            },
            trigger: ['change', 'blur']
          }
        ],
        zybNum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入疑似职业病人数')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      workStateList: [],
      typeProps: {
        checkStrictly: true,
        expandTrigger: 'hover'
      },
      typeCodeList: [],
      econList: [],
      economicType: '',
      treeList: []
    }
  },
  mounted() {
    //获取行业类别
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_CATEGORY.key, res => {
      this.typeCodeList = res
    })
    //经济类型
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_ECON_TYPE.key, res => {
      this.econList = res
    })
    this.getTreeBadrsnList()
    this.getCrptList()
    this.getAllWorkStatus()
  },
  computed: {
    typeCodeLists() {
      return Tool.generateSimpleCodeOptions(this.typeCodeList)
    },
    econTypeList() {
      return Tool.generateSimpleCodeOptions(this.econList)
    }
  },
  methods: {
    save() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/addOrModifyTjHarmCare-1',
            {
              ...this.msForm
            },
            true,
            true,
            res => {
              this.$store.commit('ROUTER_LOADING', false)
              if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
              this.$msSystem.message(res.mess, 'success')
              this.initForm()
              this.$nextTick(() => {
                this.$refs.msForm && this.$refs.msForm.clearValidate()
                this.$refs.msqForm && this.$refs.msqForm.clearValidate()
              })
              this.$parent.eventSearch()
            }
          )
        }
      })
    },
    deletetdTjHarm(idx) {
      this.msForm.tdTjHarmSituationList.splice(idx, 1)
    },
    eventSelectHazards() {
      this.$refs.hazardDialogRef.title = '危害因素'
      this.$refs.hazardDialogRef.selectNode = JSON.parse(JSON.stringify(this.msForm.tdTjHarmSituationList))
      this.$refs.hazardDialogRef.itemVisible = true
    },
    eventStdcombiConfirm(selectData = []) {
      if (selectData.length > 0) {
        this.msForm.tdTjHarmSituationList = this.msForm.tdTjHarmSituationList.filter(it => {
          const idx = selectData.findIndex(item => it.badrsnCode === item.badrsnCode)
          return idx !== -1
        })
        selectData.forEach(item => {
          if (this.msForm.tdTjHarmSituationList.findIndex(it => it.badrsnCode === item.badrsnCode) == -1) {
            this.msForm.tdTjHarmSituationList.push({
              workState: '',
              wrksta: '',
              badrsnCode: item.badrsnCode,
              badrsnName: item.badrsnName,
              expoNum: '',
              checkNum: '',
              realNum: '',
              zybNum: '',
              jjzNum: '',
              leaveNum: ''
            })
          }
        })
      }
    },
    //手动检验表单
    validateField(type) {
      this.$refs.msForm.validateField(type)
    },
    eventCreat() {
      this.$refs.msqForm.validate(val => {
        if (val) {
          this.msqForm.rcdDateStart = this.$refs.rcdDateRef && this.$refs.rcdDateRef.getDateStart()
          this.msqForm.rcdDateEnd = this.$refs.rcdDateRef && this.$refs.rcdDateRef.getDateEnd()
          if (!this.msqForm.rcdDateStart || !this.msqForm.rcdDateEnd) {
            return this.$msSystem.message('请选择登记日期', 'error')
          }
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.get(
            this.api + '/npe/convertTjHarmCare-1',
            {
              ...this.msqForm
            },
            true,
            true,
            res => {
              this.$store.commit('ROUTER_LOADING', false)
              if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
              this.msForm = Object.assign(this.msForm, JSON.parse(JSON.stringify(res.tdTjHarmCare)))
              this.sourceData = JSON.parse(JSON.stringify(this.msForm))
              this.$nextTick(() => {
                this.$refs.enteScaleRef && this.$refs.enteScaleRef.setEchoCodeNo(this.msForm.enteScale || null)
                this.$refs['msForm'] && this.$refs['msForm'].validateField(['induClas', 'econType', 'enteScale'])
              })
            }
          )
        }
      })
    },
    setData(obj) {
      this.initForm()
      this.$nextTick(() => {
        this.msForm = JSON.parse(JSON.stringify(obj))
        this.sourceData = JSON.parse(JSON.stringify(this.msForm))
        this.$refs.enteScaleRef && this.$refs.enteScaleRef.setEchoCodeNo(this.msForm.enteScale || null)
        this.$refs.msForm && this.$refs.msForm.clearValidate()
      })
    },
    initForm() {
      this.msForm = Object.assign({}, this.$options.data.call(this).msForm)
      this.msqForm = Object.assign({}, this.$options.data.call(this).msqForm)
      this.$forceUpdate()
      this.$refs.enteScaleRef && this.$refs.enteScaleRef.setEchoCodeNo(null)
      this.$refs.rcdDateRef && this.$refs.rcdDateRef.setDate(null, null)
      this.$refs.companySelect && this.$refs.companySelect.setClear()
      this.$nextTick(() => {
        this.$refs.msForm && this.$refs.msForm.clearValidate()
      })
    },
    getCrptList() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', { peTypeStr: 3 }, true, true, data => {
        if (data.type !== '00') return
        const crptList = data.crptList.map(e => {
          e.upRid = (e.fkByUpCrptId && e.fkByUpCrptId.rid) || e.rid
          return e
        })
        this.$refs.companySelect.setLinearDataList(crptList)
      })
    },
    getAllWorkStatus() {
      this.$msSystem.get(this.api + '/npe/getAllWrkstaList-1', {}, true, true, res => {
        this.workStateList = res.wrkstaList
      })
    },
    getTreeBadrsnList() {
      this.$msSystem.get(this.api + '/npe/getTreeBadrsnList-1', {}, true, true, result => {
        if (result.type == '00') {
          this.treeList = result.badrsnList
        }
      })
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

    // 公司选择
    eventCompanyConfirm() {
      const companyArr = this.$refs.companySelect.getCheckDataList()
      const ridArr = companyArr.map(item => {
        return item.rid
      })
      this.msqForm.crptId = ridArr[0]
    },
    //企业规模发生改变
    eventSimpleCodeEnteScaleChange() {
      const obj = this.$refs.enteScaleRef.getSimpleCode()
      this.msForm.enteScale = obj ? obj.codeNo : ''
    }
  }
}
</script>

<style lang="less" scoped>
.guardian-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-content {
    flex: 1;
    height: 0;
    .guardian-table {
      /deep/ .el-table__row td {
        height: 36px;
        .cell {
          padding: 0 !important;
        }
      }
      /deep/ .el-form-item {
        .el-form-item__content {
          width: 100%;
        }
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
      .is-disabled {
        .el-input__inner {
          background: transparent !important;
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
        width: 426px !important;
      }
    }
    /deep/ .ms-form .el-form-item.is-error .ms-cascader {
      .el-input__inner {
        border-color: #ff404f !important;
        box-shadow: 0 1px 1px 0 #ff404f33, 0 1px 2px 0 #ff404f4d inset !important;
      }
    }
  }
}
</style>
