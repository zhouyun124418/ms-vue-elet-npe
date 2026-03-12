<template>
  <div class="package-index">
    <!-- 主体内容 -->
    <div class="content_container">
      <!-- 左侧 -->
      <div class="left">
        <el-table ref="tablePackage" class="ms-table" header-row-class-name="ms-headline" height="100%" max-height="100%" :data="packageList" stripe highlight-current-row @row-click="handleRowClick">
          <template slot="empty">
            <empty-index style="margin: 50px auto !important" :type="2"></empty-index>
          </template>
          <el-table-column prop="progName" label="套餐名称" min-width="150"></el-table-column>
        </el-table>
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
                    <unit-index innerWidth="100%" ref="unitindex" @eventCrptChange="eventCrptChange" :disabled="alldisabled || (msForm.ifUsed && checkedRid !== '000000')" placeholder="请选择" :clearable="false"></unit-index>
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
                    <el-select class="ms-select" popper-class="ms-select-popper" multiple v-model="msForm.bhkschditchList" placeholder="请选择" :disabled="alldisabled || true" clearable @change="bhkschditchListChange">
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
                  <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="msForm.basicBhkitmcombiList" border stripe>
                    <template slot="empty">
                      <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
                    </template>
                    <el-table-column prop="bhkitmcombiName" label="项目组合" header-align="center" align="left">
                      <template slot-scope="scope">
                        <span style="margin-left:-8px;color:red;" v-if="scope.row.ifMust">*</span>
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
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
import CommonJS from '@/views/medical/js/common'
import Comb from '../../components/comb.vue'
import Charge from '../../components/charge.vue'
import BigNumber from 'bignumber.js'
BigNumber.config({ FORMAT: { decimalSeparator: '.' } })
import Tool from '../../js/Tool'
export default {
  name: 'PackageIndex',
  components: { Comb, Charge },
  props: {
    rawData: {
      type: Object,
      default() {
        return {}
      }
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      codeEnum: CodeEnum,
      tool: Tool,
      menuCode: '146cfb612832aee7',
      packageList: [],
      alldisabled: false,
      peTypeList: [],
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
      chargeList: [],
      num: 0,
      // pdf打印导出
      uid: '',
      printList: {
        reportType: CodeEnum.REPORT_TYPE_32.key,
        api: '/npe/getBhkschReport-1',
        dataList: [],
        requestmode: 'get'
      },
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
      iconShow: true,
      isShowWorkState: false, // 是否显示在岗状态
      isshowexpoHazards: false, // 是否显示接触危害因素
      isshowexpoRaHazards: false, // 是否显示接触放射危害因素
      ifshowHealthFree: false, // 是否显示健康证是否免费,发证类别
      ifShowPublic: false, // 是否显示公卫分类码表
      ifWechat: false, // 是否包含微信,
      hazardsNames: '', // 危害因素文本识别
      bhkschCode: '', // 日志查询code
      questionnaireList: []
    }
  },

  watch: {
    msForm: {
      handler() {
        this.$nextTick(() => this.$msSystem.formErrorDiv(this, document.querySelector(`.right`)))
      },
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
    initData() {
      if (this.flag1 && this.flag2) {
        this.packageList = this.rawData.bhkschList ?? []
        this.$nextTick(() => {
          if (this.packageList[0]) {
            this.handleRowClick(this.packageList[0])
            this.setTableCurrentRow()
          }
        })
      }
    },
    async getIfWechat() {
      // 获取套餐渠道
      Tool.getBhkschDitchList(this)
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
    // 保存
    save() {
      return new Promise((resolve, reject) => {
        if (!this.checkedRid) {
          this.$msSystem.message('请先选择套餐！', 'error')
        }
        this.$refs.msForm.validate(val => {
          if (val) {
            // 校验危害因素是必填 职业+放射混合
            if (!Tool.verifyHazards(this)) return reject()
            // 验证项目组合是否都包含所选体检类型
            if (Tool.BhkitmcombiValidate(this)) return reject()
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
                  this.msForm.rid = data.rid
                  this.checkedRid = data.rid
                  this.$store.commit('ROUTER_LOADING', true)
                  this.$msSystem.get(this.api + '/npe/getBhkschDetail-1', { rid: data.rid }, true, true, this.setData, this.error)
                  resolve()
                } else {
                  this.$msSystem.message(data.mess, 'error')
                  this.$store.commit('ROUTER_LOADING', false)
                  reject()
                }
              },
              () => {
                this.error
                reject()
              }
            )
          }
        })
      })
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
    // todo start
    handleRowClick(row) {
      if (this.oldData && this.$msSm.md5(JSON.stringify(this.msForm)) != this.oldData) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('当前套餐未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            if (this.checkedRid) {
              this.oldRid = this.checkedRid
            }
            this.checkedRid = row.rid
            this.$store.commit('ROUTER_LOADING', true)
            this.$msSystem.get(this.api + '/npe/getBhkschDetail-1', { rid: row.rid }, true, true, this.setData, this.error)
          })
          .catch(() => {
            this.setTableCurrentRow()
          })
      } else {
        if (this.checkedRid) {
          this.oldRid = this.checkedRid
        }
        this.checkedRid = row.rid
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.get(this.api + '/npe/getBhkschDetail-1', { rid: row.rid }, true, true, this.setData, this.error)
      }
    },
    setTableCurrentRow() {
      const row = this.packageList.find(item => item.rid === this.checkedRid)
      this.$refs.tablePackage.setCurrentRow(row)
    },
    setData(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
      this.bhkschCode = data.bhkschDetail.bhkschCode
      this.oldObj = JSON.stringify(data)
      this.isFirst = true
      this.ifComeWatch = true
      Tool.clearData(this)
      this.$nextTick(() => {
        this.msForm.rid = data.bhkschDetail.rid
        this.msForm = { ...this.msForm, ...data.bhkschDetail }
        this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.progName)
        // 根据项目组合中项目顺序排序
        // const bhkschchgitmListTemp = []
        // this.msForm.basicBhkitmcombiList.forEach(item => {
        //   bhkschchgitmListTemp.push(...item.chgitmList)
        // })
        // this.msForm.bhkschchgitmList.forEach(item => {
        //   const obj = bhkschchgitmListTemp.find(t => t.rid === item.fkByChgitmId?.rid)
        //   if (obj) {
        //     this.$set(item, 'num', obj.num)
        //   } else {
        //     this.$set(item, 'num', null)
        //   }
        // })
        // this.msForm.bhkschchgitmList.sort((a, b) => a.num - b.num)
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
        // 设置套餐渠道
        this.msForm.bhkschditchList = [1]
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
                this.newBasicBhkitmcombiList = data
                this.msForm.basicBhkitmcombiList.forEach(obj => {
                  this.newBasicBhkitmcombiList.forEach(item => {
                    if (obj.rid == item.rid) {
                      obj.ifMust = item.ifMust
                      obj.ifImportant = item.ifImportant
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
    },
    async submit() {
      try {
        await this.save()
      } catch (error) {
        return Promise.reject()
      }
      return new Promise((resolve, reject) => {
        this.$store.commit('ROUTER_LOADING', true)
        this.$msSystem.get(
          this.api + '/npe/checkPackageDatas-1',
          { rid: this.rawData.rid },
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') {
              this.$msSystem.message(data.mess, 'error')
              reject()
              return
            } else {
              resolve()
            }
          },
          this.error
        )
      })
    },
    // todo end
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
      this.msForm.certType = obj.codeNo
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
    }
  },
  beforeCreate() {},
  created() {
    // 获取是否包含微信（本地存储）
    this.getIfWechat()
  },
  mounted() {
    // window['eventTabsWillRemove'] = this.eventExit
    // 获取早餐列表
    Tool.getBreakfastList(this)

    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
      this.flag1 = true
      this.initData()
    })
    // 获取报告模板
    Tool.getReportTemplateList(this).then(() => {
      this.flag2 = true
      this.initData()
    })
    // tab切换（企业 | 通用）
    // this.eventActive(0)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('right'), this.rightboxscroll)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('formbox'), this.formboxscroll)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('leftscroll'), this.leftscroll)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('rightscroll'), this.rightscroll)
    this.$msBases.listenDocumentWH(document.getElementsByClassName('tablebox-right'), this.tableboxright)
    // this.initData()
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
  background: url('~@/assets/ico/disable2.svg');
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
    // height: calc(100% - 52px);
    height: 100%;
    .left {
      display: flex;
      flex-direction: column;
      width: 450px;
      height: 100%;
      .ms-table /deep/ .ms-headline th {
        font-family: var(--headlineSpanFontFamily) !important;
        font-size: var(--headlineSpanFontSize) !important;
        font-weight: var(--headlineSpanFontWeight) !important;
        color: var(--headlineSpanColor) !important;
        background-color: transparent !important;
      }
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
    content: url('~@/assets/images/basic/edit.svg');
  }
  &-add {
    content: url('~@/assets/images/basic/add.svg');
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
</style>
