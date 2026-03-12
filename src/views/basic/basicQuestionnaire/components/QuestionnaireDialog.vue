<template>
  <div class="questionnaire-dialog">
    <!-- subjectType string 题型必需 题型 0、标题 1、单选题 2、多选题 3、滑动题 4、填空题 5、是非题 6、日期填空题 7、整数填空题 8、数字填空题 9、下拉单选题 10、下拉多选 11、地区选择题、12、多项填空题 -->
    <el-dialog custom-class="ms-dialog standard-dialog" title="题目维护" top="5vh" :visible.sync="visibleDialog" :close-on-click-modal="false" @closed="close" @open="open" v-el-drag>
      <div class="content">
        <el-form class="ms-form topic-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" submit.native.prevent>
          <div>
            <el-form-item label="题目序号" label-width="70px" prop="num">
              <el-input style="width:160px !important;" maxlength="10" class="ms-input" @input="$msValidate.number($data['msForm'], 'num', -1, 0, 0, 2147483647)" v-model="msForm.num" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="显示题号" label-width="70px" prop="showQuestionNum">
              <el-input style="width:160px !important;" maxlength="20" class="ms-input" v-model="msForm.showQuestionNum" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item label="题目类型" label-width="70px" prop="subjectType">
              <el-select :disabled="getIsDelete" style="width:256px !important" class="ms-select" popper-class="ms-select-popper" v-model="msForm.subjectType" placeholder="请选择" filterable clearable @change="changeSubjectType">
                <el-option v-for="item in subjectList" :key="item.value" :label="item.label" :value="item.value"></el-option>
              </el-select>
            </el-form-item>
            <template v-if="msForm.subjectType == 6">
              <el-form-item label="日期类型" label-width="70px" prop="dateType">
                <el-select style="width:256px !important" class="ms-select" popper-class="ms-select-popper" v-model="msForm.dateType" placeholder="请选择" filterable clearable @change="dateTypeChange">
                  <el-option v-for="it in dateTypeList" :key="it.value" :label="it.label" :value="it.value"></el-option>
                </el-select>
              </el-form-item>
            </template>
            <template v-if="msForm.subjectType == 1 || msForm.subjectType == 2">
              <el-form-item label="" label-width="20px" prop="optionSet">
                <el-radio-group v-model="msForm.optionSet">
                  <el-radio class="ms-radio" :label="1">紧跟题目</el-radio>
                  <el-radio class="ms-radio" :label="2">换行显示</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="每行选项数量" label-width="100px" prop="rowOptionNum">
                <el-input style="width:65px !important;" class="ms-input" v-model="msForm.rowOptionNum" @input="$msValidate.number($data['msForm'], 'rowOptionNum', -1, 0, 1, 99)" placeholder="请输入" clearable></el-input>
              </el-form-item>
            </template>
          </div>
          <div v-if="msForm.subjectType !== 12">
            <el-form-item label="题目名称" label-width="70px" prop="subjectName">
              <el-input style="width:716px !important;" maxlength="200" class="ms-input" v-model="msForm.subjectName" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </div>
          <div v-if="msForm.subjectType !== 0 && msForm.subjectType !== ''">
            <el-form-item key="upTdSubjectCode" label="上级标题项" label-width="75px" prop="upTdSubjectCode">
              <el-select style="width:516px !important" class="ms-select" popper-class="ms-select-popper" v-model="msForm.upTdSubjectCode" placeholder="请选择" filterable clearable>
                <el-option v-for="item in upSubjectList" :key="item.subjectCode" :label="item.subjectName" :value="item.subjectCode"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="" label-width="50px">
              <el-checkbox class="ms-checkbox" v-model="msForm.ifMustAnswer">必答题目</el-checkbox>
            </el-form-item>
          </div>
          <div>
            <el-form-item label="填写提示" label-width="70px" v-if="msForm.subjectType !== 0 && msForm.subjectType !== ''">
              <el-input style="width:516px !important;" maxlength="2000" class="ms-input" v-model="msForm.fillTips" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </div>
          <div v-if="msForm.subjectType !== 0 && msForm.subjectType !== ''">
            <el-form-item label="前置选项" label-width="70px">
              <el-radio-group v-model="msForm.preCondition">
                <el-radio class="ms-radio" :label="true">有</el-radio>
                <el-radio class="ms-radio" :label="false">无</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item key="tdSubjectOptionExpObj" label="" label-width="20px" v-if="msForm.preCondition" prop="tdSubjectOptionExpObj">
              <el-select style="width:297px !important" class="ms-select" popper-class="ms-select-popper" v-model="msForm.tdSubjectOptionExpObj" placeholder="请选择" filterable clearable @change="preConditionListChange">
                <el-option v-for="item in preConditionList" :key="item.rid" :label="item.subjectName" :value="item.rid"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item key="relyOptionIdList" label="" label-width="20px" v-if="msForm.preCondition" prop="relyOptionIdList">
              <el-select style="width:256px !important" class="ms-select" popper-class="ms-select-popper" multiple v-model="msForm.relyOptionIdList" placeholder="请选择" filterable clearable>
                <el-option v-for="item in preConditionOptionList" :key="item.rid" :label="item.optionText" :value="item.rid"></el-option>
              </el-select>
            </el-form-item>
          </div>
          <div v-if="msForm.subjectType == 6">
            <el-form-item label="选择范围" label-width="70px">
              <ms-date-range v-if="msForm.dateType == 0" :limitDateNow="false" ref="dateRange" @eventDateChange="eventDateChange"></ms-date-range>
              <DateTime v-if="msForm.dateType == 1" :limitDateNow="false" type="year" ref="dateRange" @eventDateChange="eventDateChange"></DateTime>
              <DateTime v-if="msForm.dateType == 3" :limitDateNow="false" type="month" ref="dateRange" @eventDateChange="eventDateChange"></DateTime>
            </el-form-item>
            <el-form-item label="" label-width="20px">
              <el-checkbox :key="5" class="ms-checkbox" v-model="msForm.defaultValue" @change="defaultValueChange">默认值</el-checkbox>
            </el-form-item>
            <el-form-item key="dateDefaultValue" v-if="msForm.defaultValue" label="" label-width="20px" prop="tdSubjectFillRangeExp.defaultValue" :rules="rules.dateDefaultValue">
              <el-date-picker v-if="msForm.dateType == 0" ref="datePicker" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.tdSubjectFillRangeExp.defaultValue" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
              <el-date-picker v-if="msForm.dateType == 1" ref="datePicker" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.tdSubjectFillRangeExp.defaultValue" format="yyyy" value-format="yyyy" type="year" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
              <el-date-picker v-if="msForm.dateType == 3" ref="datePicker" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.tdSubjectFillRangeExp.defaultValue" format="yyyy-MM" value-format="yyyy-MM" type="month" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
            </el-form-item>
          </div>
          <div v-if="[7, 8].includes(msForm.subjectType)">
            <el-form-item label="选择范围" label-width="70px">
              <el-input class="ms-input" @blur="getSubjectMin()" style="width:90px !important;" v-model="msForm.tdSubjectFillRangeExp.subjectMin" placeholder="请输入" clearable></el-input>
              <div class="ms-date-range-line"></div>
              <el-input class="ms-input" @blur="getSubjectMax()" style="width:90px !important;" v-model="msForm.tdSubjectFillRangeExp.subjectMax" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item key="defaultValue" label="" label-width="20px">
              <el-checkbox class="ms-checkbox" v-model="msForm.defaultValue" @change="defaultValueChange">默认值</el-checkbox>
            </el-form-item>
            <el-form-item key="numDefaultValue" v-if="msForm.defaultValue" label="" label-width="20px" prop="tdSubjectFillRangeExp.defaultValue" :rules="msForm.defaultValue ? rules.numDefaultValue : [{}]">
              <el-input
                style="width:90px !important;"
                @input="
                  () => {
                    msForm.subjectType == 7 ? $msValidate.number($data['msForm']['tdSubjectFillRangeExp'], 'defaultValue', -1, 0, 0) : $msValidate.number($data['msForm']['tdSubjectFillRangeExp'], 'defaultValue', -1)
                  }
                "
                class="ms-input"
                v-model="msForm.tdSubjectFillRangeExp.defaultValue"
                placeholder="请输入"
                clearable
              ></el-input>
            </el-form-item>
          </div>
          <div v-if="msForm.subjectType == 4">
            <el-form-item label="" label-width="20px">
              <el-checkbox class="ms-checkbox" v-model="msForm.defaultValue" @change="defaultValueChange">默认值</el-checkbox>
            </el-form-item>
            <el-form-item key="defaultValueone" label-width="20px" prop="tdSubjectFillRangeExp.defaultValue" :rules="msForm.defaultValue ? rules.defaultValue : [{}]">
              <el-input style="width:691px !important;" class="ms-input" v-model="msForm.tdSubjectFillRangeExp.defaultValue" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </div>

          <div>
            <el-form-item label="题目分值" label-width="70px" v-if="msForm.subjectType != 0">
              <el-input class="ms-input" maxlength="5" @input="$msValidate.number($data['msForm'], 'score', -1, 0, 0)" style="width:80px !important;" v-model="msForm.score" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item key="mustAnswerNum" prop="mustAnswerNum" label="至少选择" label-width="70px" v-if="msForm.subjectType == 2 || msForm.subjectType == 10">
              <el-input class="ms-input" style="width:80px !important;" @input="$msValidate.number($data['msForm'], 'mustAnswerNum', -1, 0, 1)" v-model="msForm.mustAnswerNum" placeholder="请输入" clearable></el-input>
            </el-form-item>
            <el-form-item key="answerNoMoreNum" prop="answerNoMoreNum" label="至多选择" label-width="70px" v-if="msForm.subjectType == 2 || msForm.subjectType == 10">
              <el-input class="ms-input" style="width:80px !important;" @input="$msValidate.number($data['msForm'], 'answerNoMoreNum', -1, 0, 1)" v-model="msForm.answerNoMoreNum" placeholder="请输入" clearable></el-input>
            </el-form-item>
          </div>
          <div class="edit-box" v-if="msForm.subjectType == 12">
            <div class="edit-box-one">
              <div style="margin-right:5px">
                <el-button class="ms-button ms-button-primary-28" type="primary" @click="clickInsert">插入填空符</el-button>
                <el-form-item class="fill-type-name" prop="subjectName" label="" label-width="">
                  <div ref="meditRef" class="edit" contenteditable="true" @blur="blurEdit" @input="meditDivChange"></div>
                  <textarea style="display:none;" v-model="msForm.subjectName"></textarea>
                </el-form-item>
              </div>
              <div>
                <el-button class="ms-button ms-button-primary-28" type="primary" @click="clickPreview">预览</el-button>
                <div ref="previewRef" class="edit-preview"></div>
              </div>
            </div>
            <div class="edit-box-two">
              <el-table ref="tableRef" class="ms-table fill-table" :data="msForm.fillRangeList" style="width: 100%;margin-top:5px" row-key="num" border stripe>
                <template slot="empty">
                  <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
                </template>
                <el-table-column type="index" label="序号" width="60" align="center" header-align="center"></el-table-column>
                <el-table-column v-for="(header, index) in tableHeaderData" :key="tableKey + index" :index="index" :label="header.label" :width="header.width" :min-width="header.minWidth" :header-align="header.headerAlign" :align="header.align" :resizable="header.resizable">
                  <template slot-scope="scope">
                    <template v-if="header.prop == 'fillType'">
                      <el-form-item key="fillRangeListType" label-width="20px" :prop="`fillRangeList.${scope.$index}.fillType`" :rules="rules.upTdSubjectCode">
                        <el-select
                          style="width:100% !important"
                          class="ms-select"
                          popper-class="ms-select-popper"
                          v-model="scope.row.fillType"
                          placeholder="请选择"
                          filterable
                          clearable
                          @change="
                            () => {
                              fillTypeChange(scope.$index)
                            }
                          "
                        >
                          <el-option v-for="item in fillRangeList" :key="item.value" :label="item.label" :value="item.value"></el-option>
                        </el-select>
                      </el-form-item>
                    </template>
                    <template v-else-if="header.prop == 'ifMustAnswer'">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifMustAnswer"></el-checkbox>
                    </template>
                    <template v-else-if="header.prop == 'fanwei'">
                      <template v-if="scope.row.fillType == 7 || scope.row.fillType == 8">
                        <el-input
                          class="ms-input"
                          @blur="
                            () => {
                              getFillTypeMin(scope.$index)
                            }
                          "
                          style="width:90px !important;"
                          v-model="scope.row.subjectMin"
                          placeholder="请输入"
                          clearable
                        ></el-input>
                        <div class="ms-date-range-line"></div>
                        <el-input
                          class="ms-input"
                          @blur="
                            () => {
                              getFillTypeMax(scope.$index)
                            }
                          "
                          style="width:90px !important;"
                          v-model="scope.row.subjectMax"
                          placeholder="请输入"
                          clearable
                        ></el-input>
                      </template>
                      <template v-if="scope.row.fillType == 6">
                        <ms-date-range
                          :limitDateNow="false"
                          :ref="`fillPicker${scope.$index}`"
                          @eventDateChange="
                            () => {
                              fillPickerChange(scope.$index)
                            }
                          "
                        ></ms-date-range>
                      </template>
                    </template>
                    <template v-else-if="header.prop == 'defaultValue'">
                      <div style="display:flex;">
                        <el-checkbox style="margin-right:5px !important" class="ms-checkbox" v-model="scope.row.isDefaultValue"></el-checkbox>
                        <template v-if="scope.row.fillType == 4">
                          <el-form-item style="flex:1 !important" key="fillRangeListDefaultValue" label-width="20px" :prop="`fillRangeList.${scope.$index}.defaultValue`" :rules="scope.row.isDefaultValue ? rules.defaultValue : [{}]">
                            <el-input style="width:100% !important" class="ms-input" v-model="scope.row.defaultValue" placeholder="请输入" clearable></el-input>
                          </el-form-item>
                        </template>
                        <template v-if="scope.row.fillType == 7 || scope.row.fillType == 8">
                          <el-form-item key="fillRangeListNumDefaultValue" label-width="20px" :prop="`fillRangeList.${scope.$index}.defaultValue`" :rules="scope.row.isDefaultValue ? rules.defaultValue : [{}]">
                            <el-input
                              style="flex:1 !important;"
                              class="ms-input"
                              @blur="
                                () => {
                                  setFromNum(scope.$index)
                                }
                              "
                              v-model="scope.row.defaultValue"
                              placeholder="请输入"
                              clearable
                            ></el-input>
                          </el-form-item>
                        </template>
                        <template v-if="scope.row.fillType == 6">
                          <el-form-item key="fillRangeListTimeDefaultValue" label-width="20px" :prop="`fillRangeList.${scope.$index}.defaultValue`" :rules="scope.row.isDefaultValue ? rules.defaultValue : [{}]">
                            <el-date-picker
                              ref="datePicker"
                              :picker-options="{
                                disabledDate: time => {
                                  return isPickerOption(time, scope.$index)
                                }
                              }"
                              class="ms-date-picker"
                              popper-class="ms-date-picker-popper"
                              v-model="scope.row.defaultValue"
                              format="yyyy-MM-dd"
                              value-format="yyyy-MM-dd"
                              type="date"
                              placement="bottom-start"
                              placeholder="选择日期"
                              clearable
                            ></el-date-picker>
                          </el-form-item>
                        </template>
                      </div>
                    </template>
                    <template v-else-if="header.prop == 'score'">
                      <el-input class="ms-input" maxlength="5" @input="$msValidate.number($data['msForm']['fillRangeList'][scope.$index], 'score', -1, 0, 0)" style="width:100% !important;" v-model="scope.row.score" placeholder="请输入" clearable></el-input>
                    </template>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-form>
        <el-form v-if="msForm.subjectType !== 12" class="ms-form option-form" key="optionObject" ref="optionObject" :model="optionObject" :rules="optionObjectRules" label-position="right" submit.native.prevent>
          <template v-if="[1, 2, 9, 10].includes(msForm.subjectType)">
            <ms-subtitle title="选项维护"></ms-subtitle>
            <div style="margin-top:12px">
              <el-form-item label="选项名称" label-width="70px">
                <el-input style="width:547px !important;" class="ms-input" v-model="queryName" placeholder="请输入" clearable @input="eventOptionSearch"></el-input>
                <el-button class="ms-button ms-button-secondary-28" style="margin-left:20px">查询</el-button>
                <el-button v-if="[1, 2].includes(msForm.subjectType)" class="ms-button ms-button-primary-28" type="primary" :disabled="queryName ? true : false" @click="eventAddOption">新增</el-button>
              </el-form-item>
            </div>
            <div v-if="[9, 10].includes(msForm.subjectType)">
              <el-form-item label="选项来源" label-width="70px">
                <el-select style="width:274px !important" class="ms-select" popper-class="ms-select-popper" v-model="selectOptionValue" placeholder="请选择" filterable clearable @change="selectOptionChange">
                  <el-option v-for="item in selectOptionSource" :key="item.value" :label="item.label" :value="item.value"></el-option>
                </el-select>
                <el-select style="width:274px !important;" class="ms-select" popper-class="ms-select-popper" v-model="selectOptionValueOne" placeholder="请选择" filterable clearable>
                  <el-option v-for="item in selectOptionSourceOne" :key="item.codeTypeCode" :label="item.codeTypeName" :value="item.codeTypeCode"></el-option>
                </el-select>
                <el-button class="ms-button ms-button-primary-28" style="margin-left:20px" type="primary" @click="eventCreatOption">生成选项</el-button>
              </el-form-item>
            </div>
            <div class="ms-divider"></div>
            <div>
              <el-form-item label="序号" label-width="70px" prop="num">
                <el-input style="width:160px !important;" maxlength="5" class="ms-input" @input="$msValidate.number($data['optionObject'], 'num', -1, 0, 0)" v-model="optionObject.num" placeholder="请输入" clearable></el-input>
              </el-form-item>
              <el-form-item label="选项值" key="optionValue" v-if="!optionObject.ifImg" label-width="70px">
                <el-input style="width:160px !important;" maxlength="100" class="ms-input" v-model="optionObject.optionValue" placeholder="请输入" clearable></el-input>
              </el-form-item>
              <el-form-item label="选项文字" label-width="70px" prop="optionText">
                <el-input style="width:256px !important; " maxlength="500" class="ms-input" v-model="optionObject.optionText" placeholder="请输入" clearable></el-input>
              </el-form-item>
            </div>
            <div>
              <el-form-item label="选项说明" label-width="70px">
                <el-input style="width:716px !important;" maxlength="500" class="ms-input" v-model="optionObject.explainText" placeholder="请输入" clearable></el-input>
              </el-form-item>
            </div>
            <div>
              <el-form-item label="选项分值" label-width="70px">
                <el-input style="width:80px !important;" maxlength="5" @input="$msValidate.number($data['optionObject'], 'score', -1, 0, 0)" class="ms-input" v-model="optionObject.score" placeholder="请输入" clearable></el-input>
              </el-form-item>
              <el-form-item label="" label-width="30px">
                <el-checkbox class="ms-checkbox" v-model="optionObject.ifTrue">是否正确答案</el-checkbox>
              </el-form-item>
              <el-form-item label="是否图片项" label-width="100px">
                <el-radio-group v-model="optionObject.ifImg" @change="ifImgChange">
                  <el-radio class="ms-radio" :label="true">有</el-radio>
                  <el-radio class="ms-radio" :label="false">无</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item v-if="optionObject.ifImg" label-width="70px" key="optionValueOne" label="图片" style="margin-left:16px" prop="optionValue">
                <div style="display:flex">
                  <ms-upload ref="uploadRef" @fileUrl="fileUrl" @success="success" @error="fileError" accept=".png,.jpg,.jpeg" :multiple="true" :limit="1">
                    <el-button class="ms-button ms-button-text-icon-28">
                      <i class="iconfont icon_op-Upload-F"></i>
                      <span style="color:rgba(0,0,0)">上传</span>
                    </el-button>
                  </ms-upload>
                  <template v-if="fileList.length > 0">
                    <div class="file-box" @mouseenter="enter" @mouseleave="leave" v-for="(item, index) in fileList" :key="item.fileName">
                      <div class="file-name">
                        {{ item.fileName }}
                      </div>
                      <i class="el-icon-error" v-show="iconShow" @click="clearDataByIcon(index)" />
                    </div>
                  </template>
                </div>
              </el-form-item>
            </div>
            <div>
              <el-form-item label="是否需要填空" label-width="80px">
                <el-radio-group v-model="optionObject.ifFillBlank" @change="ifFillBlankChane">
                  <el-radio class="ms-radio" :label="true">有</el-radio>
                  <el-radio class="ms-radio" :label="false">无</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item key="optionFillType" label="" label-width="20px" v-if="optionObject.ifFillBlank" prop="optionFillType">
                <el-select style="width:120px !important" class="ms-select" popper-class="ms-select-popper" v-model="optionObject.optionFillType" placeholder="请选择" filterable clearable @change="optionFillTypeChange">
                  <el-option v-for="item in optionFillTypeList" :key="item.value" :label="item.label" :value="item.value"></el-option>
                </el-select>
              </el-form-item>

              <el-form-item key="optionObjectdatePicker" label="范围" label-width="40px" v-if="optionObject.ifFillBlank && optionObject.optionFillType == 4">
                <ms-date-range :limitDateNow="false" ref="optionObjectdatePicker" @eventDateChange="optionObjectDatePickerChange"></ms-date-range>
              </el-form-item>

              <el-form-item label="范围" label-width="40px" v-if="optionObject.ifFillBlank && (optionObject.optionFillType == 2 || optionObject.optionFillType == 3)">
                <el-input class="ms-input" @blur="getTbFillMin()" style="width:90px !important;" v-model="optionObject.tdOptionFillRangeExp.fillMinValue" placeholder="请输入" clearable></el-input>
                <div class="ms-date-range-line"></div>
                <el-input class="ms-input" @blur="getTbFillMax()" style="width:90px !important;" v-model="optionObject.tdOptionFillRangeExp.fillMaxValue" placeholder="请输入" clearable></el-input>
              </el-form-item>

              <el-form-item label="默认值" key="optionObjectdateDefaultValue" label-width="70px" v-if="optionObject.ifFillBlank && optionObject.optionFillType == 4" prop="tdOptionFillRangeExp.defaultValue" :rules="optionObjectRules.dateDefaultValue">
                <el-date-picker class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="optionObject.tdOptionFillRangeExp.defaultValue" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
              </el-form-item>
              <el-form-item label="默认值" key="optionObjectdateDefaultValueOne" label-width="70px" v-if="optionObject.ifFillBlank && (optionObject.optionFillType == 2 || optionObject.optionFillType == 3)" prop="tdOptionFillRangeExp.defaultValue" :rules="optionObjectRules.numDefaultValue">
                <el-input
                  class="ms-input"
                  @input="
                    () => {
                      optionObject.optionFillType == 2 ? $msValidate.number($data['optionObject']['tdOptionFillRangeExp'], 'defaultValue', -1, 0, 0) : $msValidate.number($data['optionObject']['tdOptionFillRangeExp'], 'defaultValue', -1)
                    }
                  "
                  v-model="optionObject.tdOptionFillRangeExp.defaultValue"
                  placeholder="请输入"
                  clearable
                ></el-input>
              </el-form-item>
              <el-form-item label="默认值" label-width="70px" v-if="optionObject.ifFillBlank && optionObject.optionFillType == 1">
                <el-input class="ms-input" v-model="optionObject.tdOptionFillRangeExp.defaultValue" placeholder="请输入" clearable></el-input>
              </el-form-item>
            </div>
            <div v-if="[2, 10].includes(msForm.subjectType)">
              <el-form-item label="是否互斥" label-width="80px">
                <el-radio-group v-model="optionObject.ifMutex">
                  <el-radio class="ms-radio" :label="true">有</el-radio>
                  <el-radio class="ms-radio" :label="false">无</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item key="ifMutex" label="" label-width="20px" v-if="optionObject.ifMutex && msForm.subjectType == 10" prop="ifMutex">
                <el-select style="width:610px !important" class="ms-select" popper-class="ms-select-popper" v-model="optionObject.mutexNameList" placeholder="请选择" multiple filterable remote clearable :remote-method="filterMethod" reserve-keyword>
                  <el-option v-for="(it, idx) in tdSubjectOptionExpList" :key="idx" :label="it.optionText" :value="it.optionText"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item key="ifMutex" label="" label-width="20px" v-if="optionObject.ifMutex && msForm.subjectType == 2" prop="ifMutex">
                <el-select style="width:610px !important" class="ms-select" popper-class="ms-select-popper" v-model="optionObject.mutexNameList" placeholder="请选择" multiple filterable clearable>
                  <el-option v-for="(it, idx) in tdSubjectOptionExpListTwo" :key="idx" :label="it.optionText" :value="it.optionText"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <div style="flex:1;border-top:1px solid #c6cfde">
              <el-table class="ms-table" ref="msTableRef" style="width: 100%;" height="100%" key="rid" row-key="rid" :data="showTdSubjectOptionExpList" border highlight-current-row @row-click="eventOptionSelect" stripe>
                <template slot="empty">
                  <empty-index style="margin-top: 50px !important;" :type="2"></empty-index>
                </template>
                <el-table-column label="序号" width="100" prop="num" header-align="center" align="center" :resizable="false"></el-table-column>
                <el-table-column label="选项值" width="100" prop="optionValue" header-align="center" align="center" :resizable="false">
                  <template slot-scope="scope">
                    {{ scope.row.ifImg ? '' : scope.row.optionValue }}
                  </template>
                </el-table-column>
                <el-table-column label="选项文字" width="130" prop="optionText" header-align="center" align="center" :resizable="false"></el-table-column>
                <el-table-column label="说明" prop="explainText" header-align="center" align="center" :resizable="false"></el-table-column>
                <el-table-column label="是否填空" width="100" prop="ifFillBlank" header-align="center" align="center" :resizable="false">
                  <template slot-scope="scope">
                    {{ scope.row.ifFillBlank ? '是' : '否' }}
                  </template>
                </el-table-column>
                <el-table-column label="分值" prop="score" header-align="center" align="center" :resizable="false"></el-table-column>
                <el-table-column v-if="[2, 10].includes(msForm.subjectType)" label="是否互斥" prop="ifMutex" header-align="center" align="center" :resizable="false">
                  <template slot-scope="scope">
                    {{ scope.row.ifMutex ? '是' : '否' }}
                  </template>
                </el-table-column>
                <el-table-column label="是否图片项" prop="ifImg" header-align="center" align="center" :resizable="false">
                  <template slot-scope="scope">
                    {{ scope.row.ifImg ? '是' : '否' }}
                  </template>
                </el-table-column>
                <el-table-column label="是否正确项" prop="ifTrue" header-align="center" align="center" :resizable="false">
                  <template slot-scope="scope">
                    {{ scope.row.ifTrue ? '是' : '否' }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="80" header-align="center" align="center" :resizable="false">
                  <template slot-scope="scope">
                    <el-button type="text" size="mini" @click="eventDeleteOption(scope.row)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div style="text-align:center">
              <el-pagination class="ms-pagination" @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
                <span>查询到 {{ total }} 条记录</span>
              </el-pagination>
            </div>
          </template>
        </el-form>
      </div>

      <span slot="footer" class="dialog-footer">
        <div style="text-align:center">
          <el-button class="ms-button ms-button-secondary-28" @click="visibleDialog = false">取消</el-button>
          <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
        </div>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import Dayjs from 'dayjs'
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from '@/views/basic/basicQuestionnaire/js/tool.js'
import DateTime from '@/views/basic/basicQuestionnaire/components/DateTime.vue'
export default {
  name: 'QuestionnaireDialog',
  components: { DateTime },
  props: {
    selectNode: {
      require: true,
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      tableKey: this.$msSystem.uuid(),
      visibleDialog: false,
      pageDisabled: false,
      msForm: {
        rid: '',
        num: '',
        optionSet: 2,
        rowOptionNum: 5,
        showQuestionNum: '',
        subjectType: '',
        dateType: '',
        subjectName: '',
        subjectNameOther: '',
        upTdSubjectCode: '',
        ifMustAnswer: false,
        fillTips: '',
        tdSubjectOptionExpObj: '',
        relyOptionIdList: [],
        preCondition: false,
        score: '',
        mustAnswerNum: '',
        answerNoMoreNum: '',
        defaultValue: false,
        tdSubjectOptionExpList: [],
        tdSubjectFillRangeExp: {
          subjectMin: '',
          subjectMinDesc: '',
          subjectMax: '',
          subjectMaxDesc: '',
          defaultValue: ''
        },
        fillRangeList: []
      },
      copyForm: {
        dateType: '',
        upTdSubjectCode: '',
        ifMustAnswer: false,
        fillTips: '',
        tdSubjectOptionExpObj: '',
        relyOptionIdList: [],
        preCondition: false,
        score: '',
        mustAnswerNum: '',
        answerNoMoreNum: '',
        defaultValue: false,
        tdSubjectOptionExpList: [],
        tdSubjectFillRangeExp: {
          subjectMin: '',
          subjectMinDesc: '',
          subjectMax: '',
          subjectMaxDesc: '',
          defaultValue: ''
        },
        fillRangeList: []
      },

      rules: Tool.getRules(this),
      optionObjectRules: Tool.getOptionObjectRules(this),
      queryName: '',
      optionObject: {
        rid: '',
        num: '',
        optionCode: '',
        optionValue: '',
        optionText: '',
        explainText: '',
        ifImg: false,
        ifTrue: false,
        ifFillBlank: false,
        optionFillType: '',
        ifMutex: false,
        score: '',
        tdOptionFillRangeExp: {
          rid: '',
          fillMinValue: '',
          fillMaxValue: '',
          defaultValue: ''
        },
        mutexNameList: []
      },

      subjectList: CodeEnum.SUBJECT_TYPE_LIST,
      preConditionList: [],
      topicObj: {},
      upSubjectList: [],
      dateTypeList: [
        { label: '年月日', value: 0 },
        { label: '年', value: 1 },
        // { label: '年月日时分', value: 2 },
        { label: '年月', value: 3 }
      ],
      optionFillTypeList: [
        { label: '填空', value: 1 },
        { label: '日期填空', value: 4 },
        { label: '整数填空', value: 2 },
        { label: '数字填空', value: 3 }
      ],
      selectOptionSource: [{ label: '码表', value: 0 }],
      selectOptionValue: '',
      selectOptionSourceOne: '',
      fileList: [],
      iconShow: '',
      selectOptionValueOne: '',
      total: 0,
      pageSize: 10,
      currentPage: 1,
      showTdSubjectOptionExpList: [],
      tdSubjectOptionExpList: [],
      position: '',
      tableHeaderData: [
        { prop: 'fillType', label: '类型', width: '120', minWidth: '120', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'ifMustAnswer', label: '是否必填', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'fanwei', label: '范围', width: '280', minWidth: '280', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'defaultValue', label: '默认', minWidth: '100', headerAlign: 'center', align: 'center', resizable: true },
        { prop: 'score', label: '分值', width: '80', minWidth: '80', headerAlign: 'center', align: 'center', resizable: true }
      ],
      tableData: [],
      fillRangeList: [
        { value: 4, label: '填空题' },
        { value: 6, label: '日期填空题' },
        { value: 7, label: '整数填空题' },
        { value: 8, label: '数字填空题' }
      ]
    }
  },
  computed: {
    preConditionOptionList() {
      return this.preConditionList.find(it => it.rid == this.msForm.tdSubjectOptionExpObj)?.tdSubjectOptionExpList
    },
    getIsDelete() {
      if (this.topicObj?.subjectType == 0) {
        return this.topicObj?.quotation
      } else {
        return false
      }
    },
    tdSubjectOptionExpListTwo() {
      return this.msForm.tdSubjectOptionExpList.filter(it => it.rid !== this.optionObject.rid)
    }
  },
  watch: {
    optionObject: {
      handler(v) {
        this.msForm.tdSubjectOptionExpList.forEach((it, idx) => {
          if (it.rid == v.rid) {
            this.msForm.tdSubjectOptionExpList.splice(idx, 1, { ...v })
          }
        })
        this.showTdSubjectOptionExpList.forEach((it, idx) => {
          if (it.rid == v.rid) {
            this.showTdSubjectOptionExpList.splice(idx, 1, { ...v })
          }
        })

        this.$nextTick(() => {
          this.$msSystem.formErrorDiv(this, document.querySelector('.content'))
        })
      },
      deep: true
    },
    msForm: {
      handler(v) {
        this.$nextTick(() => {
          this.$msSystem.formErrorDiv(this, document.querySelector('.content'))
        })
      },
      deep: true
    }
  },
  methods: {
    dateTypeChange() {
      this.msForm.tdSubjectFillRangeExp.subjectMin = ''
      this.msForm.tdSubjectFillRangeExp.subjectMax = ''
      this.$nextTick(() => {
        this.$refs.dateRange && this.$refs.dateRange.setDate('', '')
      })
    },
    preConditionListChange(v) {
      this.msForm.relyOptionIdList = []
    },
    defaultValueChange(v) {
      if (!v) {
        this.msForm.tdSubjectFillRangeExp.defaultValue = ''
      }
    },
    filterMethod(val) {
      if (val == '') {
        this.tdSubjectOptionExpList = []
      } else {
        this.tdSubjectOptionExpList = this.msForm.tdSubjectOptionExpList.filter(it => it.optionText.indexOf(val) !== -1 && it.rid !== this.optionObject.rid)
      }
    },
    ifFillBlankChane() {
      this.optionObject.optionFillType = ''
      this.optionObject.tdOptionFillRangeExp.fillMinValue = ''
      this.optionObject.tdOptionFillRangeExp.fillMaxValue = ''
      this.optionObject.tdOptionFillRangeExp.defaultValue = ''
    },
    changeSubjectType() {
      this.total = 0
      this.pageSize = 10
      this.currentPage = 1
      this.showTdSubjectOptionExpList = []
      this.tdSubjectOptionExpList = []
      this.optionObject = {
        rid: '',
        num: '',
        optionCode: '',
        optionValue: '',
        optionText: '',
        explainText: '',
        ifImg: false,
        ifTrue: false,
        ifFillBlank: false,
        optionFillType: '',
        ifMutex: false,
        score: '',
        tdOptionFillRangeExp: {
          rid: '',
          fillMinValue: '',
          fillMaxValue: '',
          defaultValue: ''
        },
        mutexNameList: []
      }
      Object.assign(this.msForm, this.copyForm)
      this.msForm.tdSubjectFillRangeExp = {
        subjectMin: '',
        subjectMinDesc: '',
        subjectMax: '',
        subjectMaxDesc: '',
        defaultValue: ''
      }
      this.$nextTick(() => {
        this.$refs.msForm && this.$refs.msForm.clearValidate()
        this.$refs.optionObject && this.$refs.optionObject.clearValidate()
      })
    },
    eventOptionSearch() {
      this.currentPage = 1
      this.searchList = []
      this.msForm.tdSubjectOptionExpList.forEach(obj => {
        if (obj.optionText.indexOf(this.queryName) !== -1) {
          this.searchList.push(obj)
        }
      })

      this.total = this.searchList.length
      if (this.searchList.length == 0) {
        this.showTdSubjectOptionExpList = []
        // Object.assign(this.optionObject, this.$options.data.call(this).optionObject)

        return
      }
      this.showTdSubjectOptionExpList = this.searchList.slice(0, this.pageSize)
      this.$refs.msTableRef.setCurrentRow(this.showTdSubjectOptionExpList[0])
      this.eventOptionSelect(this.showTdSubjectOptionExpList[0])
    },
    currentChange(page, flage = false) {
      // if (flage) {
      this.currentPage = page
      const begin = (this.currentPage - 1) * this.pageSize
      const end = this.currentPage * this.pageSize
      let arr = []
      if (this.queryName) {
        this.msForm.tdSubjectOptionExpList.forEach(obj => {
          if (obj.optionText.indexOf(this.queryName) !== -1) {
            arr.push(obj)
          }
        })
      } else {
        arr = this.msForm.tdSubjectOptionExpList
      }
      this.showTdSubjectOptionExpList = arr.slice(begin, end)
      if (this.showTdSubjectOptionExpList.length == 0 && this.currentPage !== 1) {
        this.currentPage--
        this.currentChange(this.currentPage)
        return
      }
      this.$refs.msTableRef.setCurrentRow(this.showTdSubjectOptionExpList[0])
      this.eventOptionSelect(this.showTdSubjectOptionExpList[0])
      // } else {
      // this.$refs.optionObject.validate(val => {
      //   if (!val) {
      //     return
      //   }
      //   this.currentPage = page
      //   const begin = (this.currentPage - 1) * this.pageSize
      //   const end = this.currentPage * this.pageSize
      //   let arr = []
      //   if (this.queryName) {
      //     this.msForm.tdSubjectOptionExpList.forEach(obj => {
      //       if (obj.optionText.indexOf(this.queryName) !== -1) {
      //         arr.push(obj)
      //       }
      //     })
      //   } else {
      //     arr = this.msForm.tdSubjectOptionExpList
      //   }

      //   this.showTdSubjectOptionExpList = arr.slice(begin, end)
      //   this.$refs.msTableRef.setCurrentRow(this.showTdSubjectOptionExpList[0])
      //   this.eventOptionSelect(this.showTdSubjectOptionExpList[0])
      // })
      // }
    },
    getSubjectMin() {
      if (this.msForm.tdSubjectFillRangeExp.subjectMax && Number(this.msForm.tdSubjectFillRangeExp.subjectMin) > Number(this.msForm.tdSubjectFillRangeExp.subjectMax)) {
        this.msForm.tdSubjectFillRangeExp.subjectMin = ''
      } else {
        return this.msForm.subjectType == 7 ? this.$msValidate.number(this.msForm['tdSubjectFillRangeExp'], 'subjectMin', -1, 0, 0) : this.$msValidate.number(this.msForm['tdSubjectFillRangeExp'], 'subjectMin', -1)
      }
    },
    getSubjectMax() {
      if (this.msForm.tdSubjectFillRangeExp.subjectMin && Number(this.msForm.tdSubjectFillRangeExp.subjectMin) > Number(this.msForm.tdSubjectFillRangeExp.subjectMax)) {
        this.msForm.tdSubjectFillRangeExp.subjectMax = ''
      } else {
        return this.msForm.subjectType == 7 ? this.$msValidate.number(this.msForm['tdSubjectFillRangeExp'], 'subjectMax', -1, 0, 0) : this.$msValidate.number(this.msForm['tdSubjectFillRangeExp'], 'subjectMin', -1)
      }
    },
    getTbFillMin() {
      if (this.optionObject.tdOptionFillRangeExp.fillMaxValue && Number(this.optionObject.tdOptionFillRangeExp.fillMaxValue) < Number(this.optionObject.tdOptionFillRangeExp.fillMinValue)) {
        this.optionObject['tdOptionFillRangeExp']['fillMinValue'] = ''
      } else {
        return this.optionObject.optionFillType == 2 ? this.$msValidate.number(this.optionObject['tdOptionFillRangeExp'], 'fillMinValue', -1, 0, 0) : this.optionObject.optionFillType == 3 ? this.$msValidate.number(this.optionObject['tdOptionFillRangeExp'], 'fillMinValue', -1) : this.optionObject['tdOptionFillRangeExp']['fillMinValue']
      }
    },
    getTbFillMax() {
      if (this.optionObject.tdOptionFillRangeExp.fillMinValue && Number(this.optionObject.tdOptionFillRangeExp.fillMaxValue) < Number(this.optionObject.tdOptionFillRangeExp.fillMinValue)) {
        this.optionObject['tdOptionFillRangeExp']['fillMaxValue'] = ''
      } else {
        return this.optionObject.optionFillType == 2 ? this.$msValidate.number(this.optionObject['tdOptionFillRangeExp'], 'fillMaxValue', -1, 0, 0) : this.optionObject.optionFillType == 3 ? this.$msValidate.number(this.optionObject['tdOptionFillRangeExp'], 'fillMaxValue', -1) : this.optionObject['tdOptionFillRangeExp']['fillMaxValue']
      }
    },

    ifImgChange(v) {
      this.optionObject.optionValue = ''
      this.fileList = []
      if (v) {
        this.$nextTick(() => {
          this.$refs.uploadRef.setInitFilePathList([])
        })
      }
    },
    optionFillTypeChange() {
      this.optionObject.tdOptionFillRangeExp.fillMinValue = ''
      this.optionObject.tdOptionFillRangeExp.fillMaxValue = ''
      this.optionObject.tdOptionFillRangeExp.defaultValue = ''
    },
    eventOptionSelect(row) {
      Object.assign(this.optionObject, this.$options.data.call(this).optionObject, { ...row })
      this.$nextTick(() => {
        if (this.optionObject.optionFillType == 4) {
          this.$refs.optionObjectdatePicker.setDate(this.optionObject.tdOptionFillRangeExp.fillMinValue, this.optionObject.tdOptionFillRangeExp.fillMaxValue)
        }
        if (this.optionObject.ifImg) {
          const arr = this.optionObject.optionValue ? this.optionObject.optionValue.split('/') : []
          this.fileList = []
          if (arr.length > 0) {
            this.fileList.push({
              fileName: arr[arr.length - 1]
            })
          }
        }
        this.$refs.optionObject && this.$refs.optionObject.clearValidate()
      })
    },
    eventDeleteOption(row) {
      this.msForm.tdSubjectOptionExpList = this.msForm.tdSubjectOptionExpList.filter(it => it.rid !== row.rid)
      this.total = this.msForm.tdSubjectOptionExpList.length
      this.currentChange(this.currentPage)
    },
    eventAddOption() {
      // if (this.msForm.tdSubjectOptionExpList == 0 || !this.optionObject.rid) {
      const obj = {
        rid: '$$' + this.$msSystem.uuid(),
        num: this.msForm.tdSubjectOptionExpList.length + 1,
        optionCode: '',
        optionValue: '',
        optionText: '',
        explainText: '',
        ifImg: false,
        ifTrue: false,
        ifFillBlank: false,
        optionFillType: '',
        ifMutex: false,
        score: '',
        tdOptionFillRangeExp: {
          rid: '',
          fillMinValue: '',
          fillMaxValue: '',
          defaultValue: ''
        },
        mutexNameList: []
      }
      this.msForm.tdSubjectOptionExpList.unshift(obj)
      this.total = this.msForm.tdSubjectOptionExpList.length
      this.currentPage = 1
      this.currentChange(this.currentPage, true)
      return
      // }
      // this.$refs.optionObject.validate(val => {
      //   if (!val) return
      //   let obj = {
      //     rid: '$$' + this.$msSystem.uuid(),
      //     num: this.msForm.tdSubjectOptionExpList.length + 1,
      //     optionCode: '',
      //     optionValue: '',
      //     optionText: '',
      //     explainText: '',
      //     ifImg: false,
      //     ifTrue: false,
      //     ifFillBlank: false,
      //     optionFillType: '',
      //     ifMutex: false,
      //     score: 0,
      //     tdOptionFillRangeExp: {
      //       rid: '',
      //       fillMinValue: '',
      //       fillMaxValue: '',
      //       defaultValue: ''
      //     },
      //     mutexNameList: []
      //   }
      //   this.msForm.tdSubjectOptionExpList.unshift(obj)
      //   this.total = this.msForm.tdSubjectOptionExpList.length
      //   this.currentPage = 1
      //   this.currentChange(this.currentPage, true)
      //   this.eventOptionSelect(obj)
      // })
    },
    selectOptionChange() {
      if (this.selectOptionValue == 0) {
        this.getMaBiao()
      }
    },
    getMaBiao() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/systematic/getAllCodeTypeList-0', {}, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'success')
        this.selectOptionSourceOne = res.codeTypeList
      })
    },
    eventDateChange() {
      this.msForm.tdSubjectFillRangeExp.subjectMin = this.$refs.dateRange.getDateStart() ? this.$refs.dateRange.getDateStart() : ''
      this.msForm.tdSubjectFillRangeExp.subjectMax = this.$refs.dateRange.getDateEnd() ? this.$refs.dateRange.getDateEnd() : ''
    },
    optionObjectDatePickerChange() {
      this.optionObject.tdOptionFillRangeExp.fillMinValue = this.$refs.optionObjectdatePicker.getDateStart() ? this.$refs.optionObjectdatePicker.getDateStart() : ''
      this.optionObject.tdOptionFillRangeExp.fillMaxValue = this.$refs.optionObjectdatePicker.getDateEnd() ? this.$refs.optionObjectdatePicker.getDateEnd() : ''
    },
    eventCreatOption() {
      if (!this.selectOptionValueOne) return
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/getCodeTypeOption-1', { codeTypeCode: this.selectOptionValueOne }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'success')
        this.msForm.tdSubjectOptionExpList = res.result
        this.total = this.msForm.tdSubjectOptionExpList.length
        this.showTdSubjectOptionExpList = this.msForm.tdSubjectOptionExpList.slice(0, this.pageSize)
        this.$refs.msTableRef.setCurrentRow(this.showTdSubjectOptionExpList[0])
        this.eventOptionSelect(this.showTdSubjectOptionExpList[0])
      })
    },
    sure() {
      this.$refs.msForm.validate(val => {
        if (!val) return
        if ([1, 2, 9, 10].includes(this.msForm.subjectType)) {
          if (this.msForm.tdSubjectOptionExpList.length == 0) {
            this.$msSystem.message('至少维护一个选项', 'error')
            return
          } else {
            this.$refs.optionObject.validate(val => {
              if (val) {
                this.saveAction()
              }
            })
          }
        } else {
          this.saveAction()
        }
      })
    },
    saveAction() {
      this.$store.commit('ROUTER_LOADING', true)
      const msFormParams = JSON.parse(JSON.stringify(this.msForm))
      msFormParams.tdSubjectOptionExpList.forEach(it => {
        if (it.rid.indexOf('$$') !== -1) {
          it.rid = ''
        }
      })

      const params = {
        rid: this.selectNode?.rid,
        questionnaireType: this.$parent.msForm.questionnaireType,
        questionnaireName: this.$parent.msForm.questionnaireName,
        tdQuestionnaireExp: {
          ...this.$parent.msForm,
          rid: this.selectNode?.tdQuestionnaireExp?.rid,
          tdSubjectExp: { ...msFormParams }
        }
      }
      this.$msSystem.postJson(this.api + '/que/addOrModifyTdQuestionnaireNew-1', { ...params }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        this.$msSystem.message(data.mess, 'success')
        this.$emit('eventRefresh')
        this.visibleDialog = false
      })
    },
    setShow(obj) {
      this.visibleDialog = true
      this.currentPage = 1
      if (obj) {
        this.topicObj = obj
        this.getTopicDetail()
      } else {
        this.topicObj = {}
        this.msForm.subjectType = 0
        this.getNum()
      }
    },
    getNum() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/getTdSubjectNum-1', { questionnaireId: this.selectNode?.tdQuestionnaireExp?.rid }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        this.msForm.num = data.num
      })
    },
    getTopicDetail() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/getTdSubjectDetail-1', { rid: this.topicObj.rid }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        Object.assign(this.msForm, data.data)
        this.msForm.tdSubjectOptionExpObj = this.msForm['relyTdSubjectExpList'] ? this.msForm['relyTdSubjectExpList'][0].rid : ''
        this.msForm.upTdSubjectCode = this.msForm.subjectLevelCode && this.msForm.subjectLevelCode.indexOf('.') != -1 ? this.msForm.subjectLevelCode.split('.')[0] : ''
        this.msForm.defaultValue = false
        if (this.msForm.tdSubjectFillRangeExp.defaultValue) {
          this.msForm.defaultValue = true
        }
        if (this.msForm.subjectType == 6) {
          this.$nextTick(() => {
            this.$refs.dateRange.setDate(this.msForm.tdSubjectFillRangeExp.subjectMin, this.msForm.tdSubjectFillRangeExp.subjectMax)
          })
        }
        this.total = this.msForm.tdSubjectOptionExpList.length
        this.showTdSubjectOptionExpList = this.msForm.tdSubjectOptionExpList.slice(0, this.pageSize)
        if (this.showTdSubjectOptionExpList.length > 0) {
          this.$nextTick(() => {
            this.$refs.msTableRef.setCurrentRow(this.showTdSubjectOptionExpList[0])
            this.eventOptionSelect(this.showTdSubjectOptionExpList[0])
          })
        }

        if (this.msForm.subjectType == 12 && this.msForm.fillRangeList.length > 0) {
          this.$nextTick(() => {
            this.msForm.fillRangeList.forEach((it, idx) => {
              if (it.fillType == 6) {
                this.$refs[`fillPicker${idx}`][0].setDate(it.subjectMin, it.subjectMax)
              }
            })
          })
        }

        if (this.msForm.subjectType == 12 && this.msForm.subjectNameOther) {
          this.$nextTick(() => {
            this.$refs.meditRef.innerHTML = this.msForm.subjectNameOther
          })
        }
      })
    },
    getTdSubjectRelyItem() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/getTdSubjectRelyItem-1', { rid: this.selectNode?.tdQuestionnaireExp?.rid }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        this.preConditionList = data.data.filter(it => it.subjectName !== this.topicObj.subjectName) || []
      })
    },
    getUpTdSubject() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/que/getUpTdSubject-1', { rid: this.selectNode?.tdQuestionnaireExp?.rid }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        this.upSubjectList = data.data || []
      })
    },
    open() {
      this.getTdSubjectRelyItem()
      this.getUpTdSubject()
      this.$nextTick(() => {
        this.$refs.msForm && this.$refs.msForm.clearValidate()
      })
    },
    close() {
      this.msForm = {
        rid: '',
        num: '',
        optionSet: 2,
        rowOptionNum: 5,
        showQuestionNum: '',
        subjectType: '',
        dateType: '',
        subjectName: '',
        subjectNameOther: '',
        upTdSubjectCode: '',
        ifMustAnswer: false,
        fillTips: '',
        tdSubjectOptionExpObj: '',
        relyOptionIdList: [],
        preCondition: false,
        score: '',
        mustAnswerNum: '',
        answerNoMoreNum: '',
        defaultValue: false,
        tdSubjectOptionExpList: [],
        tdSubjectFillRangeExp: {
          subjectMin: '',
          subjectMinDesc: '',
          subjectMax: '',
          subjectMaxDesc: '',
          defaultValue: ''
        },
        fillRangeList: []
      }
      this.optionObject = {
        rid: '',
        num: '',
        optionCode: '',
        optionValue: '',
        optionText: '',
        explainText: '',
        ifImg: false,
        ifTrue: false,
        ifFillBlank: false,
        optionFillType: '',
        ifMutex: false,
        score: '',
        tdOptionFillRangeExp: {
          rid: '',
          fillMinValue: '',
          fillMaxValue: '',
          defaultValue: ''
        },
        mutexNameList: []
      }
      this.total = 0
      this.pageSize = 10
      this.currentPage = 1
      this.showTdSubjectOptionExpList = []
      this.tdSubjectOptionExpList = []
      this.selectOptionValueOne = ''
      this.selectOptionValue = ''
      this.queryName = ''
      this.position = ''
      this.$parent.isShowDialog = false
    },
    // 上传文件
    fileUrl(file) {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_10.key }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['uploadRef'].submit(uid)
        }
      })
    },
    success(filePathList) {
      this.fileList = []
      filePathList.forEach(item => {
        if (this.fileList.findIndex(it => it.fileName == item.fileName) == -1) {
          this.fileList.push(item)
          this.optionObject.optionValue = this.fileList.length > 0 ? this.fileList.map(it => it.filePath).join(',') : null
        }
      })
      this.$nextTick(() => {
        this.$refs.optionObject && this.$refs.optionObject.clearValidate('optionValue')
      })
    },
    fileError() {
      this.$refs.uploadRef.setInitFilePathList([])
    },
    // 鼠标移出
    leave() {
      this.iconShow = false
      this.$forceUpdate()
    },
    // 鼠标进入
    enter() {
      this.iconShow = true
      this.$forceUpdate()
    },
    // 点击输入框的×号，清空输入框中的内容
    clearDataByIcon(index) {
      this.fileList.splice(index, 1)
      this.$refs.uploadRef.deleteIndex(index)
      this.optionObject.optionValue = this.fileList.length > 0 ? this.fileList.map(it => it.filePath).join(',') : null
      this.$forceUpdate()
    },
    blurEdit() {
      this.position = window.getSelection().getRangeAt(0)
    },
    clickInsert() {
      if (this.position === '') {
        // 如果div没有光标，则在div内容末尾插入
        const div = this.$refs.meditRef
        div.focus()
        const range = window.getSelection()
        range.selectAllChildren(div)
        range.collapseToEnd()
        this.position = window.getSelection().getRangeAt(0)
      }
      const newNode = document.createElement('span')
      // 为新创建的节点添加内容
      newNode.textContent = '{填空}'
      // 设置属性
      const uid = this.$msSystem.uuid()
      newNode.setAttribute('class', 'target')
      newNode.setAttribute('contenteditable', false)
      newNode.setAttribute('data-uid', uid)
      newNode.setAttribute('style', 'color:blue')
      // 将按钮插入
      this.position.insertNode(newNode)
      this.setFromList(uid)
      this.msForm.subjectNameOther = this.getHtml()
      this.msForm.subjectName = this.getText()
    },
    setFromList(uid) {
      this.$nextTick(() => {
        const selectList = this.$refs.meditRef.querySelectorAll('.target')
        const uidList = []
        for (let i = 0, length = selectList.length; i < length; i++) {
          const item = selectList[i]
          uidList.push(item.getAttribute('data-uid'))
        }
        const index = uidList.findIndex(it => it == uid)
        this.msForm.fillRangeList.splice(index, 0, {
          // uid: uid,
          subjectMin: '',
          subjectMax: '',
          defaultValue: '',
          num: uid,
          fillType: '',
          ifMustAnswer: false,
          score: '',
          isDefaultValue: false
        })
      })
    },

    fillPickerChange(idx) {
      const startTime = this.$refs['fillPicker' + idx][0].getDateStart()
      const endTime = this.$refs['fillPicker' + idx][0].getDateEnd()
      this.msForm.fillRangeList[idx].subjectMin = startTime
      this.msForm.fillRangeList[idx].subjectMax = endTime
      this.msForm.fillRangeList[idx].defaultValue = ''
    },
    isPickerOption(time, index) {
      time.setHours(0, 0, 0, 0)
      const min = this.msForm.fillRangeList[index] && this.msForm.fillRangeList[index].subjectMin
      const max = this.msForm.fillRangeList[index] && this.msForm.fillRangeList[index].subjectMax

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

    getFillTypeMin(index) {
      const obj = this.msForm.fillRangeList[index]
      if (obj.subjectMax && Number(obj.subjectMin) > Number(obj.subjectMax)) {
        obj.subjectMin = ''
      } else {
        return obj.fillType == 7 ? this.$msValidate.number(obj, 'subjectMin', -1, 0, 0) : this.$msValidate.number(obj, 'subjectMin', -1)
      }
    },
    getFillTypeMax(index) {
      const obj = this.msForm.fillRangeList[index]
      if (obj.subjectMin && Number(obj.subjectMin) > Number(obj.subjectMax)) {
        obj.subjectMax = ''
      } else {
        return obj.fillType == 7 ? this.$msValidate.number(obj, 'subjectMax', -1, 0, 0) : this.$msValidate.number(obj, 'subjectMin', -1)
      }
    },
    setFromNum(idx) {
      const obj = this.msForm.fillRangeList[idx]
      if (obj.fillType == 7) {
        this.$msValidate.number(obj, 'defaultValue', -1, 0, 0)
      } else {
        this.$msValidate.number(obj, 'defaultValue', -1)
      }
      if (obj.subjectMin && Number(obj.subjectMin) > Number(obj.defaultValue)) {
        obj.defaultValue = ''
      }
      if (obj.subjectMax && Number(obj.subjectMax) < Number(obj.defaultValue)) {
        obj.defaultValue = ''
      }
    },
    fillTypeChange(idx) {
      const obj = this.msForm.fillRangeList[idx]
      this.msForm.fillRangeList.splice(idx, 1, {
        // uid: obj.uid,
        subjectMin: '',
        subjectMax: '',
        defaultValue: '',
        num: obj.num,
        fillType: obj.fillType,
        ifMustAnswer: false,
        score: '',
        isDefaultValue: false
      })
    },
    // 内容改变事件
    meditDivChange() {
      const selectList = this.$refs.meditRef.querySelectorAll('.target')
      const uidList = []
      for (let i = 0, length = selectList.length; i < length; i++) {
        const item = selectList[i]
        uidList.push(item.getAttribute('data-uid'))
      }
      this.msForm.fillRangeList = this.msForm.fillRangeList.filter(it => uidList.includes(it.num))
      this.msForm.subjectNameOther = this.getHtml()
      this.msForm.subjectName = this.getText()
    },
    // 获取文本
    getText() {
      return this.$refs.meditRef.innerText
    },
    // 获取Html
    getHtml() {
      return (this.$refs.meditRef && this.$refs.meditRef.innerHTML) || ''
    },
    clickPreview() {
      const arr = this.msForm.subjectNameOther.split('{填空}')
      this.msForm.fillRangeList.forEach((it, idx) => {
        if (it.fillType == 6) {
          arr[idx] = arr[idx] + '<input type="date"  placeholder="请选择" disabled></input>'
        } else {
          arr[idx] = arr[idx] + '<input placeholder="请输入" disabled></input>'
        }
      })
      this.$refs.previewRef.innerHTML = arr.join('')
    }
  }
}
</script>

<style lang="less" scoped>
.edit-box {
  box-sizing: border-box;

  // display: flex;
  flex: 1;
  height: 0;
  padding: 5px;
  &-one {
    display: flex;
    > div {
      flex: 1;
      flex-shrink: 0;
    }
    .edit {
      box-sizing: border-box;
      height: 300px;
      padding: 5px;
      margin-top: 5px;
      overflow: auto;
      border: 1px solid #c6cfde;
    }
    .edit-preview {
      box-sizing: border-box;
      height: 300px;
      padding: 5px;
      margin-top: 5px;
      overflow: auto;
      border: 1px solid #c6cfde;
    }
    /deep/ .fill-type-name {
      display: block !important;
    }
  }
}
.topic-form {
  // width: 100%;
  // height: 100%;
  padding: 12px 0;
}
/deep/ .option-form {
  display: flex;
  flex: 1;
  flex-direction: column;
  height: 0;
  .is-error {
    .el-upload {
      button {
        border: 1px solid #ff404f !important;
      }
    }
  }
}
.content {
  display: flex;
  flex: 1;
  flex-direction: column;
  height: 0;
  overflow: auto;
}
.ms-divider {
  margin: 0 0 10px !important;
  border-top: 1px solid #c6cfde;
}
/deep/.ms-table .el-table__body tr td .cell {
  padding: 3px 0 !important;
}
.file-box {
  position: relative;
  max-width: 180px;
  .file-name {
    width: 100%;
    margin: 0 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .el-icon-error {
    position: absolute;
    top: -2px;
    right: -5px;
    font-size: 14px !important;
    color: #a7acb3;
    cursor: pointer;
  }
}
/deep/.fill-table {
  .el-form-item__content {
    margin: 0 !important;
  }
  .el-form-item__error {
    text-align: left !important;
  }
}
</style>
