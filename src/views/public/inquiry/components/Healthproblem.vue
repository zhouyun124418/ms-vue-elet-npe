<template>
  <!-- 健康问题 -->
  <div class="index">
    <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-width="70px" label-position="right">
      <ms-subtitle title="现存主要健康问题"></ms-subtitle>
      <el-table class="ms-table" ref="mainProblem" style="width: 100%;" row-key="rid" :row-style="{ height: '36px' }" :data="msForm.tabledataList" border stripe>
        <el-table-column prop="name" label="疾病类型" width="120" header-align="center" align="left"></el-table-column>
        <el-table-column prop="" label="未发现" width="70" header-align="center" align="center">
          <template slot-scope="scope">
            <el-form-item
              :prop="`tabledataList.${scope.$index}.checked`"
              :rules="[
                {
                  validator: (rule, value, callback) => {
                    validateChecked(value, callback, scope)
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-checkbox class="ms-checkbox" v-model="scope.row.checked" @change="checkboxChange(scope)" :disabled="isDisabled"></el-checkbox>
            </el-form-item>
          </template>
        </el-table-column>
        <el-table-column prop="" label="具体疾病" header-align="center" align="left" :reserve-selection="true">
          <template slot-scope="scope">
            <!-- 脑血管疾病 -->
            <div v-if="scope.$index == 0" class="checkbox" style="width:100%;">
              <el-checkbox-group v-model="scope.row.checkedList" @change="checkedListChange(scope)" :disabled="isDisabled" style="display:flex;flex-wrap:wrap;width:100%;">
                <el-checkbox class="ms-checkbox" :label="1">缺血性卒中</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="2">脑出血</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="3">蛛网膜下腔出血</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="4">短暂性脑缺血发作</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="5" style="flex:1!important;min-width:200px;">
                  <span>其他</span>
                  <el-form-item
                    class="tabledataList_item"
                    :prop="`tabledataList.${scope.$index}.other`"
                    :rules="[
                      {
                        required: scope.row.checkedList.indexOf(5) !== -1,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入其他脑血管疾病')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input tabledataList_input" v-model="scope.row.other" placeholder="" :disabled="isDisabled || scope.row.checkedList.indexOf(5) == -1" clearable @click.stop.native.prevent></el-input>
                  </el-form-item>
                </el-checkbox>
              </el-checkbox-group>
            </div>
            <!-- 肾脏疾病 -->
            <div v-if="scope.$index == 1" class="checkbox" style="width:100%;">
              <el-checkbox-group v-model="scope.row.checkedList" @change="checkedListChange(scope)" :disabled="isDisabled" style="display:flex;flex-wrap:wrap;width:100%;">
                <el-checkbox class="ms-checkbox" :label="1">糖尿病肾病</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="2">肾功能衰竭</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="3">急性肾炎</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="4">慢性肾炎</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="5" style="flex:1!important;min-width:200px;">
                  <span>其他</span>
                  <el-form-item
                    class="tabledataList_item"
                    :prop="`tabledataList.${scope.$index}.other`"
                    :rules="[
                      {
                        required: scope.row.checkedList.indexOf(5) !== -1,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入其他肾脏疾病')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input tabledataList_input" v-model="scope.row.other" placeholder="" :disabled="isDisabled || scope.row.checkedList.indexOf(5) == -1" clearable @click.stop.native.prevent></el-input>
                  </el-form-item>
                </el-checkbox>
              </el-checkbox-group>
            </div>
            <!-- 心脏疾病 -->

            <div v-if="scope.$index == 2" class="checkbox" style="width:100%;">
              <el-checkbox-group v-model="scope.row.checkedList" @change="checkedListChange(scope)" :disabled="isDisabled" style="display:flex;flex-wrap:wrap;width:100%;">
                <el-checkbox class="ms-checkbox" :label="1">心肌梗死</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="2">心绞痛</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="3">冠状动脉血运重建</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="4">充血性心力衰竭</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="5">心前区疼痛</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="6" style="flex:1!important;min-width:200px;">
                  <span>其他</span>
                  <el-form-item
                    class="tabledataList_item"
                    :prop="`tabledataList.${scope.$index}.other`"
                    :rules="[
                      {
                        required: scope.row.checkedList.indexOf(6) !== -1,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入心脏疾病')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input tabledataList_input" v-model="scope.row.other" placeholder="" :disabled="isDisabled || scope.row.checkedList.indexOf(6) == -1" clearable @click.stop.native.prevent></el-input>
                  </el-form-item>
                </el-checkbox>
              </el-checkbox-group>
            </div>
            <!-- 血管疾病 -->

            <div v-if="scope.$index == 3" class="checkbox" style="width:100%;">
              <el-checkbox-group v-model="scope.row.checkedList" @change="checkedListChange(scope)" :disabled="isDisabled" style="display:flex;flex-wrap:wrap;width:100%;">
                <el-checkbox class="ms-checkbox" :label="1">夹层动脉瘤</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="2">动脉闭塞性疾病</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="3" style="flex:1!important;min-width:200px;">
                  <span>其他</span>
                  <el-form-item
                    class="tabledataList_item"
                    :prop="`tabledataList.${scope.$index}.other`"
                    :rules="[
                      {
                        required: scope.row.checkedList.indexOf(3) !== -1,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入血管疾病')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input tabledataList_input" v-model="scope.row.other" placeholder="" :disabled="isDisabled || scope.row.checkedList.indexOf(3) == -1" clearable @click.stop.native.prevent></el-input>
                  </el-form-item>
                </el-checkbox>
              </el-checkbox-group>
            </div>
            <!-- 眼部疾病 -->

            <div v-if="scope.$index == 4" class="checkbox" style="width:100%;">
              <el-checkbox-group v-model="scope.row.checkedList" @change="checkedListChange(scope)" :disabled="isDisabled" style="display:flex;flex-wrap:wrap;width:100%;">
                <el-checkbox class="ms-checkbox" :label="1">视网膜出血或渗出</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="2">视乳头水肿</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="3">白内障</el-checkbox>
                <el-checkbox class="ms-checkbox" :label="4" style="flex:1!important;min-width:200px;">
                  <span>其他</span>
                  <el-form-item
                    class="tabledataList_item"
                    :prop="`tabledataList.${scope.$index}.other`"
                    :rules="[
                      {
                        required: scope.row.checkedList.indexOf(4) !== -1,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入眼部疾病')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input tabledataList_input" v-model="scope.row.other" placeholder="" :disabled="isDisabled || scope.row.checkedList.indexOf(4) == -1" clearable @click.stop.native.prevent></el-input>
                  </el-form-item>
                </el-checkbox>
              </el-checkbox-group>
            </div>
            <!-- 神经系统疾病 -->

            <div v-if="scope.$index == 5" style="display:flex;width:100%;">
              <el-form-item
                style="flex:1;"
                :prop="`tabledataList.${scope.$index}.other`"
                :rules="[
                  {
                    required: !scope.row.checked,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入神经系统疾病')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-input class="ms-input" style="width:100%!important;" placeholder="" v-model="scope.row.other" :disabled="isDisabled || scope.row.checked" clearable></el-input>
              </el-form-item>
            </div>
            <!-- 其他系统疾病 -->
            <div v-if="scope.$index == 8" style="display:flex;width:100%;">
              <el-form-item
                style="flex:1;"
                :prop="`tabledataList.${scope.$index}.other`"
                :rules="[
                  {
                    required: !scope.row.checked,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入其他系统疾病')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-input class="ms-input" style="width:100%!important;" placeholder="" v-model="scope.row.other" :disabled="isDisabled || scope.row.checked" clearable></el-input>
              </el-form-item>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <!-- 住院史 -->
      <ms-subtitle title="住院史">
        <div v-if="!isDisabled" class="addline" @click="addLineObj(1)">
          <i class="iconfont icon_op-Add-F choose"></i>
          <span>增行</span>
        </div>
      </ms-subtitle>

      <el-table class="ms-table" ref="exmhospitalization" style="width: 100%;" row-key="rid" :row-style="{ height: '36px' }" :data="msForm.exmhospitalizationList" border stripe>
        <!-- <template slot="empty">
          <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
        </template> -->
        <!-- 入院日期 -->
        <el-table-column prop="" label="入院日期" width="140" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              :prop="`exmhospitalizationList.${scope.$index}.rydat`"
              style="width:100%!important;"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请选择入院日期')
                  },
                  trigger: ['change', 'blur']
                },
                {
                  validator: (rule, value, callback) => {
                    validatorDate(value, callback, 1, 1)
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-date-picker class="ms-date-picker" style="width:110px!important;" popper-class="ms-date-picker-popper" v-model="scope.row.rydat" :picker-options="pickerOptionsrydat(scope.row.cydat)" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" :disabled="isDisabled" clearable></el-date-picker>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 出院日期 -->
        <el-table-column prop="" label="出院日期" width="140" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              :prop="`exmhospitalizationList.${scope.$index}.cydat`"
              style="width:100%!important;"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请选择出院日期')
                  },
                  trigger: ['change', 'blur']
                },
                {
                  validator: (rule, value, callback) => {
                    validatorDate(value, callback, 2, 1)
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-date-picker class="ms-date-picker" style="width:110px!important;" popper-class="ms-date-picker-popper" v-model="scope.row.cydat" :picker-options="$msValidate.noSmallDateNoOverToday(msForm.exmhospitalizationList[scope.$index], 'rydat')" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" :disabled="isDisabled" clearable></el-date-picker>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 原因 -->
        <el-table-column prop="" label="原因" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              :prop="`exmhospitalizationList.${scope.$index}.causeinfo`"
              style="width:100%!important;"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请输入原因')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.causeinfo" :disabled="isDisabled" clearable></el-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 医疗机构名称 -->
        <el-table-column prop="" label="医疗机构名称" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              :prop="`exmhospitalizationList.${scope.$index}.hospnam`"
              style="width:100%!important;"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请输入医疗机构名称')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.hospnam" :disabled="isDisabled" clearable></el-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 病案号 -->
        <el-table-column prop="" label="病案号" width="110" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              :prop="`exmhospitalizationList.${scope.$index}.mdclrcrdnum`"
              style="width:100%!important;"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请输入病案号')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.mdclrcrdnum" :disabled="isDisabled" clearable></el-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 操作 -->
        <el-table-column prop="" label="操作" width="60" header-align="center" align="center">
          <template slot-scope="scope" header-align="center">
            <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" :disabled="isDisabled" @click="deleteRow(1, scope)"></el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 家庭病床史 -->
      <ms-subtitle title="家庭病床史">
        <div v-if="!isDisabled" class="addline" @click="addLineObj(2)">
          <i class="iconfont icon_op-Add-F choose"></i>
          <span>增行</span>
        </div>
      </ms-subtitle>
      <el-table class="ms-table" ref="exmfmlysckbdhstry" style="width: 100%;" row-key="rid" :row-style="{ height: '36px' }" :data="msForm.exmfmlysckbdhstryList" border stripe>
        <!-- <template slot="empty">
          <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
        </template> -->
        <!-- 建床日期 -->
        <el-table-column prop="" label="建床日期" width="140" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              style="width:100%!important;"
              :prop="`exmfmlysckbdhstryList.${scope.$index}.bedbulddat`"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请选择建床日期')
                  },
                  trigger: ['change', 'blur']
                },
                {
                  validator: (rule, value, callback) => {
                    validatorDate(value, callback, 1, 2)
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-date-picker class="ms-date-picker" style="width:110px!important;" popper-class="ms-date-picker-popper" v-model="scope.row.bedbulddat" :picker-options="pickerOptionsbedbulddat(scope.row.wthdrwldat)" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" :disabled="isDisabled" clearable></el-date-picker>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 撤床日期 -->
        <el-table-column prop="" label="撤床日期" width="140" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              style="width:100%!important;"
              :prop="`exmfmlysckbdhstryList.${scope.$index}.wthdrwldat`"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请选择撤床日期')
                  },
                  trigger: ['change', 'blur']
                },
                {
                  validator: (rule, value, callback) => {
                    validatorDate(value, callback, 2, 2)
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-date-picker class="ms-date-picker" style="width:110px!important;" popper-class="ms-date-picker-popper" v-model="scope.row.wthdrwldat" :picker-options="$msValidate.noSmallDateNoOverToday(msForm.exmfmlysckbdhstryList[scope.$index], 'bedbulddat')" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" :disabled="isDisabled" clearable></el-date-picker>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 原因 -->
        <el-table-column prop="" label="原因" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              style="width:100%!important;"
              :prop="`exmfmlysckbdhstryList.${scope.$index}.causeinfo`"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请输入原因')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.causeinfo" :disabled="isDisabled" clearable></el-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 医疗机构名称 -->
        <el-table-column prop="" label="医疗机构名称" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              style="width:100%!important;"
              :prop="`exmfmlysckbdhstryList.${scope.$index}.hospnam`"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请输入医疗机构名称')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.hospnam" :disabled="isDisabled" clearable></el-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 病案号 -->
        <el-table-column prop="" label="病案号" width="110" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              style="width:100%!important;"
              :prop="`exmfmlysckbdhstryList.${scope.$index}.mdclrcrdnum`"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请输入病案号')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.mdclrcrdnum" :disabled="isDisabled" clearable></el-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 操作 -->
        <el-table-column prop="" label="操作" width="60" header-align="center" align="center">
          <template slot-scope="scope" header-align="center">
            <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" :disabled="isDisabled" @click="deleteRow(2, scope)"></el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 主要用药情况 -->
      <ms-subtitle title="主要用药情况">
        <div v-if="!isDisabled" class="addline" @click="addLineObj(3)">
          <i class="iconfont icon_op-Add-F choose"></i>
          <span>增行</span>
        </div>
      </ms-subtitle>
      <el-table class="ms-table" ref="exmdrugs" style="width: 100%;" :row-class-name="tableRowClassName" row-key="rid" @cell-click="exmdrugsRowClick" :row-style="{ height: '36px' }" :data="msForm.exmdrugsList" border stripe>
        <!-- <template slot="empty">
          <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
        </template> -->
        <!-- 药物名称 -->
        <el-table-column prop="" label="药物名称" header-align="center" align="center">
          <template slot-scope="scope">
            <el-form-item
              style="width:100%!important;"
              :prop="`exmdrugsList.${scope.$index}.drugsnam`"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请选择药物名称')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <ms-select-business-input :innerWidth="setInnerWidth(scope)" :ref="`drugsnamSelectRef${scope.$index}`" dataNameFiled="codeName" :multiple="true" @eventInputContentChange="drugsnamChange(scope)" :disabled="isDisabled"></ms-select-business-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 用法 -->
        <el-table-column prop="" label="用法" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              style="width:100%!important;"
              :prop="`exmdrugsList.${scope.$index}.drugsusage`"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请选择用法')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <!-- <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.drugsusage" :disabled="isDisabled" clearable></el-input> -->
              <ms-select-business-input :innerWidth="setInnerWidth(scope)" :ref="`drugusageSelectRef${scope.$index}`" dataNameFiled="codeName" :multiple="true" @eventInputContentChange="drugsageChange(scope)" :disabled="isDisabled"></ms-select-business-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 用量  -->
        <el-table-column prop="" label="用量" header-align="center" align="left" width="350">
          <template slot-scope="scope">
            <div style="display:flex;">
              <el-form-item
                :prop="`exmdrugsList.${scope.$index}.dosageSituation`"
                :rules="[
                  {
                    required: true,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入用量')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-input class="ms-input ms-input-composite composite-select--prepend" style="width: 240px!important;" v-model="scope.row.dosageSituation" placeholder="" :disabled="isDisabled"></el-input>
              </el-form-item>
              <!-- <el-form-item
                :prop="`exmdrugsList.${scope.$index}.drugeverytime`"
                :rules="[
                  {
                    required: true,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入用量')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <span style="margin-left:5px;font-size:12px;">每次</span>
                <el-input style="width: 50px!important;" class="ms-input ms-input-composite composite-select--prepend" v-model="scope.row.drugeverytime" placeholder="" :disabled="isDisabled" @input="$msValidate.number(scope.row, 'drugsdosage', 'input')"></el-input>
              </el-form-item> -->
              <el-form-item
                style="flex: 1!important;"
                :prop="`exmdrugsList.${scope.$index}.drugsdosageunitval`"
                readonly
                :rules="[
                  {
                    required: true,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入单位')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <ms-select-business-input :ref="`selectBusinessInputRef${scope.$index}`" @eventInputContentChange="specialContentChange(scope)" innerWidth="100%" dataPyxNameFiled="" dataNameFiled="codeName" :disabled="isDisabled"></ms-select-business-input>
              </el-form-item>
            </div>
          </template>
        </el-table-column>
        <!-- 用药时间 -->
        <el-table-column prop="" label="用药时间" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item style="width:100%!important;" :prop="`exmdrugsList.${scope.$index}.mdctntime`" :rules="[{ required: true, validator: exmitmdctntime, trigger: ['change', 'blur'] }]">
              <el-input class="ms-input ms-input-composite composite-select--append" style="width:100%!important;" v-model="scope.row.mdctntime" placeholder="" :disabled="isDisabled" @input="$msValidate.number(scope.row, 'mdctntime', 'input')">
                <el-select class="ms-select" popper-class="ms-select-popper" style="width: 44px !important;" slot="append" v-model="scope.row.mdctntimeunit" placeholder="" :disabled="isDisabled">
                  <el-option label="年" :value="1"></el-option>
                  <el-option label="月" :value="2"></el-option>
                  <el-option label="天" :value="3"></el-option>
                </el-select>
              </el-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 服药依从性 -->
        <el-table-column prop="" label="服药依从性" width="200" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item style="width:100%!important;">
              <el-radio-group v-model="scope.row.mdctncmpl" style="margin-top:-3px;" :disabled="isDisabled">
                <el-radio class="ms-radio" :label="1">规律</el-radio>
                <el-radio class="ms-radio" :label="2">间断</el-radio>
                <el-radio class="ms-radio" :label="3">不服药</el-radio>
              </el-radio-group>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 操作 -->
        <el-table-column prop="" label="操作" width="60" header-align="center" align="center">
          <template slot-scope="scope">
            <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" :disabled="isDisabled" @click="deleteRow(3, scope)"></el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 非免疫规划预防接种史 -->
      <ms-subtitle title="非免疫规划预防接种史">
        <div v-if="!isDisabled" class="addline" @click="addLineObj(4)">
          <i class="iconfont icon_op-Add-F choose"></i>
          <span>增行</span>
        </div>
      </ms-subtitle>
      <el-table class="ms-table" ref="exmnonimprvathstry" :row-class-name="tableRowClassName1" style="width: 100%;" row-key="rid" :row-style="{ height: '36px' }" :data="msForm.exmnonimprvathstryList" @cell-click="exmnonimprvathstryRowClick" border stripe>
        <!-- <template slot="empty">
          <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
        </template> -->
        <!-- 名称 -->
        <el-table-column prop="" label="名称" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              style="width:100%!important;"
              :prop="`exmnonimprvathstryList.${scope.$index}.vccnnam`"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请输入名称')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <!-- <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.vccnnam" :disabled="isDisabled" clearable></el-input> -->
              <ms-select-business-input :innerWidth="setInnerWidth(scope)" :ref="`vaccinationSelectRef${scope.$index}`" dataNameFiled="codeName" :multiple="true" @eventInputContentChange="vaccinationChange(scope)" :disabled="isDisabled"></ms-select-business-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 接种日期 -->
        <el-table-column prop="" label="接种日期" width="190" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              style="width:100%!important;"
              :prop="`exmnonimprvathstryList.${scope.$index}.vccndat`"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请选择接种日期')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="scope.row.vccndat" :picker-options="$msValidate.noSmallDateNoOverToday($data, 'birthday')" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" :disabled="isDisabled" clearable></el-date-picker>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 接种机构 -->
        <el-table-column prop="" label="接种机构" header-align="center" align="left">
          <template slot-scope="scope">
            <el-form-item
              style="width:100%!important;"
              :prop="`exmnonimprvathstryList.${scope.$index}.vccninstn`"
              :rules="[
                {
                  required: true,
                  validator: (rule, value, callback) => {
                    return $msValidate.message(rule, value, callback, '请输入接种机构')
                  },
                  trigger: ['change', 'blur']
                }
              ]"
            >
              <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.vccninstn" :disabled="isDisabled" clearable></el-input>
            </el-form-item>
          </template>
        </el-table-column>
        <!-- 操作 -->
        <el-table-column prop="" label="操作" width="60" header-align="center" align="center">
          <template slot-scope="scope" header-align="center">
            <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" :disabled="isDisabled" @click="deleteRow(4, scope)"></el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: '',
  // 定义属性
  props: {
    age: {},
    isDisabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      value: 1,
      api: this.$store.state.api,
      first: true,
      birthday: '',
      msForm: {
        tabledataList: [
          { name: '脑血管疾病', checked: false, checkedList: [], other: '' },
          { name: '肾脏疾病', checked: false, checkedList: [], other: '' },
          { name: '心脏疾病', checked: false, checkedList: [], other: '' },
          { name: '血管疾病', checked: false, checkedList: [], other: '' },
          { name: '眼部疾病', checked: false, checkedList: [], other: '' },
          { name: '神经系统疾病', checked: false, checkedList: [], other: '' },
          { name: '高血压疾病', checked: false, checkedList: [], other: '' },
          { name: '糖尿病疾病', checked: false, checkedList: [], other: '' },
          { name: '其他系统疾病', checked: false, checkedList: [], other: '' }
        ],
        exmhospitalizationList: [], //住院史
        exmfmlysckbdhstryList: [], //家庭病床史
        exmdrugsList: [], //主要用药情况
        exmnonimprvathstryList: [] //非免疫规划预防接种史
      },
      rules: {},
      drugsnamList: [], //药物名称集合
      drugusageList: [], //药物用法集合
      vaccinationList: [] //接种疫苗集合
    }
  },
  // 方法集合
  methods: {
    // 解决切换闪烁问题
    setPage() {
      this.$nextTick(() => {
        this.$refs.mainProblem.doLayout()
        this.$refs.exmhospitalization.doLayout()
        this.$refs.exmfmlysckbdhstry.doLayout()
        this.$refs.exmdrugs.doLayout()
        this.$refs.exmnonimprvathstry.doLayout()
      })
    },
    // 处理健康问题数据
    /**
     * ifgb:是否有疾病
     * otherType:其他复选框
     * gb:疾病
     * othergb:其他疾病
     */
    handleHealthData(exmhealproInfo, ifgb, obj, jbList, otherType, gb, othergb) {
      exmhealproInfo[ifgb] = !obj.checked
      exmhealproInfo[jbList] = []
      obj.checkedList.forEach(item => {
        if (item == otherType) {
          exmhealproInfo[jbList].push({
            [gb]: item,
            [othergb]: obj.other
          })
        } else {
          exmhealproInfo[jbList].push({
            [gb]: item
          })
        }
      })
    },
    saveDataList() {
      const exmhealproInfo = {}
      this.msForm.tabledataList.forEach((obj, index) => {
        switch (index) {
          // 脑血管疾病
          case 0:
            this.handleHealthData(exmhealproInfo, 'ifNxggb', obj, 'exmitmnxggbList', 5, 'nxggb', 'othnxggb')
            break
          // 肾脏疾病
          case 1:
            this.handleHealthData(exmhealproInfo, 'ifSzgb', obj, 'exmitmszgbList', 5, 'szgb', 'othszgb')
            break
          // 心脏疾病
          case 2:
            this.handleHealthData(exmhealproInfo, 'ifXzgb', obj, 'exmitmxzgbList', 6, 'xzgb', 'othxzgb')
            break
          // 血管疾病
          case 3:
            this.handleHealthData(exmhealproInfo, 'ifXggb', obj, 'exmitmxggbList', 3, 'xggb', 'othxggb')
            break
          // 眼部疾病
          case 4:
            this.handleHealthData(exmhealproInfo, 'ifYbgb', obj, 'exmitmybgbList', 4, 'ybgb', 'othybgb')
            break
          // 神经系统疾病
          case 5:
            exmhealproInfo.ifSjxtgb = !obj.checked
            exmhealproInfo.sjxtgb = obj.other
            break
          // 高血压疾病
          case 6:
            exmhealproInfo.ifGxy = !obj.checked
            break
          // 糖尿病疾病
          case 7:
            exmhealproInfo.ifTnb = !obj.checked
            break
          // 其他系统疾病
          case 8:
            exmhealproInfo.ifQtxtgb = !obj.checked
            exmhealproInfo.qtxtgb = obj.other
            break
        }
      })
      const { exmhospitalizationList, exmfmlysckbdhstryList, exmdrugsList, exmnonimprvathstryList } = this.msForm
      this.$emit('tabIndexThird', false)

      return {
        exmhealproInfo,
        exmhospitalizationList,
        exmfmlysckbdhstryList,
        exmdrugsList,
        exmnonimprvathstryList
      }
    },
    isModify() {
      return this.firstData == this.$msSm.md5(JSON.stringify(this.msForm))
    },
    // 提交保存的数据
    async saveData(type) {
      return new Promise((resolve, reject) => {
        if (type == 1) {
          resolve(this.saveDataList())
        }
        if (type == 2 || type == 3) {
          this.$refs.msForm.validate(val => {
            if (val) {
              resolve(this.saveDataList())
            } else {
              this.$emit('tabIndexThird', true)

              resolve(false)
            }
          })
        }
      })
    },
    // 获取回显数据
    getDataList(data) {
      const { exmhospitalizationList, exmfmlysckbdhstryList, exmdrugsList, exmnonimprvathstryList, birthday } = data
      this.birthday = birthday
      this.reprocessHealthData(data)
      this.$set(this.msForm, 'exmhospitalizationList', exmhospitalizationList)
      this.$set(this.msForm, 'exmfmlysckbdhstryList', exmfmlysckbdhstryList)
      this.$set(this.msForm, 'exmdrugsList', exmdrugsList)
      this.$set(this.msForm, 'exmnonimprvathstryList', exmnonimprvathstryList)
      this.$nextTick(() => {
        exmdrugsList.forEach((obj, index) => {
          this.$refs[`drugsnamSelectRef${index}`]?.setInput(obj.drugsnam)
          this.$refs[`drugusageSelectRef${index}`]?.setInput(obj.drugsusage)
          this.$refs[`selectBusinessInputRef${index}`]?.setInput(obj.drugsdosageunitval)
        })
        exmnonimprvathstryList.forEach((obj, index) => {
          this.$refs[`vaccinationSelectRef${index}`]?.setInput(obj.vccnnam)
        })
      })
      this.$nextTick(() => {
        this.firstData = this.$msSm.md5(JSON.stringify(this.msForm))
        this.$refs.msForm.clearValidate()
      })
    },
    // 处理现存主要健康问题数据
    reprocessHealthData(data) {
      if (data.exmhealproInfo) {
        let { ifNxggb, ifSzgb, ifXzgb, ifXggb, ifYbgb, ifSjxtgb, sjxtgb, ifQtxtgb, qtxtgb, exmitmnxggbList, exmitmszgbList, exmitmybgbList, exmitmxzgbList, exmitmxggbList, ifGxy, ifTnb } = data.exmhealproInfo
        if (ifNxggb == undefined) ifNxggb = false
        this.msForm.tabledataList.forEach((obj, index) => {
          switch (index) {
            case 0:
              obj.checked = !ifNxggb
              exmitmnxggbList.forEach(item => {
                if (item.nxggb) obj.checkedList.push(item.nxggb)
                if (item.othnxggb) obj.other = item.othnxggb
              })
              break
            case 1:
              obj.checked = !ifSzgb
              exmitmszgbList.forEach(item => {
                if (item.szgb) obj.checkedList.push(item.szgb)
                if (item.othszgb) obj.other = item.othszgb
              })
              break
            case 2:
              obj.checked = !ifXzgb
              exmitmxzgbList.forEach(item => {
                if (item.xzgb) obj.checkedList.push(item.xzgb)
                if (item.othxzgb) obj.other = item.othxzgb
              })
              break
            case 3:
              obj.checked = !ifXggb
              exmitmxggbList.forEach(item => {
                if (item.xggb) obj.checkedList.push(item.xggb)
                if (item.othxggb) obj.other = item.othxggb
              })
              break
            case 4:
              obj.checked = !ifYbgb
              exmitmybgbList.forEach(item => {
                if (item.ybgb) obj.checkedList.push(item.ybgb)
                if (item.othybgb) obj.other = item.othybgb
              })
              break
            case 5:
              obj.checked = !ifSjxtgb
              obj.other = sjxtgb
              break
            case 6:
              obj.checked = !ifGxy
              break
            case 7:
              obj.checked = !ifTnb
              break
            case 8:
              obj.checked = !ifQtxtgb
              obj.other = qtxtgb
              break
          }
        })
      }
    },
    // 未发现复选框
    checkboxChange(scope) {
      if (scope.row.checked) {
        this.$refs.msForm.fields.map(i => {
          if (i.prop === `tabledataList.${scope.$index}.other`) {
            scope.row.checkedList = []
            scope.row.other = ''
            i.clearValidate()
          }
        })
      }
    },
    validateChecked(value, callback, scope) {
      if (!value && scope.row.checkedList.length == 0 && scope.$index < 5) {
        callback(`请选择${scope.row.name}`)
      } else {
        callback()
      }
    },
    // 是否选中未发现复选框和清除其他
    ifCheckedAndClearOther(scope, type) {
      if (scope.row.checkedList?.length > 0) {
        scope.row.checked = false
        this.$nextTick(() => {
          this.$refs.msForm?.fields.map(i => {
            if (i.prop === `tabledataList.${scope.$index}.checked`) {
              i.clearValidate()
            }
          })
        })
      } else {
        scope.row.checked = true
      }
      if (scope.row.checkedList.indexOf(type) == -1) {
        this.$refs.msForm.fields.map(i => {
          if (i.prop === `tabledataList.${scope.$index}.other`) {
            scope.row.other = ''
            i.clearValidate()
          }
        })
      }
    },
    // 具体疾病复选框
    checkedListChange(scope) {
      switch (scope.$index) {
        case 0:
          this.ifCheckedAndClearOther(scope, 5)
          break
        case 1:
          this.ifCheckedAndClearOther(scope, 5)
          break
        case 2:
          this.ifCheckedAndClearOther(scope, 6)
          break
        case 3:
          this.ifCheckedAndClearOther(scope, 3)
          break
        case 4:
          this.ifCheckedAndClearOther(scope, 4)
          break
      }
      // if (scope.$index == 0) {
      //   scope.row.checkedList.indexOf(5) == -1
      // }
    },
    /**
     * 主要用药情况
     */
    tableRowClassName({ row, rowIndex }) {
      row.row_index = rowIndex
    },
    exmdrugsRowClick(row, column) {
      if (column.label == '药物名称') this.$refs[`drugsnamSelectRef${row.row_index}`]?.setDataList(this.drugsnamList)
      if (column.label == '用法') this.$refs[`drugusageSelectRef${row.row_index}`]?.setDataList(this.drugusageList)
      if (column.label == '用量') this.$refs[`selectBusinessInputRef${row.row_index}`]?.setDataList(this.dataList)
    },
    // 药物名称回调
    drugsnamChange(scope) {
      scope.row.drugsnam = this.$refs[`drugsnamSelectRef${scope.$index}`].getInput()
    },
    // 药物用法回调
    drugsageChange(scope) {
      scope.row.drugsusage = this.$refs[`drugusageSelectRef${scope.$index}`].getInput()
    },
    // 单位回调
    specialContentChange(scope) {
      scope.row.drugsdosageunitval = this.$refs[`selectBusinessInputRef${scope.$index}`]?.getInput()
    },
    // 用药时间要小于等于当前人员年龄
    exmitmdctntime(rule, value, callback) {
      if (!rule.required && (value === undefined || value === null || value.length === 0)) return callback()
      if (value === undefined || value === null || value === '') return callback(new Error('请输入用药时间'))
      if (this.age !== undefined && this.age !== null && this.age !== '' && +value > +this.age) return callback(new Error('用药时间要小于等于当前人员年龄'))
      return callback()
    },
    /**
     * 非免疫规划预防接种史
     */
    tableRowClassName1({ row, rowIndex }) {
      row.row_index = rowIndex
    },
    exmnonimprvathstryRowClick(row, column) {
      if (column.label == '名称') this.$refs[`vaccinationSelectRef${row.row_index}`].setDataList(this.vaccinationList)
    },
    vaccinationChange(scope) {
      scope.row.vccnnam = this.$refs[`vaccinationSelectRef${scope.$index}`].getInput()
    },
    // 增行type:1:住院史,2:家庭病床史,3:主要用药情况,4:非免疫规划预防接种史
    addLineObj(type) {
      switch (type) {
        case 1:
          this.msForm.exmhospitalizationList.push({})
          break
        case 2:
          this.msForm.exmfmlysckbdhstryList.push({})
          break
        case 3:
          this.msForm.exmdrugsList.push({ drugsnam: '', drugsusage: '', drugsdosageunit: 1, drugsdosageunitval: '', mdctntimeunit: 1, mdctncmpl: 1, dosageSituation: '' })
          break
        case 4:
          this.msForm.exmnonimprvathstryList.push({ vccnnam: '' })
          break
      }
    },
    // 判断日期是否重合
    validatorDate(val, callback, typeDate, type) {
      const start = []
      const end = []
      this.msForm.exmhospitalizationList.forEach(obj => {
        start.push(obj.rydat)
        end.push(obj.cydat)
      })
      this.msForm.exmfmlysckbdhstryList.forEach(obj => {
        start.push(obj.bedbulddat)
        end.push(obj.wthdrwldat)
      })
      start.sort()
      end.sort()
      for (let i = 1; i < start.length; i++) {
        if (start[i] <= end[i - 1]) {
          if (type == 1) {
            callback(new Error('所选住院史不能和家庭病床史重合'))
          }
          if (type == 2) {
            callback(new Error('所选家庭病床史不能和住院史重合'))
          }
          return
        }
      }
      this.$nextTick(() => {
        this.msForm.exmhospitalizationList.forEach((obj, index) => {
          this.$refs.msForm?.fields.map(i => {
            if (i.prop === `exmhospitalizationList.${index}.rydat` || i.prop === `exmhospitalizationList.${index}.cydat`) {
              i.clearValidate()
            }
          })
        })
        this.msForm.exmfmlysckbdhstryList.forEach((obj, index) => {
          this.$refs.msForm?.fields.map(i => {
            if (i.prop === `exmfmlysckbdhstryList.${index}.bedbulddat` || i.prop === `exmfmlysckbdhstryList.${index}.wthdrwldat`) {
              i.clearValidate()
            }
          })
        })
      })
      callback()
    },
    // 删除type:1:住院史,2:家庭病床史,3:主要用药情况,4:非免疫规划预防接种史
    deleteRow(type, scope) {
      switch (type) {
        case 1:
          this.msForm.exmhospitalizationList.splice(scope.$index, 1)
          break
        case 2:
          this.msForm.exmfmlysckbdhstryList.splice(scope.$index, 1)
          break
        case 3:
          this.msForm.exmdrugsList.splice(scope.$index, 1)
          break
        case 4:
          this.msForm.exmnonimprvathstryList.splice(scope.$index, 1)
          break
      }
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    setInnerWidth() {
      return scope => {
        return scope.column.realWidth - 30
      }
    },
    pickerOptionsrydat() {
      const that = this
      return val => {
        return {
          disabledDate(time) {
            const endtime = val || that.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
            const maxDate = Date.parse(that.birthday) //YYYY-MM-DD转为毫秒级时间戳
            const minDate = Date.parse(endtime) //
            return time.getTime() <= maxDate || time.getTime() >= minDate
          }
        }
      }
    },
    pickerOptionsbedbulddat() {
      const that = this
      return val => {
        return {
          disabledDate(time) {
            const endtime = val || that.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD')
            const maxDate = Date.parse(that.birthday) //YYYY-MM-DD转为毫秒级时间戳
            const minDate = Date.parse(endtime) //
            return time.getTime() <= maxDate || time.getTime() >= minDate
          }
        }
      }
    }
  },
  // 监控data中的数据变化
  watch: {
    msForm: {
      handler(newV) {
        this.$emit('updatePage')
        if (!this.first) {
          this.$emit('setediting')
        } else {
          this.first = false
        }
      },
      deep: true
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    // 获取计量单位
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_QIU_TYPE.key, success => {
      this.dataList = success
    })
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    // 获取药物名称
    this.$nextTick(() => {
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_DRUG_NAME.key, success => {
        this.drugsnamList = success
      })
    })
    // 获取药物用法
    this.$nextTick(() => {
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_DRUGUSAGE_TYPE.key, success => {
        this.drugusageList = success
      })
    })
    // 获取接种疫苗
    this.$nextTick(() => {
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_VACCINATION_TYPE.key, success => {
        this.vaccinationList = success
      })
    })
  },
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.checkbox {
  /deep/.ms-checkbox:first-of-type .el-checkbox__input > .el-checkbox__inner {
    margin-left: 12px !important;
  }
}
/deep/.el-table__body tr:last-of-type td {
  border-bottom: 1px solid #e3e7ed !important;
}
/deep/.el-form-item__content {
  margin-left: 0 !important;
}
/deep/.ms-input-append-button .el-input-group__append .el-button {
  padding-right: 17px !important;
  // padding-left: 0px !important;
}
/deep/.ms-checkbox .el-checkbox__label {
  width: calc(100% - 16px) !important;
}
.index {
  margin-bottom: 8px;
  .addline {
    display: flex;
    align-items: center;
    width: 50px;
    height: 28px;
    font-size: 12px;
    line-height: 28px;
    color: #4a4a4a;
    cursor: pointer;
    background: linear-gradient(180deg, #fff, #f2f7f9) !important;
    // box-shadow: 0px 4px 13px -9px #c2d0df, 0px 0px 0px 0px #c6cfde inset, 0px -1px 0px 0px #c6cfde inset !important;
    .choose {
      margin-right: 4px;
      font-size: 16px;
      color: #2683eb;
    }
  }
  .tabledataList_item {
    flex: 1;
    width: calc(100% - 32px);
    margin-left: 8px;
    .tabledataList_input {
      width: 100% !important;
    }
  }
}
</style>
