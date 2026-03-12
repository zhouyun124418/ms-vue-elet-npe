<template>
  <!-- 电测听配置 -->
  <div class="basic-electric-index">
    <!-- 工具栏 -->
    <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @xg="update" @qx="cancel" @bc="save" @eventExit="eventExit">
      <template slot="btn-right">
        <div v-show="tabmoreType == 1" class="gd_style">
          <el-checkbox class="ms-checkbox" :disabled="isEdit" v-model="parameterForm.ifGd">
            骨导使用听阈偏差修正
          </el-checkbox>
          <el-checkbox class="ms-checkbox" :disabled="isEdit" v-model="parameterForm.ifExchange">
            左右交换
          </el-checkbox>
          <el-checkbox class="ms-checkbox" :disabled="isEdit" v-model="parameterForm.ifCorrect">
            出修正图
          </el-checkbox>
          <el-checkbox class="ms-checkbox" :disabled="isEdit" v-model="parameterForm.ifNegativeNum">
            修正后可为负值
          </el-checkbox>
        </div>
      </template>
      <template slot="right-left">
        <div class="rightleft" v-show="tabmoreType == 1">
          <div>
            适用危害因素：
            <el-tooltip class="item" :content="hazardstr" placement="bottom-end" :disabled="hazardstr.length <= 10">
              <span>{{ hazardstr.slice(0, 10) }}{{ hazardstr.length > 10 ? '...' : '' }}</span>
            </el-tooltip>
          </div>
          <el-divider direction="vertical"></el-divider>
          <el-popover class="popover" placement="bottom" width="544" :popper-options="boundaries" popper-class="popover-class-doctor" v-model="ifshowpopover">
            <hazard-index ref="hazardref" @eventConfirm="eventConfirm"></hazard-index>
            <el-button slot="reference" style="margin-right: 6px" @click="openPopover" :disabled="isEdit" class="ms-button ms-button-text-icon-28">
              <i class="popover-button-add" />
              <span style="color:rgba(0, 0, 0, 1);">添加</span>
              <i class="popover-button-down" />
            </el-button>
          </el-popover>
        </div>
      </template>
    </action-index>
    <div class="mstabmore_container">
      <ms-tab-more class="mstabmore" :contentList="contentList" @eventActive="eventActive" :active="0"></ms-tab-more>
      <div v-if="tabmoreType == 1 && !isEdit" class="addline" @click="addFormRow">
        <i class="iconfont icon_op-Add-F choose"></i>
        <span>增行</span>
      </div>
    </div>
    <!-- 对照配置 -->
    <!-- <ms-scrollbar-y style="height: calc(100vh - 82px);width:100vw;over-flow:scroll;"> -->
    <div class="scrollbarRef" style="width:100%;height:calc(100vh - 82px);overflow-x: hidden;overflow-y: auto;">
      <el-form v-if="tabmoreType == 0" class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" :inline="true" style="height:100%;">
        <!-- 气导项目对照 -->
        <div style="height:100%;">
          <el-table class="ms-table" style="width: 100%!important;" :data="msForm.dctContrastList1" row-key="rid" :row-style="{ height: '36px' }" border stripe>
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column label="气导项目对照" header-align="center" align="center">
              <!-- 对照类型 -->
              <el-table-column label="对照类型" header-align="center" align="center">
                <template slot-scope="scope">
                  {{ scope.row.group1 && contTypeList[scope.row.group1.contType - 1] }}
                </template>
              </el-table-column>
              <!-- 体检项目 -->
              <el-table-column label="体检项目" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item :prop="scope.row.group1 && `dctContrastList1.${scope.$index}.group1.bhkitmId`">
                    <el-select v-if="scope.row.group1 && scope.row.group1.contType" class="ms-select" popper-class="ms-select-popper" v-model="scope.row.group1.bhkitmId" placeholder="请选择" :disabled="isEdit" @change="selectChange(1)" clearable>
                      <el-option v-for="item in testTypeList1" :key="item.rid" :label="item.bhkitmName" :value="item.rid"></el-option>
                    </el-select>
                  </el-form-item>
                </template>
              </el-table-column>
              <!-- 对照类型 -->
              <el-table-column label="对照类型" header-align="center" align="center">
                <template slot-scope="scope">
                  {{ scope.row.group2 && contTypeList[scope.row.group2.contType - 1] }}
                </template>
              </el-table-column>
              <!-- 体检项目 -->
              <el-table-column label="体检项目" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item :prop="scope.row.group1 && `dctContrastList1.${scope.$index}.group2.bhkitmId`">
                    <el-select v-if="scope.row.group2 && scope.row.group2.contType" class="ms-select" popper-class="ms-select-popper" v-model="scope.row.group2.bhkitmId" placeholder="请选择" :disabled="isEdit" @change="selectChange(1)" clearable>
                      <el-option v-for="item in testTypeList1" :key="item.rid" :label="item.bhkitmName" :value="item.rid"></el-option>
                    </el-select>
                  </el-form-item>
                </template>
              </el-table-column>
              <!-- 对照类型 -->
              <el-table-column label="对照类型" header-align="center" align="center">
                <template slot-scope="scope">
                  {{ scope.row.group3 && contTypeList[scope.row.group3.contType - 1] }}
                </template>
              </el-table-column>
              <!-- 体检项目 -->
              <el-table-column label="体检项目" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item :prop="scope.row.group1 && `dctContrastList1.${scope.$index}.group3.bhkitmId`">
                    <el-select v-if="scope.row.group3 && scope.row.group3.contType" class="ms-select" popper-class="ms-select-popper" v-model="scope.row.group3.bhkitmId" placeholder="请选择" :disabled="isEdit" @change="selectChange(1)" clearable>
                      <el-option v-for="item in testTypeList1" :key="item.rid" :label="item.bhkitmName" :value="item.rid"></el-option>
                    </el-select>
                  </el-form-item>
                </template>
              </el-table-column>
            </el-table-column>
          </el-table>

          <!-- 骨导项目对照 -->
          <!-- <ms-scrollbar-y style="height: 500px;"> -->
          <el-table class="ms-table" style="width: 100%!important;" :data="msForm.dctContrastList2" row-key="rid" :row-style="{ height: '36px' }" border stripe>
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column label="骨导项目对照" header-align="center" align="center">
              <!-- 对照类型 -->
              <el-table-column label="对照类型" header-align="center" align="center">
                <template slot-scope="scope">
                  {{ scope.row.group1 && contTypeList[scope.row.group1.contType - 1] }}
                </template>
              </el-table-column>
              <!-- 体检项目 -->
              <el-table-column label="体检项目" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item :prop="scope.row.group1 && `dctContrastList2.${scope.$index}.group1.bhkitmId`">
                    <el-select v-if="scope.row.group1 && scope.row.group1.contType" class="ms-select" popper-class="ms-select-popper" v-model="scope.row.group1.bhkitmId" placeholder="请选择" :disabled="isEdit" @change="selectChange(1)" clearable>
                      <el-option v-for="item in testTypeList1" :key="item.rid" :label="item.bhkitmName" :value="item.rid"></el-option>
                    </el-select>
                  </el-form-item>
                </template>
              </el-table-column>
              <!-- 对照类型 -->
              <el-table-column label="对照类型" header-align="center" align="center">
                <template slot-scope="scope">
                  {{ scope.row.group2 && contTypeList[scope.row.group2.contType - 1] }}
                </template>
              </el-table-column>
              <!-- 体检项目 -->
              <el-table-column label="体检项目" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item :prop="scope.row.group1 && `dctContrastList2.${scope.$index}.group2.bhkitmId`">
                    <el-select v-if="scope.row.group2 && scope.row.group2.contType" class="ms-select" popper-class="ms-select-popper" v-model="scope.row.group2.bhkitmId" placeholder="请选择" :disabled="isEdit" @change="selectChange(1)" clearable>
                      <el-option v-for="item in testTypeList1" :key="item.rid" :label="item.bhkitmName" :value="item.rid"></el-option>
                    </el-select>
                  </el-form-item>
                </template>
              </el-table-column>
              <!-- 对照类型 -->
              <el-table-column label="对照类型" header-align="center" align="center">
                <template slot-scope="scope">
                  {{ scope.row.group3 && contTypeList[scope.row.group3.contType - 1] }}
                </template>
              </el-table-column>
              <!-- 体检项目 -->
              <el-table-column label="体检项目" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item :prop="scope.row.group1 && `dctContrastList2.${scope.$index}.group3.bhkitmId`">
                    <el-select v-if="scope.row.group3 && scope.row.group3.contType" class="ms-select" popper-class="ms-select-popper" v-model="scope.row.group3.bhkitmId" placeholder="请选择" :disabled="isEdit" @change="selectChange(1)" clearable>
                      <el-option v-for="item in testTypeList1" :key="item.rid" :label="item.bhkitmName" :value="item.rid"></el-option>
                    </el-select>
                  </el-form-item>
                </template>
              </el-table-column>
            </el-table-column>
          </el-table>
        </div>
      </el-form>

      <!-- 听阈偏差 -->
      <el-form v-if="tabmoreType == 1" class="ms-form formstyle" ref="parameterForm" :model="parameterForm" :rules="parameterRules" label-position="right" :inline="true" style="height:100%;">
        <div class="basic-electric-index-parameter" style="height:100%;">
          <el-table class="ms-table" :key="tabmoreType" style="width: 100%!important;" :data="parameterForm.parameterSpecialdctList" row-key="rid" :row-style="{ height: '36px' }" border stripe>
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <!-- 性别 -->
            <el-table-column label="性别" width="76" header-align="center" align="center" :resizable="false">
              <template slot-scope="scope">
                <el-form-item :prop="`parameterSpecialdctList.${scope.$index}.sex`" :rules="[{ validator: validateSex(scope), trigger: ['change', 'blur'] }]">
                  <el-select class="ms-select" style="width:47px!important;" popper-class="ms-select-popper" v-model="scope.row.sex" placeholder="请选择" :disabled="isEdit">
                    <!-- <el-option label="全部" value=""></el-option> -->
                    <el-option label="男" :value="sex_man"></el-option>
                    <el-option label="女" :value="sex_women"></el-option>
                  </el-select>
                </el-form-item>
              </template>
            </el-table-column>

            <!-- 无下限 -->
            <el-table-column label="无下限" width="65" prop="ifNoMin" header-align="center" align="center" :resizable="false">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.ifNoMin" @change="lowChange(scope)" :disabled="isEdit"></el-checkbox>
              </template>
            </el-table-column>
            <!-- 年龄下限 -->
            <el-table-column label="年龄下限" prop="minAge" header-align="center" align="center" :resizable="false">
              <template slot-scope="scope">
                <el-form-item
                  :prop="`parameterSpecialdctList.${scope.$index}.minAge`"
                  :rules="[
                    {
                      required: !scope.row.ifNoMin,
                      validator: (rule, value, callback) => {
                        return $msValidate.message(rule, value, callback, '请输入年龄下限')
                      },
                      trigger: ['change', 'blur']
                    },
                    { validator: validateMinAge(scope), trigger: ['change', 'blur'] }
                  ]"
                >
                  <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.minAge" @input="$msValidate.number(scope.row, 'minAge', 3, 0, 1)" placeholder="" :disabled="scope.row.ifNoMin || isEdit" clearable></el-input>
                </el-form-item>
              </template>
            </el-table-column>
            <!-- 无上限 -->
            <el-table-column label="无上限" width="65" prop="ifNoMax" header-align="center" align="center" :resizable="false">
              <template slot-scope="scope">
                <el-checkbox class="ms-checkbox" v-model="scope.row.ifNoMax" @change="upChange(scope)" :disabled="isEdit"></el-checkbox>
              </template>
            </el-table-column>
            <!-- 年龄上限 -->
            <el-table-column label="年龄上限" prop="maxAge" header-align="center" align="center" :resizable="false">
              <template slot-scope="scope">
                <el-form-item
                  :prop="`parameterSpecialdctList.${scope.$index}.maxAge`"
                  :rules="[
                    {
                      required: !scope.row.ifNoMax,
                      validator: (rule, value, callback) => {
                        return $msValidate.message(rule, value, callback, '请输入年龄上限')
                      },
                      trigger: ['change', 'blur']
                    },
                    { validator: validateMaxAge(scope), trigger: ['change', 'blur'] }
                  ]"
                >
                  <el-input class="ms-input" style="width:100%!important;" v-model="scope.row.maxAge" @input="$msValidate.number(scope.row, 'maxAge', 3, 0, 1)" placeholder="" :disabled="scope.row.ifNoMax || isEdit" clearable></el-input>
                </el-form-item>
              </template>
            </el-table-column>
            <!-- 气导听阈频率 -->
            <el-table-column label="气导听阈频率" header-align="center" align="center">
              <el-table-column label="500HZ" prop="contType1" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item
                    :prop="`parameterSpecialdctList.${scope.$index}.devVal${codeEnum.CONT_TYPE_3.key}`"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入偏差值(500HZ)')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" style="width:100%!important;" v-model="scope.row['devVal' + codeEnum.CONT_TYPE_3.key]" placeholder="" @input="$msValidate.number(scope.row, `devVal${codeEnum.CONT_TYPE_3.key}`, 9, 0)" :disabled="isEdit" clearable></el-input>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column label="1000HZ " prop="contType1" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item
                    :prop="`parameterSpecialdctList.${scope.$index}.devVal${codeEnum.CONT_TYPE_5.key}`"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入偏差值(1000HZ)')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" style="width:100%!important;" v-model="scope.row['devVal' + codeEnum.CONT_TYPE_5.key]" placeholder="" @input="$msValidate.number(scope.row, `devVal${codeEnum.CONT_TYPE_5.key}`, 9, 0)" :disabled="isEdit" clearable></el-input>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column label="2000HZ" prop="contType1" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item
                    :prop="`parameterSpecialdctList.${scope.$index}.devVal${codeEnum.CONT_TYPE_6.key}`"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入偏差值(2000HZ)')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" style="width:100%!important;" v-model="scope.row['devVal' + codeEnum.CONT_TYPE_6.key]" placeholder="" @input="$msValidate.number(scope.row, `devVal${codeEnum.CONT_TYPE_6.key}`, 9, 0)" :disabled="isEdit" clearable></el-input>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column label="3000HZ" prop="contType1" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item
                    :prop="`parameterSpecialdctList.${scope.$index}.devVal${codeEnum.CONT_TYPE_7.key}`"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入偏差值(3000HZ)')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" style="width:100%!important;" v-model="scope.row['devVal' + codeEnum.CONT_TYPE_7.key]" placeholder="" @input="$msValidate.number(scope.row, `devVal${codeEnum.CONT_TYPE_7.key}`, 9, 0)" :disabled="isEdit" clearable></el-input>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column label="4000HZ" prop="contType1" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item
                    :prop="`parameterSpecialdctList.${scope.$index}.devVal${codeEnum.CONT_TYPE_8.key}`"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入偏差值(4000HZ)')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" style="width:100%!important;" v-model="scope.row['devVal' + codeEnum.CONT_TYPE_8.key]" placeholder="" @input="$msValidate.number(scope.row, `devVal${codeEnum.CONT_TYPE_8.key}`, 9, 0)" :disabled="isEdit" clearable></el-input>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column label="6000HZ" prop="contType1" header-align="center" align="center">
                <template slot-scope="scope">
                  <el-form-item
                    :prop="`parameterSpecialdctList.${scope.$index}.devVal${codeEnum.CONT_TYPE_9.key}`"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入偏差值(6000HZ)')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" style="width:100%!important;" v-model="scope.row['devVal' + codeEnum.CONT_TYPE_9.key]" placeholder="" @input="$msValidate.number(scope.row, `devVal${codeEnum.CONT_TYPE_9.key}`, 9, 0)" :disabled="isEdit" clearable></el-input>
                  </el-form-item>
                </template>
              </el-table-column>
            </el-table-column>
            <!-- 操作 -->
            <el-table-column label="操作" width="76px;" header-align="center" align="center">
              <template slot-scope="scope">
                <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" :disabled="isEdit" @click.prevent="deleteFormRow(scope.$index)"></el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-form>
    </div>
    <!-- </ms-scrollbar-y> -->
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'BasicElectricIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      menuCode: '274cadd585d914b1',
      codeEnum: CodeEnum,
      sex_man: CodeEnum.CODE_SEX_MAN.key,
      sex_women: CodeEnum.CODE_SEX_WOMAN.key,
      layoutActionList: [
        { name: 'xg', disabled: false },
        { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: true },
        { name: 'bc', disabled: true }
      ],
      boundaries: null,
      ifshowpopover: false,
      hazardstr: '',
      contentList: ['对照配置', '听阈偏差'],
      tabmoreType: 0,
      isEdit: true,
      timeer: null,
      harzardsList: [],
      badrsnList: [],
      // 对照配置
      msForm: {
        dctContrastList1: [],
        dctContrastList2: []
      },
      rules: {},
      contTypeList: [CodeEnum.CONT_TYPE_1.value, CodeEnum.CONT_TYPE_2.value, CodeEnum.CONT_TYPE_3.value, CodeEnum.CONT_TYPE_4.value, CodeEnum.CONT_TYPE_5.value, CodeEnum.CONT_TYPE_6.value, CodeEnum.CONT_TYPE_7.value, CodeEnum.CONT_TYPE_8.value, CodeEnum.CONT_TYPE_9.value, CodeEnum.CONT_TYPE_10.value, CodeEnum.CONT_TYPE_11.value, CodeEnum.CONT_TYPE_12.value, CodeEnum.CONT_TYPE_13.value, CodeEnum.CONT_TYPE_14.value, CodeEnum.CONT_TYPE_15.value, CodeEnum.CONT_TYPE_16.value, CodeEnum.CONT_TYPE_17.value, CodeEnum.CONT_TYPE_18.value, CodeEnum.CONT_TYPE_19.value, CodeEnum.CONT_TYPE_20.value, CodeEnum.CONT_TYPE_21.value, CodeEnum.CONT_TYPE_22.value, CodeEnum.CONT_TYPE_23.value, CodeEnum.CONT_TYPE_24.value, CodeEnum.CONT_TYPE_25.value, CodeEnum.CONT_TYPE_26.value, CodeEnum.CONT_TYPE_27.value, CodeEnum.CONT_TYPE_28.value, CodeEnum.CONT_TYPE_29.value, CodeEnum.CONT_TYPE_30.value, CodeEnum.CONT_TYPE_31.value],
      testTypeListSource: [],
      testTypeList1: [], //气导项目对照所有体检项目
      // testTypeList2: [], //骨导项目对照所有体检项目
      // 听阈偏差
      parameterForm: {
        ifGd: false,
        ifExchange: false,
        ifCorrect: false,
        ifNegativeNum: false,
        parameterSpecialdctList: []
      },
      parameterRules: {},
      ifOut: false
    }
  },
  watch: {
    'parameterForm.parameterSpecialdctList': {
      handler() {
        this.$nextTick(() => {
          this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`))
        })
      },
      deep: true
    }
  },
  computed: {},
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
  },
  mounted() {
    this.boundaries = { boundariesElement: document.querySelector('#app') }
    window['eventTabsWillRemove'] = this.eventExit
    //获取所有体检项目
    this.$msSystem.get(
      this.api + '/npe/getBhkitmListByDeptSpecFunc-1',
      { deptSpecFunc: '10180002' },
      true,
      true,
      data => {
        if (data.type === '00') {
          this.testTypeListSource = JSON.parse(JSON.stringify(data.bhkitemList))
          this.testTypeList1 = JSON.parse(JSON.stringify(data.bhkitemList))
          // this.testTypeList2 = JSON.parse(JSON.stringify(data.bhkitemList))
          this.eventActive(0)
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
      },
      this.onError
    )
  },
  beforeUpdate() {
    this.$nextTick(() => {
      //在数据加载完，重新渲染表格
      // this.$refs.tableOne.doLayout()
      // this.$refs.tableTwo.doLayout()
    })
  },
  beforeDestroy() {
    this.TimeoutClear()
  },
  methods: {
    // 选中的危害因素
    savehazard() {},
    // 打开悬浮窗
    openPopover() {
      this.timeer = setTimeout(() => {
        if (this.ifshowpopover) {
          this.$refs.hazardref.$children[0].clickInput()
          this.$refs.hazardref.setEchoCheckDataCodeList(this.harzardsList)
        }
      }, 100)
    },
    TimeoutClear() {
      if (this.timeer === null) return
      clearTimeout(this.timeer)
      this.timeer = null
    },
    eventConfirm() {
      this.ifshowpopover = false
      const arr = this.$refs.hazardref.getCheckDataList()
      this.badrsnList = []
      this.harzardsList = []
      this.hazardstr = arr.reduce((pre, cur, index) => {
        this.harzardsList.push(cur.badrsnCode)
        this.badrsnList.push({
          badrsnCode: cur.badrsnCode
        })
        if (index == 0) return cur.badrsnName
        return pre + ',' + cur.badrsnName
      }, '')
    },
    resetTestTypeList(i) {
      const arr = []
      this.msForm.dctContrastList1.forEach(obj => {
        if (obj.group1 && obj.group1.bhkitmId) arr.push(obj.group1.bhkitmId)
        if (obj.group2 && obj.group2.bhkitmId) arr.push(obj.group2.bhkitmId)
        if (obj.group3 && obj.group3.bhkitmId) arr.push(obj.group3.bhkitmId)
      })
      this.msForm.dctContrastList2.forEach(obj => {
        if (obj.group1 && obj.group1.bhkitmId) arr.push(obj.group1.bhkitmId)
        if (obj.group2 && obj.group2.bhkitmId) arr.push(obj.group2.bhkitmId)
        if (obj.group3 && obj.group3.bhkitmId) arr.push(obj.group3.bhkitmId)
      })
      this.testTypeList1 = this.testTypeListSource.filter(e => {
        return arr.indexOf(e.rid) == -1
      })
    },
    selectChange(i) {
      this.resetTestTypeList(i)
    },
    // 修改
    update() {
      this.layoutActionList[0].disabled = true
      this.layoutActionList[1].disabled = false
      this.layoutActionList[2].disabled = false
      this.isEdit = false
    },
    // 取消
    cancel() {
      this.isEdit = true
      this.layoutActionList[0].disabled = false
      this.layoutActionList[1].disabled = true
      this.layoutActionList[2].disabled = true
      if (this.tabmoreType == 0) {
        this.eventActive(0)
      }
      if (this.tabmoreType == 1) {
        this.eventActive(1)
      }
    },
    // 保存
    save() {
      // 对照配置
      if (this.tabmoreType == 0) {
        this.$refs.msForm.validate(val => {
          if (val) {
            const arr = [
              {
                testtype: 0,
                detailList: []
              },
              {
                testtype: 1,
                detailList: []
              }
            ]
            this.msForm.dctContrastList1.forEach(obj => {
              if (obj.group1) arr[0].detailList.push(obj.group1)
              if (obj.group2) arr[0].detailList.push(obj.group2)
              if (obj.group3) arr[0].detailList.push(obj.group3)
            })
            this.msForm.dctContrastList2.forEach(obj => {
              if (obj.group1) arr[1].detailList.push(obj.group1)
              if (obj.group2) arr[1].detailList.push(obj.group2)
              if (obj.group3) arr[1].detailList.push(obj.group3)
            })
            this.$msSystem.postJson(this.api + '/npe/saveDctContrastList-1', { dctContrastList: arr }, true, true, data => {
              if (data.type === '00') {
                this.layoutActionList[0].disabled = false
                this.layoutActionList[1].disabled = true
                this.layoutActionList[2].disabled = true
                this.isEdit = true
                this.$msSystem.message(data.mess, 'success')
              } else {
                this.$msSystem.message(data.mess, 'error')
              }
            })
          }
        })
      }
      // 听阈偏差
      if (this.tabmoreType == 1) {
        this.$refs.parameterForm.validate(val => {
          if (val) {
            const obj = JSON.parse(JSON.stringify(this.parameterForm))
            obj.parameterSpecialdctList.forEach(item => {
              if (item.minAge == '') {
                item.minAge = -1
              }
              if (item.maxAge == '') {
                item.maxAge = -1
              }
            })
            obj.badrsnList = this.badrsnList
            this.$msSystem.postJson(this.api + '/npe/addOrModifyParameterSpecialdct-1', obj, true, true, data => {
              if (data.type === '00') {
                this.layoutActionList[0].disabled = false
                this.layoutActionList[1].disabled = true
                this.layoutActionList[2].disabled = true
                this.isEdit = true
                this.$msSystem.message(data.mess, 'success')
              } else {
                this.$msSystem.message(data.mess, 'error')
              }
            })
          }
        })
      }
    },
    eventExit() {
      if (!this.isModify()) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    },
    // MsTabMore切换
    eventActive(index) {
      this.tabmoreType = index
      this.isEdit = true
      this.layoutActionList[0].disabled = false
      this.layoutActionList[1].disabled = true
      this.layoutActionList[2].disabled = true
      if (this.ifOut) {
        // 外出体检禁用 新增、修改、取消、保存、删除按钮
        Tools.disabledLayoutActionBtn(this.layoutActionList)
      }
      this.testTypeList1 = JSON.parse(JSON.stringify(this.testTypeListSource))
      // this.testTypeList2 = JSON.parse(JSON.stringify(this.testTypeListSource))
      // 对照配置
      if (index == 0) {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.get(
          this.api + '/npe/getDctContrastList-1',
          {},
          true,
          true,
          data => {
            if (data.type === '00') {
              this.$store.commit('ROUTER_LOADING', false)

              data.dctContrastList &&
                data.dctContrastList.forEach(obj => {
                  // 气导
                  if (obj.testtype == 0) {
                    this.msForm.dctContrastList1 = obj.groupDetailList
                    this.$nextTick(() => {
                      this.resetTestTypeList(1)
                    })
                  }
                  // 骨导
                  if (obj.testtype == 1) {
                    this.msForm.dctContrastList2 = obj.groupDetailList
                    this.$nextTick(() => {
                      this.resetTestTypeList(2)
                    })
                  }
                })
              this.oldData = this.$msSm.md5(JSON.stringify(this.msForm))
            } else {
              this.$msSystem.message(`${data.mess}`, 'error')
            }
          },
          this.onError
        )
      }
      // 听阈偏差
      if (index == 1) {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.get(
          this.api + '/npe/getParameterSpecialdctList-1',
          {},
          true,
          true,
          data => {
            if (data.type === '00') {
              this.$store.commit('ROUTER_LOADING', false)
              this.parameterForm.ifGd = data.ifGd
              this.parameterForm.ifExchange = data.ifExchange
              this.parameterForm.ifCorrect = data.ifCorrect
              this.parameterForm.ifNegativeNum = data.ifNegativeNum
              this.parameterForm.parameterSpecialdctList = data.parameterSpecialdctList || []
              this.harzardsList = []
              this.badrsnList = []
              this.hazardstr = data.badrsnList.reduce((pre, cur, index) => {
                this.harzardsList.push(cur.badrsnCode)
                this.badrsnList.push({
                  badrsnCode: cur.badrsnCode
                })
                if (index == 0) return cur.badrsnName
                return pre + ',' + cur.badrsnName
              }, '')
              this.parameterForm.parameterSpecialdctList.forEach(obj => {
                // 最小年龄为-1,则无下限
                if (obj.minAge == -1) {
                  obj.minAge = ''
                  this.$set(obj, 'ifNoMin', true)
                } else {
                  this.$set(obj, 'ifNoMin', false)
                }
                // 最大年龄为-1,则无上限
                if (obj.maxAge == -1) {
                  obj.maxAge = ''
                  this.$set(obj, 'ifNoMax', true)
                } else {
                  this.$set(obj, 'ifNoMax', false)
                }
              })
              this.oldData = this.$msSm.md5(JSON.stringify(this.parameterForm))
            } else {
              this.$msSystem.message(`${data.mess}`, 'error')
            }
          },
          this.onError
        )
      }
    },
    isModify() {
      if (this.tabmoreType === 0) {
        return this.$msSm.md5(JSON.stringify(this.msForm)) === this.oldData
      } else {
        return this.$msSm.md5(JSON.stringify(this.parameterForm)) === this.oldData
      }
    },
    // 新增
    addFormRow() {
      this.parameterForm.parameterSpecialdctList.push({
        sex: '10010001',
        maxAge: '',
        minAge: '',
        ifNoMax: true,
        ifNoMin: true,
        devVal1: '',
        devVal2: '',
        devVal3: '',
        devVal4: '',
        devVal5: '',
        devVal6: ''
      })
    },
    // 删除
    deleteFormRow(index) {
      this.parameterForm.parameterSpecialdctList.splice(index, 1)
    },
    lowChange(scope) {
      scope.row.minAge = ''
      this.$refs.parameterForm.fields.map(i => {
        if (i.prop === `parameterSpecialdctList.${scope.$index}.minAge`) {
          i.clearValidate()
        }
      })
    },
    upChange(scope) {
      scope.row.maxAge = ''
      this.$refs.parameterForm.fields.map(i => {
        if (i.prop === `parameterSpecialdctList.${scope.$index}.maxAge`) {
          i.clearValidate()
        }
      })
    },
    validateSex(scope) {
      return (rule, value, callback) => {
        const list = this.parameterForm.parameterSpecialdctList.filter((obj, index) => {
          return index !== scope.$index
        })
        const bool = list.findIndex(obj => {
          return obj.sex == scope.row.sex && obj.minAge == scope.row.minAge && obj.maxAge == scope.row.maxAge
        })
        if (bool >= 0) {
          return callback(new Error('性别,最小年龄,最大年龄不能完全相同'))
        } else {
          return callback()
        }
      }
    },
    // 年龄下限验证
    validateMinAge(scope) {
      return (rule, value, callback) => {
        if (value && scope.row.maxAge) {
          if (+value > +scope.row.maxAge) {
            return callback(new Error('年龄下限不能大于年龄上限'))
          } else {
            this.$refs.parameterForm.fields.map(i => {
              if (i.prop === `parameterSpecialdctList.${scope.$index}.maxAge`) {
                i.clearValidate()
              }
            })
          }

          const list = this.parameterForm.parameterSpecialdctList.filter((obj, index) => {
            return index !== scope.$index
          })
          const bool = list.findIndex(obj => {
            return obj.sex == scope.row.sex && obj.minAge == scope.row.minAge && obj.maxAge == scope.row.maxAge
          })
          if (bool >= 0) {
            return callback(new Error('性别,最小年龄,最大年龄不能完全相同'))
          } else {
            this.$refs.parameterForm.fields.map(i => {
              if (i.prop === `parameterSpecialdctList.${scope.$index}.maxAge`) {
                i.clearValidate()
              }
            })
            return callback()
          }
        } else {
          this.$refs.parameterForm.fields.map(i => {
            if (i.prop === `parameterSpecialdctList.${scope.$index}.maxAge`) {
              i.clearValidate()
            }
          })
          return callback()
        }
      }
    },
    // 年龄上限验证
    validateMaxAge(scope) {
      return (rule, value, callback) => {
        if (value && scope.row.minAge) {
          if (+value < +scope.row.minAge) {
            return callback(new Error('年龄上限不能小于年龄下限'))
          } else {
            this.$refs.parameterForm.fields.map(i => {
              if (i.prop === `parameterSpecialdctList.${scope.$index}.minAge`) {
                i.clearValidate()
              }
            })
          }

          const list = this.parameterForm.parameterSpecialdctList.filter((obj, index) => {
            return index !== scope.$index
          })
          const bool = list.findIndex(obj => {
            return obj.sex == scope.row.sex && obj.minAge == scope.row.minAge && obj.maxAge == scope.row.maxAge
          })
          if (bool >= 0) {
            return callback(new Error('性别,最小年龄,最大年龄不能完全相同'))
          } else {
            this.$refs.parameterForm.fields.map(i => {
              if (i.prop === `parameterSpecialdctList.${scope.$index}.minAge`) {
                i.clearValidate()
              }
            })
            return callback()
          }
        } else {
          this.$refs.parameterForm.fields.map(i => {
            if (i.prop === `parameterSpecialdctList.${scope.$index}.minAge`) {
              i.clearValidate()
            }
          })
          return callback()
        }
      }
    },
    // devValInput(row, i) {
    //   let value = row['devVal' + i].replace(/[^\-\d]/g, '') // 只能输入-和数字
    //   value = value.replace(/\-{2,}/g, '-') // -只能保留一个
    //   value = value.replace(/(\d)\-/g, '$1') // 数字后面不能接-，不能出现类似-11-2,12-，11-23
    //   value = value.replace(/-(0+)/g, '0') // 不能出现-0,-001,-0001类似
    //   value = value.replace(/^0+(\d)/, '$1') // 第一位0开头，0后面为数字，则过滤掉，取后面的数字
    //   row['devVal' + i] = value
    // },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  }
}
</script>

<style lang="less" scoped>
// /deep/.el-table__body {
//   border-bottom: 1px solid rgba(198, 207, 222, 1) !important;
// }
/deep/.ms-table .el-table__body tr td,
/deep/.ms-table thead tr th {
  // border-bottom: 1px solid rgba(211, 220, 230, 1) !important;
}
/deep/.ms-checkbox .el-checkbox__label {
  color: #5f6369 !important;
}
/deep/.ms-table .el-table__body tr td .cell .el-form-item,
/deep/.ms-form .el-form-item .el-form-item__content,
/deep/.el-select.ms-select {
  width: 100% !important;
}
.basic-electric-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .rightleft {
    display: flex;
    align-items: center;
    height: 28px;
    font-size: 12px;
    color: rgba(20, 40, 93, 1);
    .popover-button-add {
      float: left;
      width: 16px;
      height: 16px;
      margin-right: 4px;
      content: url('../../../assets/images/basic/add.svg');
    }
    .popover-button-down {
      float: right;
      width: 12px;
      height: 6px;
      margin-top: 7px;
      margin-left: 4px;
      content: url('../../../assets/images/inspection/down.svg');
    }
  }
  .gd_style {
    display: flex;
    align-items: center;
    height: 52px;
    padding: 0 12px;
    font-size: 12px;
  }
  .mstabmore_container {
    display: flex;
    align-items: center;
    .mstabmore {
      flex: 1;
    }
    .addline {
      display: flex;
      align-items: center;
      width: 50px;
      height: 30px;
      font-size: 12px;
      line-height: 30px;
      color: #4a4a4a;
      cursor: pointer;
      background: linear-gradient(180deg, #fff, #f2f7f9) !important;
      box-shadow: 0 4px 13px -9px #c2d0df, 0 0 0 0 #c6cfde inset, 0 -1px 0 0 #c6cfde inset !important;
      .choose {
        margin-right: 4px;
        font-size: 16px;
        color: #2683eb;
      }
    }
  }
  &-parameter {
    /deep/.ms-input.el-input--suffix .el-input__inner {
      padding: 0 !important;
      text-align: center !important;
    }
  }
}
/deep/.ms-table .el-table__body tr td .cell {
  height: 30px !important;
}
</style>
