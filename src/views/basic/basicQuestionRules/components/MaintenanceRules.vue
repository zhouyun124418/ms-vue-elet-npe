<template>
    <div class="question-rules">   
      <el-form class="ms-form question-rules-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" inline>
        <ms-subtitle title="基本信息"></ms-subtitle>
        <div class="question-rules-base-info">
          <div style="margin-top:12px">
            <el-form-item label-width="70px" label="规则名称" prop="sicksiftRuleName">
              <el-input :disabled="isEdit" style="width:260px !important" class="ms-input" v-model="msForm.sicksiftRuleName" clearable maxlength="200"></el-input>
            </el-form-item>
            <el-form-item label-width="70px" label="序号" prop="num">
              <el-input :disabled="isEdit" style="width:100px !important" class="ms-input" v-model="msForm.num" clearable maxlength="10" @input="$msValidate.nonnegativeInteger($data['msForm'], 'num')"></el-input>
            </el-form-item>
            <el-form-item label-width="70px" label="优先级" prop="priorityLevel">
              <el-select :disabled="isEdit" class="ms-select" style="width:160px !important" v-model="msForm.priorityLevel" placeholder="请选择" clearable filterable popper-class="ms-select-popper">
                <el-option v-for="it in priorityLevelList" :key="it.rid" :label="it.value" :value="it.rid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="70px" label="状态">
              <el-radio :disabled="isEdit" class="ms-radio" v-model="msForm.ifEnable" :label="false">停用</el-radio>
              <el-radio :disabled="isEdit" class="ms-radio" v-model="msForm.ifEnable" :label="true">启用</el-radio>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="70px" label="关联疾病">
              <sickness-index :innerWidth="860" ref="sicknessIndex" :disabled="isEdit" @eventConfirm="eventSicknessConfirm" placeholder="请选择疾病"></sickness-index>
            </el-form-item>
          </div>
        </div>
        <ms-subtitle title="目标人群"></ms-subtitle>
        <div class="question-rules-base-info">
          <div style="margin-top:12px">
            <el-form-item label-width="70px" label="性别">
              <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.sex" placeholder="请选择" :disabled="isEdit" clearable>
                <el-option label="全部" value=""></el-option>
                <el-option label="男" :value="sex_man"></el-option>
                <el-option label="女" :value="sex_women"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label-width="70px" label="年龄段" prop="ageStart" style="margin-right:4px !important;">
              <el-input :disabled="isEdit" style="width:100px !important" class="ms-input" v-model="msForm.ageStart" clearable maxlength="5" @input="$msValidate.positiveInteger($data['msForm'], 'ageStart')"></el-input>
            </el-form-item> 
            <el-form-item label-width="" label="" prop="ageEnd">
              - <el-input :disabled="isEdit" style="width:100px !important" class="ms-input" v-model="msForm.ageEnd" clearable maxlength="5" @input="$msValidate.positiveInteger($data['msForm'], 'ageEnd')"></el-input>
            </el-form-item>
            <el-form-item label-width="30px" label="  " prop="ifAgHazard">
              <el-checkbox class="ms-checkbox" :label="true" v-model="msForm.ifAgHazard" :disabled="isEdit">增龄是危害因素</el-checkbox></el-checkbox>
            </el-form-item>
            <el-form-item label-width="70px" label="婚姻状况" prop="maritalStatus">
              <ms-select-simple ref="maritalStatus" @eventSimpleCodeChange="simpleCodeMaritalStatus" codeTypeCode="1007" :innerWidth="160" :disabled="isEdit"></ms-select-simple>
            </el-form-item>
          </div>
        </div>
        <!-- 基础项目、优先推荐项目、可选项目 -->
        <div class="question-rules-comb">
          <el-row class="question-rules-comb-item">
            <el-col :span="8" class="question-rules-comb-item-itm">
              <ms-subtitle title="基础项目">
                <div class="ms-subtitle-button" v-if="!isEdit">
                  <el-button type="text" @click="edit(1)">
                    <i class="ms-subtitle-button-edit" />
                    编辑
                  </el-button>
                </div>
              </ms-subtitle>
              <div class="item-row">
                <el-table class="ms-table" height="100%" style="width: 100%" row-key="rid" :data="basicBhkitmcombiList" border stripe>
                  <template slot="empty">
                    <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
                  </template>
                  <el-table-column prop="bhkitmcombiName" label="项目组合" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="scope">
                    <!-- :style="{ color: scope.row.ifEnable ? '' : '#E76969' }" -->
                      <span >
                        {{ scope.row.bhkitmcombiName }}
                        <!-- <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i> -->
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="60" align="center">
                    <template slot-scope="scope">
                      <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row, scope.$index, 1)" :disabled="isEdit"></el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-col>
            <el-col :span="8" class="question-rules-comb-item-itm">
              <ms-subtitle title="优先推荐项目">
                <div class="ms-subtitle-button" v-if="!isEdit">
                  <el-button type="text" @click="edit(2)">
                    <i class="ms-subtitle-button-edit" />
                    编辑
                  </el-button>
                </div>
              </ms-subtitle>
              <div class="item-row">
                <el-table class="ms-table" height="100%" style="width: 100%" row-key="rid" :data="priorityBhkitmcombiList" border stripe>
                  <template slot="empty">
                    <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
                  </template>
                  <el-table-column prop="bhkitmcombiName" label="项目组合" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="scope">
                    <!-- :style="{ color: scope.row.ifEnable ? '' : '#E76969' }" -->
                      <span >
                        {{ scope.row.bhkitmcombiName }}
                        <!-- <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i> -->
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="60" align="center">
                    <template slot-scope="scope">
                      <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row,scope.$index,2)" :disabled="isEdit"></el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-col>
            <el-col :span="8" class="question-rules-comb-item-itm">
              <ms-subtitle title="可选项目">
                <div class="ms-subtitle-button" v-if="!isEdit">
                  <el-button type="text"  @click="edit(3)">
                    <i class="ms-subtitle-button-edit"/>
                    编辑
                  </el-button>
                </div>
              </ms-subtitle>
              <div class="item-row">
                <el-table class="ms-table" height="100%" style="width: 100%" row-key="rid" :data="optionalBhkitmcombiList" border stripe>
                  <template slot="empty">
                    <empty-index style="margin-top: 50px !important" :type="2"></empty-index>
                  </template>
                  <el-table-column prop="bhkitmcombiName" label="项目组合" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="scope">
                    <!-- :style="{ color: scope.row.ifEnable ? '' : '#E76969' }" -->
                      <span >
                        {{ scope.row.bhkitmcombiName }}
                        <!-- <i class="iconfont icon_td-disable-F" v-if="!scope.row.ifEnable"></i> -->
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="60" align="center">
                    <template slot-scope="scope">
                      <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteFul(scope.row,scope.$index,3)" :disabled="isEdit"></el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-form> 
      <!-- 项目组合编辑 -->
      <comb-index ref="CombRef" @eventCombChange="eventCombChange"></comb-index>
    </div>
</template>

<script>

import { CodeEnum } from '@/assets/js/enum.js'
import CombIndex from './comb'
export default {
  name: 'Questionnaire',
  components: { CombIndex },
  props: {
    isEdit: {
      require: true,
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      sex_man: CodeEnum.CODE_SEX_MAN.key,
      sex_women: CodeEnum.CODE_SEX_WOMAN.key,
      // [{rid: 1, value: '低'},{rid: 2, value: '中'},{rid: 3, value: '高'},{rid: 4, value: '最高'}]
      priorityLevelList: [{rid: 2, value: '高'},{rid: 1, value: '低'}],
      msForm: {
        rid: '',
        num: '',
        sicksiftRuleName: '',
        sicksiftRuleCode: '',
        priorityLevel: 2,
        sex: '',
        ageStart: '',
        ageEnd: '',
        ifAgHazard: '',
        maritalStatus: '',
        ifEnable: true,
        sicknesList: [],
        sicknesIdList: [], // 关联疾病id集合
        sicksiftBhkcombiExpList: [] // 关联项目组合
      },
      rules: {
        sicksiftRuleName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入规则名称')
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
        priorityLevel: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择优先级')
            },
            trigger: ['change', 'blur']
          }
        ],
        ageStart: [
          {
            validator: (rule, value, callback) => {
              return  this.validateAgeStart(rule, value, callback)
            },
            trigger: ['change', 'blur']
          }
        ],
        ageEnd: [
          {
            validator: (rule, value, callback) => {
              return  this.validateAgeEnd(rule, value, callback)
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      basicBhkitmcombiList: [], // 基础项目
      priorityBhkitmcombiList: [], // 优先推荐项目
      optionalBhkitmcombiList: [] // 可选项目 
    }
  },
  methods: {
    // 年龄校验
    validateAgeStart (rule, value, callback) {
      if (this.msForm.ageStart && this.msForm.ageEnd && Number(this.msForm.ageStart) >= Number(this.msForm.ageEnd)) return callback(new Error(`前方输入年龄应小于后方输入年龄`))
      if (!this.msForm.ageStart && this.msForm.ageEnd) return callback(new Error(`请输入年龄`))
      this.$refs.msForm.clearValidate('ageEnd')
      return callback()
    },
    validateAgeEnd (rule, value, callback) {
      if (this.msForm.ageStart && this.msForm.ageEnd && Number(this.msForm.ageStart) >= Number(this.msForm.ageEnd)) return callback(new Error(`后方输入年龄应该大于前方输入年龄`))
      if (this.msForm.ageStart && !this.msForm.ageEnd) return callback(new Error(`请输入年龄`))
      this.$refs.msForm.clearValidate('ageStart')
      return callback()
    },
    // 婚姻状况
    simpleCodeMaritalStatus() {
      this.msForm.maritalStatus = this.$refs.maritalStatus && this.$refs.maritalStatus.getSimpleCode() && this.$refs.maritalStatus.getSimpleCode().codeNo
    },
     //疾病选择确认
     eventSicknessConfirm() {
      this.msForm.sicknesList = this.$refs.sicknessIndex.getCheckDataList() || []
      this.msForm.sicknesIdList = this.msForm.sicknesList.map(e => e.rid)
    },
    // 项目组合编辑
    edit (type) {
      this.$refs.CombRef && this.$refs.CombRef.setShow(this.msForm.sicksiftBhkcombiExpList || [], type)
    },
    // 删除项目组合
    deleteFul (row,index,type) {
      const idx = this.msForm.sicksiftBhkcombiExpList.findIndex(e => e.rid === row.rid)
      if (idx !== -1) {
        this.msForm.sicksiftBhkcombiExpList.splice(idx,1)
      }
      // 基础项目
      if (type === 1) return this.basicBhkitmcombiList.splice(index, 1)
      // 优先推荐项目
      if (type === 2) return this.priorityBhkitmcombiList.splice(index, 1)
      // 可选项目
      if (type === 3) return this.optionalBhkitmcombiList.splice(index, 1)
    },
    // 获取选中的项目组合
    eventCombChange (checkList,bhkcombiType) {
      // 处理关联项目组合中和checkList重复的项目组合（重复删除）
      const arr = this.msForm.sicksiftBhkcombiExpList.filter(e => e.bhkcombiType !== bhkcombiType)
      if (!arr.length) {
        this.msForm.sicksiftBhkcombiExpList = checkList
      } else {
        const newArr = []
        arr.map(e1 => {
          const index = checkList.findIndex(e => e.bhkitmcombiCode === e1.bhkitmcombiCode)
          if(index === -1) {
            newArr.push(e1)
          }
        })
        this.msForm.sicksiftBhkcombiExpList = [...checkList, ...newArr]
      }
      // 处理返回的项目组合
      this.filterBhkitmcombiList()
    },
    // 1：基础项目 2：优先推荐 3：可选项目
    filterBhkitmcombiList () {
      this.basicBhkitmcombiList = this.msForm.sicksiftBhkcombiExpList.filter(e => e.bhkcombiType == 1)
      this.priorityBhkitmcombiList = this.msForm.sicksiftBhkcombiExpList.filter(e => e.bhkcombiType == 2)
      this.optionalBhkitmcombiList = this.msForm.sicksiftBhkcombiExpList.filter(e => e.bhkcombiType == 3)
    },
    // 提交校验
    submitValidate () {
      let flag = false
      this.$refs.msForm.validate(valid => {
        if (valid) {
          flag = valid
        }
      })
      return flag
    },
    getData () {
      // delete this.msForm.sicknesList
      return this.msForm
    },
    setShow (data) {
      this.msForm = data
      this.basicBhkitmcombiList = []
      this.priorityBhkitmcombiList = []
      this.optionalBhkitmcombiList = []
      // 1：基础项目 2：优先推荐 3：可选项目
      this.filterBhkitmcombiList()
      // 关联疾病、婚姻状况、性别展示
      const sicknessCodeList = this.msForm.sicknesList && this.msForm.sicknesList.length ? this.msForm.sicknesList.map(e => e.sicknesCode) : []
      this.msForm.sicknesIdList = this.msForm.sicknesList && this.msForm.sicknesList.length ? this.msForm.sicknesList.map(e => e.fkBySicknesId?.rid) : []
      this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList(sicknessCodeList || [])
      this.$refs.maritalStatus && this.$refs.maritalStatus.setEchoCodeNo(this.msForm.maritalStatus)
      this.$refs.sex && this.$refs.sex.setEchoCodeNo(this.msForm.sex)
    },
    // 数据清除
    setClear () {
      this.msForm = {
        rid: '',
        num: '',
        sicksiftRuleName: '',
        sicksiftRuleCode: '',
        priorityLevel: 2,
        sex: '',
        ageStart: '',
        ageEnd: '',
        ifAgHazard: '',
        maritalStatus: '',
        ifEnable: true,
        sicknesIdList: [], // 关联疾病id集合
        sicksiftBhkcombiExpList: [] // 关联项目组合
      }
      this.basicBhkitmcombiList = []
      this.priorityBhkitmcombiList = []
      this.optionalBhkitmcombiList = []
      this.$refs.sicknessIndex && this.$refs.sicknessIndex.setEchoCheckDataCodeList( [])
      this.$refs.maritalStatus && this.$refs.maritalStatus.setEchoCodeNo(null)
      this.$refs.sex && this.$refs.sex.setEchoCodeNo(null)
    },
  }
}
</script>

<style lang="less" scoped>
.question-rules {
  width: 100%;
  height: calc(100% - 32px);
  &-form {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  &-comb {
    flex:1;
    height: 0;
    &-item {
      height:100%;
      &-itm {
        display: flex;
        flex-direction: column;
        height: 100%;
        border-right: 1px solid #d3dce6;
      }
      .ms-subtitle-button {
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
        &-edit {
          content: url('../../../../assets/images/basic/edit.svg');
        }
      }
      .item-row {
        flex: 1;
        height: 0;
      }
    }
  }
}
.ms-table thead tr th {
  border-right:none !important;
}
</style>
