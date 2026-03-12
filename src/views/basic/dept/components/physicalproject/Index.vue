<template>
  <!-- 体检项目 -->
  <div class="qualitative-index">
    <ms-headline title="体检项目"></ms-headline>
    <!-- <ms-scrollbar-y class="height_0" ref="scrollbarRef" style="height: calc(100vh - 90px);"> -->
    <div class="scrollbarRef" style="width:100%;height:calc(100% - 30px);overflow-y: auto;overflow-x: hidden;">
      <div class="container" style="width:100%;">
        <!-- 定性项目编辑 -->
        <el-form :style="showpaddingright ? 'padding-right:0px;' : ''" class="ms-form formstyle" :class="{ msFormstyle: msForm.judgMode == 1 }" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" :inline="true">
          <div class="height_1">
            <div class="first">
              <!-- 体检项目ID -->
              <el-form-item label-width="80px" label="体检项目ID" prop="rid">
                <el-input class="ms-input" v-model="msForm.rid" :disabled="true" clearable></el-input>
              </el-form-item>
              <!-- 项目名称 -->
              <el-form-item label-width="60px" label="项目名称" prop="bhkitmName">
                <el-input class="ms-input" v-model="msForm.bhkitmName" ref="bhkitmNameInput" @input="progNameInput" :disabled="isEdit || (msForm.ifStd && !users.ifSuperAdmin)" maxlength="50" clearable></el-input>
              </el-form-item>
              <!-- 项目首拼 -->
              <el-form-item label-width="60px" label="项目首拼" prop="pyxName">
                <el-input class="ms-input" v-model="msForm.pyxName" :disabled="isEdit || (msForm.ifStd && !users.ifSuperAdmin)" maxlength="50" clearable></el-input>
              </el-form-item>
              <el-form-item label-width="59px" label="项目编码" prop="bhkitmCode">
                <el-input class="ms-input" v-model="msForm.bhkitmCode" maxlength="20" style="width: 160px!important;" placeholder="" clearable :disabled="isEdit"></el-input>
              </el-form-item>
            </div>

            <div class="second">
              <!-- 序号 -->
              <el-form-item label-width="80px" label="序号" prop="num" :rules="[{ validator: validatorNum }]">
                <el-input class="ms-input" v-model="msForm.num" @input="$msValidate.number(msForm, 'num', 9, 0)" :disabled="isEdit" clearable></el-input>
              </el-form-item>
              <!-- 项目简称 -->
              <el-form-item label-width="60px" label="项目简称" prop="bhkitmMark">
                <el-input class="ms-input" v-model="msForm.bhkitmMark" :disabled="isEdit" clearable></el-input>
              </el-form-item>
              <!-- 体检科室 -->
              <el-form-item label-width="60px" label="体检科室" prop="deptId">
                <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.deptId" placeholder="请选择" :disabled="isEdit || (msForm.ifStd && !users.ifSuperAdmin) || msForm.ifUsed" filterable clearable>
                  <el-option v-for="item in deptlsit" :key="item.rid" :label="item.name" :value="item.rid"></el-option>
                </el-select>
              </el-form-item>
              <!-- 体检部位 -->
              <el-form-item label-width="60px" label="体检部位" prop="checkPoint">
                <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.checkPoint" placeholder="请选择" :disabled="isEdit" filterable clearable>
                  <el-option v-for="item in checkPointList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <div class="fourth">
              <!-- 录入提醒 -->
              <el-form-item label-width="80px" label="录入提醒" prop="inputReminder">
                <el-input class="ms-input" style="width:620px!important;" v-model="msForm.inputReminder" :disabled="isEdit" clearable></el-input>
              </el-form-item>
            </div>
            <div class="third">
              <!-- 状态 -->
              <el-form-item label-width="80px" label="状态" prop="ifEnable">
                <el-radio-group class="ms-radio-group" style="margin-top:-3px;" v-model="msForm.ifEnable" :disabled="isEdit">
                  <el-radio class="ms-radio" :label="true">启用</el-radio>
                  <el-radio class="ms-radio" :label="false">停用</el-radio>
                </el-radio-group>
              </el-form-item>
              <!-- 是否选择录入 -->
              <el-form-item label-width="145px" label="是否选择录入" prop="ifCin">
                <el-radio-group class="ms-radio-group" style="margin-top:-3px;" v-model="msForm.ifCin" :disabled="isEdit">
                  <el-radio class="ms-radio" :label="true">是</el-radio>
                  <el-radio class="ms-radio" :label="false">否</el-radio>
                </el-radio-group>
              </el-form-item>
              <!-- 是否单选 -->
              <el-form-item v-if="msForm.ifCin" label-width="120px" label="是否单选" prop="ifSingle">
                <el-radio-group class="ms-radio-group" style="margin-top:-3px;" v-model="msForm.ifSingle" :disabled="isEdit">
                  <el-radio class="ms-radio" :label="true">是</el-radio>
                  <el-radio class="ms-radio" :label="false">否</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label-width="160px" label="是否加入科室小结" prop="ifRsltSummary ">
                <el-radio-group class="ms-radio-group" style="margin-top:-3px;" v-model="msForm.ifRsltSummary" :disabled="isEdit">
                  <el-radio class="ms-radio" :label="true">是</el-radio>
                  <el-radio class="ms-radio" :label="false">否</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item label-width="160px" label="项目名称是否加入科室小结" prop="ifSummary">
                <el-radio-group class="ms-radio-group" style="margin-top:-3px;" v-model="msForm.ifSummary" :disabled="isEdit">
                  <el-radio class="ms-radio" :label="true">是</el-radio>
                  <el-radio class="ms-radio" :label="false">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </div>
            <div style="border:1px solid #dbe1e9;padding-top:8px;margin-bottom:8px;">
              <!-- 判断模式 -->
              <el-form-item label-width="80px" label="判断模式" prop="judgMode">
                <el-radio-group class="ms-radio-group" style="margin-top:-3px;" @change="changeJudgMode" v-model="msForm.judgMode" :disabled="isEdit || (msForm.ifStd && !users.ifSuperAdmin)">
                  <el-radio class="ms-radio" :label="2">定量</el-radio>
                  <el-radio class="ms-radio" :label="1">定性</el-radio>
                </el-radio-group>
              </el-form-item>

              <!-- 判断模式 -->
              <el-form-item label-width="145px" label="小结是否拼接单位" prop="ifSplicingUnit">
                <el-radio-group class="ms-radio-group" style="margin-top:-3px;" v-model="msForm.ifSplicingUnit" :disabled="isEdit || (msForm.ifStd && !users.ifSuperAdmin)" @change="changeSplicingUnit">
                  <el-radio class="ms-radio" :label="true">是</el-radio>
                  <el-radio class="ms-radio" :label="false">否</el-radio>
                </el-radio-group>
              </el-form-item>

              <!-- 单位 -->
              <el-form-item label-width="80px" label="单位" prop="unitMeasureCode">
                <el-select class="ms-select" popper-class="ms-select-popper" v-model="rationForm.unitMeasureCode" placeholder="请选择" clearable :disabled="isEdit" @change="eventInputContentChange" filterable :filter-method="unitMeasureFilter" @focus="unitMeasureFilter('')">
                  <el-option v-for="item in showDataList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
                </el-select>
              </el-form-item>

              <!-- 小数点保留位数 -->
              <el-form-item label-width="120px" label="小数点保留位数" prop="posNum" v-if="msForm.judgMode == 2">
                <el-input class="ms-input" v-model="msForm.posNum" style="width: 50px !important;" :disabled="isEdit" clearable @input="$msValidate.number(msForm, 'posNum', 1, 0, 0, 4)" @change="posNumChange"></el-input>
              </el-form-item>

              <!-- 检查描述 -->
              <el-form-item label-width="145px" label="检查描述是否多选" prop="ifDescMulti" v-if="msForm.judgMode == 1">
                <el-radio-group class="ms-radio-group" style="margin-top:-3px;" v-model="msForm.ifDescMulti" :disabled="isEdit" @change="changeSplicingUnit">
                  <el-radio class="ms-radio" :label="true">是</el-radio>
                  <el-radio class="ms-radio" :label="false">否</el-radio>
                </el-radio-group>
              </el-form-item>
            </div>
          </div>
          <!-- 定性项目编辑 -->
          <div v-if="msForm.judgMode == 1" class="height_2_container">
            <div class="height_2">
              <!-- 参考值 -->
              <div>
                <el-form-item label-width="80px" label="参考值" prop="stnd">
                  <el-input class="ms-input" style="width:620px!important;" v-model="msForm.stnd" :disabled="isEdit" maxlength="100" clearable></el-input>
                </el-form-item>
              </div>
            </div>
            <!-- 定性项目 -->
            <div class="itmrsldsc_container">
              <!-- ms-tab-more -->
              <div class="mstabmore_container height_3">
                <ms-tab-more class="mstabmore" ref="mstabmore" :contentList="contentList" @eventActive="eventActive" :active="0"></ms-tab-more>
                <div v-if="!isEdit" class="ms-subtitle-button">
                  <el-button type="text" v-if="!isEdit" @click="addline">
                    <i class="ms-subtitle-button-add" />
                    增行
                  </el-button>
                </div>
              </div>
              <!-- 文本输入、模糊查询 -->
              <div style="margin-top:12px;">
                <el-form-item label="查询条件" label-width="80px">
                  <el-input class="ms-input" style="width:620px!important;" v-model="keyWords" @input="$msSystem.debounce(searchKeyWords, 500)" maxlength="100" clearable></el-input>
                </el-form-item>
              </div>
              <!-- 定性描述模版 -->
              <div class="resultdetail" v-show="isshowresultdetail">
                <div class="height_4">
                  <!-- 第一行 -->
                  <div style="margin-top:8px;display:flex;align-items:center;">
                    <!-- 项目描述按钮 -->
                    <el-form-item label="项目描述" label-width="80px">
                      <el-button class="ms-button ms-button-operation-32" @click="addresultDesc(1)" v-html="'[&nbsp;]'" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'">[&nbsp;]</el-button>
                      <el-button class="ms-button ms-button-operation-32" @click="addresultDesc(2)" v-html="'&nbsp;|&nbsp;'" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'"></el-button>
                    </el-form-item>
                    <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />

                    <!-- A类 -->
                    <el-form-item>
                      <el-checkbox class="ms-checkbox" v-model="msForm.resultdetailCurrentRow.ifALevel" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'" @change="eventChange('A')">A类</el-checkbox>
                    </el-form-item>
                    <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />
                    <!-- B类 -->
                    <el-form-item>
                      <el-checkbox class="ms-checkbox" v-model="msForm.resultdetailCurrentRow.ifBLevel" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'" @change="eventChange('B')">B类</el-checkbox>
                    </el-form-item>
                    <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />

                    <!-- 是否合格 -->
                    <el-form-item>
                      <el-checkbox class="ms-checkbox" v-model="msForm.resultdetailCurrentRow.ifQualified" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'" @change="eventChange('C')">合格</el-checkbox>
                    </el-form-item>
                    <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />

                    <!-- 是否入小结 -->
                    <el-form-item>
                      <el-checkbox class="ms-checkbox" v-model="msForm.resultdetailCurrentRow.ifSummary" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'">入小结</el-checkbox>
                    </el-form-item>
                    <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />

                    <!-- 是否默认值 -->
                    <el-form-item>
                      <el-checkbox class="ms-checkbox" v-model="msForm.resultdetailCurrentRow.ifDefault" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'" @change="ifDefaultChange(1, msForm.resultdetailCurrentRow.ifDefault)">默认值</el-checkbox>
                    </el-form-item>
                    <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />

                    <!-- 是否只可选择 -->
                    <el-form-item v-if="msForm.ifCin">
                      <el-checkbox class="ms-checkbox" v-model="msForm.resultdetailCurrentRow.ifChoose" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'">只可选择</el-checkbox>
                    </el-form-item>
                    <img v-if="msForm.ifCin" src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />

                    <!-- 序号 -->
                    <el-form-item
                      label="序号"
                      prop="resultdetailCurrentRow.num"
                      :rules="[
                        {
                          required: JSON.stringify(msForm.resultdetailCurrentRow) !== '{}',
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请输入序号')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <el-input class="ms-input" :style="setinputwidth" @input="$msValidate.number(msForm.resultdetailCurrentRow, 'num', 9, 0)" v-model="msForm.resultdetailCurrentRow.num" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'" clearable></el-input>
                    </el-form-item>
                    <!-- 编码 ITMRSLDSC_CODE-->
                    <el-form-item label-width="40px" label="编码" prop="num" :rules="[{ validator: validatorNum }]">
                      <el-input class="ms-input" style="width: 120px !important;" maxlength="20" v-model="msForm.resultdetailCurrentRow.itmrsldscCode" :disabled="isEdit" clearable></el-input>
                    </el-form-item>
                  </div>
                  <!-- 选择疾病 -->
                  <div style="width:100%!important;margin:8px 0px;">
                    <el-form-item label="选择疾病" label-width="80px" style="width:100%!important;">
                      <sickness-index ref="itmrsldscsicknes" @eventConfirm="eventConfirm()" :innerWidth="620" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'"></sickness-index>
                    </el-form-item>
                  </div>
                  <!-- 结果描述 -->
                  <div class="textarea" style="width:100%!important;margin-bottom:8px;">
                    <el-form-item
                      label="结果描述"
                      style="width:100%!important;"
                      label-width="80px"
                      prop="resultdetailCurrentRow.resultDesc"
                      :rules="[
                        {
                          required: JSON.stringify(msForm.resultdetailCurrentRow) !== '{}',
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请输入描述文本')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <el-input id="resultdetailCurrentRow" ref="resultdetailCurrentRow" class="ms-textarea" maxlength="500" style="width:100%!important;" v-model="msForm.resultdetailCurrentRow.resultDesc" type="textarea" :disabled="isEdit || JSON.stringify(msForm.resultdetailCurrentRow) == '{}'" @blur="campaignNameBlur" autosize></el-input>
                    </el-form-item>
                  </div>
                </div>
                <!-- <ms-scrollbar-y ref="scrollbarRef0" :style="`height: calc(100vh -${otherHeight})+'px'`"> -->
                <el-table class="ms-table" style="width: 100%!important;border-top: 1px solid #d0d5d7!important;" key="showresultdetail" ref="showresultdetail" row-key="rid" :data="filterItmrsldscList" @row-click="resultdetailClick" :row-class-name="tableRowClassName" :cell-style="selectedHighlight" stripe border highlight-current-row>
                  <template slot="empty">
                    <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                  </template>
                  <!-- 序号 -->
                  <el-table-column label="序号" width="60" header-align="center" align="center" show-overflow-tooltip>
                    <template slot-scope="scope">
                      {{ scope.row.num }}
                    </template>
                  </el-table-column>
                  <!-- 结果描述详情 -->
                  <el-table-column label="结果描述" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="scope">
                      {{ scope.row.resultDesc }}
                    </template>
                  </el-table-column>
                  <!-- 疾病 -->
                  <el-table-column label="疾病" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="scope">
                      {{ scope.row.sicknesCodeNameStr }}
                    </template>
                  </el-table-column>
                  <el-table-column label="编码" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="scope">
                      {{ scope.row.itmrsldscCode }}
                    </template>
                  </el-table-column>
                  <!-- A类 -->
                  <el-table-column label="A类" width="90" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifALevel" disabled></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- B类 -->
                  <el-table-column label="B类" width="90" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifBLevel" disabled></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- 是否合格 -->
                  <el-table-column label="是否合格" width="90" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifQualified" disabled></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- 是否入小结 -->
                  <el-table-column label="是否入小结" width="90" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifSummary" disabled></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- 是否默认值 -->
                  <el-table-column label="是否默认值" width="90" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifDefault" disabled></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- 是否只可选择 -->
                  <el-table-column v-if="msForm.ifCin" label="是否只可选择" width="105" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifChoose" disabled></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- 操作 -->
                  <el-table-column label="操作" width="60px;" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" :disabled="isEdit" @click.native.stop="deleteBhkItmRow(scope.row, scope.$index)"></el-button>
                    </template>
                  </el-table-column>
                </el-table>
                <!-- </ms-scrollbar-y> -->
              </div>

              <!-- 图文描述模版 -->
              <div class="resultdetail" v-show="isshowimagetext">
                <div class="tableStyle" style="margin-top:8px;">
                  <!-- 模板名称 -->
                  <el-form-item
                    class="setIputWidth"
                    label="模板名称"
                    label-width="80px"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入模板名称')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" style="width:270px!important" v-model="msForm.imagetextCurrentRow.itmrsltempName" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'"></el-input>
                  </el-form-item>
                  <!-- 项目结论 -->
                  <el-form-item
                    class="setIputWidth"
                    label="项目结论"
                    label-width="80px"
                    :rules="[
                      {
                        required: true,
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入项目结论')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" style="width:270px!important" v-model="msForm.imagetextCurrentRow.concl" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'"></el-input>
                  </el-form-item>
                </div>

                <!-- 选择疾病 -->
                <div style="width:100%!important;margin:8px 0px;">
                  <el-form-item label="选择疾病" label-width="80px" style="width:100%!important;">
                    <sickness-index style="width:100%!important;" ref="imageSickness" :innerWidth="620" @eventConfirm="eventConfirm()" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'"></sickness-index>
                  </el-form-item>
                </div>

                <div style="margin:8px 0px;display:flex;align-items:center;">
                  <!-- 项目描述按钮 -->
                  <el-form-item label="项目描述" label-width="80px">
                    <el-button class="ms-button ms-button-operation-32" @click="addresultDesc(1)" v-html="'[&nbsp;]'" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'"></el-button>
                    <el-button class="ms-button ms-button-operation-32" @click="addresultDesc(2)" v-html="'&nbsp;|&nbsp;'" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'"></el-button>
                  </el-form-item>
                  <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />

                  <!-- A类 -->
                  <el-form-item>
                    <el-checkbox class="ms-checkbox" v-model="msForm.imagetextCurrentRow.ifALevel" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'" @change="eventChangeOne('A')">A类</el-checkbox>
                  </el-form-item>
                  <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />
                  <!-- B类 -->
                  <el-form-item>
                    <el-checkbox class="ms-checkbox" v-model="msForm.imagetextCurrentRow.ifBLevel" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'" @change="eventChangeOne('B')">B类</el-checkbox>
                  </el-form-item>
                  <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />

                  <!-- 是否合格 -->
                  <el-form-item>
                    <el-checkbox class="ms-checkbox" v-model="msForm.imagetextCurrentRow.ifQualified" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'" @change="eventChangeOne('C')">合格</el-checkbox>
                  </el-form-item>
                  <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:10px;margin-bottom:8px;" />

                  <!-- 是否默认值 -->
                  <el-form-item>
                    <el-checkbox class="ms-checkbox" v-model="msForm.imagetextCurrentRow.ifDefault" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'" @change="ifDefaultChange(2, msForm.imagetextCurrentRow.ifDefault)">默认值</el-checkbox>
                  </el-form-item>
                  <img src="@/assets/ico/juxing.svg" style="height:20px;padding-right:85px;margin-bottom:8px;" />

                  <!-- 序号 -->
                  <el-form-item
                    label="序号"
                    prop="imagetextCurrentRow.num"
                    :rules="[
                      {
                        required: JSON.stringify(msForm.imagetextCurrentRow) !== '{}',
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入序号')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input class="ms-input" style="width:270px!important" v-model="msForm.imagetextCurrentRow.num" @input="$msValidate.number(msForm, 'num', 9, 0)" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'" clearable></el-input>
                  </el-form-item>
                </div>
                <!-- 结果描述 -->
                <div class="textarea" style="width:100%!important;margin-bottom:8px;">
                  <el-form-item
                    label="结果描述"
                    label-width="80px"
                    style="width:100%!important;"
                    prop="imagetextCurrentRow.itmrsltempDesc"
                    :rules="[
                      {
                        required: JSON.stringify(msForm.imagetextCurrentRow) !== '{}',
                        validator: (rule, value, callback) => {
                          return $msValidate.message(rule, value, callback, '请输入描述文本')
                        },
                        trigger: ['change', 'blur']
                      }
                    ]"
                  >
                    <el-input id="imagetextCurrentRow" ref="imagetextCurrentRow" class="ms-textarea" style="width:100%!important;" type="textarea" v-model="msForm.imagetextCurrentRow.itmrsltempDesc" :disabled="isEdit || JSON.stringify(msForm.imagetextCurrentRow) == '{}'" @blur="campaignNameBlur" autosize></el-input>
                    <!-- <span v-else>{{scope.row.itmrsltempDesc}}</span> -->
                  </el-form-item>
                </div>

                <!-- <ms-scrollbar-y ref="scrollbarRef1" style="height: 570px;"> -->
                <el-table class="ms-table" style="width: 100%!important;border-top: 1px solid #d0d5d7!important;" key="showimagetext" ref="showimagetext" row-key="rid" :data="filterItmrsltempList" @row-click="imagetextClick" :row-class-name="imagetextClassName" :cell-style="selectedHighlight" highlight-current-row stripe border>
                  <template slot="empty">
                    <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                  </template>
                  <!-- 序号 -->
                  <el-table-column label="序号" width="60" header-align="center" align="center">
                    <template slot-scope="scope">
                      {{ scope.row.num }}
                    </template>
                  </el-table-column>
                  <!-- 模板名称 -->
                  <el-table-column label="模板名称" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="scope">
                      {{ scope.row.itmrsltempName }}
                    </template>
                  </el-table-column>
                  <!-- 项目结论 -->
                  <el-table-column label="项目结论" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="scope">
                      {{ scope.row.concl }}
                    </template>
                  </el-table-column>
                  <!-- 结果描述详情 -->
                  <el-table-column label="结果描述详情" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="scope">
                      {{ scope.row.itmrsltempDesc }}
                    </template>
                  </el-table-column>
                  <!-- 疾病 -->
                  <el-table-column label="疾病" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="scope">
                      {{ scope.row.sicknesCodeNameStr }}
                    </template>
                  </el-table-column>
                  <!-- A类 -->
                  <el-table-column label="A类" width="90" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifALevel" disabled></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- B类 -->
                  <el-table-column label="B类" width="90" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifBLevel" disabled></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- 是否合格 -->
                  <el-table-column label="是否合格" width="90" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifQualified" disabled></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- 是否默认值 -->
                  <el-table-column label="是否默认值" width="90" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-checkbox class="ms-checkbox" v-model="scope.row.ifDefault" disabled></el-checkbox>
                    </template>
                  </el-table-column>
                  <!-- 操作 -->
                  <el-table-column label="操作" width="60px;" header-align="center" align="center">
                    <template slot-scope="scope">
                      <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" :disabled="isEdit" @click.native.stop="deleteBhkItmRow(scope.row, scope.$index)"></el-button>
                    </template>
                  </el-table-column>
                </el-table>
                <!-- </ms-scrollbar-y> -->
              </div>
            </div>
          </div>
        </el-form>
        <!-- 定量项目编辑 -->
        <el-form :style="showpaddingright ? 'padding-right:0px;' : ''" v-if="msForm.judgMode == 2" class="ms-form rationFormstyle" key="rationForm" ref="rationForm" :model="rationForm" :rules="rationrules" label-position="right" :inline="true" label-width="55px">
          <div class="ration_container">
            <ms-headline title="标准设置"></ms-headline>
            <div style="width: 100%!important;height:135px;">
              <el-table class="ms-table" style="width: 100%!important;" :data="rationForm.standardsettingsList" row-key="rid" :row-style="{ height: '36px' }" border stripe>
                <template slot="empty">
                  <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                </template>
                <el-table-column label="类别" prop="name" width="100" header-align="center" align="center"></el-table-column>
                <el-table-column label="无下限" prop="nolow" width="100" header-align="center" align="center">
                  <template slot-scope="scope">
                    <el-checkbox class="ms-checkbox" v-model="scope.row.nolow" @change="nolowChange(scope)" :disabled="isEdit"></el-checkbox>
                  </template>
                </el-table-column>
                <el-table-column label="下限值" prop="low" width="200" header-align="center" align="center">
                  <template slot-scope="scope">
                    <el-form-item
                      style="margin-right:0px!important;"
                      :prop="`standardsettingsList.${scope.$index}.low`"
                      :rules="[
                        {
                          required: scope.$index == 0 && !scope.row.nolow,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请输入下限值')
                          },
                          trigger: ['change', 'blur']
                        },
                        { validator: validateLow(scope), trigger: ['change', 'blur'] }
                      ]"
                    >
                      <el-input class="ms-input" @input="$msValidate.number(scope.row, 'low', -1)" @change="limitInput(scope, 1)" v-model="scope.row.low" placeholder="" :disabled="isEdit || scope.row.nolow" @blur="fixNum(scope, 1)" clearable></el-input>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="无上限" prop="noup" width="100" header-align="center" align="center">
                  <template slot-scope="scope">
                    <el-checkbox class="ms-checkbox" v-model="scope.row.noup" @change="noupChange(scope)" :disabled="isEdit"></el-checkbox>
                  </template>
                </el-table-column>
                <el-table-column label="上限值" prop="up" min-width="200">
                  <template slot-scope="scope">
                    <el-form-item
                      :prop="`standardsettingsList.${scope.$index}.up`"
                      :rules="[
                        {
                          required: scope.$index == 0 && !scope.row.noup,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请输入上限值')
                          },
                          trigger: ['change', 'blur']
                        },
                        { validator: validateUp(scope), trigger: ['change', 'blur'] }
                      ]"
                    >
                      <el-input class="ms-input" @input="$msValidate.number(scope.row, 'up', -1)" @change="limitInput(scope, 2)" v-model="scope.row.up" placeholder="" :disabled="isEdit || scope.row.noup" @blur="fixNum(scope, 2)" clearable></el-input>
                    </el-form-item>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div style="margin-top:8px;width:100%;">
              <!-- 参考值 -->
              <el-form-item label-width="80px" label="参考值" prop="stnd">
                <el-input class="ms-input" style="width:100px!important;" v-model="rationForm.stnd" :disabled="isEdit" maxlength="100" clearable></el-input>
              </el-form-item>

              <!-- 默认值 -->
              <el-form-item label-width="40px" label="默认值" prop="defaultValue">
                <el-input class="ms-input" style="width:60px!important;" v-model="rationForm.defaultValue" :disabled="isEdit" maxlength="100" clearable></el-input>
              </el-form-item>

              <!-- 计算公式 -->
              <el-form-item label-width="80px" label="计算公式" prop="calcFormula">
                <el-tooltip v-if="rationForm.calcFormula" :content="rationForm.calcFormula" placement="top-start" :disabled="false">
                  <el-input class="ms-input" style="width:408px!important;" v-model="rationForm.calcFormula" :disabled="true" maxlength="500" clearable></el-input>
                </el-tooltip>
                <el-input v-else class="ms-input" style="width:408px!important;" v-model="rationForm.calcFormula" :disabled="true" maxlength="500" clearable></el-input>
              </el-form-item>
              <el-button class="ms-button ms-button-text-icon-28" @click="openComputer('计算公式', 1, rationForm.calcFormula)" :disabled="isEdit">
                <div style="color:black!important;">
                  编辑
                </div>
              </el-button>

              <!-- A类异常表达式 -->
              <el-form-item label-width="100px" label="A类异常表达式" prop="seveScriptA">
                <el-tooltip v-if="rationForm.seveScriptA" :content="rationForm.seveScriptA" placement="top-start" :disabled="false">
                  <el-input class="ms-input" style="width:408px!important;" v-model="rationForm.seveScriptA" :disabled="true" maxlength="500" clearable></el-input>
                </el-tooltip>
                <el-input v-else class="ms-input" style="width:408px!important;" v-model="rationForm.seveScriptA" :disabled="true" maxlength="500" clearable></el-input>
              </el-form-item>
              <el-button class="ms-button ms-button-text-icon-28" @click="openComputer('A类异常表达式', 2, rationForm.seveScriptA)" :disabled="isEdit">
                <div style="color:black!important;">
                  编辑
                </div>
              </el-button>
              <!-- B类异常表达式 -->
              <el-form-item label-width="100px" label="B类异常表达式" prop="seveScriptB">
                <el-tooltip v-if="rationForm.seveScriptB" :content="rationForm.seveScriptB" placement="top-start" :disabled="false">
                  <el-input class="ms-input" style="width:408px!important;" v-model="rationForm.seveScriptB" :disabled="true" maxlength="500" clearable></el-input>
                </el-tooltip>
                <el-input v-else class="ms-input" style="width:408px!important;" v-model="rationForm.seveScriptB" :disabled="true" maxlength="500" clearable></el-input>
              </el-form-item>
              <el-button class="ms-button ms-button-text-icon-28" @click="openComputer('B类异常表达式', 3, rationForm.seveScriptB)" :disabled="isEdit">
                <div style="color:black!important;">
                  编辑
                </div>
              </el-button>
            </div>
            <ms-headline title="特殊标准">
              <div v-if="!isEdit" class="ms-subtitle-button">
                <el-button type="text" v-if="!isEdit" @click="addOneRation">
                  <i class="ms-subtitle-button-add" />
                  增行
                </el-button>
              </div>
            </ms-headline>
            <!-- 特殊标准 -->
            <div style="margin-top:8px;width:100%;padding-left:25px;">
              <!-- 危害因素类别 -->
              <el-form-item label="危害因素" prop="specialCurrentRow.hazards">
                <hazard-index ref="eventHazardindex" @eventConfirm="eventHazardindex()" :innerWidth="624" :disabled="isEdit || JSON.stringify(rationForm.specialCurrentRow) == '{}'"></hazard-index>
              </el-form-item>
              <!-- 在岗状态 -->
              <el-form-item label="在岗状态" prop="specialCurrentRow.workState">
                <wrksta-index ref="workStateRef" @eventWrkstaChange="eventWrkstaChange()" :innerWidth="115" placeholder="请选择" :disabled="isEdit || JSON.stringify(rationForm.specialCurrentRow) == '{}'"></wrksta-index>
              </el-form-item>
              <!-- 性别 -->
              <el-form-item label="性别">
                <el-select v-model="rationForm.specialCurrentRow.sex" class="ms-select" popper-class="ms-select-popper" style="width:115px!important;" placeholder="请选择" :disabled="isEdit || JSON.stringify(rationForm.specialCurrentRow) == '{}'" clearable>
                  <el-option label="全部" value=""></el-option>
                  <el-option label="男" :value="sex_man"></el-option>
                  <el-option label="女" :value="sex_women"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <div style="width:100%;padding-left:25px;">
              <!-- 优先级 -->
              <el-form-item label="优先级">
                <el-input v-model="rationForm.specialCurrentRow.speLevel" class="ms-input" style="width:80px!important;" placeholder="" :disabled="isEdit || JSON.stringify(rationForm.specialCurrentRow) == '{}'" clearable></el-input>
              </el-form-item>
              <!-- 最小年龄 -->
              <el-form-item label="最小年龄" prop="specialCurrentRow.minAge" :rules="[{ validator: validateMinAge(), trigger: ['change', 'blur'] }]">
                <el-input v-model="rationForm.specialCurrentRow.minAge" class="ms-input" style="width:80px!important" placeholder="" :disabled="isEdit || JSON.stringify(rationForm.specialCurrentRow) == '{}'" @input="$msValidate.number(rationForm.specialCurrentRow, 'minAge', 3, 0, 0)" clearable></el-input>
              </el-form-item>
              <!-- 最大年龄 -->
              <el-form-item label="最大年龄" prop="specialCurrentRow.maxAge" :rules="[{ validator: validateMaxAge(), trigger: ['change', 'blur'] }]">
                <el-input v-model="rationForm.specialCurrentRow.maxAge" class="ms-input" style="width:80px!important" placeholder="" :disabled="isEdit || JSON.stringify(rationForm.specialCurrentRow) == '{}'" @input="$msValidate.number(rationForm.specialCurrentRow, 'maxAge', 3, 0, 0)" clearable></el-input>
              </el-form-item>
              <!-- 最小值 -->
              <el-form-item
                label="最小值"
                prop="specialCurrentRow.minValue"
                :rules="[
                  {
                    required: JSON.stringify(rationForm.specialCurrentRow) !== '{}' && !rationForm.specialCurrentRow.maxValue,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入最小值')
                    },
                    trigger: ['change', 'blur']
                  },
                  { validator: validateMinValue(), trigger: ['change', 'blur'] }
                ]"
              >
                <el-input v-model="rationForm.specialCurrentRow.minValue" class="ms-input" style="width:80px!important" placeholder="" :disabled="isEdit || JSON.stringify(rationForm.specialCurrentRow) == '{}'" @input="$msValidate.number(rationForm.specialCurrentRow, 'minValue', -1)" @keyup.native="blur" clearable @blur="minMaxValueChange"></el-input>
              </el-form-item>

              <!-- 最大值 -->
              <el-form-item
                label="最大值"
                prop="specialCurrentRow.maxValue"
                :rules="[
                  {
                    required: JSON.stringify(rationForm.specialCurrentRow) !== '{}' && !rationForm.specialCurrentRow.minValue,
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入最大值')
                    },
                    trigger: ['change', 'blur']
                  },
                  { validator: validateMaxValue(), trigger: ['change', 'blur'] }
                ]"
              >
                <el-input v-model="rationForm.specialCurrentRow.maxValue" class="ms-input" style="width:80px!important" placeholder="" :disabled="isEdit || JSON.stringify(rationForm.specialCurrentRow) == '{}'" @input="$msValidate.number(rationForm.specialCurrentRow, 'maxValue', -1)" @keyup.native="blur" clearable @blur="minMaxValueChange"></el-input>
              </el-form-item>
              <!-- 参考值 -->
              <el-form-item
                label="参考值"
                prop="specialCurrentRow.stnd"
                :rules="[
                  {
                    required: JSON.stringify(rationForm.specialCurrentRow) !== '{}',
                    validator: (rule, value, callback) => {
                      return $msValidate.message(rule, value, callback, '请输入参考值')
                    },
                    trigger: ['change', 'blur']
                  }
                ]"
              >
                <el-input v-model="rationForm.specialCurrentRow.stnd" class="ms-input" style="width:80px!important;" placeholder="" :disabled="isEdit || JSON.stringify(rationForm.specialCurrentRow) == '{}'" clearable></el-input>
              </el-form-item>
              <!-- 计量单位 -->
              <el-form-item label="计量单位">
                <el-select style="width:115px !important" class="ms-select" popper-class="ms-select-popper" v-model="rationForm.specialCurrentRow.unitMeasureCode" placeholder="请选择" clearable :disabled="isEdit || JSON.stringify(rationForm.specialCurrentRow) == '{}'" @change="specialContentChange" filterable :filter-method="specialMeasureFilter" @focus="specialMeasureFilter('')">
                  <el-option v-for="item in showSpecialDataList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <!-- <ms-scrollbar-y ref="scrollbarRef2" style="height: 400px;"> -->
            <el-table class="ms-table specialTableBox" ref="specialTableBox" style="border-top: 1px solid #d0d5d7!important;" :data="rationForm.specialbhkitmList" :row-class-name="specialClassName" @row-click="specialClick" row-key="rid" highlight-current-row border stripe>
              <template slot="empty">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </template>
              <!-- 优先级 -->
              <el-table-column label="优先级" width="90" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope" slot="header">
                  <span style="display:flex;align-items:center;">
                    <span>优先级</span>
                    <el-tooltip :aa="scope" class="item" effect="dark" :open-delay="500" content="数字越大，优先级越高" placement="top-start">
                      <i class="iconfont icon_td-msgwarn-F" style="color:#409eff!important; margin-left:5px;'"></i>
                    </el-tooltip>
                  </span>
                </template>
                <template slot-scope="scope">
                  {{ scope.row.speLevel }}
                </template>
              </el-table-column>
              <!-- 性别 -->
              <el-table-column label="性别" width="60" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  {{ scope.row.sex == sex_man ? '男' : scope.row.sex == sex_women ? '女' : '全部' }}
                </template>
              </el-table-column>

              <!-- 最小年龄 -->
              <el-table-column label="最小年龄" width="100" header-align="center" :resizable="false">
                <template slot-scope="scope">
                  {{ scope.row.minAge }}
                </template>
              </el-table-column>

              <!-- 最大年龄 -->
              <el-table-column label="最大年龄" width="100" header-align="center" :resizable="false">
                <template slot-scope="scope">
                  {{ scope.row.maxAge }}
                </template>
              </el-table-column>

              <!-- 在岗状态 -->
              <el-table-column label="在岗状态" width="100" header-align="center" :resizable="false" show-overflow-tooltip>
                <template slot-scope="scope">
                  {{ scope.row.workStateName }}
                </template>
              </el-table-column>
              <!-- 危害因素类别 -->
              <el-table-column label="危害因素类别" min-width="160" header-align="center" :resizable="false" show-overflow-tooltip>
                <template slot-scope="scope">
                  {{ scope.row.hazardsName }}
                </template>
              </el-table-column>
              <!-- 最小值 -->
              <el-table-column label="最小值" prop="minValue" width="100" header-align="center" :resizable="false">
                <template slot-scope="scope">
                  {{ scope.row.minValue }}
                </template>
              </el-table-column>
              <!-- 最大值 -->
              <el-table-column label="最大值" prop="maxValue" width="100" header-align="center" :resizable="false">
                <template slot-scope="scope">
                  {{ scope.row.maxValue }}
                </template>
              </el-table-column>
              <!-- 参考值 -->
              <el-table-column label="参考值" prop="stnd" width="120" header-align="center" :resizable="false">
                <template slot-scope="scope">
                  {{ scope.row.stnd }}
                </template>
              </el-table-column>

              <!-- 计量单位 -->
              <el-table-column label="计量单位" prop="unitMeasure" width="150" header-align="center" align="center" :resizable="false" show-overflow-tooltip>
                <template slot-scope="scope">
                  {{ scope.row.unitMeasure }}
                </template>
              </el-table-column>
              <!-- 操作 -->
              <el-table-column label="操作" width="60" header-align="center" align="center" :resizable="false">
                <template slot-scope="scope">
                  <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" :disabled="isEdit" @click.native.stop="deleteRationFormRow(scope.$index)"></el-button>
                </template>
              </el-table-column>
            </el-table>
            <!-- </ms-scrollbar-y> -->
            <!-- </div>
        </div> -->
          </div>
        </el-form>
      </div>
      <calculator-index ref="calculatorIndex" @getCalculatorContent="getCalculatorContent"></calculator-index>
    </div>
    <!-- </ms-scrollbar-y> -->
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import CalculatorIndex from '@/components/layout/config/calculator/Index.vue'
import BigNumber from 'bignumber.js'
export default {
  name: 'Qualitative',
  props: {
    isEdit: {
      type: Boolean,
      default: true
    }
  },
  components: {
    CalculatorIndex
  },
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      sex_man: CodeEnum.CODE_SEX_MAN.key,
      sex_women: CodeEnum.CODE_SEX_WOMAN.key,
      // 定性
      msForm: {
        rid: '',
        bhkitmName: '',
        pyxName: '',
        bhkitmMark: '',
        deptId: '',
        checkPoint: '',
        ifUsed: false,
        inputReminder: '',
        ifEnable: true,
        ifSingle: true,
        ifSummary: true,
        ifRsltSummary: true,
        ifCin: false,
        num: '',
        judgMode: 1,
        stnd: '',
        defaultValue: '',
        itmrsldscList: [],
        itmrsltempList: [],
        resultdetailCurrentRow: {},
        imagetextCurrentRow: {},
        bhkitmCode: '',
        ifSplicingUnit: false,
        posNum: '',
        ifDescMulti: true
      },
      rules: {
        bhkitmName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入项目名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        pyxName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入项目首拼')
            },
            trigger: ['change', 'blur']
          }
        ],
        deptId: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择体检科室')
            },
            trigger: ['change', 'blur']
          }
        ],
        num: {
          required: true,
          validator: (rule, value, callback) => {
            return this.$msValidate.message(rule, value, callback, '请输入序号')
          },
          trigger: ['change', 'blur']
        }
      },
      deptlsit: [], //体检科室
      contentList: ['定性描述模版', '图文结果模版'],
      isshowresultdetail: true,
      isshowimagetext: false,
      // 定量
      selectBusinessInputRef: 'selectBusinessInput_' + this.$msSystem.uuid(),
      dataList: [],
      showDataList: [],
      showSpecialDataList: [],
      rationForm: {
        stnd: '',
        defaultValue: '',
        unitMeasure: '',
        unitMeasureCode: '',
        calcFormula: '',
        seveScriptA: '',
        seveScriptB: '',
        //标准设置
        standardsettingsList: [
          { name: '标准范围', nolow: false, low: null, noup: false, up: null },
          { name: '临界范围', nolow: true, low: null, noup: true, up: null },
          { name: '输入范围', nolow: true, low: null, noup: true, up: null }
        ],
        // 特殊标准
        specialbhkitmList: [],
        specialCurrentRow: {}
      },
      rationrules: {},
      height_0: 0,
      height_1: 0,
      tabIndex: null,
      imageIndex: null,
      keyWords: '',
      filterItmrsldscList: [], // 定性
      filterItmrsltempList: [], // 图文
      checkPointList: [], // 检查部位
      calculatorType: 0
    }
  },
  // 方法集合
  methods: {
    eventChange(type) {
      if (type == 'A') {
        if (this.msForm.resultdetailCurrentRow.ifALevel) {
          this.msForm.resultdetailCurrentRow.ifBLevel = false
          this.msForm.resultdetailCurrentRow.ifQualified = false
          this.msForm.resultdetailCurrentRow.ifDefault = false
        }
      } else if (type == 'B') {
        if (this.msForm.resultdetailCurrentRow.ifBLevel) {
          this.msForm.resultdetailCurrentRow.ifALevel = false
          this.msForm.resultdetailCurrentRow.ifQualified = false
          this.msForm.resultdetailCurrentRow.ifDefault = false
        }
      } else {
        if (this.msForm.resultdetailCurrentRow.ifQualified) {
          this.msForm.resultdetailCurrentRow.ifALevel = false
          this.msForm.resultdetailCurrentRow.ifBLevel = false
        }
      }
    },
    eventChangeOne(type) {
      if (type == 'A') {
        if (this.msForm.imagetextCurrentRow.ifALevel) {
          this.msForm.imagetextCurrentRow.ifBLevel = false
          this.msForm.imagetextCurrentRow.ifQualified = false
          this.msForm.imagetextCurrentRow.ifDefault = false
        }
      } else if (type == 'B') {
        if (this.msForm.imagetextCurrentRow.ifBLevel) {
          this.msForm.imagetextCurrentRow.ifALevel = false
          this.msForm.imagetextCurrentRow.ifQualified = false
          this.msForm.imagetextCurrentRow.ifDefault = false
        }
      } else {
        if (this.msForm.imagetextCurrentRow.ifQualified) {
          this.msForm.imagetextCurrentRow.ifALevel = false
          this.msForm.imagetextCurrentRow.ifBLevel = false
        }
      }
    },
    // 定性项目描述、图文描述增加搜索功能 includes
    searchKeyWords() {
      if (this.keyWords.trim() === '') {
        if (this.isshowresultdetail) {
          // 定性项目
          this.filterItmrsldscList = this.msForm.itmrsldscList || []
        } else if (this.isshowimagetext) {
          // 图文
          this.filterItmrsltempList = this.msForm.itmrsltempList || []
        }
      } else {
        const _keyWords = this.keyWords.toLowerCase()
        // 定性
        if (this.filterItmrsldscList) {
          this.filterItmrsldscList = this.msForm.itmrsldscList.filter(e => e?.resultDesc && e?.resultDesc.toLowerCase().includes(_keyWords))
        }
        // 图文
        if (this.isshowimagetext) {
          this.filterItmrsltempList = this.msForm.itmrsltempList.filter(e => {
            const itmrsltempNameMatch = e?.itmrsltempName && e?.itmrsltempName.toLowerCase().includes(_keyWords)
            const conclMatch = e?.concl && e?.concl.toLowerCase().includes(_keyWords)
            const itmrsltempDescMatch = e?.itmrsltempDesc && e?.itmrsltempDesc.toLowerCase().includes(_keyWords)
            return itmrsltempNameMatch || conclMatch || itmrsltempDescMatch
          })
        }
      }
    },
    changeSplicingUnit() {
      if (!this.msForm.ifSplicingUnit) {
        this.rationForm.unitMeasureCode = ''
      }
    },
    changeJudgMode() {
      if (this.msForm.judgMode == 2) {
        this.msForm.ifSplicingUnit = true
      } else {
        this.msForm.ifSplicingUnit = false
      }
    },
    unitMeasureFilter(query) {
      if (query === undefined || query === null || query === '') {
        this.showDataList = [...this.dataList]
      } else {
        this.showDataList = this.dataList.filter(e => {
          return e.codeName.indexOf(query) !== -1 || e.codeName.toUpperCase().indexOf(query.toUpperCase()) !== -1
        })
      }
    },
    specialMeasureFilter(query) {
      if (query === undefined || query === null || query === '') {
        this.showSpecialDataList = [...this.dataList]
      } else {
        this.showSpecialDataList = this.dataList.filter(e => {
          return e.codeName.indexOf(query) !== -1 || e.codeName.toUpperCase().indexOf(query.toUpperCase()) !== -1
        })
      }
    },
    // 监听组件宽高
    callback0(offsetWidth, offsetHeight) {
      this.height_0 = offsetHeight
    },
    callback1(offsetWidth, offsetHeight) {
      this.height_1 = offsetHeight
    },
    validatorNum(rule, value, callback) {
      callback()
    },
    async addProject() {
      this.$msSystem.get(
        this.api + '/npe/getBhkitmMaxCode-1',
        {},
        true,
        true,
        res => {
          this.newAdd(res.type !== '00' ? '' : res.bhkitmCode)
        },
        () => {
          this.newAdd('')
        }
      )
    },

    newAdd(bhkitmCode) {
      this.$refs.msForm?.resetFields()
      this.$refs.rationForm?.resetFields()
      this.clearCurrentRow()
      this.$set(this.msForm, 'bhkitmCode', bhkitmCode || '')
      this.$set(this.msForm, 'itmrsldscList', [])
      this.$set(this.msForm, 'itmrsltempList', [])
      this.$set(this.msForm, 'unitMeasure', '')
      this.$set(this.msForm, 'bhkitmName', '')
      this.$set(this.msForm, 'ifUsed', false)
      this.$set(this.msForm, 'ifRsltSummary', true)
      this.$set(this.msForm, 'pyxName', '')
      this.$set(this.msForm, 'bhkitmMark', '')
      this.$set(this.msForm, 'inputReminder', '')
      this.$set(this.msForm, 'num', this.maxNum + 1)
      this.$set(this.rationForm, 'stnd', '')
      this.$set(this.rationForm, 'defaultValue', '')
      this.$set(this.rationForm, 'unitMeasure', '')
      this.$set(this.rationForm, 'unitMeasureCode', '')
      this.$set(this.rationForm, 'calcFormula', '')
      this.$set(this.rationForm, 'seveScriptA', '')
      this.$set(this.rationForm, 'seveScriptB', '')
      this.$set(this.rationForm, 'standardsettingsList', [
        { name: '标准范围', nolow: true, low: null, noup: true, up: null },
        { name: '临界范围', nolow: true, low: null, noup: true, up: null },
        { name: '输入范围', nolow: true, low: null, noup: true, up: null }
      ])
      this.$set(this.rationForm, 'specialbhkitmList', [])
      this.$nextTick(() => {
        this.$refs.bhkitmNameInput.focus()
      })
    },
    clearCurrentRow() {
      // 清除搜索关键词
      this.keyWords = ''
      this.filterItmrsldscList = []
      this.filterItmrsltempList = []
      this.tabIndex = null
      this.imageIndex = null
      // 定性项目
      this.msForm.resultdetailCurrentRow = {}
      this.msForm.imagetextCurrentRow = {}
      this.msForm.posNum = ''
      this.msForm.ifDescMulti = true
      this.$refs.itmrsldscsicknes?.setEchoCheckDataCodeList([])
      this.$refs.imageSickness?.setEchoCheckDataCodeList([])
      this.$refs.showresultdetail?.setCurrentRow()
      this.$refs.showimagetext?.setCurrentRow()
      // 定量项目
      this.rationForm.specialCurrentRow = {}
      // this.$refs.selectBusinessInputRef?.setInput()
      this.rationForm.unitMeasure = ''
      this.rationForm.unitMeasureCode = ''
      this.$refs.workStateRef?.setEchoWrkstaCode()
      this.$refs.eventHazardindex?.setEchoCheckDataCodeList([])
      this.$refs.specialTableBox?.setCurrentRow()
      this.$nextTick(() => {
        this.$refs.rationForm?.fields.map(i => {
          if (i.prop === `specialCurrentRow.stnd`) {
            i.clearValidate()
          }
        })
      })
    },
    // 保存
    save() {
      //定性项目保存
      if (this.msForm.judgMode == 1) {
        // if ((!this.msForm.itmrsldscList || this.msForm.itmrsldscList.length == 0) && (!this.msForm.itmrsltempList || this.msForm.itmrsltempList.length == 0)) {
        //   return this.$msSystem.message('请至少维护1条默认描述', 'error')
        // }

        // if (this.msForm.itmrsldscList.findIndex(it => it.ifDefault) == -1 && this.msForm.itmrsltempList.findIndex(it => it.ifDefault) == -1) {
        //   return this.$msSystem.message('请至少维护1条默认描述', 'error')
        // }

        this.$refs.msForm.validate((val, err) => {
          if (val) {
            this.$store.commit('ROUTER_LOADING', true)
            this.$msSystem.postJson(
              this.api + '/npe/addOrModifyBhkitm-1',
              {
                ...this.msForm,
                unitMeasureCode: this.rationForm.unitMeasureCode,
                unitMeasure: this.rationForm.unitMeasure
              },
              true,
              true,
              data => {
                if (data.type === '00') {
                  this.$refs.mstabmore.setActiveIndex(0)
                  this.clearCurrentRow()
                  if (data.tipMsg) {
                    this.$msSystem
                      .windowTop()
                      .vm.$confirm(data.tipMsg, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Infotip-F', confirmButtonClass: 'ms-button ms-button-primary-28', confirmButtonText: '确认', showCancelButton: false, closeOnClickModal: false, type: 'info' })
                      .then(() => {})
                      .catch(() => {})
                  } else {
                    this.$msSystem.message(data.mess, 'success')
                  }
                  this.$refs.rationForm?.resetFields()
                  this.rationForm = Object.assign({}, this.$options.data.call(this).rationForm)
                  this.$emit('updateisEdit', data.uid)
                  this.getDataList(data.rid)
                  this.$store.commit('ROUTER_LOADING', false)
                } else {
                  this.$msSystem.message(data.mess, 'error')
                  this.$store.commit('ROUTER_LOADING', false)
                }
              }
            )
          }
        })
      }
      // 定量项目保存
      if (this.msForm.judgMode == 2) {
        this.$refs.rationForm.validate(val => {
          if (val) {
            this.$set(this.msForm, 'itmrsldscList', [])
            this.$set(this.msForm, 'itmrsltempList', [])
            const { stnd, defaultValue, unitMeasure, calcFormula, standardsettingsList, specialbhkitmList, unitMeasureCode, seveScriptA, seveScriptB } = this.rationForm
            this.msForm.stnd = stnd
            this.msForm.defaultValue = defaultValue
            this.msForm.unitMeasure = unitMeasure
            this.msForm.unitMeasureCode = unitMeasureCode
            this.msForm.calcFormula = calcFormula
            this.msForm.seveScriptA = seveScriptA
            this.msForm.seveScriptB = seveScriptB
            // 无上/下限赋值
            this.msForm.ifNoMax = standardsettingsList[0].noup
            this.msForm.ifNoMin = standardsettingsList[0].nolow
            this.msForm.ifExtremeNoMax = standardsettingsList[1].noup
            this.msForm.ifExtremeNoMin = standardsettingsList[1].nolow
            this.msForm.ifInputNoMax = standardsettingsList[2].noup
            this.msForm.ifInputNoMin = standardsettingsList[2].nolow
            // 上/下限值赋值
            this.msForm.maxValue = standardsettingsList[0].up
            this.msForm.minValue = standardsettingsList[0].low
            this.msForm.maxValueStr = standardsettingsList[0].up
            this.msForm.minValueStr = standardsettingsList[0].low
            this.msForm.extremeMaxValue = standardsettingsList[1].up
            this.msForm.extremeMinValue = standardsettingsList[1].low
            this.msForm.inputMaxValue = standardsettingsList[2].up
            this.msForm.inputMinValue = standardsettingsList[2].low
            // 特殊标准赋值
            this.msForm.specialbhkitmList = specialbhkitmList || []
            this.msForm.specialbhkitmList.forEach(it => {
              it.maxValueStr = it.maxValue
              it.minValueStr = it.minValue
            })
            this.$refs.msForm.validate(val => {
              if (val) {
                this.$store.commit('ROUTER_LOADING', true)

                this.$msSystem.postJson(this.api + '/npe/addOrModifyBhkitm-1', this.msForm, true, true, data => {
                  if (data.type === '00') {
                    if (data.tipMsg) {
                      this.$msSystem
                        .windowTop()
                        .vm.$confirm(data.tipMsg, '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Infotip-F', confirmButtonClass: 'ms-button ms-button-primary-28', confirmButtonText: '确认', showCancelButton: false, closeOnClickModal: false, type: 'info' })
                        .then(() => {})
                        .catch(() => {})
                    } else {
                      this.$msSystem.message(data.mess, 'success')
                    }

                    this.clearCurrentRow()
                    this.$emit('updateisEdit', data.uid)
                    this.getDataList(data.rid)
                    this.msForm.stnd = ''
                    this.msForm.defaultValue = ''
                    this.msForm.unitMeasure = ''
                    this.rationForm.unitMeasure = ''
                    this.rationForm.unitMeasureCode = ''
                    this.$store.commit('ROUTER_LOADING', false)
                  } else {
                    this.$msSystem.message(data.mess, 'error')
                    this.$store.commit('ROUTER_LOADING', false)
                  }
                })
              }
            })
          }
        })
      }
    },
    //校验是否编辑
    compareParameterConfig() {
      //去除页面自动生成的row_index，否则校验时会有问题
      const copyForm = JSON.parse(JSON.stringify(this.msForm))
      copyForm.itmrsldscList?.forEach(i => {
        if ('row_index' in i) {
          delete i.row_index
        }
      })
      return this.firstData == this.$msSm.md5(JSON.stringify(copyForm))
    },
    // 获取数据
    getDataList(rid) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBhkitm-1', { rid }, true, true, data => this.setDataList(data))
    },
    // 回显
    setDataList(data) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        this.$refs.msForm?.resetFields()
        this.$refs.rationForm?.resetFields()
        this.clearCurrentRow()
        this.$set(this.rationForm, 'stnd', '')
        this.$set(this.rationForm, 'defaultValue', '')
        this.$set(this.rationForm, 'unitMeasure', '')
        this.$set(this.rationForm, 'unitMeasureCode', '')
        this.$set(this.rationForm, 'calcFormula', '')
        this.$set(this.rationForm, 'seveScriptA', '')
        this.$set(this.rationForm, 'seveScriptB', '')
        this.$set(this.rationForm, 'standardsettingsList', [
          { name: '标准范围', nolow: true, low: null, noup: true, up: null },
          { name: '临界范围', nolow: true, low: null, noup: true, up: null },
          { name: '输入范围', nolow: true, low: null, noup: true, up: null }
        ])
        this.$set(this.rationForm, 'specialbhkitmList', [])
        this.msForm = { ...this.msForm, ...data.bhkitm }
        this.$set(this.msForm, 'resultdetailCurrentRow', {})
        this.$set(this.msForm, 'imagetextCurrentRow', {})
        this.$set(this.rationForm, 'specialCurrentRow', {})
        if (data.bhkitm.unitMeasureCode) {
          this.$set(this.rationForm, 'unitMeasureCode', data.bhkitm.unitMeasureCode)
          this.$set(this.rationForm, 'unitMeasure', data.bhkitm.unitMeasure)
        }
        const { judgMode, stnd, defaultValue, unitMeasure, calcFormula, seveScriptA, seveScriptB, ifNoMax, ifNoMin, ifExtremeNoMax, ifExtremeNoMin, ifInputNoMax, ifInputNoMin, maxValue, minValue, extremeMaxValue, extremeMinValue, inputMaxValue, inputMinValue, specialbhkitmList, unitMeasureCode, maxValueStr, minValueStr, posNum, ifDescMulti } = data.bhkitm
        this.oldNum = this.msForm.num
        if (judgMode == 1) {
          this.showitmrsldscsicknes(1)
          this.showitmrsltempsicknes(1)
        }
        if (judgMode == 2) {
          this.$set(this.msForm, 'itmrsldscList', [])
          this.$set(this.msForm, 'itmrsltempList', [])
          this.rationForm.stnd = stnd
          this.rationForm.defaultValue = defaultValue
          this.rationForm.unitMeasure = unitMeasure
          this.rationForm.unitMeasureCode = unitMeasureCode
          this.rationForm.calcFormula = calcFormula
          this.rationForm.seveScriptA = seveScriptA
          this.rationForm.seveScriptB = seveScriptB
          this.rationForm.standardsettingsList[0].noup = ifNoMax
          this.rationForm.standardsettingsList[0].nolow = ifNoMin
          this.rationForm.standardsettingsList[1].noup = ifExtremeNoMax
          this.rationForm.standardsettingsList[1].nolow = ifExtremeNoMin
          this.rationForm.standardsettingsList[2].noup = ifInputNoMax
          this.rationForm.standardsettingsList[2].nolow = ifInputNoMin
          this.rationForm.standardsettingsList[0].up = maxValueStr
          this.rationForm.standardsettingsList[0].low = minValueStr
          this.rationForm.standardsettingsList[1].up = extremeMaxValue
          this.rationForm.standardsettingsList[1].low = extremeMinValue
          this.rationForm.standardsettingsList[2].up = inputMaxValue
          this.rationForm.standardsettingsList[2].low = inputMinValue
          this.rationForm.specialbhkitmList = specialbhkitmList || []
          this.rationForm.specialbhkitmList?.forEach(obj => {
            if (!obj.minValue) {
              this.$set(obj, 'minValue', '')
            } else {
              this.$set(obj, 'minValue', obj.minValueStr)
            }
            if (!obj.maxValue) {
              this.$set(obj, 'maxValue', '')
            } else {
              this.$set(obj, 'maxValue', obj.maxValueStr)
            }
            if (!obj.sex) {
              this.$set(obj, 'sex', '')
            }
          })
          this.showSpecialbhkitmList()
          this.msForm.stnd = ''
          this.msForm.defaultValue = ''
          this.firstData = this.$msSm.md5(JSON.stringify(this.msForm))
        }
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    // 体检科室列表
    getDeptList(data, numList) {
      this.deptlsit = data
      this.maxNum = 0
      numList.forEach(item => {
        if (item > this.maxNum) this.maxNum = item
      })
      // 序号集合
      this.numList = numList
    },
    // tab切换
    eventActive(i) {
      this.campaignNameIndex = 0
      this.keyWords = ''
      this.tabIndex = null
      this.imageIndex = null
      this.filterItmrsldscList = this.msForm.itmrsldscList || []
      this.filterItmrsltempList = this.msForm.itmrsltempList || []
      if (i == 0) {
        this.isshowresultdetail = true
        this.isshowimagetext = false
        this.showitmrsldscsicknes()
        this.$nextTick(() => {
          this.$refs.showresultdetail.doLayout()
        })
        // this.refs.showresultdetail.doLayout()
      }
      if (i == 1) {
        this.isshowresultdetail = false
        this.isshowimagetext = true
        this.showitmrsltempsicknes()
        this.$nextTick(() => {
          this.$refs.showimagetext.doLayout()
        })
      }
    },
    progNameInput(e) {
      this.msForm.pyxName = this.$msBases.pyCamelChars(e)
    },
    // 增行
    addline() {
      if (!this.msForm.itmrsldscList) {
        this.$set(this.msForm, 'itmrsldscList', [])
      }
      if (!this.msForm.itmrsltempList) {
        this.$set(this.msForm, 'itmrsltempList', [])
      }
      // 定性
      if (this.isshowresultdetail) {
        let maxNum = 0
        this.msForm.itmrsldscList?.forEach(obj => {
          if (obj.num > maxNum) maxNum = obj.num
        })
        this.$refs.itmrsldscsicknes.setEchoCheckDataCodeList([])
        const obj = { num: maxNum + 1, ifALevel: false, ifBLevel: false, ifQualified: false, ifSummary: true, ifDefault: false, ifChoose: false, sicknesCodeNameStr: '', bhkitmCode: '', itmrsldscsicknesList: [], resultDesc: '' }
        this.msForm.itmrsldscList.push(obj)
        // this.msForm.resultdetailCurrentRow = obj
        this.$refs.showresultdetail.setCurrentRow(obj, true)
        this.resultdetailClick(obj)
      }
      // 图文
      if (this.isshowimagetext) {
        let maxNum = 0
        this.msForm.itmrsltempList?.forEach(obj => {
          if (obj.num > maxNum) maxNum = obj.num
        })
        this.$refs.imageSickness.setEchoCheckDataCodeList([])
        const obj = { num: maxNum + 1, ifALevel: false, ifBLevel: false, ifQualified: false, ifSummary: true, ifDefault: false, ifChoose: false, sicknesCodeNameStr: '', itmrsltempsicknesExpList: [], itmrsltempDesc: '' }
        this.msForm.itmrsltempList.push(obj)
        // this.msForm.imagetextCurrentRow = obj
        this.$refs.showimagetext.setCurrentRow(obj, true)
        this.imagetextClick(obj)
      }
    },
    ifDefaultChange(type, ifchecked) {
      if (ifchecked) {
        if (type === 1) {
          this.msForm.itmrsldscList.forEach(obj => {
            obj.ifDefault = false
          })
          this.msForm.resultdetailCurrentRow.ifDefault = ifchecked
          this.msForm.resultdetailCurrentRow.ifALevel = false
          this.msForm.resultdetailCurrentRow.ifBLevel = false
        } else {
          this.msForm.itmrsltempList.forEach(obj => {
            obj.ifDefault = false
          })
          this.msForm.imagetextCurrentRow.ifDefault = ifchecked
          this.msForm.imagetextCurrentRow.ifALevel = false
          this.msForm.imagetextCurrentRow.ifBLevel = false
        }
      }
    },
    tableRowClassName({ row, rowIndex }) {
      row.row_index = rowIndex
    },
    // 选中数据样式
    selectedHighlight({ row, rowIndex }) {
      if (this.tabIndex == rowIndex) {
        return { backgroundColor: '#ffd479 !important' }
      }
    },
    resultdetailClick(row, column, event) {
      this.tabIndex = row.row_index
      this.campaignNameIndex = 0
      this.msForm.resultdetailCurrentRow = row
      const list = []
      row.itmrsldscsicknesList?.forEach(item => {
        list.push(item.sicknesCode)
      })
      this.$refs.itmrsldscsicknes.setEchoCheckDataCodeList(list)
    },
    imagetextClassName({ row, rowIndex }) {
      row.row_index = rowIndex
    },
    // 选中数据样式
    selectedHighlight1({ row, rowIndex }) {
      if (this.imageIndex == rowIndex) {
        return { backgroundColor: '#ffd479 !important' }
      }
    },
    imagetextClick(row, column, event) {
      this.imageIndex = row.row_index
      this.campaignNameIndex = 0
      this.msForm.imagetextCurrentRow = row
      const list = []
      row.itmrsltempsicknesExpList?.forEach(item => {
        list.push(item.sicknesCode)
      })
      this.$refs.imageSickness.setEchoCheckDataCodeList(list)
    },
    defaultchange(bool) {
      if (bool) {
        this.msForm.itmrsldscList.forEach(item => {
          item.ifDefault = false
        })
        this.msForm.resultdetailCurrentRow.ifDefault = bool
      }
    },
    imgdefaultchange(bool) {
      if (bool) {
        this.msForm.itmrsltempList.forEach(item => {
          item.ifDefault = false
        })
        this.msForm.imagetextCurrentRow.ifDefault = bool
      }
    },
    //结果描述文本添加[],|
    addresultDesc(type, row) {
      const index = this.campaignNameIndex || 0
      if (type == 1) {
        if (this.isshowresultdetail) {
          const str = this.msForm.resultdetailCurrentRow.resultDesc
          this.msForm.resultdetailCurrentRow.resultDesc = str.slice(0, index) + '[]' + str.slice(index)
          this.$nextTick(() => {
            const node = document.getElementById('resultdetailCurrentRow')
            node.focus()
            node.setSelectionRange(index + 1, index + 1)
          })
        }
        if (this.isshowimagetext) {
          const str = this.msForm.imagetextCurrentRow.itmrsltempDesc
          this.msForm.imagetextCurrentRow.itmrsltempDesc = str.slice(0, index) + '[]' + str.slice(index)
          this.$nextTick(() => {
            const node = document.getElementById('imagetextCurrentRow')
            node.focus()
            node.setSelectionRange(index + 1, index + 1)
          })
        }
      }
      if (type == 2) {
        if (this.isshowresultdetail) {
          const str = this.msForm.resultdetailCurrentRow.resultDesc
          this.msForm.resultdetailCurrentRow.resultDesc = str.slice(0, index) + '|' + str.slice(index)
          this.$nextTick(() => {
            const node = document.getElementById('resultdetailCurrentRow')
            node.focus()
            node.setSelectionRange(index + 1, index + 1)
          })
        }
        if (this.isshowimagetext) {
          const str = this.msForm.imagetextCurrentRow.itmrsltempDesc
          this.msForm.imagetextCurrentRow.itmrsltempDesc = str.slice(0, index) + '|' + str.slice(index)
          this.$nextTick(() => {
            const node = document.getElementById('imagetextCurrentRow')
            node.focus()
            node.setSelectionRange(index + 1, index + 1)
          })
        }
      }
    },
    // 记录光标当前的位置
    campaignNameBlur(e) {
      this.campaignNameIndex = e.srcElement.selectionStart
    },
    // 疾病选择
    eventConfirm(index) {
      // 定性项目描述
      if (this.isshowresultdetail) {
        this.msForm.resultdetailCurrentRow.itmrsldscsicknesList = []
        const list = this.$refs.itmrsldscsicknes.getCheckDataList()
        const nameList = []
        list.forEach(obj => {
          nameList.push(obj.sicknesName)
          this.msForm.resultdetailCurrentRow.itmrsldscsicknesList.push({
            rid: obj.rid,
            sicknesCode: obj.sicknesCode
          })
        })
        this.msForm.resultdetailCurrentRow.sicknesCodeNameStr = nameList.join('、')
      }
      // 图文描述模板
      if (this.isshowimagetext) {
        this.msForm.imagetextCurrentRow.itmrsltempsicknesExpList = []
        const list = this.$refs.imageSickness.getCheckDataList()
        const nameList = []
        list.forEach(obj => {
          nameList.push(obj.sicknesName)
          this.msForm.imagetextCurrentRow.itmrsltempsicknesExpList.push({
            rid: obj.rid,
            sicknesCode: obj.sicknesCode
          })
        })
        this.msForm.imagetextCurrentRow.sicknesCodeNameStr = nameList.join('、')
      }
    },
    // 删除
    deleteBhkItmRow(row, index) {
      // 定性项目描述删除
      if (this.isshowresultdetail) {
        this.filterItmrsldscList.splice(index, 1)
        const idx = this.msForm.itmrsldscList.findIndex(e => e.rid && row.rid && e.rid === row.rid)
        if (idx !== -1 && idx !== undefined) {
          this.msForm.itmrsldscList.splice(idx, 1)
        }
        if (this.msForm.resultdetailCurrentRow.row_index == index) {
          if (this.filterItmrsldscList.length > 0) {
            this.resultdetailClick(this.filterItmrsldscList[0])
          } else {
            this.msForm.resultdetailCurrentRow = {}
            this.$refs.itmrsldscsicknes.setEchoCheckDataCodeList([])
          }
        }
        this.showitmrsldscsicknes()
      }
      // 图文描述模板删除
      if (this.isshowimagetext) {
        this.filterItmrsltempList.splice(index, 1)
        const idx = this.msForm.itmrsltempList.findIndex(e => e.rid && row.rid && e.rid === row.rid)
        if (idx !== -1 && idx !== undefined) {
          this.msForm.itmrsltempList.splice(idx, 1)
        }
        if (this.msForm.imagetextCurrentRow.row_index == index) {
          if (this.filterItmrsltempList.length > 0) {
            this.imagetextClick(this.filterItmrsltempList[0])
          } else {
            this.msForm.imagetextCurrentRow = {}
            this.$refs.imageSickness.setEchoCheckDataCodeList([])
          }
        }
        this.showitmrsltempsicknes()
      }
    },
    // 定性项目描述疾病选择回显
    showitmrsldscsicknes(v) {
      this.$nextTick(() => {
        this.msForm.itmrsldscList?.forEach((obj, ind) => {
          const list = []
          const nameList = []
          obj.itmrsldscsicknesList?.forEach(item => {
            list.push(item.sicknesCode)
            nameList.push(item.sicknesCodeName)
          })
          this.$set(obj, 'sicknesCodeNameStr', nameList.join('、'))
          this.$refs['itmrsldsc' + ind]?.setEchoCheckDataCodeList(list)
        })
        if (v == 1) {
          this.filterItmrsldscList = this.msForm.itmrsldscList || []
          this.firstData = this.$msSm.md5(JSON.stringify(this.msForm))
        }
      })
    },
    // 图文描述模板疾病选择回显
    showitmrsltempsicknes(v) {
      this.$nextTick(() => {
        this.msForm.itmrsltempList?.forEach((obj, ind) => {
          const list = []
          const nameList = []
          obj.itmrsltempsicknesExpList?.forEach(item => {
            list.push(item.sicknesCode)
            nameList.push(item.sicknesCodeName)
          })
          this.$set(obj, 'sicknesCodeNameStr', nameList.join('、'))
          this.$refs['itmrsltemp' + ind]?.setEchoCheckDataCodeList(list)
        })
        if (v == 1) {
          this.filterItmrsltempList = this.msForm.itmrsltempList || []
        }
      })
    },

    // 定量项目编辑
    nolowChange(scope) {
      scope.row.low = ''
      this.$refs.rationForm.fields.map(i => {
        if (i.prop === `standardsettingsList.${scope.$index}.low`) {
          i.clearValidate()
        }
      })
      if (scope.$index == 0) {
        if (scope.row.up) {
          this.rationForm.stnd = '<' + scope.row.up
        } else {
          this.rationForm.stnd = ''
        }
      }
    },
    noupChange(scope) {
      scope.row.up = ''
      this.$refs.rationForm.fields.map(i => {
        if (i.prop === `standardsettingsList.${scope.$index}.up`) {
          i.clearValidate()
        }
      })
      if (scope.$index == 0) {
        if (scope.row.low) {
          this.rationForm.stnd = '>' + scope.row.low
        } else {
          this.rationForm.stnd = ''
        }
      }
    },
    specialClassName({ row, rowIndex }) {
      row.row_index = rowIndex
    },
    specialClick(row) {
      this.rationForm.specialCurrentRow = row
      // 单位
      // this.$refs.selectBusinessInputRef?.setInput(this.rationForm.specialCurrentRow.unitMeasure)
      // 在岗状态
      this.$refs.workStateRef?.setEchoWrkstaCode(this.rationForm.specialCurrentRow.workState)
      // 危害因素
      this.$refs.eventHazardindex.setEchoCheckDataCodeList(this.rationForm.specialCurrentRow.hazards.split(','))
    },
    // 单位选择回调
    eventInputContentChange(val) {
      this.rationForm.unitMeasure = val ? this.dataList.find(item => item.codeNo == val)?.codeName : ''
      // this.rationForm.unitMeasure = this.$refs[this.selectBusinessInputRef]?.getInput()
    },
    // 特殊标准单位选中回调
    specialContentChange(val) {
      this.rationForm.specialCurrentRow.unitMeasure = val ? this.dataList.find(item => item.codeNo == val)?.codeName : ''
    },

    roundToFixed(num, digits) {
      return new BigNumber(num).toFormat(digits)
      // const multiplier = Math.pow(10, digits)
      // return (Math.round((num + Number.EPSILON) * multiplier) / multiplier).toFixed(digits)
    },

    posNumChange(val) {
      if (val === '') return
      this.rationForm.standardsettingsList.forEach((item, index) => {
        if (index == 0) {
          if (item.low !== '' && item.low !== undefined) {
            // item.low = Number(item.low).toFixed(Number(val))
            item.low = this.roundToFixed(Number(item.low), Number(val))
          }
          if (item.up !== '' && item.low !== undefined) {
            // item.up = Number(item.up).toFixed(Number(val))
            item.up = this.roundToFixed(Number(item.up), Number(val))
          }
        }
      })
      //处理范围
      const scope = this.rationForm.standardsettingsList[0]
      if (scope.low && scope.up) {
        this.rationForm.stnd = scope.low + '-' + scope.up
      } else if (scope.low && !scope.up) {
        this.rationForm.stnd = '>' + scope.low
      } else if (!scope.low && scope.up) {
        this.rationForm.stnd = '<' + scope.up
      } else {
        this.rationForm.stnd = ''
      }

      this.rationForm.specialbhkitmList.forEach(item => {
        if (item.minValue !== '') {
          // item.minValue = Number(item.minValue).toFixed(Number(val))
          item.minValue = this.roundToFixed(Number(item.minValue), Number(val))
          item.minValueStr = item.minValue
        }
        if (item.maxValue !== '') {
          // item.maxValue = Number(item.maxValue).toFixed(Number(val))
          item.maxValue = this.roundToFixed(Number(item.maxValue), Number(val))
          item.maxValueStr = item.maxValue
        }

        if (item.minValue && item.maxValue) {
          item.stnd = item.minValue + '-' + item.maxValue
        } else if (item.minValue && !item.maxValue) {
          item.stnd = '>' + item.minValue
        } else if (!item.minValue && item.maxValue) {
          item.stnd = '<' + item.maxValue
        } else {
          item.stnd = ''
        }
      })
    },

    fixNum(scope, index) {
      if (this.msForm.posNum === '') return
      if (scope.row[index == 1 ? 'low' : 'up'] === '') return
      if (scope.$index == 0) {
        if (index == 1) {
          // scope.row.low = Number(scope.row.low).toFixed(Number(this.msForm.posNum))
          scope.row.low = this.roundToFixed(Number(scope.row.low), Number(this.msForm.posNum))
        } else {
          // scope.row.up = Number(scope.row.up).toFixed(Number(this.msForm.posNum))
          scope.row.up = this.roundToFixed(Number(scope.row.up), Number(this.msForm.posNum))
        }
        this.limitInput(scope, index)
      }
    },

    limitInput(scope, i) {
      const str = i == 1 ? 'low' : 'up'
      if (scope.$index == 0) {
        if (scope.row.low && scope.row.up) {
          this.rationForm.stnd = scope.row.low + '-' + scope.row.up
        } else if (scope.row.low && !scope.row.up) {
          this.rationForm.stnd = '>' + scope.row.low
        } else if (!scope.row.low && scope.row.up) {
          this.rationForm.stnd = '<' + scope.row.up
        } else {
          this.rationForm.stnd = ''
        }
      }
    },
    // 下限值验证
    validateLow(scope) {
      return (rule, value, callback) => {
        if (value && scope.row.up && +value > +scope.row.up) {
          return callback(new Error('下限值不能大于上限值'))
        } else {
          this.$refs.rationForm.fields.map(i => {
            if (i.prop === `standardsettingsList.${scope.$index}.up`) {
              // i.clearValidate()
            }
          })
        }
        if (scope.$index == 0 && value && (this.rationForm.standardsettingsList[1].low || this.rationForm.standardsettingsList[2].low)) {
          if (this.rationForm.standardsettingsList[1].low && +value < +this.rationForm.standardsettingsList[1].low) {
            return callback(new Error('标准范围下限值不能小于临界范围下限值'))
          }
          if (this.rationForm.standardsettingsList[2].low && +value < +this.rationForm.standardsettingsList[2].low) {
            return callback(new Error('标准范围下限值不能小于输入范围下限值'))
          }
        }
        if (scope.$index == 1 && value && (this.rationForm.standardsettingsList[0].low || this.rationForm.standardsettingsList[2].low)) {
          if (this.rationForm.standardsettingsList[0].low && +value > +this.rationForm.standardsettingsList[0].low) {
            return callback(new Error('临界范围下限值不能大于标准范围下限值'))
          }
          if (this.rationForm.standardsettingsList[2].low && +value < +this.rationForm.standardsettingsList[2].low) {
            return callback(new Error('临界范围下限值不能小于输入范围下限值'))
          }
        }
        if (scope.$index == 2 && value && (this.rationForm.standardsettingsList[1].low || this.rationForm.standardsettingsList[0].low)) {
          if (this.rationForm.standardsettingsList[1].low && +value > +this.rationForm.standardsettingsList[1].low) {
            return callback(new Error('输入范围下限值不能大于临界范围下限值'))
          }
          if (this.rationForm.standardsettingsList[0].low && +value > +this.rationForm.standardsettingsList[0].low) {
            return callback(new Error('输入范围下限值不能大于标准范围下限值'))
          }
        }
        return callback()
      }
    },
    // 上限值验证
    validateUp(scope) {
      return (rule, value, callback) => {
        if (value && scope.row.low && +value < +scope.row.low) {
          return callback(new Error('上限值不能小于下限值'))
        } else {
          this.$refs.rationForm.fields.map(i => {
            if (i.prop === `standardsettingsList.${scope.$index}.low`) {
              // i.clearValidate()
            }
          })
        }
        if (scope.$index == 0 && value && (this.rationForm.standardsettingsList[1].up || this.rationForm.standardsettingsList[2].up)) {
          if (this.rationForm.standardsettingsList[1].up && +value > +this.rationForm.standardsettingsList[1].up) {
            return callback(new Error('标准范围上限值不能大于临界范围上限值'))
          }
          if (this.rationForm.standardsettingsList[2].up && +value > +this.rationForm.standardsettingsList[2].up) {
            return callback(new Error('标准范围上限值不能大于输入范围上限值'))
          }
        }
        if (scope.$index == 1 && value && (this.rationForm.standardsettingsList[2].up || this.rationForm.standardsettingsList[0].up)) {
          if (this.rationForm.standardsettingsList[0].up && +value < +this.rationForm.standardsettingsList[0].up) {
            return callback(new Error('临界范围上限值不能小于标准范围上限值'))
          }
          if (this.rationForm.standardsettingsList[2].up && +value > +this.rationForm.standardsettingsList[2].up) {
            return callback(new Error('临界范围上限值不能大于输入范围上限值'))
          }
        }
        if (scope.$index == 2 && value && (this.rationForm.standardsettingsList[1].up || this.rationForm.standardsettingsList[0].up)) {
          if (this.rationForm.standardsettingsList[1].up && +value < +this.rationForm.standardsettingsList[1].up) {
            return callback(new Error('输入范围上限值不能小于临界范围上限值'))
          }
          if (this.rationForm.standardsettingsList[0].up && +value < +this.rationForm.standardsettingsList[0].up) {
            return callback(new Error('输入范围上限值不能小于标准范围上限值'))
          }
        }
        return callback()
      }
    },
    //打开计算器
    openComputer(str, type, value) {
      this.calculatorType = type
      this.$refs.calculatorIndex.setShow(str, value)
      // this.$refs.calculatorIndex.dialogVisible = true
      // this.$refs.calculatorIndex.calculatorContent = this.rationForm.calcFormula
    },
    // 增加特殊标准
    addOneRation() {
      const obj = {
        workStateName: '',
        workState: '',
        sex: '',
        hazards: '',
        hazardsName: '',
        minAge: '',
        maxAge: '',
        minValue: '',
        maxValue: '',
        stnd: '',
        unitMeasure: '',
        ifNoMax: false,
        ifNoMin: false,
        speLevel: ''
      }
      this.rationForm.specialbhkitmList.push(obj)
      this.$refs.specialTableBox.setCurrentRow(obj, true)
      this.rationForm.specialCurrentRow = obj
      this.$refs.workStateRef?.setEchoWrkstaCode(this.rationForm.specialCurrentRow.workState)
      this.$refs.eventHazardindex.setEchoCheckDataCodeList(this.rationForm.specialCurrentRow.hazards.split(','))
      // this.$refs.selectBusinessInputRef?.setInput(obj.unitMeasure)
    },
    // 在岗状态
    eventWrkstaChange() {
      this.rationForm.specialCurrentRow.workStateName = this.$refs.workStateRef?.getWrksta()?.wrksta
      this.rationForm.specialCurrentRow.workState = this.$refs.workStateRef?.getWrksta()?.wrkstaCode
    },
    // 危害因素类别
    eventHazardindex(scope) {
      const list = []
      const listName = []
      const arr = this.$refs.eventHazardindex.getCheckDataList()
      arr.forEach(obj => {
        listName.push(obj.badrsnName)
        list.push(obj.badrsnCode)
      })
      this.rationForm.specialCurrentRow.hazards = list.join(',')
      this.rationForm.specialCurrentRow.hazardsName = listName.join(',')
    },
    // 表格内下限值上限值变化自动生成参考值
    tableInput() {
      if (this.rationForm.specialCurrentRow.minValue && this.rationForm.specialCurrentRow.maxValue) {
        this.rationForm.specialCurrentRow.stnd = this.rationForm.specialCurrentRow.minValue + '-' + this.rationForm.specialCurrentRow.maxValue
      } else if (this.rationForm.specialCurrentRow.minValue && !this.rationForm.specialCurrentRow.maxValue) {
        this.rationForm.specialCurrentRow.stnd = '>' + this.rationForm.specialCurrentRow.minValue
      } else if (!this.rationForm.specialCurrentRow.minValue && this.rationForm.specialCurrentRow.maxValue) {
        this.rationForm.specialCurrentRow.stnd = '<' + this.rationForm.specialCurrentRow.maxValue
      } else {
        // this.rationForm.specialCurrentRow.stnd = ''
      }
    },

    minMaxValueChange() {
      if (this.msForm.posNum === '') return
      if (this.rationForm.specialCurrentRow.minValue) {
        // this.rationForm.specialCurrentRow.minValue = Number(this.rationForm.specialCurrentRow.minValue).toFixed(Number(this.msForm.posNum))
        this.rationForm.specialCurrentRow.minValue = this.roundToFixed(Number(this.rationForm.specialCurrentRow.minValue), Number(this.msForm.posNum))
        this.rationForm.specialCurrentRow.minValueStr = this.rationForm.specialCurrentRow.minValue
      }
      if (this.rationForm.specialCurrentRow.maxValue) {
        // this.rationForm.specialCurrentRow.maxValue = Number(this.rationForm.specialCurrentRow.maxValue).toFixed(Number(this.msForm.posNum))
        this.rationForm.specialCurrentRow.maxValue = this.roundToFixed(Number(this.rationForm.specialCurrentRow.maxValue), Number(this.msForm.posNum))
        this.rationForm.specialCurrentRow.maxValueStr = this.rationForm.specialCurrentRow.maxValue
      }

      if (this.rationForm.specialCurrentRow.minValue && this.rationForm.specialCurrentRow.maxValue) {
        this.rationForm.specialCurrentRow.stnd = this.rationForm.specialCurrentRow.minValue + '-' + this.rationForm.specialCurrentRow.maxValue
      } else if (this.rationForm.specialCurrentRow.minValue && !this.rationForm.specialCurrentRow.maxValue) {
        this.rationForm.specialCurrentRow.stnd = '>' + this.rationForm.specialCurrentRow.minValue
      } else if (!this.rationForm.specialCurrentRow.minValue && this.rationForm.specialCurrentRow.maxValue) {
        this.rationForm.specialCurrentRow.stnd = '<' + this.rationForm.specialCurrentRow.maxValue
      } else {
        // this.rationForm.specialCurrentRow.stnd = ''
      }
    },
    // 删除特殊标准
    deleteRationFormRow(index) {
      this.rationForm.specialbhkitmList.splice(index, 1)
      if (this.rationForm.specialCurrentRow.row_index == index) {
        if (this.rationForm.specialbhkitmList.length > 0) {
          this.specialClick(this.rationForm.specialbhkitmList[0])
        } else {
          this.rationForm.specialCurrentRow = {}
          // this.$refs.selectBusinessInputRef?.setInput()
          this.$refs.workStateRef?.setEchoWrkstaCode()
          this.$refs.eventHazardindex.setEchoCheckDataCodeList([])
        }
      }
      // this.showSpecialbhkitmList()
    },
    // 在岗状态,危害因素,计量单位回显
    showSpecialbhkitmList() {},
    // 年龄下限验证
    validateMinAge() {
      return (rule, value, callback) => {
        if (value && this.rationForm.specialCurrentRow.maxAge) {
          if (+value > +this.rationForm.specialCurrentRow.maxAge) {
            return callback(new Error('最小年龄不能大于最大年龄'))
          } else {
            this.$refs.rationForm.fields.map(i => {
              if (i.prop === `specialCurrentRow.maxAge`) {
                i.clearValidate()
              }
            })
            return callback()
          }
        } else {
          return callback()
        }
      }
    },
    // 年龄上限验证
    validateMaxAge() {
      return (rule, value, callback) => {
        if (value && this.rationForm.specialCurrentRow.minAge) {
          if (+value < +this.rationForm.specialCurrentRow.minAge) {
            return callback(new Error('最大年龄不能小于最小年龄'))
          } else {
            this.$refs.rationForm.fields.map(i => {
              if (i.prop === `specialCurrentRow.minAge`) {
                i.clearValidate()
              }
            })
            return callback()
          }
        } else {
          return callback()
        }
      }
    },
    blur() {
      this.tableInput()
    },
    // 下限值验证
    validateMinValue() {
      return (rule, value, callback) => {
        if (value && this.rationForm.specialCurrentRow.maxValue && +value > +this.rationForm.specialCurrentRow.maxValue) {
          return callback(new Error('最小值不能大于最大值'))
        } else {
          this.$refs.rationForm.fields.map(i => {
            if (i.prop === `specialCurrentRow.maxValue`) {
              i.clearValidate()
            }
          })
          return callback()
        }
      }
    },
    // 上限值验证
    validateMaxValue() {
      return (rule, value, callback) => {
        if (value && this.rationForm.specialCurrentRow.minValue && +value < +this.rationForm.specialCurrentRow.minValue) {
          return callback(new Error('最大值不能小于最小值'))
        } else {
          this.$refs.rationForm.fields.map(i => {
            if (i.prop === `specialCurrentRow.minValue`) {
              i.clearValidate()
            }
          })
          return callback()
        }
      }
    },
    // 返回计算机内容
    getCalculatorContent(e) {
      if (this.calculatorType == 1) {
        this.rationForm.calcFormula = e
        this.msForm.calcFormula = e
      } else if (this.calculatorType == 2) {
        this.rationForm.seveScriptA = e
        this.msForm.seveScriptA = e
      } else {
        this.rationForm.seveScriptB = e
        this.msForm.seveScriptB = e
      }
    }
  },
  computed: {
    showpaddingright() {
      return this.height_0 < this.height_1
    },
    setInnerWidth() {
      return scope => {
        return scope.column.realWidth - 80
      }
    },
    setInputInnerWidth() {
      return scope => {
        const width = scope.column.realWidth - 80 + 'px!important;'
        return { width: width, border: '2px solid red;' }
      }
    },
    innerWidth() {
      return scope => {
        return scope.column.realWidth - 25
      }
    },
    setinputwidth() {
      const width = this.msForm.ifCin ? 'width:180px!important;' : 'width:100px !important;'
      return width
    }
  },
  // 监控data中的数据变化
  watch: {
    msForm: {
      handler() {
        if (this.isshowresultdetail) {
          this.$nextTick(() => {
            this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
          })
        }
        if (this.isshowimagetext) {
          this.$nextTick(() => {
            this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
          })
        }
      },
      deep: true
    },
    rationForm: {
      handler() {
        if (this.msForm.judgMode == 2) {
          this.$nextTick(() => {
            this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.scrollbarRef`)))
          })
        }
      },
      deep: true
    },
    'msForm.judgMode': {
      handler(newValue) {
        if (newValue == 2) {
          this.$nextTick(() => {
            this.showSpecialbhkitmList()
          })
        }
      },
      immediate: true
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    // 获取计量单位
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_QIU_TYPE.key, success => {
      this.dataList = success
      this.showDataList = success
      this.showSpecialDataList = success
    })
    // 获取检查部位
    this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_CHECK_POINT.key, success => {
      this.checkPointList = success
    })
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.$msBases.listenDocumentWH(document.getElementsByClassName('height_0'), this.callback0)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('container'), this.callback1)
  },
  updated() {},
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
/deep/.el-table {
  width: 100%;

  display: flex;

  flex-direction: column;

  .el-table__body-wrapper {
    flex: 1;
  }
}
/deep/.ms-table .el-table__body tr td:last-child .cell {
  white-space: nowrap !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
}
.ms-input /deep/.el-input.el-input--suffix.el-popover__reference {
  width: 1140px !important;
}
/deep/.ms-input .el-input__inner {
  height: 27px !important;
}
.qualitative-index {
  height: 100%;
  width: 100%;
  .container {
    height: calc(100% - 8px);
    display: flex;
    flex-direction: column;
    .formstyle,
    .rationFormstyle {
      margin-top: 8px;
      .first,
      .second,
      .third {
        // display: flex;
        // flex-wrap: nowrap;
      }
      .mstabmore_container {
        display: flex;
        align-items: center;
        .mstabmore {
          flex: 1;
        }
        .ms-subtitle-button {
          width: 50px;
          height: 30px;
          line-height: 30px;
          background: linear-gradient(180deg, #ffffff, #f2f7f9) !important;
          box-shadow: 0px 4px 13px -9px #c2d0df, 0px 0px 0px 0px #c6cfde inset, 0px -1px 0px 0px #c6cfde inset !important;
          padding-right: 60px;
          .el-button {
            padding: 0;
            color: rgba(0, 0, 0, 1);
            font-size: 12px;

            i {
              margin-right: 4px;
              width: 12px;
              height: 12px;
              float: left;
            }
          }

          &-edit {
            content: url('../../../../../assets/images/basic/edit.svg');
          }

          &-add {
            content: url('../../../../../assets/images/basic/add.svg');
          }
        }
      }
    }
    .msFormstyle {
      flex: 1;
      .height_2_container {
        height: calc(100% - 195px);
        display: flex;
        flex-direction: column;
        .itmrsldsc_container {
          flex: 1;
          .resultdetail {
            height: calc(100% - 30px);
            // overflow: hidden;
            display: flex;
            flex-direction: column;
          }
        }
      }
    }
    .rationFormstyle {
      flex: 1;
      .ration_container {
        height: 100%;
        display: flex;
        flex-direction: column;
        .ms-subtitle-button {
          .el-button {
            padding: 0;
            color: rgba(0, 0, 0, 1);
            font-size: 12px;
            margin-right: 10px;

            i {
              margin-right: 4px;
              width: 12px;
              height: 12px;
              float: left;
            }
          }

          &-edit {
            content: url('../../../../../assets/images/basic/edit.svg');
          }

          &-add {
            content: url('../../../../../assets/images/basic/add.svg');
          }
        }
      }
    }
  }
  .ms-form .textarea /deep/.el-form-item .el-form-item__content {
    width: 620px !important;
  }
}
.tableStyle {
  .setIputWidth {
    /deep/.el-form-item__content {
      // width: calc(50% - 52px) !important;
    }
    /deep/.ms-input.el-input {
      width: 100% !important;
    }
  }
  /deep/ .el-form-item {
    margin-right: 0px !important;
  }
}
.specialTableBox {
  flex: 1;
  /deep/.ms-input-append-button .el-input-group__append .el-button {
    padding: 6px 12px 4px 0px !important;
  }
  .cancelMargin {
    margin-right: 0 !important;
  }
}
</style>

<style></style>
