<template>
  <div class="questionnaire-content">
    <el-form class="ms-form qestionnaire-index-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
      <template v-if="msForm.subjectList && msForm.subjectList.length > 0">
        <div v-for="(item, idx) in msForm.subjectList" :key="item.rid">
          <el-form-item :key="`ifMustAnswer${item.rid}`" v-if="![3, 5, 11, 12].includes(item.subjectType) && item.ifShow" :prop="`subjectList.${idx}.fillValueList`" style="width: 100%" :rules="getRules(item)">
            <!-- 标题 -->
            <div class="qestionnaire-index-form-item-title">
              <i class="el-icon-star-on required-icon" v-if="item.ifMustAnswer"></i>
              <span>{{ item.showQuestionNum }}、</span>
              <span>{{ item.subjectName }}</span>
              <!-- subjectType string 题型必需 题型 0、标题 1、单选题 2、多选题 3、滑动题 4、填空题 5、是非题 6、日期填空题 7、整数填空题 8、数字填空题 9、下拉单选题 10、下拉多选 11、地区选择题 -->
              <ms-sign style="flex-shrink: 0;margin-top:2px;margin-left: 6px" v-if="[2, 10].includes(item.subjectType)" innerBgColor="#2683EB">多选</ms-sign>
              <!-- 单选 -->
              <template v-if="item.subjectType == 1 && item.optionSet == 1">
                <div class="radio-type">
                  <div v-for="(obj, i) in getSelectArr(item.optionList, item.rowOptionNum)" :key="i">
                    <span class="option-item" v-for="itm in obj" :key="itm.rid">
                      <el-radio
                        @change="
                          () => {
                            clearableM(item, idx)
                          }
                        "
                        :disabled="isEdit"
                        class="ms-radio qestionnaire-radio"
                        v-model="item.fillValueList"
                        :key="itm.rid"
                        :label="itm.rid"
                      >
                        {{ itm.optionText }}
                      </el-radio>

                      <template v-if="itm.ifFillBlank && [1, 2, 3].includes(itm.optionFillType) && item.fillValueList == itm.rid">
                        <el-input
                          :disabled="isEdit"
                          v-if="itm.optionFillType == 2 || itm.optionFillType == 3"
                          class="ms-input"
                          style="width: 200px !important; margin: 0 12px"
                          @blur="
                            () => {
                              getTbFillMin(itm)
                            }
                          "
                          v-model="itm.fillValue"
                          placeholder="请输入"
                          clearable
                        ></el-input>

                        <el-input :disabled="isEdit" style="width: 200px !important; margin: 0 12px" v-if="itm.optionFillType == 1" class="ms-input" v-model="itm.fillValue" placeholder="请输入" clearable></el-input>
                      </template>
                      <el-date-picker
                        :disabled="isEdit"
                        v-if="itm.ifFillBlank && [4].includes(itm.optionFillType) && item.fillValueList == itm.rid"
                        style="width: 200px !important; margin: 0 12px"
                        class="ms-date-picker"
                        popper-class="ms-date-picker-popper"
                        v-model="itm.fillValue"
                        format="yyyy-MM-dd"
                        value-format="yyyy-MM-dd"
                        type="date"
                        placement="bottom-start"
                        placeholder="选择日期"
                        clearable
                        :picker-options="{
                          disabledDate: time => {
                            return setTimeOne(time, itm)
                          }
                        }"
                      ></el-date-picker>
                    </span>
                  </div>
                </div>
              </template>
              <!-- 多选 -->
              <template v-if="item.subjectType == 2 && item.optionSet == 1">
                <el-checkbox-group style="width:100%" class="ms-checkbox-group" v-model="item.fillValueList" :disabled="isEdit">
                  <div class="radio-type ">
                    <div v-for="(obj, i) in getSelectArr(item.optionList, item.rowOptionNum)" :key="i">
                      <span class="option-item" v-for="itm in obj" :key="itm.rid">
                        <el-checkbox
                          @change="
                            v => {
                              fillValueListChange(item, itm, v)
                            }
                          "
                          class="ms-checkbox qestionnaire-checkbox"
                          :key="itm.rid"
                          :label="itm.rid"
                          :disabled="itm.disabled"
                        >
                          {{ itm.optionText }}
                        </el-checkbox>
                        <el-input
                          @blur="
                            () => {
                              getTbFillMin(itm)
                            }
                          "
                          :disabled="isEdit"
                          v-if="itm.ifFillBlank && [2, 3].includes(itm.optionFillType) && item.fillValueList.includes(itm.rid)"
                          style="width: 200px !important; margin: 0 12px"
                          class="ms-input"
                          v-model="itm.fillValue"
                          placeholder="请输入"
                          clearable
                        ></el-input>
                        <el-input :disabled="isEdit" v-if="itm.ifFillBlank && [1].includes(itm.optionFillType) && item.fillValueList.includes(itm.rid)" style="width: 200px !important; margin: 0 12px" class="ms-input" v-model="itm.fillValue" placeholder="请输入" clearable></el-input>
                        <el-date-picker
                          :picker-options="{
                            disabledDate: time => {
                              return setTimeOne(time, itm)
                            }
                          }"
                          :disabled="isEdit"
                          v-if="itm.ifFillBlank && [4].includes(itm.optionFillType) && item.fillValueList.includes(itm.rid)"
                          style="width: 200px !important; margin: 0 12px"
                          class="ms-date-picker"
                          popper-class="ms-date-picker-popper"
                          v-model="itm.fillValue"
                          align="left"
                          type="date"
                          placeholder=""
                          format="yyyy-MM-dd"
                          value-format="yyyy-MM-dd"
                        ></el-date-picker>
                      </span>
                    </div>
                  </div>
                </el-checkbox-group>
              </template>
            </div>
            <div style="padding-left: 24px">
              <!-- 单选 -->
              <template v-if="item.subjectType == 1 && (item.optionSet == 2 || item.optionSet === undefined)">
                <div v-for="(obj, i) in getSelectArr(item.optionList, item.rowOptionNum)" :key="i">
                  <span class="option-item" v-for="itm in obj" :key="itm.rid">
                    <el-radio
                      @change="
                        () => {
                          clearableM(item, idx)
                        }
                      "
                      :disabled="isEdit"
                      class="ms-radio qestionnaire-radio"
                      v-model="item.fillValueList"
                      :key="itm.rid"
                      :label="itm.rid"
                    >
                      {{ itm.optionText }}
                    </el-radio>
                    <template v-if="itm.ifFillBlank && [1, 2, 3].includes(itm.optionFillType) && item.fillValueList == itm.rid">
                      <el-input
                        :disabled="isEdit"
                        v-if="itm.optionFillType == 2 || itm.optionFillType == 3"
                        class="ms-input"
                        style="width: 200px !important; margin: 0 12px"
                        @blur="
                          () => {
                            getTbFillMin(itm)
                          }
                        "
                        v-model="itm.fillValue"
                        placeholder="请输入"
                        clearable
                      ></el-input>

                      <el-input :disabled="isEdit" style="width: 200px !important; margin: 0 12px" v-if="itm.optionFillType == 1" class="ms-input" v-model="itm.fillValue" placeholder="请输入" clearable></el-input>
                    </template>
                    <el-date-picker
                      :disabled="isEdit"
                      v-if="itm.ifFillBlank && [4].includes(itm.optionFillType) && item.fillValueList == itm.rid"
                      style="width: 200px !important; margin: 0 12px"
                      class="ms-date-picker"
                      popper-class="ms-date-picker-popper"
                      v-model="itm.fillValue"
                      format="yyyy-MM-dd"
                      value-format="yyyy-MM-dd"
                      type="date"
                      placement="bottom-start"
                      placeholder="选择日期"
                      clearable
                      :picker-options="{
                        disabledDate: time => {
                          return setTimeOne(time, itm)
                        }
                      }"
                    ></el-date-picker>
                  </span>
                </div>
              </template>
              <!-- 多选 -->
              <template v-if="item.subjectType == 2 && (item.optionSet == 2 || item.optionSet === undefined)">
                <el-checkbox-group class="ms-checkbox-group" v-model="item.fillValueList" :disabled="isEdit">
                  <div v-for="(obj, i) in getSelectArr(item.optionList, item.rowOptionNum)" :key="i">
                    <span class="option-item" v-for="itm in obj" :key="itm.rid">
                      <el-checkbox
                        @change="
                          v => {
                            fillValueListChange(item, itm, v)
                          }
                        "
                        class="ms-checkbox qestionnaire-checkbox"
                        :key="itm.rid"
                        :label="itm.rid"
                        :disabled="itm.disabled"
                      >
                        {{ itm.optionText }}
                      </el-checkbox>
                      <el-input
                        @blur="
                          () => {
                            getTbFillMin(itm)
                          }
                        "
                        :disabled="isEdit"
                        v-if="itm.ifFillBlank && [2, 3].includes(itm.optionFillType) && item.fillValueList.includes(itm.rid)"
                        style="width: 200px !important; margin: 0 12px"
                        class="ms-input"
                        v-model="itm.fillValue"
                        placeholder="请输入"
                        clearable
                      ></el-input>
                      <el-input :disabled="isEdit" v-if="itm.ifFillBlank && [1].includes(itm.optionFillType) && item.fillValueList.includes(itm.rid)" style="width: 200px !important; margin: 0 12px" class="ms-input" v-model="itm.fillValue" placeholder="请输入" clearable></el-input>
                      <el-date-picker
                        :picker-options="{
                          disabledDate: time => {
                            return setTimeOne(time, itm)
                          }
                        }"
                        :disabled="isEdit"
                        v-if="itm.ifFillBlank && [4].includes(itm.optionFillType) && item.fillValueList.includes(itm.rid)"
                        style="width: 200px !important; margin: 0 12px"
                        class="ms-date-picker"
                        popper-class="ms-date-picker-popper"
                        v-model="itm.fillValue"
                        align="left"
                        type="date"
                        placeholder=""
                        format="yyyy-MM-dd"
                        value-format="yyyy-MM-dd"
                      ></el-date-picker>
                    </span>
                  </div>
                </el-checkbox-group>
              </template>
              <!-- 填空题 -->
              <template v-if="item.subjectType == 4">
                <el-input class="ms-input ms-input-top" :disabled="isEdit" v-model="item.fillValueList" placeholder="请输入" clearable></el-input>
              </template>
              <!-- 日期填空题 -->
              <template v-if="item.subjectType == 6">
                <el-date-picker
                  v-if="item.dateType == 0"
                  class="ms-date-picker ms-input-top"
                  :picker-options="{
                    disabledDate: time => {
                      return setTime(time, item)
                    }
                  }"
                  :disabled="isEdit"
                  popper-class="ms-date-picker-popper"
                  v-model="item.fillValueList"
                  align="left"
                  type="date"
                  placeholder="请选择"
                  format="yyyy-MM-dd"
                  value-format="yyyy-MM-dd"
                ></el-date-picker>
                <el-date-picker
                  v-if="item.dateType == 1"
                  class="ms-date-picker ms-input-top"
                  :picker-options="{
                    disabledDate: time => {
                      return setTime(time, item)
                    }
                  }"
                  :disabled="isEdit"
                  popper-class="ms-date-picker-popper"
                  v-model="item.fillValueList"
                  align="left"
                  type="year"
                  placeholder="请选择"
                  format="yyyy"
                  value-format="yyyy"
                ></el-date-picker>
                <el-date-picker
                  v-if="item.dateType == 3"
                  class="ms-date-picker ms-input-top"
                  :picker-options="{
                    disabledDate: time => {
                      return setTime(time, item)
                    }
                  }"
                  :disabled="isEdit"
                  popper-class="ms-date-picker-popper"
                  v-model="item.fillValueList"
                  align="left"
                  type="month"
                  placeholder="请选择"
                  format="yyyy-MM"
                  value-format="yyyy-MM"
                ></el-date-picker>
              </template>
              <!-- 整数填空题 -->
              <template v-if="item.subjectType == 7">
                <el-input class="ms-input ms-input-top" :disabled="isEdit" v-model="item.fillValueList" placeholder="请输入" clearable></el-input>
              </template>
              <!-- 数字填空题 -->
              <template v-if="item.subjectType == 8">
                <el-input class="ms-input ms-input-top" :disabled="isEdit" v-model="item.fillValueList" placeholder="请输入" clearable></el-input>
              </template>
              <!-- 下拉单选 、多选-->
              <template v-if="item.subjectType == 9">
                <el-select
                  class="ms-select"
                  :disabled="isEdit"
                  style="width: 280px !important; margin-top: 10px"
                  popper-class="ms-select-popper"
                  v-model="item.fillValueList"
                  placeholder="请选择"
                  clearable
                  @change="
                    () => {
                      pullDown(item, item.fillValueList)
                    }
                  "
                >
                  <el-option :label="itm.optionText" :value="itm.rid" v-for="itm in item.optionList" :key="itm.rid"></el-option>
                </el-select>
                <span class="option-item" v-for="itm in item.optionList" :key="itm.rid">
                  <template v-if="itm.ifFillBlank && [1, 2, 3].includes(itm.optionFillType) && item.fillValueList == itm.rid">
                    <el-input
                      :disabled="isEdit"
                      v-if="itm.optionFillType == 2 || itm.optionFillType == 3"
                      class="ms-input"
                      style="width: 200px !important; margin: 0 12px"
                      @blur="
                        () => {
                          getTbFillMin(itm)
                        }
                      "
                      v-model="itm.fillValue"
                      placeholder="请输入"
                      clearable
                    ></el-input>

                    <el-input :disabled="isEdit" style="width: 200px !important; margin: 0 12px" v-if="itm.optionFillType == 1" class="ms-input" v-model="itm.fillValue" placeholder="请输入" clearable></el-input>
                  </template>
                  <el-date-picker
                    :disabled="isEdit"
                    v-if="itm.ifFillBlank && [4].includes(itm.optionFillType) && item.fillValueList == itm.rid"
                    style="width: 200px !important; margin: 0 12px"
                    class="ms-date-picker"
                    popper-class="ms-date-picker-popper"
                    v-model="itm.fillValue"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd"
                    type="date"
                    placement="bottom-start"
                    placeholder="选择日期"
                    clearable
                    :picker-options="{
                      disabledDate: time => {
                        return setTimeOne(time, itm)
                      }
                    }"
                  ></el-date-picker>
                </span>
              </template>
              <template v-if="item.subjectType == 10">
                <el-select
                  class="ms-select"
                  :disabled="isEdit"
                  style="width: 280px !important; margin-top: 10px"
                  popper-class="ms-select-popper"
                  v-model="item.fillValueList"
                  placeholder="请选择"
                  clearable
                  multiple
                  @change="
                    v => {
                      fillValueMutualChange(item, v)
                    }
                  "
                >
                  <el-option :label="itm.optionText" :value="itm.rid" v-for="itm in item.optionList" :key="itm.rid"></el-option>
                </el-select>
              </template>
              <!-- 地区选择 -->
              <template v-if="item.subjectType == 11">
                <ms-cascader-area :disabled="isEdit" ref="zoneCodeArea" :ifLastClick="true" zoneCode12From="000000000000" :showFullName="true" zoneTypeMax="1" zoneTypeMin="5" :clearable="true" />
              </template>
            </div>
          </el-form-item>
          <!-- 多项填空题 -->
          <template v-if="item.subjectType == 12">
            <div class="qestionnaire-index-form-multiple-fill">
              <div class="qestionnaire-index-form-multiple-fill-title">
                <i class="el-icon-star-on required-icon" v-if="item.ifMustAnswer"></i>
                <span>{{ item.showQuestionNum }}、</span>
              </div>
              <div class="qestionnaire-index-form-multiple-fill-html">
                <div v-for="(line, lineIndex) in item.multipleFill" :key="lineIndex">
                  <el-form-item v-if="line.isNewLine" style="margin-bottom: 20px;"></el-form-item>
                  <template v-else>
                    <span v-for="(segment, segIndex) in line.segments" :key="segIndex">
                      <template v-if="segment.isText">
                        <i class="el-icon-star-on required-icon" v-if="segment.ifMustAnswer"></i>
                        <span class="qestionnaire-index-form-multiple-fill-html-title">{{ segment.content }}</span>
                      </template>
                      <el-form-item v-else :prop="`subjectList.${idx}.multipleFill.${lineIndex}.segments.${segIndex}.fillVal`" :rules="getFillRules(item, segment.fillIndex)">
                        <!-- 填空题 -->
                        <el-input v-if="segment.fillType === 4" class="ms-input" v-model="segment.fillVal" clearable style="width: 280px !important" :disabled="isEdit"></el-input>
                        <!-- 日期填空题 -->
                        <el-date-picker
                          v-else-if="segment.fillType === 6"
                          class="ms-date-picker"
                          popper-class="ms-date-picker-popper"
                          v-model="segment.fillVal"
                          :picker-options="{
                            disabledDate: time => {
                              return isPickerOption(time, segment)
                            }
                          }"
                          format="yyyy-MM-dd"
                          value-format="yyyy-MM-dd"
                          type="date"
                          placement="bottom-start"
                          placeholder="选择日期"
                          clearable
                          :disabled="isEdit"
                        ></el-date-picker>
                        <!-- 整数填空题 -->
                        <el-input-number v-else-if="segment.fillType === 7" size="mini" v-model="segment.fillVal" :min="Number(item.fillRangeList[segment.fillIndex].subjectMin) || -Infinity" :max="Number(item.fillRangeList[segment.fillIndex].subjectMax) || Infinity" :step="1" step-strictly controls-position="right" style="width: 280px !important" :disabled="isEdit"></el-input-number>
                        <!-- 数字填空题 -->
                        <el-input-number v-else-if="segment.fillType === 8" size="mini" v-model="segment.fillVal" :min="Number(item.fillRangeList[segment.fillIndex].subjectMin) || -Infinity" :max="Number(item.fillRangeList[segment.fillIndex].subjectMax) || Infinity" controls-position="right" style="width: 280px !important" :disabled="isEdit"></el-input-number>
                      </el-form-item>
                    </span>
                  </template>
                </div>
              </div>
            </div>
          </template>
        </div>
      </template>
    </el-form>
  </div>
</template>

<script>
import Dayjs from 'dayjs'

export default {
  name: 'Questionnairecontent',
  components: {},
  props: {
    isEdit: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      msForm: {
        rid: '',
        questionnaireName: '',
        questionnaireDesc: '',
        remarks: '',
        backImage: '',
        bannerImage: '',
        verNum: '',
        status: '',
        subjectList: [],
        subjectSum: '',
        subjectExcludeSum: '',
        answerSheet: {},
        sourceFormData: ''
      },
      rules: {
        ifMustAnswer: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择')
            },
            trigger: ['change', 'blur']
          }
        ],
        ifMustAnswerOne: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      selectPullDown: {}
    }
  },
  watch: {
    msForm: {
      handler(v) {
        if (this.sourceFormData !== this.$msSm.md5(JSON.stringify(v))) {
          this.$emit('setModify', true)
        }
        this.$nextTick(() => {
          this.$msSystem.formErrorDiv(this, document.querySelector(`.qestionnaire-index-form`))
        })
      },
      deep: true
    }
  },
  methods: {
    // 判断时间是否在选项范围内
    isPickerOption(time, rowItem) {
      time.setHours(0, 0, 0, 0)
      const min = rowItem && rowItem.subjectMin
      const max = rowItem && rowItem.subjectMax
      if (min && max) {
        return time.getTime() < new Date(Dayjs(min).format('YYYY/MM/DD')).getTime() || time.getTime() > new Date(Dayjs(max).format('YYYY/MM/DD')).getTime()
      }
      if (min) {
        return time.getTime() < new Date(Dayjs(min).format('YYYY/MM/DD')).getTime()
      }
      if (max) {
        return time.getTime() > new Date(Dayjs(max).format('YYYY/MM/DD')).getTime()
      }
      return false
    },
    getFillRules(formItem, fillIndex) {
      const item = formItem.fillRangeList[fillIndex]
      if (!item.ifMustAnswer) return []
      return [{ required: true, message: '此项为必填项', trigger: 'blur' }]
    },
    getSelectArr(optionList, num = 5) {
      let index = 0
      const newArray = []
      while (index < optionList.length) {
        newArray.push(optionList.slice(index, (index += num)))
      }
      return newArray
    },
    pullDown(item, fillValueList) {
      if (fillValueList == '') {
        this.selectPullDown = {}
      } else {
        this.selectPullDown = item.optionList.find(i => i.rid == fillValueList)
      }
      this.getFilterTopic(item)
    },
    setTime(time, item) {
      time.setHours(0, 0, 0, 0)
      if (item.fillRangeList && item.fillRangeList.length > 0) {
        const min = new Date(item.fillRangeList[0].subjectMin).getTime()
        const max = new Date(item.fillRangeList[0].subjectMax).getTime()
        return time.getTime() < min - 8.64e7 || time.getTime() >= max
      } else {
        return false
      }
    },
    //选项中得时间限制
    setTimeOne(time, item) {
      time.setHours(0, 0, 0, 0)
      const min = new Date(item.fillMinValue).getTime()
      const max = new Date(item.fillMaxValue).getTime()
      return time.getTime() < min - 8.64e7 || time.getTime() >= max
    },
    clearableM(item, idx) {
      if (item.subjectType == 1 && item.fillValueList !== '') {
        this.$nextTick(() => {
          this.$refs.msForm.clearValidate([`subjectList.${idx}.fillValueList`])
        })
      }
      this.getFilterTopic(item)
    },

    //前置题目
    getFilterTopic(item) {
      if (item.relySubjectIdList == undefined || (item.relySubjectIdList && item.relySubjectIdList.length == 0)) return
      if (item.subjectType == 1 || item.subjectType == 9) {
        const relySubjectList = item.optionList.find(it => it.rid == item.fillValueList)?.relySubjectList || []
        const offSubjectList = item.relySubjectIdList.filter(it => !relySubjectList.includes(it))
        this.offShowSubject(offSubjectList)
        if (relySubjectList.length > 0) {
          this.msForm.subjectList.forEach(it => {
            if (relySubjectList.includes(it.rid)) {
              if (!it.ifShow) {
                it.ifShow = true
              }
            }
          })
        }
      }
      if (item.subjectType == 2 || item.subjectType == 10) {
        if (item.fillValueList.length == 0) {
          return this.offShowSubject(item.relySubjectIdList)
        } else {
          const arr = []
          item.fillValueList.forEach(it => {
            const arrOne = item.optionList.find(item => item.rid == it)?.relySubjectList || []
            if (arrOne.length > 0) {
              arr.push(...arrOne)
            }
          })
          const selectSubjectList = item.relySubjectIdList.filter(it => arr.includes(it)) || []
          this.msForm.subjectList.forEach(it => {
            if (selectSubjectList.includes(it.rid)) {
              if (!it.ifShow) {
                it.ifShow = true
              }
            }
          })
          const offSubjectList = item.relySubjectIdList.filter(it => !arr.includes(it)) || []
          this.offShowSubject(offSubjectList)
        }
      }
    },
    offShowSubject(list) {
      this.msForm.subjectList.forEach(it => {
        if (list.includes(it.rid)) {
          it.ifShow = false
        }
      })
      list.forEach(it => {
        const arr = this.msForm.subjectList.find(i => i.rid == it)?.relySubjectIdList || []
        if (arr.length > 0) {
          this.offShowSubject(arr)
        }
      })
    },

    fillValueListChange(item, itm, v) {
      const optionMutexList = itm.optionMutexList || []
      item.fillValueList = item.fillValueList.filter(it => !optionMutexList.includes(it))
      this.getFilterTopic(item)
    },
    fillValueMutualChange(item, v) {
      this.getFilterTopic(item)
      if (v.length == 0) return
      const obj = v[v.length - 1]
      const optionObj = item.optionList.find(it => it.rid == obj)
      if (optionObj.optionMutexList.length > 0) {
        item.fillValueList = item.fillValueList.filter(i => !optionObj.optionMutexList.includes(i))
      }
    },
    getRules(item) {
      if (item.ifMustAnswer) {
        if ([1, 2, 6, 9, 10].includes(item.subjectType)) {
          return this.rules.ifMustAnswer
        } else if ([7, 8].includes(item.subjectType)) {
          const obj1 = {
            required: true,
            validator: (rule, value, callback) => {
              if (!item.fillValueList) {
                return this.$msValidate.message(rule, value, callback, '请输入')
              }
              if (!/^\d+/.test(item.fillValueList)) {
                return callback(new Error('请输入数字'))
              }
              const fillRangeList = item.fillRangeList[0] || {}
              if (fillRangeList.subjectMin && Number(item.fillValueList) < Number(fillRangeList.subjectMin)) {
                return callback(new Error(`输入值不能小于${fillRangeList.subjectMin}`))
              }
              if (fillRangeList.subjectMax && Number(item.fillValueList) > Number(fillRangeList.subjectMax)) {
                return callback(new Error(`输入值不能大于${fillRangeList.subjectMax}`))
              }
              callback()
            },
            trigger: ['change', 'blur']
          }
          const obj2 = {
            required: true,
            validator: (rule, value, callback) => {
              if (!item.fillValueList) {
                return this.$msValidate.message(rule, value, callback, '请输入')
              }
              if (!/^-?\d+$/.test(item.fillValueList)) {
                return callback(new Error('请输入整数'))
              }
              const fillRangeList = item.fillRangeList[0] || {}
              if (fillRangeList.subjectMin && Number(item.fillValueList) < Number(fillRangeList.subjectMin)) {
                return callback(new Error(`输入值不能小于${fillRangeList.subjectMin}`))
              }
              if (fillRangeList.subjectMax && Number(item.fillValueList) > Number(fillRangeList.subjectMax)) {
                return callback(new Error(`输入值不能大于${fillRangeList.subjectMax}`))
              }
              callback()
            },
            trigger: ['change', 'blur']
          }
          if (item.subjectType == 7) {
            return [obj2]
          } else {
            return [obj1]
          }
        } else {
          return this.rules.ifMustAnswerOne
        }
      } else {
        return [{ required: false }]
      }
    },
    setShow(formData) {
      this.msForm = formData

      this.sourceFormData = this.$msSm.md5(JSON.stringify(this.msForm))
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    getTbFillMin(item) {
      if (!/^\d+/.test(item.fillValue)) {
        item.fillValue = ''
        return ''
      }
      if (item.optionFillType == 2) {
        if (!/^-?\d+$/.test(item.fillValue)) {
          item.fillValue = ''
          return ''
        }
      }

      if (item.fillMaxValue && Number(item.fillMaxValue) < Number(item.fillValue)) {
        item.fillValue = ''
      }
      if (item.fillMinValue && Number(item.fillMinValue) > Number(item.fillValue)) {
        item.fillValue = ''
      }
      return item.fillValue
    },
    getPicker(item) {
      const valueDate = new Date(item.fillValue)
      if (item.fillMaxValue !== '') {
        if (valueDate > new Date(item.fillMaxValue)) {
          item.fillValue = ''
        }
      }
      if (item.fillMinValue !== '') {
        if (valueDate < new Date(item.fillMinValue)) {
          item.fillValue = ''
        }
      }
      return item.fillValue
    },
    saveForm() {
      return new Promise((resolve, reject) => {
        this.$refs.msForm.validate(val => {
          if (val) {
            resolve(true)
          } else {
            reject(false)
          }
        })
      })
    }
  }
}
</script>

<style lang="less" scoped>
.questionnaire-content {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  /deep/ .qestionnaire-index-form {
    box-sizing: border-box;
    flex: 1;
    width: 100%;
    padding: 20px 40px 30px;
    overflow-y: auto;
    &-title {
      margin: 20px auto;
      font-size: 16px;
      font-weight: 700;
      line-height: 16px;
      color: #1f2d3d;
      text-align: center;
    }
    &-item-title {
      position: relative;
      display: flex;
      width: 100%;
      margin: 6px auto;
      // max-width: 50%;
      font-size: 14px;
      font-weight: 600;
      line-height: 20px;
      color: #1f2d3d;
      text-align: left;
      > span {
        flex-shrink: 0;
      }
      .required-icon {
        position: absolute;
        top: 5px;
        left: -10px;
        font-size: 9px;
        color: #f56c6c;
      }
      .radio-type {
        display: flex;
        flex: 1;
        flex-direction: column;
        margin-top: -3px;
        margin-left: 20px;
      }
    }
    &-multiple-fill {
      display: flex;
      &-title {
        position: relative;
        display: flex;
        font-size: 14px;
        font-weight: 600;
        line-height: 20px;
        color: #1f2d3d;
        text-align: left;
        > span {
          flex-shrink: 0;
        }
        .required-icon {
          position: absolute;
          top: 5px;
          left: -10px;
          font-size: 9px;
          color: #f56c6c;
        }
        .radio-type {
          display: flex;
          flex: 1;
          flex-direction: column;
          margin-top: -3px;
          margin-left: 20px;
        }
      }
      &-html {
        &-title {
          font-size: 14px;
          font-weight: 600;
          line-height: 20px;
          color: #1f2d3d;
          text-align: left;
        }
        .required-icon {
          margin-left: 5px;
          font-size: 9px;
          color: #f56c6c;
        }
      }
    }
    .el-form-item__error {
      margin-left: 24px !important;
    }
  }
}
.ms-sign {
  line-height: 16px !important;
}
.ms-input-top {
  width: 280px !important;
  margin-top: 10px;
}
.qestionnaire-radio {
  max-width: calc(100% - 230px);
  height: 32px !important;
  /deep/.el-radio__label {
    white-space: wrap !important;
  }
}
.option-item {
  margin-right: 20px;
}
.qestionnaire-radio + .qestionnaire-radio {
  margin-left: 0 !important;
}
.qestionnaire-checkbox {
  max-width: calc(100% - 230px);
  height: 32px !important;
}
.qestionnaire-checkbox + .qestionnaire-checkbox {
  margin-left: 0 !important;
}
</style>
