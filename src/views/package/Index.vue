<template>
  <div class="package-index">
    <!-- 工具栏 -->
    <action-index ref="actionindex" :layoutActionList="layoutActionList" @plfz="plfz" @qddc="qddc" @xz="add" @xg="update" @qx="cancel" @bc="save" @sc="del" @dy="printer" @pdfdc="exportPDF" @zcwh="zcwh" @mbpz="dyTempaltePz" @resetPrinter="resetPrinter" @eventExit="eventExit" @fz="eventCopy" @shtg="shtg" @rz="rz" @plzd="plzd"></action-index>
    <!-- 主体内容 -->
    <div class="content_container">
      <!-- 左侧 -->
      <div class="left">
        <!-- MsTabMore切换 -->
        <ms-tab-more ref="mstabmore" style="border-right: 1px solid #d1d6df;" :contentList="contentList" @eventActive="eventActive($event, true)" :active="0"></ms-tab-more>
        <!-- 查询 -->
        <div class="search" style="height:calc(100% - 30px);">
          <SearchIndex v-if="mstabkey === 1" ref="configSearchIndex" @eventSelectChange="selectChange" @eventCheckSelect="eventCheckSelect" :onlyKey="onlyKey" :defaultExpandAll="defaultExpandAll" :ifCrptProg="mstabkey" @searchTree="searchTree" @switchChange="isUse" :show-switch="true"></SearchIndex>
          <SearchIndex1 v-else ref="configSearchIndex" @eventSelectChange="selectChange" @eventCheckSelect="eventCheckSelect" onlyKey="crptId" :defaultExpandAll="defaultExpandAll" :ifCrptProg="mstabkey" :count="total" @searchTree="searchTree" @switchChange="isUse" :show-switch="true" :isReview="isReview"></SearchIndex1>
        </div>
      </div>
      <!-- 右侧 -->
      <div class="right">
        <!-- <ms-scrollbar-y style="height: 100%;"> -->
        <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
          <ms-headline title="体检套餐"></ms-headline>
          <div class="formbox">
            <el-row style="width:98%;">
              <div class="first">
                <!-- 套餐名称 -->
                <el-col :span="14">
                  <el-form-item label-width="110px" style="width:100%;" label="套餐名称" prop="progName">
                    <el-input style="width:100%!important;" class="ms-input" ref="progNameInput" v-model="msForm.progName" @input="progNameInput" :disabled="alldisabled" clearable></el-input>
                  </el-form-item>
                </el-col>
                <!-- 拼音简称 -->
                <el-col :span="5">
                  <el-form-item label-width="65px" style="width:100%;" label="拼音简称" prop="pyxName">
                    <el-input class="ms-input" style="width:100%!important;" v-model="msForm.pyxName" :disabled="alldisabled" clearable></el-input>
                  </el-form-item>
                </el-col>
                <!-- 体检类型 -->
                <el-col :span="5">
                  <el-form-item label-width="65px" style="width:100% !important;" label="体检类型" prop="bhkschPeTypeList">
                    <el-select class="ms-select" style="width:100% !important;" ref="configSearch" popper-class="ms-select-popper" v-model="msForm.bhkschPeTypeList" @change="changePeTypes" placeholder="请选择" :disabled="alldisabled || (msForm.ifUsed && checkedRid !== '000000')" :clearable="false" multiple>
                      <el-option v-for="item in peTypeList" :key="item.key" :label="item.value" :value="item.key"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <div class="second">
                <!-- 企业名称 -->
                <el-col :span="19">
                  <el-form-item label-width="110px" style="width:100%;" label="企业名称" prop="crptNameLike">
                    <register-unit-index ref="unitindex" :ifRegister="false" innerWidth="100%" @eventCrptChange="eventCrptChange" :disabled="alldisabled || (msForm.ifUsed && checkedRid !== '000000')" placeholder="请选择" :clearable="false"></register-unit-index>
                  </el-form-item>
                </el-col>
                <!-- 在岗状态 -->
                <el-col :span="5">
                  <el-form-item v-if="isShowWorkState" label-width="65px" style="width:100%;" label="在岗状态" prop="workState">
                    <!-- || (msForm.ifUsed && checkedRid !== '000000') -->
                    <wrksta-index ref="wrkstaindex" innerWidth="100%" @eventWrkstaChange="eventWrkstaChange" placeholder="请选择" :disabled="alldisabled" :clearable="false"></wrksta-index>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <!-- 危害因素文本 -->
            <el-row style="width:98%;">
              <el-col :span="24">
                <el-form-item v-if="isShowWorkState" label-width="110px" style="width:100%!important;" label="危害因素文本">
                  <el-input class="ms-textarea" style="width:calc(100% - 55px) !important; margin-right: 12px;" autosize type="textarea" v-model.trim="hazardsNames" placeholder="" :disabled="alldisabled"></el-input>
                  <el-button class="ms-button ms-button-text-icon-28" @click="hazardsNamesRecognize" :disabled="alldisabled || !hazardsNames">识别</el-button>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 危害因素类别 -->
            <el-row style="width:98%;">
              <el-col :span="24">
                <!-- || (msForm.ifUsed && checkedRid !== '000000') -->
                <el-form-item v-if="isShowWorkState" label-width="110px" style="width:100%!important;" label="危害因素类别" prop="bhkschbadrsnList">
                  <hazard-index innerWidth="100%" ref="hazardindex" @eventConfirm="eventConfirm" :disabled="alldisabled"></hazard-index>
                </el-form-item>
              </el-col>
            </el-row>

            <!-- 接触危害因素 职业-->
            <el-row style="width:98%;">
              <el-col :span="24">
                <el-form-item v-if="isshowexpoHazards" label-width="110px" style="width:100%!important;" label="接触危害因素" prop="expoHazards">
                  <el-input class="ms-textarea" style="width:100%!important;" autosize type="textarea" v-model="msForm.expoHazards" placeholder="" :disabled="alldisabled"></el-input>
                </el-form-item>
              </el-col>
            </el-row>

            <!-- 接触放射危害因素 放射-->
            <el-row style="width:98%;">
              <el-col :span="24">
                <el-form-item v-if="isshowexpoRaHazards" label-width="110px" style="width:100%!important;" label="接触放射危害因素" prop="expoRaHazards">
                  <el-input class="ms-textarea" style="width:100%!important;" autosize type="textarea" v-model="msForm.expoRaHazards" :disabled="alldisabled" placeholder=""></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 套餐介绍 -->
            <el-row style="width:98%;">
              <el-col :span="24">
                <el-form-item label-width="110px" style="width:100%!important;" label="套餐介绍" prop="rmk">
                  <el-input style="width:100%!important;" class="ms-textarea" autosize type="textarea" maxlength="500" v-model="msForm.rmk" placeholder="" :disabled="alldisabled"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- 注意事项 -->
            <el-row style="width:98%;">
              <el-col :span="24">
                <el-form-item label-width="110px" style="width:100%!important;" label="注意事项" prop="needAttention">
                  <el-input style="width:100%!important;" class="ms-textarea" autosize type="textarea" maxlength="500" v-model="msForm.needAttention" placeholder="" :disabled="alldisabled"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row style="width:98%;">
              <div style="display:flex;align-items:center;">
                <!-- 性别 -->
                <el-col :span="6">
                  <el-form-item label-width="110px" style="width:100%!important;" label="性别" prop="sex">
                    <!-- || msForm.ifUsed -->
                    <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.sex" placeholder="请选择" :disabled="alldisabled" clearable>
                      <el-option label="全部" value=""></el-option>
                      <el-option label="男" :value="sex_man"></el-option>
                      <el-option label="女" :value="sex_women"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <!-- 早餐 -->
                <el-col :span="6">
                  <el-form-item label-width="65px" style="width:100%!important;" label="早餐" prop="breakfast">
                    <ms-select-business :ref="selectBusinessRef" innerWidth="100%" dataKeyField="breakfast" dataLabelField="breakfastName" :disabled="alldisabled" @eventChange="breakfastEventChange"></ms-select-business>
                  </el-form-item>
                </el-col>
                <!-- 协议金额 -->
                <el-col :span="6">
                  <el-form-item label-width="100px" style="width:100%!important;" label="协议金额" prop="agreeAmount">
                    <el-input class="ms-input" style="width:100%!important;" v-model="msForm.agreeAmount" @input="$msValidate.nonnegativeDouble(msForm, 'agreeAmount', 7, 2)" @change="agreeAmountchange" :disabled="alldisabled || (ifshowHealthFree && msForm.ifHealthFree)" clearable></el-input>
                  </el-form-item>
                </el-col>
                <!-- 套餐原价 -->
                <el-col :span="6">
                  <!-- 分割线 -->
                  <el-form-item>
                    <img src="@/assets/ico/juxing.svg" style="height:14px;margin:0 0 -2px 12px;" alt="" />
                  </el-form-item>
                  <el-form-item label-width="68px" label="套餐原价:" prop="amoutReceivable">
                    <div class="money">￥{{ msForm.amoutReceivable }}</div>
                  </el-form-item>
                  <el-form-item label-width="68px" label="折扣率:" prop="amoutReceivable">
                    <div class="money">{{ getDiscount }}</div>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <div>
                <!-- 渠道 是否包含微信权限 过滤微信小程序选项-->
                <el-col :span="6">
                  <el-form-item label-width="110px" style="width:100%!important;" label="套餐渠道" prop="bhkschditchList">
                    <el-select class="ms-select" popper-class="ms-select-popper" multiple v-model="msForm.bhkschditchList" placeholder="请选择" :disabled="alldisabled" clearable @change="bhkschditchListChange">
                      <el-option :label="item.name" :value="item.bhkschditch" v-for="(item, index) in ditchList" :key="index"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <!-- 健康证是否免费 -->
                <el-col :span="6">
                  <el-form-item v-if="ifshowHealthFree" label-width="100px" style="width:100%!important;" label="健康证是否免费" prop="ifHealthFree">
                    <el-select class="ms-select" popper-class="ms-select-popper" v-model="msForm.ifHealthFree" @change="ifHealthFreeChange" placeholder="请选择" :disabled="alldisabled" clearable>
                      <el-option label="是" :value="true"></el-option>
                      <el-option label="否" :value="false"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <!-- 发证类别 -->
                <el-col :span="6">
                  <el-form-item v-if="ifshowHealthFree" label-width="65px" style="width:100%!important;" label="发证类别" prop="certType">
                    <!-- || msForm.ifUsed -->
                    <ms-select-simple ref="selectsimple" innerWidth="100%" :codeTypeCode="codeEnum.CODE_CERTIFICATE.key" @eventSimpleCodeChange="eventSimpleCodeChange" :disabled="alldisabled" placeholder="请选择"></ms-select-simple>
                  </el-form-item>
                </el-col>
                <!-- 公卫 公卫分类码表 -->
                <el-col :span="6">
                  <el-form-item v-if="ifShowPublic" label-width="100px" style="width:100%!important;" label="公卫分类" prop="gwType">
                    <ms-select-simple ref="selectsimplePbulic" innerWidth="100%" :codeTypeCode="codeEnum.CODE_PULIC_CLASS.key" @eventSimpleCodeChange="eventSimpleCodePublicChange" :disabled="alldisabled" placeholder="请选择"></ms-select-simple>
                  </el-form-item>
                </el-col>
              </div>
            </el-row>
            <el-row style="width:98%;">
              <el-col :span="6">
                <el-form-item label-width="110px" label="状态" prop="ifEnable">
                  <el-radio-group v-model="msForm.ifEnable" :disabled="alldisabled">
                    <el-radio class="ms-radio" :label="true">启用</el-radio>
                    <el-radio class="ms-radio" :label="false">停用</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label-width="65px" label="收费方式" prop="settMethod">
                  <el-radio-group v-model="msForm.settMethod" :disabled="alldisabled">
                    <el-radio class="ms-radio" :label="2">预付费</el-radio>
                    <el-radio class="ms-radio" :label="1">后付费</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row style="width:98%;">
              <template v-for="(item, index) in templateLabel">
                <el-form-item :key="index" :label-width="item.businessType == 44 ? '130px' : '110px'" :label="`${item.label}报告模板`">
                  <el-select class="ms-select" popper-class="ms-select-popper" v-model="item.parameterPrintId" placeholder="请选择" :disabled="alldisabled" clearable>
                    <el-option :key="itm.rid" :label="itm.reportName" :value="itm.rid" v-for="itm in item.modelList"></el-option>
                  </el-select>
                </el-form-item>
              </template>
            </el-row>
            <el-row>
              <el-form-item label-width="110px" label="套餐图片">
                <div class="upload" style="display:flex;width:100%!important">
                  <ms-upload v-show="!alldisabled" ref="uploadRef" @showFileList="showFileList" @fileUrl="fileUrl" @success="success" @error="fileError" accept=".png,.jpg,.jpeg" :multiple="true" :limit="1">
                    <el-button class="ms-button ms-button-text-icon-28">
                      <i class="iconfont icon_op-Upload-F"></i>
                      <span style="color:rgba(0,0,0)">上传</span>
                    </el-button>
                  </ms-upload>
                  <el-button v-show="alldisabled" disabled class="ms-button ms-button-text-icon-28">
                    <i class="iconfont icon_op-Upload-F"></i>
                    <span style="color:rgba(0,0,0)">上传</span>
                  </el-button>
                  <template v-if="fileList.length > 0">
                    <div class="file-box" @mouseenter="enter" @mouseleave="leave" v-for="(item, index) in fileList" :key="item.fileName">
                      <div class="file-name">
                        {{ item.fileName }}
                      </div>
                      <i class="el-icon-error" v-show="iconShow && !alldisabled" @click="clearDataByIcon(index)" />
                    </div>
                  </template>
                </div>
              </el-form-item>
            </el-row>
            <template v-if="msForm.bhkschditchList && msForm.bhkschditchList.includes(2)">
              <div style="width:98%;height:1px;margin-bottom:10px;background:#CCC"></div>
              <el-row style="width:98%;">
                <el-col :span="12">
                  <el-form-item label-width="110px" style="width:100%;" label="套餐标签" prop="bhkschlabelList">
                    <ms-complex :ifCanSelectAll="false" ref="bhkschComplexRef" dataPyxNameFiled="pyxName" :disabled="alldisabled" dataNameFiled="labelName" dataCodeFiled="labelCode" dataUpCodeFiled="upLabelCode" @eventConfirm="bhkschEventConfirm" innerWidth="100%"></ms-complex>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row style="width:98%;">
                <el-col :span="12">
                  <el-form-item label-width="110px" style="width:100%;" label="套餐分类" prop="bhkschtype">
                    <el-select class="ms-select" style="width: 100% !important" popper-class="ms-select-popper" v-model="msForm.bhkschtype" placeholder="请选择" :disabled="alldisabled" clearable>
                      <el-option :label="item.bhkschtypeName" :value="item.bhkschtypeCode" v-for="(item, index) in bhkschtypeList" :key="index"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row style="width:98%;">
                <el-col :span="12">
                  <el-form-item label-width="110px" style="width:100%;" label="关联问卷">
                    <el-select class="ms-select" style="width: 100% !important" popper-class="ms-select-popper" v-model="msForm.fkByQueId.rid" placeholder="请选择" :disabled="alldisabled" clearable>
                      <el-option :label="item.questionnaireName" :value="item.rid" v-for="(item, index) in questionnaireList" :key="index"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row style="width:98%;">
                <el-col :span="4">
                  <el-form-item label-width="115px" style="width:100%;" label="是否支持个性化加项" prop="ifSupportAddCombi">
                    <el-radio-group v-model="msForm.ifSupportAddCombi" :disabled="alldisabled">
                      <el-radio class="ms-radio" :label="true">是</el-radio>
                      <el-radio class="ms-radio" :label="false">否</el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row style="width:98%;">
                <!-- <el-col :span="3">
                  <el-form-item label-width="110px" style="width:100%;" label="可预约数量" prop="appoNum">
                    <el-input style="width:100%!important;" placeholder="请输入" class="ms-input" v-model.trim="msForm.appoNum" @input="$msValidate.positiveInteger($data['msForm'], 'appoNum')" :disabled="alldisabled" clearable></el-input>
                  </el-form-item>
                </el-col> -->
                <el-col :span="4">
                  <el-form-item label-width="110px" style="width:100%;" label="可预约频率" prop="wxtype">
                    <el-select class="ms-select" popper-class="ms-select-popper" @change="wxtypeChange" v-model="msForm.wxtype" placeholder="请选择" :disabled="alldisabled" clearable>
                      <el-option label="每周" :value="1"></el-option>
                      <el-option label="每月" :value="2"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row style="width:98%;" v-if="msForm.wxtype == 1">
                <div class="week-grid-container">
                  <div class="week-grid-container-item" :class="{ active: msForm.wxdayList.includes(index + 1) }" @click="!alldisabled && eventSelectTime(index + 1)" v-for="(item, index) in weekArr" :key="index">星期{{ item }}</div>
                </div>
              </el-row>
              <el-row style="width:98%;" v-if="msForm.wxtype == 2">
                <div class="month-grid-container">
                  <!-- <div class="week-grid-container-item" :class="{ active: msForm.wxdayList.includes(item) }" @click="!alldisabled && eventSelectTime(item)" v-for="(item, index) in manyDay()" :key="index">{{ item }}</div> -->
                  <div class="week-grid-container-item" :class="{ active: msForm.wxdayList.includes(item) }" @click="!alldisabled && eventSelectTime(item)" v-for="(item, index) in 31" :key="index">{{ item }}</div>
                </div>
              </el-row>
              <el-row style="width:98%;">
                <el-form-item label-width="110px" style="width:100%;" label="可约时间段">
                  <span style="display:flex; align-items:center;font-size: 12px;">
                    <i class="ms-subtitle-button-add" style="cursor: pointer;" @click="addTime" v-if="!alldisabled" />
                    <span style="margin-left:5px;cursor: pointer;" @click="addTime" v-if="!alldisabled">新增</span>
                    <div style="display:flex; align-items:center;height:29px;padding:0 12px;margin-left:14px;font-size:12px; background: rgba(244, 249, 255, 1);box-shadow: 0 1px 8px  rgba(195, 212, 231, 0.7)">
                      <img style="margin:0 10px 0 0" src="~@/assets/ico/ic_xinxi.svg" alt="" />
                      <span style="color:rgba(0, 75, 199, 1)">不添加可约时间段，表示为全天预约，不限制可约人数。</span>
                    </div>
                  </span>
                </el-form-item>
              </el-row>
              <div class="symptom-box" v-if="msForm.wxtimeList && msForm.wxtimeList.length > 0">
                <div class="symptom-box-title symptom-box-row">
                  <div class="symptom-box-col" style="flex:6">可约时间段</div>
                  <div class="symptom-box-col" style="flex:3">可约人数</div>
                  <div class="symptom-box-col" style="flex:1">操作</div>

                  <div class="symptom-box-col" style="flex:6">可约时间段</div>
                  <div class="symptom-box-col" style="flex:3">可约人数</div>
                  <div class="symptom-box-col" style="flex:1">操作</div>
                </div>
                <div class="symptom-box-content">
                  <div class="symptom-box-row" v-for="(item, index) in msForm.wxtimeList" :key="index" style="width:50%">
                    <div class="symptom-box-col" style="flex:6">
                      <div class="time-box">
                        <el-form-item :prop="`wxtimeList.${index}.startTime`" :rules="rules.startTime">
                          <el-time-picker
                            class="ms-time-picker"
                            :disabled="alldisabled"
                            v-model="item.startTime"
                            value-format="HH:mm"
                            format="HH:mm"
                            :picker-options="{
                              selectableRange: `00:00:00 - ${item.endTime ? item.endTime + ':00' : '23:59:00'}`,
                              format: 'HH:mm'
                            }"
                            placeholder="请选择"
                          ></el-time-picker>
                        </el-form-item>
                        <div class="line"></div>
                        <el-form-item :prop="`wxtimeList.${index}.endTime`" :rules="rules.endTime">
                          <el-time-picker
                            class="ms-time-picker"
                            :disabled="alldisabled"
                            v-model="item.endTime"
                            value-format="HH:mm"
                            format="HH:mm"
                            :picker-options="{
                              selectableRange: `${item.startTime ? item.startTime + ':00' : '00:00:00'}-23:59:00`
                            }"
                            placeholder="请选择"
                          ></el-time-picker>
                        </el-form-item>
                      </div>
                    </div>
                    <div class="symptom-box-col" style="flex:3">
                      <el-form-item style="width:100%;" :prop="`wxtimeList.${index}.appoNum`" :rules="rules.appoNum">
                        <el-input style="width:100%!important;" placeholder="请输入" class="ms-input" v-model.trim="item.appoNum" @input="$msValidate.positiveInteger($data['msForm']['wxtimeList'][index], 'appoNum')" :disabled="alldisabled" clearable></el-input>
                      </el-form-item>
                    </div>
                    <div class="symptom-box-col" style="flex:1;">
                      <el-button class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteTime(index)"></el-button>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </div>
          <div class="tablebox">
            <!-- 组合项目 -->
            <div class="tablebox-left">
              <ms-subtitle title="项目组合" slotLayout="right">
                <div class="ms-subtitle-button">
                  <el-button v-if="!alldisabled" type="text" @click="opencomb">
                    <i class="ms-subtitle-button-edit" />
                    编辑
                  </el-button>
                </div>
              </ms-subtitle>
              <el-form-item style="width:100%;" prop="basicBhkitmcombiList">
                <div class="leftscroll">
                  <el-table class="ms-table table-spectial" style="width: 100%;" row-key="rid" :data="msForm.basicBhkitmcombiList" border stripe>
                    <template slot="empty">
                      <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                    </template>
                    <el-table-column prop="bhkitmcombiName" label="项目组合" header-align="center" align="left">
                      <template slot-scope="scope">
                        <span style="margin-left:-8px;color:red;" v-if="scope.row.ifMust">*</span>
                        <!-- <i v-if="!scope.row.isFromWHYS && (msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_PROFESSIONAL.key) != -1 || msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_RADIATION.key) != -1) && !scope.row.ifMust" class="iconfont icon_td-Added-F positon-ab"></i> -->
                        {{ scope.row.bhkitmcombiName }}
                        <span v-if="!scope.row.ifEnable" class="disabled2"></span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="peTypes" label="体检类型" header-align="center" align="left">
                      <template slot-scope="scope">
                        <span>{{ tool.peTypeFormatter(scope.row.peTypes) }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column v-if="msForm.bhkschditchList && msForm.bhkschditchList.includes(2)" width="100" prop="bhkitmcombiName" label="微信套餐展示" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-checkbox class="ms-checkbox" v-model="scope.row.ifWxShow" :disabled="alldisabled"></el-checkbox>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-form-item>
            </div>
            <div class="line" style="border-right:1px solid #C6CFDE;" :style="{ height: lineHeight + 'px' }"></div>
            <!-- 收费项目 -->
            <div class="tablebox-right">
              <ms-subtitle title="收费项目">
                <div class="ms-subtitle-button">
                  <el-button v-if="!alldisabled" type="text" @click="opencharge">
                    <i class="ms-subtitle-button-edit" />
                    编辑
                  </el-button>
                </div>
              </ms-subtitle>
              <div class="tableBox rightscroll">
                <el-table class="ms-table" style="width: 100%;" :key="num" row-key="rid" :data="msForm.bhkschchgitmList" border stripe>
                  <template slot="empty">
                    <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column label="收费项目" header-align="center" align="left" show-overflow-tooltip>
                    <template slot-scope="{ row }">
                      {{ (row.fkByChgitmId && row.fkByChgitmId.chgitmName) || row.chgitmName }}
                      <span v-if="!row.ifEnable" class="disabled2"></span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="originalPrice" label="单价" width="90" header-align="center" align="center"></el-table-column>
                  <el-table-column prop="discAmount" label="折扣金额" width="90" header-align="center" align="center"></el-table-column>
                  <el-table-column prop="agreeAmount1" label="协议单价" width="100" header-align="center" align="center">
                    <template slot-scope="scope">
                      <span v-if="alldisabled">{{ scope.row.agreeAmount1 }}</span>
                      <el-input v-else style="width: 68px !important;margin: 10px 0 !important;" class="ms-input" v-model="scope.row.agreeAmount1" placeholder="" @input="$msValidate.nonnegativeDouble(scope.row, 'agreeAmount1', 7, 2)" @change="cnumchange(scope.row, scope.$index)"></el-input>
                    </template>
                  </el-table-column>
                  <el-table-column prop="cnum" label="数量" width="90" header-align="center" align="center">
                    <template slot-scope="scope">
                      <span v-if="(scope.row.fkByChgitmId && scope.row.fkByChgitmId.ifMefee) || scope.row.ifMefee">{{ scope.row.cnum }}</span>
                      <el-input v-else class="ms-input" style="width:50px!important;" v-model="scope.row.cnum" @input="$msValidate.positiveInteger(scope.row, 'cnum', 3)" @change="cnumchange(scope.row, scope.$index)" :disabled="alldisabled" placeholder="" :maxLength="3"></el-input>
                    </template>
                  </el-table-column>
                  <el-table-column prop="" label="金额" header-align="center" align="center" :resizable="false">
                    <template slot-scope="{ row }">
                      {{ row.agreeAmount }}
                    </template>
                  </el-table-column>
                </el-table>
                <!-- </el-form-item> -->
              </div>
            </div>
          </div>
        </el-form>
        <!-- </ms-scrollbar-y> -->
      </div>
    </div>
    <Comb ref="comb" @eventCombConfirm="eventCombConfirm" />
    <Charge ref="charge" :chargeList="chargeList" @eventChargeConfirm="eventChargeConfirm" />
    <BreakfastMaintenance ref="breakfastmaintenance" @getBreakfastList="getBreakfastList" />
    <!-- fastreport 打印、导出-->
    <frprint :ref="frprint"></frprint>
    <!-- fastreport套餐协议单-模板设计 -->
    <ms-fastreport :ref="msFastreport" @callback="callbackCommit"></ms-fastreport>
    <Log ref="logDialog" />
    <CopyFailureIndex ref="copyFailRef" :failList="failList"></CopyFailureIndex>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import CommonJS from '@/views/medical/js/common'
import SearchIndex from './components/search/Index.vue'
import SearchIndex1 from './components/search1/Index.vue'
import Comb from './components/comb.vue'
import Charge from './components/charge.vue'
import BreakfastMaintenance from './components/breakfastmaintenance.vue'
import Log from './components/log.vue'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import Tool from './js/Tool'
import CopyFailureIndex from './components/copyFailure.vue'

export default {
  name: 'PackageIndex',
  components: { SearchIndex, SearchIndex1, Comb, Charge, BreakfastMaintenance, Log, CopyFailureIndex },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      tool: Tool,
      menuCode: '146cfb612832aee7',
      msFastreport: 'fastreportPackage' + this.$msSystem.uuid(),
      frprint: 'frprintPackage' + this.$msSystem.uuid(),
      layoutActionList: [
        { name: 'xz', disabled: false, btncode: '4db297d755d6b028' },
        { name: 'xg', disabled: true, btncode: 'a65acd19953df52f' },
        { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: true },
        { name: 'bc', disabled: true },
        { name: 'fz', disabled: true },
        { name: 'plfz', disabled: true },
        { name: 'sc', disabled: true },
        { name: 'dy', disabled: true },
        { name: 'pdfdc', disabled: true },
        { name: 'zcwh', disabled: false },
        { name: 'mbpz', disabled: false },
        { name: 'shtg', disabled: false, btncode: '7a5b50e69325d988' },
        { name: 'rz', disabled: true },
        { name: 'qddc', disabled: false },
        { name: 'plzd', disabled: false, btncode: 'ee591254cbddb91d' }
      ],
      checkBhkList: [],
      mstabkey: 0,
      alldisabled: true,
      peTypeList: [],
      contentList: ['企业套餐', '通用套餐'],
      treeData: [],
      onlyKey: 'rid',
      defaultExpandAll: false,
      sex_man: CodeEnum.CODE_SEX_MAN.key,
      sex_women: CodeEnum.CODE_SEX_WOMAN.key,
      selectBusinessRef: 'selectBusiness_' + this.$msSystem.uuid(),
      breakfastList: [],
      complexRef: 'complex_' + this.$msSystem.uuid(),
      templateLabel: [],
      msForm: {
        rid: '',
        ifCrptProg: true,
        progName: '',
        pyxName: '',
        bhkschPeTypeList: [],
        fkByCrptId: {},
        crptNameLike: '',
        workState: '',
        bhkschbadrsnList: [],
        expoHazards: '',
        expoRaHazards: '',
        certType: '',
        gwType: '',
        ifUsed: false,
        ifHealthFree: null,
        rmk: '',
        // signType: '',
        sex: '',
        breakfast: '',
        agreeAmount: '',
        amoutReceivable: 0,
        ifWxAppo: false,
        ifEnable: true,
        settMethod: 1,
        bhkschPrintList: [], // 模板配置
        basicBhkitmcombiList: [],
        bhkschchgitmList: [],
        needAttention: '', //注意事项
        bhkschditchList: [], //套餐渠道
        bhkschlabelList: [], //套餐标签
        bhkschtype: '', //套餐分类
        wxtype: '', //频率
        wxdayList: [], //时间
        appoNum: '', //预约数量
        startTime: '', //开始时间
        endTime: '', //结束时间
        rotationChart: '', //图片路径，’，
        wxtimeList: [],
        fkByQueId: { rid: '' }, // 关联问卷id
        ifSupportAddCombi: false
      },
      wxtimeArr: [],
      bhkschtypeList: [],
      fileList: [],
      rules: {
        bhkschlabelList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择套餐标签')
            },
            trigger: ['change', 'blur']
          }
        ],
        bhkschtype: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择套餐分类')
            },
            trigger: ['change', 'blur']
          }
        ],
        appoNum: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入预约数量')
            },
            trigger: ['change', 'blur']
          }
        ],
        wxtype: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择预约频率')
            },
            trigger: ['change', 'blur']
          }
        ],

        progName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入套餐名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        startTime: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入预约开始时间')
            },
            trigger: ['change', 'blur']
          },
          { validator: (rule, value, callback) => Tool.checkTime(rule, value, callback, this), trigger: ['change', 'blur'] }
        ],
        endTime: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入预约结束时间')
            },
            trigger: ['change', 'blur']
          },
          { validator: (rule, value, callback) => Tool.checkTime(rule, value, callback, this), trigger: ['change', 'blur'] }
        ],
        pyxName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入拼音简称')
            },
            trigger: ['change', 'blur']
          }
        ],
        bhkschPeTypeList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择体检类型')
            },
            trigger: ['change', 'blur']
          }
        ],
        crptNameLike: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择企业名称')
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
        bhkschbadrsnList: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入危害因素类别')
            },
            trigger: ['change', 'blur']
          }
        ],
        expoHazards: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入接触危害因素')
            },
            trigger: ['change', 'blur']
          }
        ],
        expoRaHazards: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入接触放射危害因素')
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
        gwType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择公卫分类')
            },
            trigger: ['change', 'blur']
          }
        ],
        ifHealthFree: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择健康证是否免费')
            },
            trigger: ['change', 'blur']
          }
        ],
        agreeAmount: [
          {
            required: true,
            trigger: ['change', 'blur'],
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入协议金额')
            }
          }
        ]
      },
      isDiscrptNameLike: true, //是否禁用企业名称
      chargeList: [],
      num: 0,
      // pdf打印导出
      uid: '',
      showleft: false,
      printList: {
        reportType: CodeEnum.REPORT_TYPE_32.key,
        api: '/npe/getBhkschReport-1',
        dataList: [],
        requestmode: 'get'
      },
      fullHeight: '',
      tableHeight: '',
      formboxheight: '',
      // 体检类型和危害因素带出的项目组合集合
      basicBhkitmcombiList: [],
      // 后选中的项目组合集合
      afterList: [],
      // 后选中的收费项目集合
      checkedbhkschchgitmList: [],
      oldObj: '',
      isUsebtn: false,
      isFirst: true,
      breakfastrid: '',
      rightboxHeight: 0,
      formboxHeight: 0,
      leftHeight: 0,
      rightHeight: 0,
      checkedRid: null,
      ifComeWatch: false,
      weekArr: ['一', '二', '三', '四', '五', '六', '日'],
      labelparameterList: [],
      ditchList: [],
      modeList: [], // 打印模板
      iconShow: true,
      isShowWorkState: false, // 是否显示在岗状态
      isshowexpoHazards: false, // 是否显示接触危害因素
      isshowexpoRaHazards: false, // 是否显示接触放射危害因素
      ifshowHealthFree: false, // 是否显示健康证是否免费,发证类别
      ifShowPublic: false, // 是否显示公卫分类码表
      ifWechat: false, // 是否包含微信,
      hazardsNames: '', // 危害因素文本识别
      bhkschCode: '', // 日志查询code
      questionnaireList: [],
      total: 0, // 企业总数
      isReview: false,
      newBasicBhkitmcombiList: [],
      CodeEnum: CodeEnum,
      isCopy: false,
      failList: []
    }
  },

  watch: {
    msForm: {
      handler() {
        this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.right`)))
      },
      deep: true
    },
    // 监听多选
    checkBhkList: {
      handler(v) {
        if (v.length) {
          this.layoutActionList.map(e => {
            if (e.name === 'dy' || e.name === 'pdfdc' || e.name === 'shtg' || e.name === 'qddc' || e.name === 'plfz') {
              e.disabled = false
            }
          })
        } else {
          this.layoutActionList.map(e => {
            if (e.name === 'dy' || e.name === 'pdfdc' || e.name === 'shtg' || e.name === 'qddc' || e.name === 'plfz') {
              e.disabled = true
            }
          })
        }
      },
      immediate: true,
      deep: true
    },
    'msForm.sex': {
      handler(newV) {
        // 项目组合过滤性别
        let filterSexBhkList = []
        if (newV) {
          filterSexBhkList = CommonJS.filterSexBhkitmList(this.msForm.basicBhkitmcombiList, this.msForm.sex)
        } else {
          filterSexBhkList = this.msForm.basicBhkitmcombiList
        }
        // 判断项目组合是否发生变化
        if (!Tool.portfolioSame(this, filterSexBhkList, this.msForm.basicBhkitmcombiList)) {
          this.msForm.basicBhkitmcombiList = [...filterSexBhkList]
        }
        if (this.oldRid !== this.checkedRid) return
        if (newV) {
          this.$nextTick(() => {
            this.afterList = this.afterList.filter(obj => {
              if (!obj.sex) {
                return obj
              } else {
                if (obj.sex == this.msForm.sex) {
                  return obj
                }
              }
            })
            Tool.getBadrsnCodeList(this)
          })
        } else {
          this.$nextTick(() => {
            this.afterList = this.afterList.filter(obj => {
              if (!obj.sex) {
                return obj
              }
            })
            Tool.getBadrsnCodeList(this)
          })
        }
      }
    },
    // 监听体检类型
    'msForm.bhkschPeTypeList': {
      handler(newValue, oldValue) {
        if (!newValue.length) {
          this.msForm.basicBhkitmcombiList = []
          this.afterList = []
        }
        // 过滤在岗状态
        Tool.filterWrkstaindex(this)
        // 过滤报告模板
        Tool.changeTemplateLabel(this)
        this.isShowWorkState = false
        this.isshowexpoHazards = false
        this.isshowexpoRaHazards = false
        this.ifshowHealthFree = false
        this.ifShowPublic = false
        // 是否显示在岗状态,危害因素类别
        if (newValue.indexOf(CodeEnum.PE_PROFESSIONAL.key) != -1 || newValue.indexOf(CodeEnum.PE_RADIATION.key) != -1) {
          this.isShowWorkState = true
          this.$nextTick(() => {
            if (newValue.indexOf(CodeEnum.PE_PROFESSIONAL.key) != -1 && newValue.indexOf(CodeEnum.PE_RADIATION.key) == -1) {
              this.$refs.hazardindex && this.$refs.hazardindex.setExcludeCodeList([CodeEnum.HAZARD_RADIATION.key])
            } else if (newValue.indexOf(CodeEnum.PE_PROFESSIONAL.key) == -1 && newValue.indexOf(CodeEnum.PE_RADIATION.key) != -1) {
              this.$refs.hazardindex && this.$refs.hazardindex.setExcludeCodeList(CodeEnum.HAZARD_PROFESSIONAL.key)
            } else {
              this.$refs.hazardindex && this.$refs.hazardindex.setExcludeCodeList([])
            }
          })
        }
        // 是否显示接触放射危害因素
        if (newValue.indexOf(CodeEnum.PE_PROFESSIONAL.key) != -1) {
          this.isshowexpoHazards = true
        }
        // 是否显示接触放射危害因素
        if (newValue.indexOf(CodeEnum.PE_RADIATION.key) != -1) {
          this.isshowexpoRaHazards = true
        }
        // 是否显示健康证是否免费,发证类别
        if (newValue.indexOf(CodeEnum.PE_EMPLOYED.key) != -1) {
          this.ifshowHealthFree = true
        }
        // 是否显示公卫码表
        if (newValue.indexOf(CodeEnum.PE_PUBLIC.key) != -1) {
          this.ifShowPublic = true
        }
        const arr = [CodeEnum.PE_PROFESSIONAL.key, CodeEnum.PE_RADIATION.key]
        let flag = true
        if (arr.every(value => newValue.includes(value)) && arr.every(value => oldValue.includes(value))) {
          flag = false
        }
      }
    },
    ifshowHealthFree: {
      handler(newV) {
        if (!newV) {
          this.msForm.ifHealthFree = false
        }
      }
    },
    // 收费项目
    'msForm.bhkschchgitmList': {
      handler() {
        this.$nextTick(() => {
          this.msForm.amoutReceivable = 0
          this.msForm.bhkschchgitmList.forEach(obj => {
            if (obj.amouMoney) {
              obj.originalPrice = obj.amouMoney
            }
            //设置套餐原价
            const num = new BigNumber(obj.originalPrice)
              .times(obj.cnum)
              .toFormat(2)
              .replace(',', '')
            this.msForm.amoutReceivable = new BigNumber(num)
              .plus(this.msForm.amoutReceivable)
              .toFormat(2)
              .replace(',', '')
          })
          // 设置协议金额等于套餐原价
          if (!this.isFirst) {
            this.msForm.bhkschchgitmList.forEach(obj => {
              if (obj.amouMoney) {
                obj.originalPrice = obj.amouMoney
              }
              obj.agreeAmount1 = obj.amouMoney || obj.originalPrice
              obj.agreeAmount = new BigNumber(obj.agreeAmount1)
                .times(obj.cnum)
                .toFormat(2)
                .replace(',', '')
              obj.discAmount = 0
            })
            this.msForm.agreeAmount = this.msForm.amoutReceivable
            // 健康证免费设置协议金额，套餐原价为0
            this.ifHealthFreeChange()
          }
          // 设置套餐收费项目金额
          Tool.setDiscountChgitmList(this)
        })
      }
    },
    // 项目组合
    'msForm.basicBhkitmcombiList': {
      handler(newVal) {
        // 判断项目组合是否一致 一致不处理收费项目
        if (!this.oldObj) return
        // if (this.msForm.bhkschbadrsnList.length > 0 && newVal && newVal.length > 0 && this.newBasicBhkitmcombiList && this.newBasicBhkitmcombiList.length > 0) {
        //   this.msForm.basicBhkitmcombiList.forEach(obj => {
        //     this.newBasicBhkitmcombiList[0].forEach(item => {
        //       if (obj.rid == item.rid) {
        //         obj.ifMust = item.ifMust
        //         obj.ifImportant = item.ifImportant
        //         obj.isFromWHYS = true
        //         // console.log('00000')
        //         // this.$set(obj, 'isFromWHYS', true)
        //       }
        //     })
        //   })
        // }
        const data = JSON.parse(this.oldObj)
        const bhkitmcombiList = data?.bhkschDetail?.basicBhkitmcombiList || []
        if (Tool.portfolioSame(this, newVal, bhkitmcombiList)) return
        // 处理收费项目
        this.setBhkschchgitmList(newVal, this.breakfastfees)
      }
    },
    'msForm.wxtimeList': {
      handler(list) {
        this.wxtimeArr = []
        list &&
          list.forEach((item, idx) => {
            this.wxtimeArr.push(item.startTime + '-' + item.endTime)
          })
      },
      deep: true,
      immediate: true
    }
  },
  computed: {
    getDiscount() {
      const percentNum = new BigNumber(this.msForm.agreeAmount)
        .div(this.msForm.amoutReceivable)
        .times(100)
        .toFormat(2)
      return ~~percentNum === 0 ? 0 : percentNum + '%'
    },
    routerLoading() {
      return this.$store.state.routerLoading
    },
    lineHeight() {
      if (this.rightboxHeight - this.formboxHeight > this.leftHeight && this.rightboxHeight - this.formboxHeight > this.rightHeight) {
        return this.rightboxHeight - this.formboxHeight - 32
      } else {
        return this.leftHeight > this.rightHeight ? this.leftHeight : this.rightHeight
      }
    },
    count() {
      return (amouMoney, cnum) => {
        let money = new BigNumber(amouMoney)
          .times(cnum)
          .toFormat(2)
          .replace(',', '')
        money = money == 'NaN' ? 0.0 : money
        return new BigNumber(money).toFormat(2).replace(',', '')
      }
    }
  },
  methods: {
    plfz() {
      this.$store.commit('ROUTER_LOADING', true)
      const ridList = []
      this.checkBhkList.forEach(item => {
        ridList.push(item.rid)
      })
      this.$msSystem.postJson(this.api + '/npe/batchCopyBasicBhksch-1', { idList: ridList }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type === '00') {
          if (ridList.length !== data.failList) {
            this.$msSystem.message('复制成功', 'success')
          }
          this.alldisabled = true
          this.eventActive(this.mstabkey)
          Tool.clearData(this)
          if (data.failList && data.failList.length > 0) {
            this.failList = data.failList
            this.$refs.copyFailRef.combVisible = true
          }
        }
      })
    },
    qddc() {
      this.$store.commit('ROUTER_LOADING', true)
      const ridList = []
      this.allCheckBhkList.forEach(item => {
        ridList.push(item.rid)
      })
      this.$msSystem.postJson(this.api + '/npe/bhkschExportUid-1', { idList: ridList }, true, true, data => {
        this.$store.commit('ROUTER_LOADING', false)
        if (data.type === '00') {
          const time = this.$msSystem.formatDate(Date.now(), 'MMDD')
          this.$msSystem.downloadUrlFile(`套餐清单${time}.xls`, this.api + '/npe/bhkschExportExcel-0?uid=' + data.uid)
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
      })
    },
    //打开日志弹框
    rz() {
      if (!this.bhkschCode) return this.$msSystem.message('该套餐暂无日志', 'warning')
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCtlLogList-1',
        { currentPage: 1, pageSize: 999, bhkCode: this.bhkschCode, logType: 16, selectDetail: true },
        true,
        true,
        data => {
          if (data.type === '00') {
            if (data.ctlLogList && data.ctlLogList.length > 0) {
              this.$refs.logDialog.dataList = data.ctlLogList
              this.$refs.logDialog.itemVisible = true
            } else {
              this.$msSystem.message('该套餐暂无日志', 'warning')
            }
            this.$store.commit('ROUTER_LOADING', false)
          } else {
            this.$msSystem.message(data.mess, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.error
      )
    },
    //审核通过
    shtg() {
      if (this.checkBhkList.findIndex(it => !it.ifExve) == -1) {
        return this.$msSystem.message('全部套餐都已审核通过，无需审核', 'error')
      }
      this.$store.commit('ROUTER_LOADING', true)
      const idList = this.checkBhkList.map(item => {
        return item.rid
      })
      this.$msSystem.postJson(
        this.api + '/npe/exveBhksch-1',
        { idList },
        true,
        true,
        data => {
          if (data.type === '00') {
            this.$store.commit('ROUTER_LOADING', false)
            this.$msSystem.message(data.mess, 'success')
            this.eventActive(this.mstabkey)
            Tool.clearData(this)
          } else {
            this.$msSystem.message(data.mess, 'error')
            this.$store.commit('ROUTER_LOADING', false)
          }
        },
        this.error
      )
    },

    async getIfWechat() {
      this.ifWechat = await Tools.getIfWechat(this)
      // 获取套餐渠道
      Tool.getBhkschDitchList(this)
      // 获取微信小程序配置
      if (this.ifWechat) {
        // 获取体检套餐标签——微信小程序配置
        Tool.getLabelparameterByType(this)
        // 获取套餐类别-微信小程序配置
        Tool.getBhkschtypeList(this)
        // 获取关联问卷-微信小程序配置
        Tool.getQuestionnaireList(this)
      }
    },
    // 套餐协议单打印模板设计
    dyTempaltePz() {
      const data = {
        requestmode: 'get',
        api: '/npe/getBhkschReport-1',
        params: { rid: this.checkedRid }
      }
      // 获取
      Tools.setFsPrintContTemplate(this, this.msFastreport, data)
    },
    // 套餐协议单打印模板配置提交
    callbackCommit(operate, reportName, uploadUrl) {
      Tools.commitFastreportFile(this, { operate, reportName, uploadUrl })
    },

    addTime() {
      this.msForm.wxtimeList.push({
        appoNum: '',
        startTime: '',
        endTime: ''
      })
    },
    deleteTime(index) {
      this.msForm.wxtimeList.splice(index, 1)
    },
    bhkschditchListChange() {
      this.$nextTick(() => {
        if (this.msForm.bhkschditchList.includes(2)) {
          this.$refs.bhkschComplexRef && this.$refs.bhkschComplexRef.setLinearDataList(this.labelparameterList)
          //回显小程序标签
          if (this.msForm.bhkschlabelList.length) {
            this.$refs.bhkschComplexRef && this.$refs.bhkschComplexRef.setEchoCheckDataCodeList(this.msForm.bhkschlabelList)
          }
        } else {
          this.$refs.bhkschComplexRef && this.$refs.bhkschComplexRef.setEchoCheckDataCodeList([])
          this.msForm.bhkschtype = '' //套餐分类
          this.msForm.wxtype = '' //频率
          this.msForm.wxdayList = [] //时间
          this.msForm.appoNum = '' //预约数量
          this.msForm.startTime = '' //开始时间
          this.msForm.endTime = '' //结束时间
          this.msForm.wxtimeList = []
          this.wxtimeArr = []
          this.msForm.bhkschlabelList = []
          this.msForm.basicBhkitmcombiList.forEach(item => {
            item.ifWxShow = false
          })
        }
      })
    },

    bhkschEventConfirm() {
      const arr = this.$refs.bhkschComplexRef.getCheckDataList()
      this.msForm.bhkschlabelList = arr.length > 0 ? arr.map(item => item.labelCode) : []
    },
    wxtypeChange() {
      this.msForm.wxdayList = [1]
    },
    eventSelectTime(num) {
      if (this.msForm.wxdayList.includes(num)) {
        this.msForm.wxdayList = this.msForm.wxdayList.filter(it => it !== num)
      } else {
        this.msForm.wxdayList.push(num)
      }
      this.$forceUpdate()
    },
    manyDay() {
      const year = new Date().getFullYear()
      const month = new Date().getMonth() + 1
      const d = new Date(year, month, 1, 0, 0, 0)
      const lastDay = new Date(d - 1000)
      return lastDay.getDate()
    },
    showFileList(fileList) {
      // console.log('fileList', fileList)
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
          this.msForm.rotationChart = this.fileList.length > 0 ? this.fileList.map(it => it.filePath).join(',') : null
        }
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
      this.msForm.rotationChart = this.fileList.length > 0 ? this.fileList.map(it => it.filePath).join(',') : null
      this.$forceUpdate()
    },
    async eventCopy() {
      this.isCopy = true
      this.oldRid = this.checkedRid
      // 获取左侧树当前选中的节点
      const currentNode = this.$refs.configSearchIndex.getCurrentNode()
      const appendNode = {
        name: '新建体检套餐',
        level: 2,
        rid: '000000',
        ifEnable: true,
        crptId: '000000',
        leaf: true
      }
      this.checkedRid = '000000'
      const parentNode = currentNode.parent
      this.$refs.configSearchIndex.appendChildNode(parentNode, appendNode)
      this.$nextTick(() => {
        this.$refs.progNameInput.focus()
      })
      // 清空表单数据
      Tool.clearData(this)
      this.$msSystem.get(this.api + '/npe/getBhkschDetail-1', { rid: this.oldRid }, true, true, this.setData, this.error)
      this.alldisabled = false
      // 操作栏按钮控制
      Tool.controlBtn(this, ['qx', 'bc'])
      if (this.mstabkey == 0) {
        this.isDiscrptNameLike = false
        this.rules.crptNameLike[0].required = true
      } else {
        this.isDiscrptNameLike = true
        this.rules.crptNameLike[0].required = false
      }
    },
    addPackage() {
      const addObj = {
        name: '新建体检套餐',
        rid: '0000', //新增科室rid
        ifEnable: true
      }
      this.hazardsNames = ''
      this.checkedRid = '0000'
      this.treeData.unshift(addObj)
      let checks = []
      if (this.checkBhkList.length) {
        checks = JSON.parse(JSON.stringify(this.checkBhkList))
      }
      this.$refs.configSearchIndex.setDataList(this.treeData)
      this.$nextTick(() => {
        this.msForm.settMethod = 1
        this.$refs.configSearchIndex.setCheckList(checks)
        this.$refs.configSearchIndex.setCurrentNode(addObj)
      })
    },
    //新增
    async add() {
      if (!this.alldisabled) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前套餐未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.oldRid = this.checkedRid
            this.addPackage()
            this.$nextTick(() => {
              this.$refs.progNameInput.focus()
            })
            Tool.clearData(this)
            this.alldisabled = false
            // 操作栏按钮控制
            Tool.controlBtn(this, ['qx', 'bc'])
            if (this.mstabkey == 0) {
              this.isDiscrptNameLike = false
              this.rules.crptNameLike[0].required = true
            } else {
              this.isDiscrptNameLike = true
              this.rules.crptNameLike[0].required = false
            }
          })
          .catch(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.checkedRid)
          })
        if (res !== 'confirm') return
      } else {
        this.oldRid = this.checkedRid
        this.addPackage()
        this.$nextTick(() => {
          this.$refs.progNameInput.focus()
        })
        Tool.clearData(this)
        this.alldisabled = false
        // 操作栏按钮控制
        Tool.controlBtn(this, ['qx', 'bc'])
        if (this.mstabkey == 0) {
          this.isDiscrptNameLike = false
          this.rules.crptNameLike[0].required = true
        } else {
          this.isDiscrptNameLike = true
          this.rules.crptNameLike[0].required = false
        }
      }
    },
    // 修改
    update() {
      this.alldisabled = false
      Tool.controlBtn(this, ['qx', 'bc', 'zcwh', 'mbpz'])
    },
    // 取消
    cancel() {
      this.alldisabled = true
      Tool.clearData(this)
      if (this.oldObj) {
        this.setData(JSON.parse(this.oldObj))
      }
      if (this.checkedRid == '0000') {
        this.checkedRid = this.oldRid
        this.treeData.shift()
        this.$refs.configSearchIndex.setDataList(this.treeData)
        this.$nextTick(() => {
          this.$refs.configSearchIndex.setCurrentNode(this.oldRid)
        })
      }
      if (this.checkedRid == '000000') {
        this.checkedRid = this.oldRid

        if (this.tabIndex) {
          this.$refs.configSearchIndex.setDataList(this.treeData)
          this.$nextTick(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.oldRid)
          })
        } else {
          const currentNode = this.$refs.configSearchIndex.getCurrentNode(this.checkedRid)
          const parentNode = this.$refs.configSearchIndex.getCurrentNode(currentNode.parent.data.crptId)
          parentNode.loaded = false
          parentNode.expand()
          setTimeout(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.checkedRid)
          }, 400)
        }
      }
      if (this.oldRid || (this.checkedRid !== '0000' && this.checkedRid !== '000000')) {
        // 操作栏按钮控制
        Tool.controlBtn(this, ['xz', 'xg', 'fz', 'sc', 'zcwh', 'mbpz', 'rz', 'plzd'])
      } else {
        // 操作栏按钮初始化
        Tool.initBtn(this)
      }
    },
    // 保存
    save() {
      this.$refs.msForm.validate(val => {
        if (val) {
          // 校验危害因素是必填 职业+放射混合
          if (!Tool.verifyHazards(this)) return
          // 验证项目组合是否都包含所选体检类型
          if (Tool.BhkitmcombiValidate(this)) return
          this.msForm.bhkschchgitmList.forEach(obj => {
            if (!obj.fkByChgitmId) {
              obj.fkByChgitmId = {
                rid: obj.rid
              }
            }
          })
          this.$store.commit('ROUTER_LOADING', true)
          if (this.msForm.crptNameLike) {
            this.msForm.ifCrptProg = true
          } else {
            this.msForm.ifCrptProg = false
          }
          this.msForm.bhkschPrintList = []
          this.templateLabel.map(e => {
            if (e.parameterPrintId) {
              this.msForm.bhkschPrintList.push({
                parameterPrintId: e.parameterPrintId,
                businessType: e.businessType
              })
            }
          })
          this.$msSystem.postJson(
            this.api + '/npe/addOrModifyBasicBhksch-1',
            this.msForm,
            true,
            true,
            data => {
              if (data.type === '00') {
                this.$store.commit('ROUTER_LOADING', false)
                this.$msSystem.message(data.mess, 'success')
                this.alldisabled = true
                // 操作栏按钮控制
                Tool.controlBtn(this, ['xz', 'xg', 'fz', 'sc', 'zcwh', 'mbpz', 'rz', 'plzd'])
                const ifEnable = this.$refs.configSearchIndex.isUse
                if (!this.msForm.ifEnable && !ifEnable) {
                  this.checkedRid = ''
                  this.fcrptId = ''
                } else {
                  this.checkedRid = data.rid
                  this.fcrptId = data.crptId
                }
                this.msForm.rid = data.rid
                // 是否企业套餐,1是 0否
                const ifCrptProg = this.mstabkey == 0 ? 1 : 0
                // 还原查询条件
                // this.$refs.configSearchIndex && this.$refs.configSearchIndex.setResetSearch()
                // 获取套餐
                this.getDataList(ifCrptProg)
                // 获取套餐详情
                if (!this.msForm.bhkschCode) {
                  this.$store.commit('ROUTER_LOADING', true)
                  this.$msSystem.get(this.api + '/npe/getBhkschDetail-1', { rid: this.msForm.rid }, true, true, this.setData, this.error)
                }
                // 获取查询的套餐
                if (!this.isUsebtn && !this.msForm.ifEnable) {
                  Tool.clearData(this)
                  this.oldObj = null
                  // 操作栏按钮初始化
                  Tool.initBtn(this)
                }
              } else {
                this.$msSystem.message(data.mess, 'error')
                this.$store.commit('ROUTER_LOADING', false)
              }
            },
            this.error
          )
        }
      })
    },

    // 删除
    del() {
      Tool.delet(this)
    },
    // 打印
    printer() {
      this.printList.dataList = []
      this.checkBhkList.map(e => {
        this.printList.dataList.push({ filepath: '', params: { rid: e.rid } })
      })
      this.$refs[this.frprint].showpreview(this.printList)
    },
    // 导出
    exportPDF() {
      this.printList.dataList = []
      this.checkBhkList.map(e => {
        this.printList.dataList.push({ filepath: '', fileName: e.progName, params: { rid: e.rid } })
      })
      this.$refs[this.frprint].exportpdf(this.printList)
    },
    // 早餐维护
    zcwh() {
      this.$refs.breakfastmaintenance.showDialog()
    },
    // 批量制单
    plzd() {
      // 跳转到子页面
      this.$router.push({ name: 'PackageBatch' })
    },
    // 打印机设置
    resetPrinter() {
      this.$refs.actionindex.setreportTypeList([CodeEnum.REPORT_TYPE_32.key])
    },
    // 退出当前模块
    eventExit() {
      Tool.eventExit(this)
    },
    searchTree() {
      // this.clearData()
    },
    // 清空表单数据
    clearData() {
      this.hazardsNames = ''
      this.$refs.unitindex && this.$refs.unitindex.setEchoCrptId()
      this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setEchoDataKey()
      this.$refs.uploadRef && this.$refs.uploadRef.setInitFilePathList([])
      this.$refs.selectsimple && this.$refs.selectsimple.setEchoCodeNo()
      // Object.assign(this.$data, this.$options.data.call(this))
      this.afterList = []
      this.checkedbhkschchgitmList = []
      this.msForm.bhkschchgitmList = []
      // this.msForm.bhkschbadrsnList = []
      this.msForm.rid = ''
      this.msForm.ifUsed = false
      this.breakfastfees = undefined
      this.fileList = []
      this.$refs.msForm.clearValidate()
      Object.assign(this.msForm, this.$options.data.call(this).msForm)
    },
    // MsTabMore切换事件
    async eventActive(index, bool = false) {
      Tool.tabActiveChange(this, index, bool)
    },
    // 判断套餐是否使用
    isUse(isuse) {
      this.isUsebtn = isuse
      if (!this.isUsebtn && !this.msForm.ifEnable) {
        Tool.clearData(this)
        this.oldObj = null
        this.checkedRid = ''
        this.$nextTick(() => {
          this.$refs.configSearchIndex.setCurrentNode()
        })
        // 操作栏按钮初始化
        Tool.initBtn(this)
      }
    },
    // 获取树形数据
    getDataList(ifCrptProg) {
      this.$store.commit('ROUTER_LOADING', true)
      const msForm1 = this.$refs.configSearchIndex.msForm || {}
      const ifExve = this.$refs.configSearchIndex?.msForm?.ifExve !== undefined ? this.$refs.configSearchIndex?.msForm?.ifExve : this.isReview ? true : null

      if (ifCrptProg === 0)
        return this.$msSystem.get(
          this.api + '/npe/getAllBhkschList-1',
          {
            peTypeListStr: msForm1?.peTypeList?.length ? msForm1.peTypeList.join(',') : null,
            bhkschditchListStr: msForm1?.bhkschditchList?.length ? msForm1.bhkschditchList.join(',') : null,
            ifCrptProg: ifCrptProg,
            ifExve: ifExve ? true : null
          },
          true,
          true,
          this.setSearchData,
          this.error
        )

      this.$msSystem.get(
        this.api + '/npe/getAllBhkschCrpList-1',
        {
          peTypeListStr: msForm1?.peTypeList?.length ? msForm1.peTypeList.join(',') : null,
          bhkschditchListStr: msForm1?.bhkschditchList?.length ? msForm1.bhkschditchList.join(',') : null,
          crptNameLike: msForm1?.crptNameLike === '' ? null : msForm1?.crptNameLike,
          progNameLike: this.$refs.configSearchIndex.searchValue === '' ? null : this.$refs.configSearchIndex.searchValue,
          ifExve: ifExve === '' ? null : ifExve,
          currentPage: this.$refs.configSearchIndex.currentPage || 1,
          pageSize: 40
        },
        true,
        true,
        this.setSearchData1,
        this.error
      )
    },
    // 设置查询数据
    // 通用套餐
    setSearchData(data) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        data.tjBhkschList.forEach(item => {
          item.name = item.title
          item.ifChoose = false
          item.ifEnable = true
          item.rid = this.$msSystem.uuid()
          item.subBhkschList.forEach(obj => {
            obj.ifEnableChild = obj.ifAbnormal
            obj.name = obj.progName
            obj.ifChoose = true
          })
          item.children = item.subBhkschList
          item.disabled = item.subBhkschList.length ? false : true
        })
        this.treeData = data.tjBhkschList
        this.$refs.configSearchIndex.setDataList(data.tjBhkschList)
        this.$nextTick(() => {
          this.$refs.configSearchIndex.setCurrentNode(this.checkedRid)
          if (this.checkedRid) {
            this.oldObj = JSON.stringify({ bhkschDetail: this.msForm, type: '00' })
          }
        })
      } else {
        this.$store.commit('ROUTER_LOADING', false)
        this.$msSystem.message(data.mess, 'error')
      }
    },
    // 企业套餐
    setSearchData1(data) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        data.crpList.forEach(item => {
          item.name = item.crptName
          item.ifChoose = false
          item.ifEnable = true
          item.rid = this.$msSystem.uuid()
        })
        this.treeData = data.crpList
        this.total = data.crpCount
        this.$refs.configSearchIndex.setDataList(data.crpList)
        this.$nextTick(() => {
          // const currentNode = this.isCopy ? this.$refs.configSearchIndex.getCurrentNode(this.oldRid) : this.$refs.configSearchIndex.getCurrentNode(this.checkedRid)
          const parentNode = this.$refs.configSearchIndex.getCurrentNode(this.fcrptId)

          if (parentNode) {
            // const parentNode = this.$refs.configSearchIndex.getCurrentNode(currentNode.parent.data.crptId)
            parentNode.loaded = false
            parentNode.expand()
            setTimeout(() => {
              this.$refs.configSearchIndex.setCurrentNode(this.checkedRid)
            }, 400)
          }
          if (this.checkedRid) {
            this.oldObj = JSON.stringify({ bhkschDetail: this.msForm, type: '00' })
          }
          this.isCopy = false
        })
      } else {
        this.$store.commit('ROUTER_LOADING', false)
        this.$msSystem.message(data.mess, 'error')
      }
    },
    // 点击树节点
    async selectChange(e) {
      if (this.checkedRid === e.rid) return
      Tool.controlBtn(this, ['xz', 'xg', 'fz', 'sc', 'zcwh', 'mbpz', 'rz', 'plzd'])
      if (!this.alldisabled && !Tool.isModify(this)) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前套餐未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.hazardsNames = ''
            if (this.treeData[0].rid == '0000') {
              this.treeData.shift()
              this.$refs.configSearchIndex.setDataList(this.treeData)
            }
            if (this.checkedRid == '000000') {
              this.$refs.configSearchIndex.setDataList(this.treeData)
            }
            if (this.checkedRid) {
              this.oldRid = this.checkedRid
            }
            this.checkedRid = e.rid
            this.alldisabled = true
            this.$refs.configSearchIndex.setCurrentNode(this.checkedRid)
            this.$store.commit('ROUTER_LOADING', true)
            this.$msSystem.get(this.api + '/npe/getBhkschDetail-1', { rid: e.rid }, true, true, this.setData, this.error)
          })
          .catch(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.checkedRid)
          })
        if (res !== 'confirm') return
      } else {
        this.hazardsNames = ''
        if (this.checkedRid == '000000') {
          this.$refs.configSearchIndex.remove({
            name: '新建体检套餐',
            level: 2,
            rid: '000000',
            ifEnable: true
          })
          this.$nextTick(() => {
            this.$refs.configSearchIndex.setCurrentNode(e.rid)
          })
        }
        this.alldisabled = true
        if (this.checkedRid) {
          this.oldRid = this.checkedRid
        }
        this.checkedRid = e.rid
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.get(this.api + '/npe/getBhkschDetail-1', { rid: e.rid }, true, true, this.setData, this.error)
      }
    },
    // 获取树节点多选
    eventCheckSelect(data, allData) {
      this.checkBhkList = data
      this.allCheckBhkList = allData
    },
    // 设置数据回显
    setData(data) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        this.bhkschCode = data.bhkschDetail.bhkschCode
        this.oldObj = JSON.stringify(data)
        this.isFirst = true
        this.ifComeWatch = true
        Tool.clearData(this)
        this.$nextTick(() => {
          this.msForm.rid = data.bhkschDetail.rid
          this.msForm = { ...this.msForm, ...data.bhkschDetail }
          this.msForm.fkByQueId.rid = data.bhkschDetail?.fkByQueId?.rid || ''
          this.fileList = []
          if (this.msForm.rotationChart !== '') {
            const arr = this.msForm.rotationChart?.split(',')
            arr?.forEach(item => {
              this.fileList.push({
                fileName: item?.split('/')[item?.split('/').length - 1],
                filePath: item
              })
            })

            this.$refs.uploadRef && this.$refs.uploadRef.setInitFilePathList([...this.fileList])
          }
          this.msForm.bhkschchgitmList?.forEach(obj => {
            this.$set(
              obj,
              'agreeAmount1',
              new BigNumber(obj.agreeAmount)
                .div(obj.cnum)
                .toFormat(2)
                .replace(',', '')
            )
            obj.ifEnable = obj.fkByChgitmId?.ifEnable === undefined ? obj.ifEnable : obj.fkByChgitmId?.ifEnable
          })
          // 报告打印模板配置
          this.templateLabel = data?.bhkschDetail?.bhkschPrintList || []
          const { workState, fkByCrptId, bhkschbadrsnList, breakfast, certType, gwType, sex } = data.bhkschDetail
          // 性别没有返回，设置为空，回显为全部
          if (!sex) {
            this.$set(this.msForm, 'sex', '')
          }
          this.bhkschditchListChange()
          const arr = []
          this.$nextTick(() => {
            Tool.filterWrkstaindex(this)
            // this.msForm.workState = workState
            //设置在岗状态
            this.$refs.wrkstaindex && this.$refs.wrkstaindex.setEchoWrkstaCode(workState)
            // 设置企业名称
            this.$refs.unitindex.setEchoCrptId && this.$refs.unitindex.setEchoCrptId(fkByCrptId && fkByCrptId.rid)
            this.eventCrptChange()
            // 处理危害因素类别
            Tool.handlerExpoHazards(this, bhkschbadrsnList || [])
            // 设置危害因素类别
            bhkschbadrsnList &&
              bhkschbadrsnList.length &&
              bhkschbadrsnList.forEach(obj => {
                arr.push(obj.hazards)
              })
            this.$refs.hazardindex && this.$refs.hazardindex.setEchoCheckDataCodeList(arr)
            // 设置早餐
            // this.$refs.breakfast && this.$refs.breakfast.setEchoCodeNo(breakfast)
            this.$refs[this.selectBusinessRef] && this.$refs[this.selectBusinessRef].setEchoDataKey(breakfast)
            const obj = this.$refs[this.selectBusinessRef].getData()
            this.breakfastrid = obj?.fkByChgitmId?.rid
            //设置发证类别
            this.$refs.selectsimple && this.$refs.selectsimple.setEchoCodeNo(certType)
            // 设置公卫分类
            this.$refs.selectsimplePbulic && this.$refs.selectsimplePbulic.setEchoCodeNo(gwType)
            if (this.msForm.bhkschbadrsnList.length > 0) {
              // 获取项目组合
              Tool.getHazardCombList(this, this.msForm.workState, this.msForm.bhkschbadrsnList)
                .then(data => {
                  // this.newBasicBhkitmcombiList = data
                  this.msForm.basicBhkitmcombiList.forEach(obj => {
                    data[0].forEach(item => {
                      if (obj.rid == item.rid) {
                        obj.ifMust = item.ifMust
                        obj.ifImportant = item.ifImportant
                        // obj.isFromWHYS = true
                        // this.$set(obj, 'isFromWHYS', true)
                      }
                    })
                  })
                })
                .catch(err => {})
            }
          })
          if (this.checkedRid === '000000') {
            this.msForm.progName = ''
            this.msForm.pyxName = ''
            this.msForm.rid = ''
            this.msForm.bhkschCode = ''
          }
        })
        this.$nextTick(() => {
          this.timmer = setTimeout(() => {
            this.oldData = this.$msSm.md5(JSON.stringify(this.msForm))
          }, 500)
        })
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    // 清除定时器
    TimeoutClear() {
      if (this.timmer === null) return
      clearTimeout(this.timmer)
      this.timmer = null
    },
    // 套餐名称
    progNameInput(e) {
      this.msForm.pyxName = this.$msBases.pyCamelChars(e)
    },

    // 体检类型修改
    changePeTypes() {
      this.isFirst = false
      Tool.eventClearRelatedTypeInfo(this, false)
    },

    // 企业名称回调
    eventCrptChange() {
      const str = this.$refs.unitindex.getCrpt()
      this.msForm.fkByCrptId = { rid: str && str.rid }
      this.$set(this.msForm, 'crptNameLike', (str && str.crptName) || '')
    },
    // 在岗状态回调
    eventWrkstaChange() {
      const str = this.$refs.wrkstaindex.getWrksta()
      this.msForm.workState = (str && str.wrkstaCode) || ''
      // 获取体检项目组合列表
      if (!this.msForm.basicBhkitmcombiList.length || !this.msForm.rid) return Tool.getBadrsnCodeList(this)
      // 弹框提示 是否更新项目组合
      Tool.updataBasicCombInfo(this)
    },
    // 危害因素文本识别
    hazardsNamesRecognize() {
      if (!this.hazardsNames) return
      Tool.hazardsNamesRecognize(this)
    },
    // 危害因素类别回调
    eventConfirm() {
      const arr = this.$refs.hazardindex.getCheckDataList() || []
      const tempArr = JSON.parse(JSON.stringify(this.msForm.bhkschbadrsnList))
      if (arr.length == 0) {
        this.basicBhkitmcombiList = []
        this.msForm.basicBhkitmcombiList = this.afterList || []
        this.msForm.bhkschchgitmList = this.checkedbhkschchgitmList
      }
      // 处理危害因素
      Tool.handlerExpoHazards(this, arr)
      // 设置危害因素文本-职业+放射
      Tool.expoHazardInfo(this, arr)
      // 判断危害因素是否发生变化
      const flag = Tool.ifChangeHazards(this, tempArr, this.msForm.bhkschbadrsnList)
      // 获取体检项目组合列表
      if (!this.msForm.basicBhkitmcombiList.length || flag || !this.msForm.rid) return Tool.getBadrsnCodeList(this)
      // 弹框提示：是否更新项目组合？
      Tool.updataBasicCombInfo(this)
    },
    //收费项目
    setBhkschchgitmList(data, breakfastfees) {
      let arr = []
      const bhkschchgitm = {}
      data.forEach(item => {
        if (item.chgitmList) {
          arr.push(...item.chgitmList)
        }
      })
      if (breakfastfees) {
        arr.push(breakfastfees)
      }
      arr.forEach(obj => {
        this.$set(obj, 'cnum', '')
        this.$set(obj, 'agreeAmount1', '')
        this.$set(obj, 'agreeAmount', '')
        this.$set(obj, 'originalPrice', '')
        this.$set(obj, 'discAmount', '')
        this.$set(obj, 'ifMust', true)
      })
      arr = arr.concat(this.checkedbhkschchgitmList).sort((a, b) => a.num - b.num)
      // 收费项目去重,收费项目数量统计
      this.msForm.bhkschchgitmList = arr.reduce(function(item, next) {
        if (next.ifMefee) {
          next.cnum = 1
          bhkschchgitm[next.rid] ? '' : (bhkschchgitm[next.rid] = true && item.push(next))
        } else {
          if (bhkschchgitm[next.rid]) {
            item.forEach(obj => {
              if (obj.rid == next.rid) obj.cnum += 1
            })
          } else {
            bhkschchgitm[next.rid] = true
            next.cnum = 1
            item.push(next)
          }
        }
        return item
      }, [])
      this.msForm.amoutReceivable = 0
      this.msForm.bhkschchgitmList.forEach(obj => {
        obj.originalPrice = obj.amouMoney
        obj.agreeAmount1 = obj.amouMoney
        obj.agreeAmount = new BigNumber(obj.agreeAmount1)
          .times(obj.cnum)
          .toFormat(2)
          .replace(',', '')
        obj.discAmount = 0
        //设置套餐原价
        const num = +new BigNumber(obj.originalPrice)
          .times(obj.cnum)
          .toFormat(2)
          .replace(',', '')
        this.msForm.amoutReceivable = num + this.msForm.amoutReceivable
        // 选择项目组合后设置协议金额等于套餐原价
        this.msForm.agreeAmount = this.msForm.amoutReceivable
      })
      Tool.setDiscountChgitmList(this)
    },
    // 发证类别
    eventSimpleCodeChange() {
      const obj = this.$refs.selectsimple.getSimpleCode()
      this.msForm.certType = obj?.codeNo || ''
    },
    // 公卫分类
    eventSimpleCodePublicChange() {
      const obj = this.$refs.selectsimplePbulic.getSimpleCode()
      this.msForm.gwType = obj?.codeNo
      if (this.msForm.gwType) {
        this.$refs.msForm.clearValidate(['gwType'])
      }
    },
    breakfastEventChange() {
      let ind = null
      if (this.breakfastrid) {
        ind = this.msForm.bhkschchgitmList.findIndex(item => {
          return item.fkByChgitmId?.rid == this.breakfastrid || item.rid == this.breakfastrid
        })
        if (ind >= 0) {
          this.msForm.bhkschchgitmList.splice(ind, 1)
        }
      }
      this.isFirst = false
      const obj = this.$refs[this.selectBusinessRef].getData()
      this.msForm.breakfast = obj?.breakfast || null
      this.breakfastfees = obj?.fkByChgitmId || null
      if (this.breakfastfees) {
        this.breakfastrid = this.breakfastfees.rid
        this.$set(this.breakfastfees, 'cnum', 1)
        this.$set(this.breakfastfees, 'agreeAmount1', '')
        this.$set(this.breakfastfees, 'agreeAmount', '')
        this.$set(this.breakfastfees, 'originalPrice', '')
        this.$set(this.breakfastfees, 'ifMust', true)
        this.msForm.bhkschchgitmList.splice(ind, 0, this.breakfastfees)
      }
    },
    // 协议金额改变触发
    agreeAmountchange(v) {
      let value = v.replace(/[^\d.]/g, '') // 只能输入数字和.
      value = value.replace(/^\./g, '') //第一个字符不能是.
      value = value.replace(/\.{2,}/g, '.') // 不能连续输入.
      value = value.replace(/(\.\d+)\./g, '$1') // .后面不能再输入.
      value = value.replace(/^0+(\d)/, '$1') // 第一位0开头，0后面为数字，则过滤掉，取后面的数字
      value = value.replace(/(\d{15})\d*/, '$1') // 最多保留15位整数
      value = value.replace(/(\.\d{2})\d*/, '$1') // 最多保留2位小数
      this.msForm.agreeAmount = value
      // 根据协议价格，平均分配收费项目价格
      Tool.setAverageDiscountChgitmList(this, value)
    },
    // 数量改变触发
    cnumchange(row, index) {
      this.msForm.agreeAmount = 0
      this.msForm.amoutReceivable = 0
      this.msForm.bhkschchgitmList.forEach((obj, i) => {
        //设置套餐原价
        const num = +new BigNumber(obj.originalPrice || 0)
          .times(obj.cnum || 0)
          .toFormat(2)
          .replace(',', '')
        this.msForm.amoutReceivable = num + this.msForm.amoutReceivable
        //设置协议金额
        this.msForm.agreeAmount = +new BigNumber(+this.msForm.agreeAmount + +obj.agreeAmount1 * obj.cnum).toFormat(2).replace(',', '')
        obj.discAmount = new BigNumber(new BigNumber(+obj.originalPrice).minus(+obj.agreeAmount1))
          .times(+obj.cnum)
          .toFormat(2)
          .replace(',', '')
      })
      row.agreeAmount = new BigNumber(row.cnum || 0)
        .times(row.originalPrice || 0)
        .minus(row.discAmount)
        .toFormat(2)
        .replace(',', '')
      row.agreeAmount1 = !row.agreeAmount1 ? '0.00' : parseFloat(row.agreeAmount1).toFixed(2)
    },
    // 获取套餐可选早餐
    getBreakfastList() {
      Tool.getBreakfastList(this)
    },
    // 打开项目组合弹窗
    opencomb() {
      this.$refs.comb && this.$refs.comb.setShow(this.msForm)
    },
    // 项目组合弹窗确认回调
    eventCombConfirm(arr) {
      const list = []
      this.basicBhkitmcombiList?.forEach(item => {
        list.push(item.rid)
      })
      // 后选中的项目组合
      this.afterList = arr
        .filter(item => {
          return list.indexOf(item.rid) == -1
        })
        .filter(item => {
          return !item.eqReplace
        })
      this.msForm.basicBhkitmcombiList = arr || []
      this.setBhkschchgitmList(this.msForm.basicBhkitmcombiList, this.breakfastfees)
      // 合并后选中的收费项目
      const resetList = []
      this.msForm.bhkschchgitmList.forEach(obj => {
        resetList.push(obj.rid)
      })
      const resetArr = this.checkedbhkschchgitmList.filter(obj => {
        return resetList.indexOf(obj.rid) == -1
      })
      this.msForm.bhkschchgitmList = this.msForm.bhkschchgitmList.concat(resetArr).sort((a, b) => a.num - b.num)
    },
    // 打开收费项目弹窗
    opencharge() {
      this.$refs.charge.itemVisible = true
      this.getChargeList()
    },
    // 收费项目弹窗
    getChargeList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getChgitmAllList-1', {}, true, true, this.setChargeList, this.error)
    },
    setChargeList(data) {
      if (data.type === '00') {
        this.$store.commit('ROUTER_LOADING', false)
        const ifEnableList = []
        this.msForm.bhkschchgitmList.forEach(obj => {
          if (!obj.ifEnable) {
            if (obj?.fkByChgitmId) {
              ifEnableList.push(obj.fkByChgitmId)
            } else {
              ifEnableList.push(obj)
            }
          }
          data.chgitmList.forEach(item => {
            if ((obj?.fkByChgitmId && obj.fkByChgitmId.chgitmName == item.chgitmName) || obj.chgitmName == item.chgitmName) {
              item.originalPrice = obj.originalPrice
              item.cnum = obj.cnum
              item.checked = true
              if (obj.ifMust) {
                item.ifMust = true
              }
            }
          })
        })
        data.chgitmList.ifEnableList = ifEnableList
        this.chargeList = data.chgitmList
      } else {
        this.$msSystem.message(data.mess, 'error')
        this.$store.commit('ROUTER_LOADING', false)
      }
    },
    // 收费项目弹窗确认回调
    eventChargeConfirm(arr) {
      // 后选中的收费项目
      this.checkedbhkschchgitmList = arr.filter(item => {
        return !item.ifMust
      })
      this.isFirst = false
      const newArr = []
      arr.forEach(e => {
        const res = this.msForm.bhkschchgitmList.find(e1 => e1.rid === e.rid)
        if (!res) {
          newArr.push(e)
        } else {
          newArr.push(res)
        }
      })
      this.msForm.bhkschchgitmList = newArr
    },
    // 健康证免费设置协议金额，套餐原价为0
    ifHealthFreeChange() {
      if (this.msForm.bhkschPeTypeList.indexOf(CodeEnum.PE_EMPLOYED.key) != -1) {
        if (this.msForm.ifHealthFree) {
          this.msForm.agreeAmount = 0
          this.agreeAmountchange('0')
        } else {
          this.msForm.agreeAmount = this.msForm.agreeAmount != 0 ? this.msForm.agreeAmount : this.msForm.amoutReceivable
          this.agreeAmountchange(this.msForm.agreeAmount.toString())
        }
      }
    },
    rightboxscroll(offsetWidth, offsetHeight) {
      this.rightboxHeight = offsetHeight
      this.rightboxWidth = offsetWidth
      if (this.rightboxWidth < this.tableboxrightwidth) {
        document.getElementsByClassName('formstyle')[0].style.width = this.tableboxrightwidth + 'px'
      } else {
        document.getElementsByClassName('formstyle')[0].style.width = this.rightboxWidth + 'px'
      }
    },
    formboxscroll(offsetWidth, offsetHeight) {
      this.formboxHeight = offsetHeight
    },
    leftscroll(offsetWidth, offsetHeight) {
      this.leftHeight = offsetHeight + 30
    },
    rightscroll(offsetWidth, offsetHeight) {
      this.rightHeight = offsetHeight + 30
    },
    tableboxright(offsetWidth, offsetHeight) {
      this.tableboxrightwidth = offsetWidth + 330
      if (this.rightboxWidth < this.tableboxrightwidth) {
        document.getElementsByClassName('formstyle')[0].style.width = this.tableboxrightwidth + 'px'
      } else {
        document.getElementsByClassName('formstyle')[0].style.width = this.rightboxWidth + 'px'
      }
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
    // 若这个人员同时无新增，修改，复制按钮权限，则取消和保存按钮同时不展示
    canShowQxOrBcBtn() {
      const xzFlag = this.$msValidate.checkbtns('4db297d755d6b028')
      const xgFlag = this.$msValidate.checkbtns('a65acd19953df52f')
      const fzFlag = this.$msValidate.checkbtns('461a3e3dc7f5c7b4')
      if (!xzFlag && !xgFlag && !fzFlag) {
        const qxBtnIndex = this.layoutActionList.findIndex(d => d.name === 'qx')
        if (qxBtnIndex !== -1) this.layoutActionList.splice(qxBtnIndex, 1)
        const bcBtnIndex = this.layoutActionList.findIndex(d => d.name === 'bc')
        if (bcBtnIndex !== -1) this.layoutActionList.splice(bcBtnIndex, 1)
      }
    }
  },
  beforeCreate() {},
  created() {
    // 获取是否包含微信（本地存储）
    this.getIfWechat()
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    // 获取早餐列表
    Tool.getBreakfastList(this)

    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
    // 获取报告模板
    Tool.getReportTemplateList(this)
    // tab切换（企业 | 通用）
    this.canShowQxOrBcBtn()
    this.$msApiCache.parameterCacheValue(this, CodeEnum.IF_PACKAGE_REVIEW.key, parameterValue => {
      this.isReview = parameterValue == '1' ? true : false
      this.eventActive(0)
    })
    this.$msBases.listenDocumentWH(document.getElementsByClassName('right'), this.rightboxscroll)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('formbox'), this.formboxscroll)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('leftscroll'), this.leftscroll)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('rightscroll'), this.rightscroll)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('tablebox-right'), this.tableboxright)
  },
  updated() {},
  beforeDestroy() {
    this.TimeoutClear()
  }
}
</script>

<style lang="less" scoped>
.file-box {
  position: relative;
  max-width: 200px;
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
.time-box {
  display: flex;
  align-items: center;
  .line {
    width: 20px;
    height: 1px;
    margin: 0 3px 8px;
    background: #c6cfde;
  }
  /deep/.ms-time-picker {
    width: 120px !important;
    .el-input__inner {
      height: 28px !important;
      padding: 0 26px 0 8px !important;
      font-size: 12px !important;
      font-weight: 400 !important;
      line-height: 26px !important;
      color: #202937 !important;
      background: #fff !important;
      border: 1px solid #c6cfde;
      border-radius: 4px !important;
    }
    .el-input__prefix,
    .el-input__suffix {
      top: -5px !important;
    }
    .el-input__prefix {
      display: none !important;
    }
    &.is-disabled {
      .el-input__inner {
        background: #f2f7f9 !important;
        border: 1px solid #c6cfde !important;
      }
    }
  }
}
.week-grid-container {
  display: grid;
  grid-template-rows: 24px;
  grid-template-columns: 72px 72px 72px 72px 72px 72px 72px;
  padding-bottom: 20px;
  padding-left: 110px;
  &-item {
    line-height: 24px;
    text-align: center;
    cursor: pointer;
    background: #fff;
    border: 1px solid #c6cfde;
  }
  .active {
    color: #41b678;
    background: #f1fcfe;
    border: 1px solid #41b678;
    box-shadow: 0 1px 0 0 #e3e7ed, 0 1px 0 0 #f5f7fb;
  }
}
.month-grid-container {
  display: grid;
  grid-template-rows: 24px 24px 24px 24px 24px;
  grid-template-columns: 72px 72px 72px 72px 72px 72px 72px;
  padding-bottom: 20px;
  padding-left: 110px;
  &-item {
    line-height: 24px;
    text-align: center;
    cursor: pointer;
    background: #fff;
    border: 1px solid #c6cfde;
  }
  .active {
    color: #41b678;
    background: #f1fcfe;
    border: 1px solid #41b678;
    box-shadow: 0 1px 0 0 #e3e7ed, 0 1px 0 0 #f5f7fb;
  }
}
.disabled2 {
  display: inline-block;
  width: 14px;
  height: 14px;
  background: url('../../../src/assets/ico/disable2.svg');
}
/deep/.config-search-index {
  background: transparent;
}
/deep/ .el-tree {
  background: transparent;
}
.ms-form /deep/.el-form-item.is-required .el-form-item__label::before {
  display: none;
}
.ms-select {
  width: 100% !important;
}
.package-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .content_container {
    display: flex;
    width: 100%;
    height: calc(100% - 52px);
    .left {
      display: flex;
      flex-direction: column;
      width: 450px;
      height: 100%;
    }
    .right {
      width: calc(100% - 450px);
      height: 100%;
      overflow-x: auto;
      overflow-y: auto;
      .formstyle {
        display: flex;
        flex-direction: column;
        width: 100%;
        min-width: 850px;
        .formbox {
          display: flex;
          flex-direction: column;
          .first {
            display: flex;
            margin-top: 8px;
          }
          .money {
            font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
            font-size: 16px;
            font-weight: 500;
            color: #5068a1;
            text-align: left;
          }
        }
        .tablebox {
          display: flex;
          flex: 1;
          &-left {
            width: 330px;
            .ms-button-text-icon-28 {
              background: white !important;
              border: none !important;
              box-shadow: none !important;
            }
            /deep/.el-table th.el-table__cell > .cell {
              display: block !important;
            }
          }
          &-right {
            flex: 1;
            .ms-button-text-icon-28 {
              background: white !important;
              border: none !important;
              box-shadow: none !important;
            }
            /deep/.ms-input .el-input__inner {
              height: 20px !important;
            }
            /deep/.ms-table .el-table__body tr td {
              left: -1px;
              border-right: none !important;
              border-left: 1px solid #c6cfde;
            }
            /deep/.ms-table thead tr th {
              left: -1px;
              border-right: none !important;
              border-left: 1px solid #c6cfde;
            }
          }
          .choose {
            font-size: 12px !important;
            color: rgba(38, 131, 235, 1) !important;
          }
        }
      }
    }
  }
}
.ms-subtitle-button {
  margin-left: 9px;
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
    content: url('../../assets/images/basic/edit.svg');
  }
  &-add {
    content: url('../../assets/images/basic/add.svg');
  }
}
.symptom-box {
  width: 1000px;
  margin-bottom: 20px;
  margin-left: 110px;
  border-left: 1px solid #c6cfde;
  &-title {
    height: 30px;
    line-height: 30px;
    color: rgba(20, 40, 93, 1);
    background: rgba(222, 230, 238, 1);
    border-top: 1px solid #c6cfde;
    // > div {
    //   border-bottom: none !important;
    // }
  }
  &-content {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    .symptom-box-col {
      background: #fff;
    }
  }
  .symptom-box-row {
    display: flex;
    .symptom-box-col {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 0;
      padding: 5px 10px;
      font-size: 12px;
      color: #202937;
      border-right: 1px solid #c6cfde;
      border-bottom: 1px solid #c6cfde;

      // &:nth-child(n + 2) {
      //   border-left: 1px solid #c6cfde;
      // }
    }
  }
}
.table-spectial {
  /deep/ .el-table__body tr td {
    position: relative;
  }
  .positon-ab {
    position: absolute;
    top: 0;
    left: 0;
    height: 12px;
    font-size: 12px;
    line-height: 12px;
    color: #2683eb;
  }
}
</style>
