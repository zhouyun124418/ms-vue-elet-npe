<template>
  <!-- 组织机构管理 -->
  <div class="basic-organ-index">
    <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @xz="add" @xg="update" @qx="cancel" @bc="save" @sc="del" @eventExit="eventExit"></action-index>
    <div class="content_container">
      <!-- 左侧 -->
      <div class="left" style="height:calc(100vh - 55px);">
        <!-- 查询 -->
        <config-search-index ref="configSearchIndex" @eventSelectChange="selectChange" :only-key="onlyKey" :show-switch="true"></config-search-index>
      </div>
      <div class="right">
        <ms-headline title="机构信息"></ms-headline>
        <!-- 统一社会信用代码 91320105679046362F  913201056790463622-->
        <!-- <ms-scrollbar-y style=" height:calc(100vh - 100px)"> -->
        <div class="basic-organ-index-scroll" style="width:100%;height:calc(100% - 35px);overflow-x: hidden;overflow-y: auto;">
          <el-form class="ms-form formstyle" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
            <div class="inputlist" :key="currentUid">
              <el-form-item label-width="110px" label="统一社会信用代码" prop="unit.socialCode">
                <el-input style="width:578px!important;" ref="socialCodeInput" class="ms-input" v-model="msForm.unit.socialCode" :disabled="alldisabled" clearable></el-input>
              </el-form-item>
              <el-form-item label-width="110px" label="门店编码" prop="unit.unitCode">
                <el-input v-if="isUnitUse == 'false'" style="width:578px!important;" ref="socialCodeInput" class="ms-input" v-model="msForm.unit.unitCode" :disabled="alldisabled" clearable></el-input>
                <el-input v-else style="width:578px!important;" ref="socialCodeInput" class="ms-input" v-model="msForm.unit.unitCode" :disabled="true" clearable></el-input>
              </el-form-item>
              <!-- 机构名称 -->
              <el-form-item label-width="110px" label="机构名称" prop="unit.unitName">
                <el-input style="width:578px!important;" class="ms-input" maxlength="100" v-model="msForm.unit.unitName" :disabled="alldisabled" clearable></el-input>
              </el-form-item>
              <!-- 上级机构 -->
              <el-form-item label-width="110px" label="上级机构" prop="upUnit.unitLevelCode">
                <el-select class="ms-select" style="width:578px!important;" popper-class="ms-select-popper" v-model="msForm.upUnit.unitLevelCode" placeholder="请选择" :disabled="alldisabled">
                  <el-option v-for="item in upUnitList" :key="item.unitLevelCode" :label="item.unitName" :value="item.unitLevelCode"></el-option>
                </el-select>
              </el-form-item>
              <!-- 区域 -->
              <el-form-item label-width="110px" label="区域" prop="unit.fkByZoneId.rid">
                <ms-cascader-area ref="msCascaderAreaRef" @change="change" zoneCode12From="000000000000" zoneTypeMax="1" zoneTypeMin="4" :clearable="true" :disabled="alldisabled"></ms-cascader-area>
              </el-form-item>
              <!-- 机构地址 -->
              <el-form-item label-width="110px" label="机构地址" prop="unit.unitAddr">
                <el-input style="width:578px!important;" class="ms-input" maxlength="400" v-model="msForm.unit.unitAddr" :disabled="alldisabled" clearable></el-input>
              </el-form-item>
              <!-- 营业时间段 -->
              <div class="time-box">
                <el-form-item label-width="110px" label="营业时间段">
                  <el-time-picker
                    class="ms-time-picker"
                    :disabled="alldisabled"
                    v-model="msForm.unitApp.tradeStartTime"
                    value-format="HH:mm"
                    format="HH:mm"
                    :picker-options="{
                      selectableRange: `00:00:00 - ${msForm.unitApp.tradeEndTime ? msForm.unitApp.tradeEndTime + ':00' : '23:59:00'}`,
                      format: 'HH:mm'
                    }"
                    placeholder="请选择"
                  ></el-time-picker>
                </el-form-item>
                <div class="line"></div>
                <el-form-item>
                  <el-time-picker
                    class="ms-time-picker"
                    :disabled="alldisabled"
                    v-model="msForm.unitApp.tradeEndTime"
                    value-format="HH:mm"
                    format="HH:mm"
                    :picker-options="{
                      selectableRange: `${msForm.unitApp.tradeStartTime ? msForm.unitApp.tradeStartTime + ':00' : '00:00:00'}-23:59:00`
                    }"
                    placeholder="请选择"
                  ></el-time-picker>
                </el-form-item>
                <el-form-item label-width="110px" label="可预约人数" prop="unitApp.appoNum">
                  <el-input style="width:203px!important;" class="ms-input" v-model="msForm.unitApp.appoNum" :disabled="alldisabled" clearable @input="$msValidate.number($data['msForm'].unitApp, 'appoNum', -1, 0, 0, undefiend)"></el-input>
                </el-form-item>
              </div>
              <!--dui,xiu er-->
              <div style="display:flex;width:688px" class="time-box">
                <el-form-item label-width="110px" label="营业日期">
                  <el-select class="ms-select" popper-class="ms-select-popper" @change="typeChange" v-model="msForm.unitApp.canTradeType" placeholder="请选择" :disabled="alldisabled" clearable>
                    <el-option label="每周" :value="1"></el-option>
                    <el-option label="每月" :value="2"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label-width="120px" style="flex:1" label="采血截止时间">
                  <el-time-picker class="ms-time-picker" :disabled="alldisabled" v-model="msForm.unitApp.collectEndTime" value-format="HH:mm" format="HH:mm" placeholder="请选择"></el-time-picker>
                </el-form-item>
              </div>
              <el-row style="width:98%;" v-if="msForm.unitApp.canTradeType == 1">
                <div class="week-grid-container">
                  <div class="week-grid-container-item" :class="{ active: msForm.unitApp.canTradeDate.includes(index + 1 + '') }" @click="!alldisabled && eventSelectTime(index + 1 + '')" v-for="(item, index) in weekArr" :key="index">星期{{ item }}</div>
                </div>
              </el-row>
              <el-row style="width:98%;" v-if="msForm.unitApp.canTradeType == 2">
                <div class="month-grid-container">
                  <div class="week-grid-container-item" :class="{ active: msForm.unitApp.canTradeDate.includes(item + '') }" @click="!alldisabled && eventSelectTime(item + '')" v-for="(item, index) in 31" :key="index">{{ item }}</div>
                </div>
              </el-row>
              <div>
                <!-- 经纬度 小程序维护 -->
                <el-form-item label-width="110px" label="经度">
                  <!-- <el-input style="width:578px!important;" class="ms-input" maxlength="50" v-model="msForm.unit.location" readonly :disabled="alldisabled" clearable @focus="showTxMap"><i class="el-input__icon ms-input-icon" slot="suffix" @click="showTxMap"></i></el-input> -->
                  <el-input style="width:300px!important;" class="ms-input" maxlength="50" v-model="msForm.unit.locationY" :disabled="alldisabled" clearable></el-input>
                </el-form-item>
                <el-form-item label-width="34px" label="纬度">
                  <el-input style="width:244px!important;" class="ms-input" maxlength="50" v-model="msForm.unit.locationX" :disabled="alldisabled" clearable></el-input>
                </el-form-item>
              </div>
              <div>
                <!-- 官网 -->
                <el-form-item label-width="110px" label="官网" prop="unit.unitWebsite">
                  <el-input style="width:300px!important;" class="ms-input" maxlength="200" v-model="msForm.unit.unitWebsite" :disabled="alldisabled" clearable></el-input>
                </el-form-item>

                <!-- 邮箱 -->
                <el-form-item label-width="34px" label="邮箱" prop="unit.unitEmail">
                  <el-input style="width:244px!important;" class="ms-input" maxlength="60" v-model="msForm.unit.unitEmail" :disabled="alldisabled" clearable></el-input>
                </el-form-item>
              </div>

              <div>
                <!-- 机构联系人 -->
                <el-form-item label-width="110px" label="机构联系人" prop="unit.linkMan">
                  <el-input style="width:100px!important;" class="ms-input" maxlength="20" v-model="msForm.unit.linkMan" :disabled="alldisabled" clearable></el-input>
                </el-form-item>

                <!-- 机构联系方式 -->
                <el-form-item label-width="80px" label="机构联系方式" prop="unit.linkTel">
                  <el-input style="width:119px!important;" class="ms-input" v-model="msForm.unit.linkTel" :disabled="alldisabled" clearable></el-input>
                </el-form-item>

                <!-- 邮政编码 -->
                <el-form-item label-width="60px" label="邮政编码" prop="unit.postCode">
                  <el-input style="width:80px!important;" class="ms-input" v-model="msForm.unit.postCode" :disabled="alldisabled" clearable></el-input>
                </el-form-item>

                <!-- 传真 -->
                <el-form-item label-width="33px" label="传真" prop="unit.unitFax">
                  <el-input style="width:106px!important;" class="ms-input" maxlength="20" v-model="msForm.unit.unitFax" :disabled="alldisabled" clearable></el-input>
                </el-form-item>
              </div>
              <!-- 健康证发证单位名称 -->
              <el-form-item label-width="110px" label="健康证发证单位" prop="unitApp.certName" v-if="ifCy">
                <el-tooltip :content="msForm.unitApp.certName" placement="top-start" :disabled="!msForm.unitApp.certName || !alldisabled">
                  <el-input style="width:578px!important;" class="ms-input" maxlength="200" v-model="msForm.unitApp.certName" :disabled="alldisabled" placeholder="请输入文本内容" clearable></el-input>
                </el-tooltip>
              </el-form-item>
              <!-- 健康证发证单位名称 -->
              <el-form-item label-width="110px" label="健康证发证单位" v-else>
                <el-tooltip :content="msForm.unitApp.certName" placement="top-start" :disabled="!msForm.unitApp.certName || !alldisabled">
                  <el-input style="width:578px!important;" class="ms-input" maxlength="200" v-model="msForm.unitApp.certName" :disabled="alldisabled" placeholder="请输入文本内容" clearable></el-input>
                </el-tooltip>
              </el-form-item>

              <el-form-item label-width="110px" label="健康证发证编码">
                <el-tooltip :content="msForm.unitApp.certNo" placement="top-start" :disabled="!msForm.unitApp.certNo || !alldisabled">
                  <el-input style="width:578px!important;" class="ms-input" maxlength="200" v-model="msForm.unitApp.certNo" :disabled="alldisabled" placeholder="请输入文本内容" clearable></el-input>
                </el-tooltip>
              </el-form-item>
              <el-form-item label-width="110px" label="注册UID">
                <el-tooltip :content="msForm.unitApp.regUid" placement="top-start" :disabled="!msForm.unitApp.regUid || !alldisabled">
                  <el-input style="width:578px!important;" class="ms-input" maxlength="200" v-model="msForm.unitApp.regUid" :disabled="alldisabled" placeholder="请输入文本内容" clearable></el-input>
                </el-tooltip>
              </el-form-item>

              <!-- 机构简介 -->
              <el-form-item label-width="110px" label="机构简介" prop="unit.rmk">
                <el-input style="width:578px!important;" class="ms-textarea" v-model="msForm.unit.rmk" type="textarea" :disabled="alldisabled" autosize maxlength="500" placeholder="请输入文本内容" clearable></el-input>
              </el-form-item>
              <div>
                <el-form-item label-width="110px" label="现场照片">
                  <div class="upload" style="display:flex;width:100%!important">
                    <div class="ms-upload-image-view" v-show="msForm.scenePhotoList.length > 0" v-for="(item, index) in msForm.scenePhotoList" :key="index">
                      <img class="ms-upload-image-visible" :src="`${file}${item.filePath}`" alt="" />
                      <div class="wrap" v-show="!alldisabled">
                        <!-- v-show="iconShow && !isEdit" -->
                        <i class="iconfont icon_op-Delete-L" @click="clearDataByIcon(index)"></i>
                      </div>
                    </div>
                    <ms-upload v-show="msForm.scenePhotoList.length < 5 && !alldisabled" ref="uploadRef" @fileUrl="fileUrl" @success="success" @error="fileError" accept=".png,.jpg,.jpeg" :multiple="true" :limit="5">
                      <el-button class="ms-button ms-button-text-icon-28">
                        <i class="iconfont icon_op-Upload-F"></i>
                        <span style="color:rgba(0,0,0)">上传</span>
                      </el-button>
                    </ms-upload>
                  </div>
                </el-form-item>
              </div>
              <div>
                <el-form-item label-width="110px" label="公章照片">
                  <div class="upload" style="display:flex;width:100%!important">
                    <div class="ms-upload-image-view" v-show="msForm.unit.unitSeal">
                      <img class="ms-upload-image-visible" :src="`${file}${msForm.unit.unitSeal}`" alt="" />
                      <div class="wrap" v-show="!alldisabled">
                        <!-- v-show="iconShow && !isEdit" -->
                        <i class="iconfont icon_op-Delete-L" @click="clearDataBySealIcon"></i>
                      </div>
                    </div>
                    <ms-upload v-show="!alldisabled" ref="uploadSealRef" @fileUrl="fileSealUrl" @success="successSeal" @error="fileSealError" accept=".png,.jpg,.jpeg" :multiple="false" :limit="1">
                      <el-button class="ms-button ms-button-text-icon-28">
                        <i class="iconfont icon_op-Upload-F"></i>
                        <span style="color:rgba(0,0,0)">上传</span>
                      </el-button>
                    </ms-upload>
                  </div>
                </el-form-item>
              </div>
            </div>

            <ms-headline title="资质信息">
              <!-- <el-button v-if="!alldisabled" class="ms-button ms-button-text-icon-28" style="margin-left:10px;" @click="addrow" :disabled="isdisabledbtn">
                <i class="iconfont icon_op-Add-F choose">增加</i>
              </el-button> -->
              <div v-if="!alldisabled" class="ms-subtitle-button">
                <el-button type="text" @click="addrow" :disabled="msForm.unitCertList.length >= 2">
                  <i class="ms-subtitle-button-add" />
                  增行
                </el-button>
              </div>
            </ms-headline>
            <div class="container">
              <div class="unitCertList" v-for="(item, index) in msForm.unitCertList" :key="item.uuid">
                <div class="unitCertList_left">
                  <i class="el-icon-delete" style="padding:0 33px;color:#000;cursor:pointer;" :style="[{ 'pointer-events': alldisabled ? 'none' : '' }]" @click.prevent="deleteBhkItmRow(index)"></i>
                </div>
                <div class="unitCertList_right">
                  <div class="unitCertList_right_top">
                    <!-- 证书类型 -->
                    <el-form-item
                      label-width="65px"
                      label="证书类型"
                      :prop="`unitCertList.${index}.qualType`"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '证书类型不能为空')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <el-select class="ms-select" style="width: 180px !important;" popper-class="ms-select-popper" v-model="item.qualType" placeholder="请选择" :disabled="alldisabled" clearable>
                        <el-option
                          v-for="obj in [
                            { id: 1, name: '营业执照' },
                            { id: 2, name: '医疗机构执业许可证' },
                            { id: 3, name: '放射诊疗许可证' },
                            { id: 4, name: '职业健康检查机构备案回执' }
                          ]"
                          :key="obj.id"
                          :label="obj.name"
                          :value="obj.id"
                        ></el-option>
                      </el-select>
                    </el-form-item>

                    <!-- 证书编号 -->
                    <el-form-item
                      label-width="65px"
                      label="证书编号"
                      :prop="`unitCertList.${index}.certCode`"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '证书编号不能为空')
                          },
                          trigger: ['change', 'blur']
                        },
                        { validator: validateCertCode, trigger: ['change', 'blur'] }
                      ]"
                    >
                      <el-input class="ms-input" v-model="item.certCode" :disabled="alldisabled" @input="certCodeChange(index)" clearable></el-input>
                    </el-form-item>

                    <!-- 有效日期 -->
                    <div style="display:flex;align-items:center;width:500px;">
                      <el-form-item
                        label-width="65px"
                        label="有效日期"
                        :prop="`unitCertList.${index}.effStartDate`"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请选择日期')
                            },
                            trigger: ['change', 'blur']
                          }
                        ]"
                      >
                        <el-date-picker ref="datePickerStart" class="ms-date-picker" popper-class="ms-date-picker-popper" :picker-options="$msValidate.noBigDate($data['msForm']['unitCertList'][index], 'effEndDate')" v-model="item.effStartDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" :disabled="alldisabled" clearable></el-date-picker>
                      </el-form-item>
                      <div style="width:8px;height:1px;margin:0 4px 8px;border-top:1px solid #202937;"></div>
                      <el-form-item
                        label-width="0px"
                        label=""
                        :prop="`unitCertList.${index}.effEndDate`"
                        :rules="[
                          {
                            required: true,
                            validator: (rule, value, callback) => {
                              return $msValidate.message(rule, value, callback, '请选择日期')
                            },
                            trigger: ['change', 'blur']
                          },
                          { validator: validateEffEndDate(index), trigger: ['change', 'blur'] }
                        ]"
                      >
                        <el-date-picker ref="datePickerEnd" class="ms-date-picker" popper-class="ms-date-picker-popper" :picker-options="$msValidate.noSmallDate($data['msForm']['unitCertList'][index], 'effStartDate')" v-model="item.effEndDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" :disabled="alldisabled" clearable></el-date-picker>
                      </el-form-item>

                      <!-- <ms-date-range :ref="'data' + index" @eventDateChange="eventDateChange(index)" :disabled="alldisabled"></ms-date-range> -->
                      <i v-show="item.isshow" class="iconfont icon_td-Infotip-F" style="padding-left: 8px;margin-bottom:8px; font-size: 12px;color:red;">已到期</i>
                    </div>
                  </div>
                  <div class="unitCertList_right_bottom" :class="{ hoverstyle: alldisabled }" style="display:flex;flex-wrap: wrap;">
                    <el-form-item
                      label=""
                      :prop="`unitCertList.${index}.unitCertPathList[0]`"
                      :rules="[
                        {
                          required: true,
                          validator: (rule, value, callback) => {
                            return $msValidate.message(rule, value, callback, '请上传图片')
                          },
                          trigger: ['change', 'blur']
                        }
                      ]"
                    >
                      <ms-upload v-show="!alldisabled" :ref="index == 0 ? uploadRef0 : uploadRef1" @showFileList="index == 0 ? showFileList0($event) : showFileList1($event)" @fileUrl="index == 0 ? fileUrl0($event) : fileUrl1($event)" @success="index == 0 ? success0($event) : success1($event)" @error="index == 0 ? error0($event) : error1($event)" :drag="!alldisabled" accept=".jpg,.png,.jpeg" :multiple="true">
                        <div style="display:flex;flex-direction:column;justify-content:center;width:192px;height:135px;">
                          <i style="font-size:36px;color: rgba(156, 170, 194, 1)" class="el-icon-upload"></i>
                          <span style="height:30px;font-size:12px;color:rgba(32, 41, 55, 1);">
                            将文件拖到此处，或
                            <em style="color:rgba(34, 84, 140, 1);">点击上传</em>
                          </span>
                        </div>
                      </ms-upload>
                    </el-form-item>

                    <div v-for="(obj, ind) in item.unitCertPathList" :key="obj.certPath" class="boxCardUploadImg" style="display: flex;">
                      <el-image style="width:192px;height:135px;" :src="obj.filepath ? obj.filepath : api + obj.certPath"></el-image>
                      <i class="iconfont icon_op-amplification-L" style="left: 30%;" @click="enlarge(index, ind)"></i>
                      <i class="iconfont icon_op-Delete-L" style="right: 30%;" @click="deleteImg(index, ind)"></i>
                    </div>
                    <el-dialog :visible.sync="dialogVisible">
                      <img width="100%" :src="dialogImageUrl" alt="" />
                    </el-dialog>
                  </div>
                </div>
              </div>
            </div>
          </el-form>
        </div>
        <!-- </ms-scrollbar-y> -->
      </div>
    </div>
    <!-- <tx-map ref="TxMapRef" @locationChange="locationChange"></tx-map> -->
    <!-- 百度地图 -->
    <!-- <tx-map v-if="ifWechat" ref="TxMapRef" @locationChange="locationChange"></tx-map> -->
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
// import TxMap from './components/map/Index.vue'
export default {
  name: 'BasicOrganIndex',
  // components: { TxMap },
  data() {
    return {
      value1: '',
      api: this.$store.state.api,
      users: this.$store.state.users,
      file: this.$store.state.file,
      menuCode: '2ad9bd35f82643e8',
      layoutActionList: [
        { name: 'xz', disabled: false },
        { name: 'xg', disabled: true },
        { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: true },
        { name: 'bc', disabled: true },
        { name: 'sc', disabled: true }
      ],
      alldisabled: true,
      onlyKey: 'uid',
      msForm: {
        unit: {
          uid: '',
          unitSeal: '',
          socialCode: '',
          unitCode: '',
          unitName: '',
          fkByZoneId: { rid: '' },
          unitAddr: '',
          location: '',
          locationX: '',
          locationY: '',
          unitWebsite: '',
          unitEmail: '',
          linkMan: '',
          linkTel: '',
          postCode: '',
          unitFax: '',
          rmk: '',
          ifEnable: true
        },
        scenePhotoList: [],
        unitCertList: [],
        upUnit: {
          unitLevelCode: '',
          unitName: '',
          levelCode: ''
        },
        unitApp: {
          tradeStartTime: '',
          tradeEndTime: '',
          canTradeType: '',
          canTradeDate: [],
          certName: '',
          appoNum: undefined,
          collectEndTime: '',
          regUid: '',
          certNo: ''
        }
      },
      rules: {
        unit: {
          socialCode: {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '统一社会信用代码不能为空')
            },
            trigger: ['change', 'blur']
          },
          unitCode: {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '门店编码不能为空')
            },
            trigger: ['change', 'blur']
          },
          unitName: {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '机构名称不能为空')
            },
            trigger: ['change', 'blur']
          },
          fkByZoneId: {
            rid: {
              required: true,
              validator: (rule, value, callback) => {
                return this.$msValidate.message(rule, value, callback, '区域不能为空')
              },
              trigger: ['change', 'blur']
            }
          },
          linkTel: [{ validator: this.$msValidate.mbPeLdline }],
          unitEmail: [{ validator: this.$msValidate.email }],
          postCode: {
            validator: this.$msValidate.zipCode
          }
        },
        unitApp: {
          certName: [
            {
              required: true,
              validator: (rule, value, callback) => {
                return this.$msValidate.message(rule, value, callback, '请输入健康证发证单位')
              },
              trigger: ['change', 'blur']
            }
          ],
          tradeStartTime: [
            {
              required: true,
              validator: (rule, value, callback) => {
                return this.$msValidate.message(rule, value, callback, '请输入营业开始时间')
              },
              trigger: ['change', 'blur']
            }
          ],
          tradeEndTime: [
            {
              required: true,
              validator: (rule, value, callback) => {
                return this.$msValidate.message(rule, value, callback, '请输入营业结束时间')
              },
              trigger: ['change', 'blur']
            }
          ],
          canTradeType: [
            {
              required: true,
              validator: (rule, value, callback) => {
                return this.$msValidate.message(rule, value, callback, '请选择预约频率')
              },
              trigger: ['change', 'blur']
            }
          ]
        }
      },
      upUnitList: [],
      dialogImageUrl: '',
      dialogVisible: false,
      isdisabledbtn: false,
      uploadRef0: 'uploadRef_' + this.$msSystem.uuid(),
      uploadRef1: 'uploadRef_' + this.$msSystem.uuid(),
      filelist0: [],
      filelist1: [],
      currentUid: '',
      isSuccess0: false,
      isSuccess1: false,
      deleteFilePath: [],
      isUnitUse: process.env.VUE_APP_OPEN_SAAS,
      ifOut: false,
      ifWechat: false,
      weekArr: ['一', '二', '三', '四', '五', '六', '日'],
      ifCy: false
    }
  },
  computed: {},
  watch: {
    msForm: {
      handler(v) {
        this.$nextTick(() => {
          this.$msSystem.formErrorDiv(this, document.querySelector('.basic-organ-index-scroll'))
        })
      },
      deep: true
    },
    'msForm.unitCertList': {
      handler(val) {
        if (this.msForm.unitCertList[0] && this.msForm.unitCertList[0].unitCertPathList && this.msForm.unitCertList[0].unitCertPathList.length > 0) {
          this.$refs.msForm.fields.map(i => {
            if (i.prop === `unitCertList.0.unitCertPathList[0]`) {
              i.clearValidate()
            }
          })
        }
        if (this.msForm.unitCertList[1] && this.msForm.unitCertList[1].unitCertPathList && this.msForm.unitCertList[1].unitCertPathList.length > 0) {
          this.$refs.msForm.fields.map(i => {
            if (i.prop === `unitCertList.1.unitCertPathList[0]`) {
              i.clearValidate()
            }
          })
        }
      },
      deep: true
    },
    isSuccess0: {
      handler(newVal) {
        if (newVal) {
          if (this.msForm.unitCertList.length == 1) {
            this.saveData()
          }
          if (this.isSuccess1 && this.msForm.unitCertList.length == 2) {
            this.saveData()
          }
        }
      }
    },
    isSuccess1: {
      handler(newVal) {
        if (newVal && this.isSuccess0) {
          this.saveData()
        }
      }
    }
  },
  methods: {
    clearDataByIcon(index) {
      this.msForm.scenePhotoList.splice(index, 1)
    },
    clearDataBySealIcon() {
      this.msForm.unit.unitSeal = ''
    },

    // 上传文件
    fileUrl(file) {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_11.key }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['uploadRef'].submit(uid)
        }
      })
    },
    success(filePathList) {
      this.$refs.uploadRef.setInitFilePathList([])
      filePathList.forEach(item => {
        if (this.msForm.scenePhotoList.findIndex(it => it.fileName === item.fileName) == -1) {
          this.msForm.scenePhotoList.push(item)
        }
      })
    },

    fileError() {
      this.$refs.uploadRef.setInitFilePathList([])
    },

    // 上传文件
    fileSealUrl(file) {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_11.key }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['uploadSealRef'].submit(uid)
        }
      })
    },

    successSeal(filePathList) {
      this.$refs.uploadSealRef.setInitFilePathList([])
      this.msForm.unit.unitSeal = filePathList[0].filePath
    },

    fileSealError() {
      this.$refs.uploadSealRef.setInitFilePathList([])
    },

    typeChange() {
      this.msForm.unitApp.canTradeDate = ['1']
    },
    eventSelectTime(num) {
      if (this.msForm.unitApp.canTradeDate.includes(num)) {
        this.msForm.unitApp.canTradeDate = this.msForm.unitApp.canTradeDate.filter(it => it !== num)
      } else {
        this.msForm.unitApp.canTradeDate.push(num)
      }
      this.$forceUpdate()
    },
    // 打开腾讯地图 获取机构经纬度
    showTxMap() {
      if (this.alldisabled) return
      this.$refs.TxMapRef.setShow(this.msForm.unit.locationX, this.msForm.unit.locationY, this.msForm.unit.unitAddr)
    },
    // 获取地图经纬度
    locationChange(position) {
      if (!position.latitude && !position.longitude) return
      this.msForm.unit.location = `${position.latitude},${position.longitude}`
      this.msForm.unit.locationX = position.latitude
      this.msForm.unit.locationY = position.longitude
    },
    addPackage() {
      const addObj = {
        name: '新建组织机构',
        uid: '0000', //新增机构uid
        ifEnable: true
      }
      this.checkedUid = '0000'
      this.treeData.unshift(addObj)
      this.$refs.configSearchIndex.setDataList(this.treeData)
      this.currentUid = '0000'
      this.$nextTick(() => this.$refs['msCascaderAreaRef'] && this.$refs['msCascaderAreaRef'].initSearch())
      this.$nextTick(() => {
        this.$refs.configSearchIndex.setCurrentNode('0000')
      })
      this.layoutActionList[0].disabled = true
    },
    // 新增
    async add() {
      if (!this.ifModify()) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前机构信息未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.oldUid = this.currentUid
            this.addPackage()
            this.$nextTick(() => {
              this.$refs.socialCodeInput.focus()
            })

            this.upUnitList.forEach(obj => {
              if (this.users.fkByUnitId?.uid == obj.uid) {
                this.msForm.upUnit.unitLevelCode = obj.unitLevelCode
              }
            })
            this.resetData()
          })
          .catch(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.checkedUid)
          })
        if (res !== 'confirm') {
          return
        }
      } else {
        this.oldUid = this.currentUid
        this.addPackage()
        this.$nextTick(() => {
          this.$refs.socialCodeInput.focus()
        })

        this.upUnitList.forEach(obj => {
          if (this.users.fkByUnitId?.uid == obj.uid) {
            this.msForm.upUnit.unitLevelCode = obj.unitLevelCode
          }
        })

        this.resetData()
      }
    },
    resetData() {
      this.alldisabled = false
      this.layoutActionList[0].disabled = true
      this.layoutActionList[1].disabled = true
      this.layoutActionList[2].disabled = false
      this.layoutActionList[3].disabled = false
      this.layoutActionList[4].disabled = true
      this.$refs.msCascaderAreaRef.clear()
      this.msForm.scenePhotoList = [] //???wuyuzi
      this.msForm.unitCertList = []
      this.msForm.unit.uid = ''
      this.msForm.unit.unitSeal = ''
      this.msForm.unit.socialCode = ''
      this.msForm.unit.unitCode = ''
      this.msForm.unit.unitName = ''
      this.msForm.unit.fkByZoneId.rid = ''
      this.msForm.unit.unitAddr = ''
      this.msForm.unit.location = ''
      this.msForm.unit.locationX = ''
      this.msForm.unit.locationY = ''
      this.msForm.unit.unitWebsite = ''
      this.msForm.unit.unitEmail = ''
      this.msForm.unit.linkMan = ''
      this.msForm.unit.linkTel = ''
      this.msForm.unit.postCode = ''
      this.msForm.unit.unitFax = ''
      this.msForm.unit.rmk = ''
      this.msForm.unit.ifEnable = true
      this.uid = ''
      this.deleteFilePath = []
      // this.msForm.unitApp = {}
      this.$set(this.msForm, 'unitApp', {
        tradeStartTime: '',
        tradeEndTime: '',
        canTradeType: '',
        canTradeDate: [],
        certName: '',
        appoNum: undefined,
        collectEndTime: '',
        regUid: '',
        certNo: ''
      })
    },
    // 修改
    update() {
      this.alldisabled = false
      this.layoutActionList[0].disabled = false
      this.layoutActionList[1].disabled = true
      this.layoutActionList[2].disabled = false
      this.layoutActionList[3].disabled = false
    },
    // 取消
    cancel() {
      this.alldisabled = true
      this.layoutActionList[0].disabled = false
      this.layoutActionList[1].disabled = false
      this.layoutActionList[2].disabled = true
      this.layoutActionList[3].disabled = true
      this.layoutActionList[4].disabled = false
      this.showPage(JSON.parse(this.checkObj))
      if (this.checkedUid == '0000') {
        this.treeData.shift()
        // this.currentUid = this.treeData[0].uid
        this.$refs.configSearchIndex.setDataList(this.treeData)
        this.$nextTick(() => {
          this.currentUid = this.oldUid
          this.checkedUid = this.oldUid
          this.$refs.configSearchIndex.setCurrentNode(this.oldUid)
        })
      }
    },
    // 保存
    save() {
      this.$refs.msForm.validate((val, err) => {
        if (val) {
          //上传图片
          if (this.msForm.unitCertList.length == 0) {
            // 上传删除的图片
            if (!this.msForm.unitCertList.length && this.deleteFilePath.length) {
              // 获取文件上传UID
              return this.getFileUid(this.deleteFilePath.join(',')).then(data => {
                this.$msSystem.uploadFile(
                  this.file + '/files/uploadFile?uid=' + data.uid,
                  {},
                  () => {
                    this.saveData()
                  },
                  this.error
                )
              })
            } else {
              this.saveData()
            }
          } else {
            this.submit()
          }
        } else {
          if (err['unitCertList.0.unitCertPathList[0]']) {
            this.$msSystem.message(err['unitCertList.0.unitCertPathList[0]'][0].message, 'error')
            return
          }
          if (err['unitCertList.1.unitCertPathList[0]']) {
            this.$msSystem.message(err['unitCertList.1.unitCertPathList[0]'][0].message, 'error')
          }
        }
      })
    },
    // 保存数据
    saveData() {
      let params = {}
      this.msForm.upUnit.levelCode = this.msForm.upUnit.unitLevelCode
      params = JSON.parse(JSON.stringify(this.msForm))
      if (params.unitApp.canTradeDate) {
        params.unitApp.canTradeDate = params.unitApp.canTradeDate.join(',')
      }
      const data = {
        ...params
      }
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyUnit-1',
        data,
        true,
        true,
        data => {
          if (data.type === '00') {
            this.deleteFilePath = []
            this.layoutActionList[0].disabled = false
            this.layoutActionList[1].disabled = false
            this.layoutActionList[2].disabled = true
            this.layoutActionList[3].disabled = true
            this.layoutActionList[4].disabled = false
            this.alldisabled = true
            this.$msSystem.message(data.mess, 'success')
            this.currentUid = data.uid
            this.msForm.unit.uid = data.uid
            this.getDataList()
            this.isSuccess0 = false
            this.isSuccess1 = false
          } else {
            this.isSuccess0 = false
            this.isSuccess1 = false
            this.$msSystem.message(data.mess, 'error')
          }
        },
        this.onError
      )
    },
    //删除
    async del() {
      const res = await this.$msSystem
        .windowTop()
        .vm.$confirm('是否删除？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
        .then(() => {
          this.$msSystem.postJson(
            this.api + '/npe/deleteUnit-1',
            { unitUid: this.uid },
            true,
            true,
            data => {
              if (data.type === '00') {
                this.$msSystem.message(data.mess, 'success')
                this.currentUid = this.treeData[0].uid
                this.getDataList()
                // this.$refs.configSearchIndex.setCurrentNode(this.treeData[0].uid)
                this.showPage(this.treeData[0])
                this.deleteFilePath = []
              } else {
                this.$msSystem.message(`${data.mess}`, 'error')
              }
            },
            this.onError
          )
        })
        .catch(() => {})
      if (res !== 'confirm') {
        return
      }
    },
    eventExit() {
      if (this.ifModify()) {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      } else {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      }
    },
    // 获取数据
    getDataList() {
      this.$msSystem.get(this.api + '/npe/getUnitList-1', {}, true, true, this.setSearchData, this.onError)
    },
    // 设置查询数据
    setSearchData(data) {
      if (data.type === '00') {
        this.treeData = this.toTree(data.unitCertList)
        if (this.first == 1) {
          this.currentUid = this.treeData[0].uid
          this.first = -1
          this.checkObj = JSON.stringify(this.treeData[0])
        }
        this.$refs.configSearchIndex.setDataList(this.treeData)
        this.$refs.configSearchIndex.setCurrentNode(this.currentUid)
        const currentArr = data.unitCertList.filter(obj => {
          return this.currentUid == obj.uid
        })
        this.showPage(currentArr[0])
        this.checkObj = JSON.stringify(currentArr[0])
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 将扁平数据结构处理成树形数据结构
    toTree(data) {
      const obj = {}, // 使用对象重新存储数据
        res = [], // 存储最后结果
        len = data.length
      data.forEach(item => {
        item.pyxName = this.$msBases.pyCamelChars(item.unit.unitName)
        item.name = item.unit.unitName
        item.ifEnable = item.unit.ifEnable
        item.ifChoose = true
      })
      // 遍历原始数据data，构造obj数据，键名为rid，值为数据
      for (let i = 0; i < len; i++) {
        obj[data[i].unit['rid']] = data[i]
      }
      // 遍历原始数据
      for (let j = 0; j < len; j++) {
        const list = data[j]

        // 通过每条数据的 upUnit rid去obj中查询
        const parentList = list.upUnit && obj[list.upUnit['rid']]
        if (parentList) {
          // 根据 upUnit rid 找到的是父节点，list是子节点，
          if (!parentList['children']) {
            parentList['children'] = []
          }
          // 将子节点插入 父节点的 children 字段中
          parentList['children'].push(list)
        } else {
          // upUnit rid 找不到对应值，说明是根结点，直接插到根数组中
          res.push(list)
        }
      }
      const treedata = this.addTreeOnlyKey(res)
      return treedata
    },
    addTreeOnlyKey(res) {
      for (const i in res) {
        res[i].uid = res[i].unit.uid
        if (res[i].children) {
          this.addTreeOnlyKey(res[i].children)
        }
      }
      return res
    },
    // 点击树节点触发
    async selectChange(e) {
      this.checkObj = JSON.stringify(e)
      this.currentUid = e.uid
      if (!this.ifModify()) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前机构信息未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            if (this.checkedUid == '0000') {
              this.treeData.shift()
              this.$refs.configSearchIndex.setDataList(this.treeData)
              this.$nextTick(() => {
                this.$refs.configSearchIndex.setCurrentNode(e.uid)
              })
            }
            this.showPage(e)
            this.checkedUid = e.uid
            this.$refs.configSearchIndex.setCurrentNode(this.checkedUid)
            this.deleteFilePath = []
          })
          .catch(() => {
            this.$refs.configSearchIndex.setCurrentNode(this.checkedUid)
          })
        if (res !== 'confirm') {
          return
        }
      } else {
        this.checkedUid = e.uid
        this.showPage(e)
        this.deleteFilePath = []
        this.$refs.configSearchIndex.setCurrentNode(this.checkedUid)
      }
    },
    showPage(e, bool = false) {
      if (!bool) {
        this.alldisabled = true
        this.layoutActionList[0].disabled = false
        this.layoutActionList[1].disabled = false
        this.layoutActionList[2].disabled = true
        this.layoutActionList[3].disabled = true
        this.layoutActionList[4].disabled = false
      }
      if (this.ifOut) {
        // 外出体检禁用 新增、修改、取消、保存、删除按钮
        Tools.disabledLayoutActionBtn(this.layoutActionList)
      }
      this.filelist0 = []
      this.filelist1 = []
      const { unit, unitCertList, upUnit, unitApp = {}, scenePhotoList } = JSON.parse(JSON.stringify(e))
      const { uid, unitSeal, socialCode, unitCode, unitName, fkByZoneId, unitAddr, locationX, locationY, unitWebsite, unitEmail, linkMan, linkTel, postCode, unitFax, rmk, ifEnable } = unit

      if (!unitApp) {
        this.$set(this.msForm, 'unitApp', {
          tradeStartTime: '',
          tradeEndTime: '',
          canTradeType: '',
          canTradeDate: [],
          certName: '',
          appoNum: undefined,
          collectEndTime: '',
          regUid: '',
          certNo: ''
        })
      } else {
        this.msForm.unitApp = {
          ...unitApp,
          canTradeDate: unitApp.canTradeDate ? (unitApp.canTradeDate.indexOf(',') !== -1 ? unitApp.canTradeDate.split(',') : [unitApp.canTradeDate]) : []
        }
      }
      this.msForm.scenePhotoList = scenePhotoList || []
      this.msForm.unitCertList = unitCertList || []
      this.msForm.upUnit = upUnit || {}
      this.msForm.unit.uid = uid || ''
      this.msForm.unit.unitSeal = unitSeal || ''
      this.msForm.unit.socialCode = socialCode || ''
      this.msForm.unit.unitCode = unitCode || ''
      this.msForm.unit.unitName = unitName || ''
      this.msForm.unit.fkByZoneId = fkByZoneId || ''
      this.msForm.unit.unitAddr = unitAddr || ''
      this.msForm.unit.locationX = locationX || ''
      this.msForm.unit.locationY = locationY || ''
      this.msForm.unit.unitWebsite = unitWebsite || ''
      this.msForm.unit.unitEmail = unitEmail || ''
      this.msForm.unit.linkMan = linkMan || ''
      this.msForm.unit.linkTel = (linkTel && this.$msSm.sm4JsDecrypt(linkTel)) || ''
      this.msForm.unit.postCode = postCode || ''
      this.msForm.unit.unitFax = unitFax || ''
      this.msForm.unit.rmk = rmk || ''
      this.msForm.unit.ifEnable = ifEnable || ''
      if (this.msForm.unit.locationX && this.msForm.unit.locationY) {
        this.msForm.unit.location = `${this.msForm.unit.locationX},${this.msForm.unit.locationY}`
      } else {
        this.msForm.unit.location = ''
      }
      this.uid = uid || ''
      this.msForm.unitCertList.forEach(obj => {
        obj.unitCertPathList.forEach(item => {
          item.fileName = ''
          item.filePath = item.certPath
          item.uuid = this.$msSystem.uuid()
        })
      })
      this.$nextTick(() => {
        this.msForm.unitCertList.forEach((obj, index) => {
          //设置回显
          if (index == 0) {
            this.filelist0 = obj.unitCertPathList
            const arr = []
            obj.unitCertPathList.forEach((obj, index) => {
              arr.push({
                fileName: obj.rid,
                filePath: obj.filePath
              })
            })
            this.$refs[this.uploadRef0] && this.$refs[this.uploadRef0][0].setInitFilePathList(arr)
          }
          if (index == 1) {
            this.filelist1 = obj.unitCertPathList
            const arr = []
            obj.unitCertPathList.forEach((obj, index) => {
              arr.push({
                fileName: obj.rid,
                filePath: obj.filePath
              })
            })
            this.$refs[this.uploadRef1] && this.$refs[this.uploadRef1][0].setInitFilePathList(arr)
          }
        })
      })
      // 区域回显
      const zoneCode12 = this.msForm.unit.fkByZoneId && this.msForm.unit.fkByZoneId.zoneCode12
      this.$nextTick(() => {
        setTimeout(() => {
          this.$refs['msCascaderAreaRef'] && this.$refs['msCascaderAreaRef'].initSearch(zoneCode12)
        }, 500)
      })
      //资质信息数据大于2，增加按钮禁用
      if (unitCertList.length >= 2) {
        this.isdisabledbtn = true
      } else {
        this.isdisabledbtn = false
      }
      this.$nextTick(() => {
        unitCertList &&
          unitCertList.forEach((item, index) => {
            this.$refs.msForm.validateField(`unitCertList.${index}.effEndDate`)
            this.$nextTick(() => {
              // 日期回显
              // this.$refs['data' + index][0].setDate(new Date(item.effStartDate), new Date(item.effEndDate))
              this.$refs.datePickerStart[index].popperOptions.boundariesElement = document.querySelector('#app')
              this.$refs.datePickerEnd[index].popperOptions.boundariesElement = document.querySelector('#app')
            })
          })
      })
      this.$nextTick(() => {
        this.oldData = this.$msSm.md5(JSON.stringify(this.msForm))
        this.$refs.msForm.clearValidate()
      })
    },
    ifModify() {
      return this.$msSm.md5(JSON.stringify(this.msForm)) === this.oldData
    },
    // 选择地区触发
    change() {
      const str = this.$refs.msCascaderAreaRef.getChooseArea()
      this.msForm.unit.fkByZoneId = { ...this.msForm.unit.fkByZoneId, rid: str && str.rid }
    },
    // 增加一行
    addrow() {
      this.msForm.unitCertList.push({
        rid: '1',
        certCode: '',
        unitCertPathList: [],
        effEndDate: '',
        isshow: false
      })
      if (this.msForm.unitCertList.length >= 2) {
        this.isdisabledbtn = true
      }
      this.$nextTick(() => {
        this.msForm.unitCertList.forEach((item, index) => {
          this.$refs.datePickerStart[index].popperOptions.boundariesElement = document.querySelector('#app')
          this.$refs.datePickerEnd[index].popperOptions.boundariesElement = document.querySelector('#app')
        })
      })
    },
    // 日期值发生改变事件
    eventDateChange(index) {
      this.index = index
      this.msForm.unitCertList[index].effStartDate = this.$refs['data' + index][0].getDateStart()
      this.msForm.unitCertList[index].effEndDate = this.$refs['data' + index][0].getDateEnd()
    },
    // 删除行
    deleteBhkItmRow(index) {
      this.isdisabledbtn = false
      const res = this.msForm.unitCertList[index]
      if (res.unitCertPathList && res.unitCertPathList.length) {
        res.unitCertPathList.map(e => {
          if (e.uuid) {
            this.deleteFilePath.push(this.getDeletFilePath(e.filePath))
          }
        })
      }
      this.msForm.unitCertList.splice(index, 1)
      this.showPage(this.msForm, true)
    },
    // 获取文件地址
    getDeletFilePath(filePath) {
      const str = filePath.split('file')[1]
      return `/file${str}`
    },
    certCodeChange(index) {
      this.index = index
    },
    validateCertCode(rule, value, callback) {
      const row_index = rule.field.replace(/[^0-9]/gi, '')
      if (this.msForm.unitCertList.length > 1) {
        for (const index in this.msForm.unitCertList) {
          const item = this.msForm.unitCertList[index]
          if (item.certCode == value && index != row_index) {
            callback(new Error('证书编号不能重复'))
            return
          }
        }
        callback()
      } else {
        callback()
      }
    },
    validateEffEndDate(index) {
      return (rule, value, callback) => {
        const datenow = new Date(this.$msSystem.formatDate(Date.now(), 'YYYY-MM-DD'))
        const tradeEndTime = new Date(value)
        if (tradeEndTime.getTime() < datenow.getTime()) {
          this.$set(this.msForm.unitCertList[index], 'isshow', true)
          // return callback(new Error('已到期'))
          return callback()
        } else {
          this.$set(this.msForm.unitCertList[index], 'isshow', false)
          return callback()
        }
      }
    },
    // 上传
    submit() {
      this.msForm.unitCertList.forEach((obj, index) => {
        let willDeletePaths = ''
        if (index === 0) {
          willDeletePaths = this.deleteFilePath.length ? this.deleteFilePath.join(',') : ''
        }
        // 获取文件上传UID
        this.getFileUid(willDeletePaths).then(data => {
          const uid = data.uid
          index == 0 ? this.$refs[this.uploadRef0][0].submit(uid) : this.$refs[this.uploadRef1][0].submit(uid)
        })
      })
    },
    // 获取文件上传UID
    getFileUid(willDeletePaths) {
      return new Promise(resolve => {
        this.$msSystem.get(
          this.api + '/npe/generateUploadFileUid-1',
          { willDeletePaths, folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_3.key },
          true,
          true,
          data => {
            if (data.type === '00') {
              resolve(data)
            } else {
              this.$msSystem.message(`${data.mess}`, 'error')
            }
          },
          this.onError
        )
      })
    },
    // 选中的文件集合
    showFileList0(showFileList) {},
    // 选中文件的blob
    fileUrl0(windowUrl) {
      this.filelist0.push({ fileName: '', filepath: windowUrl, certPath: windowUrl })
      this.msForm.unitCertList[0].unitCertPathList = this.filelist0
    },
    // 上传成功
    success0(filePathList) {
      let num = this.msForm.unitCertList[0].unitCertPathList.length - filePathList.length
      filePathList.forEach(obj => {
        this.msForm.unitCertList[0].unitCertPathList[num++].certPath = obj.filePath
      })
      this.isSuccess0 = true
    },
    // 删除
    delete0(index) {
      this.$refs[this.uploadRef0] && this.$refs[this.uploadRef0][0].deleteIndex(index)
    },
    // 上传失败
    error0() {},

    // 选中的文件集合
    showFileList1(showFileList) {},
    // 选中文件的blob
    fileUrl1(windowUrl) {
      this.filelist1.push({ fileName: '', filepath: windowUrl, certPath: windowUrl })
      this.msForm.unitCertList[1].unitCertPathList = this.filelist1
    },
    // 上传成功
    success1(filePathList) {
      let num = this.msForm.unitCertList[1].unitCertPathList.length - filePathList.length
      filePathList.forEach(obj => {
        this.msForm.unitCertList[1].unitCertPathList[num++].certPath = obj.filePath
      })
      this.isSuccess1 = true
    },
    // 删除
    delete1(index) {
      this.$refs[this.uploadRef1] && this.$refs[this.uploadRef1][0].deleteIndex(index)
    },
    // 上传失败
    error1() {},
    // 放大图片
    enlarge(index, ind) {
      this.dialogVisible = true
      if (index == 0) {
        this.dialogImageUrl = this.filelist0[ind].certPath
      }
      if (index == 1) {
        this.dialogImageUrl = this.filelist1[ind].certPath
      }
    },
    // 删除图片
    deleteImg(index, ind) {
      const res = this.msForm.unitCertList[index].unitCertPathList[ind]
      if (res.uuid) {
        // 获取删除的文件地址
        this.deleteFilePath.push(this.getDeletFilePath(res.filePath))
      }
      if (index == 0) {
        this.delete0(ind)
        this.filelist0.splice(ind, 1)
      }
      if (index == 1) {
        this.delete1(ind)
        this.filelist1.splice(ind, 1)
      }
    }
  },
  async created() {
    this.$nextTick(() => this.$refs['msCascaderAreaRef'] && this.$refs['msCascaderAreaRef'].initSearch())
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
    // 获取是否包含微信（本地存储）
    this.ifWechat = await Tools.getIfWechat(this)
    this.ifCy = await Tools.getIfCy(this)
  },
  mounted() {
    window['eventTabsWillRemove'] = this.eventExit
    this.first = 1
    this.getDataList()
    // 获取上级机构
    this.$msSystem.get(
      this.api + '/npe/getChildUnitList-1',
      {},
      true,
      true,
      data => {
        if (data.type === '00') {
          this.upUnitList = data.unitList
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
      },
      this.onError
    )

    // this.$msSystem.addHeadScript('//api.map.baidu.com/getscript?type=webgl&v=1.0&ak=n9q7oueGOXpcssc7S7feZ7Y126dyHGMV&services=&t=20230817155609', () => {})
  }
}
</script>

<style lang="less" scoped>
/deep/.config-search-index {
  background: transparent;
}
/deep/ .el-tree {
  background: transparent;
}
/deep/.ms-scrollbar-y > .ms-scrollbar-box-y > .el-scrollbar__wrap {
  background: #f2f7f9 !important;
}
/deep/.ms-input .el-input__suffix .el-input__suffix-inner .el-input__icon.ms-input-icon {
  display: inline-block;
  width: 28px !important;
  height: 28px !important;
  background: url('../../../assets/ico/ic_location.svg') no-repeat;
  background-position: center;
  background-size: 60%;
}
.basic-organ-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .content_container {
    display: flex;
    // flex: 1;
    height: calc(100% - 52px);
    .left {
      width: 260px;
      height: 100%;
      border-right: 4px solid #d1d6df;
    }
    .right {
      // flex: 1;
      width: calc(100% - 260px);
      .inputlist {
        display: flex;
        flex-direction: column;
        margin-top: 8px;
        margin-left: 22px;
        /deep/.ms-cascader-area .ms-input {
          width: 578px !important;
        }
      }
      .formstyle {
        .ms-subtitle-button {
          width: 50px;
          height: 30px;
          // box-shadow: 0px 4px 13px -9px #c2d0df, 0px 0px 0px 0px #c6cfde inset, 0px -1px 0px 0px #c6cfde inset !important;
          padding-right: 60px;
          line-height: 30px;
          background: linear-gradient(180deg, #fff, #f2f7f9) !important;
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
            content: url('../../../assets/images/basic/edit.svg');
          }
          &-add {
            content: url('../../../assets/images/basic/add.svg');
          }
        }
      }
      .ms-button-text-icon-28 {
        height: 26px !important;
        border: none !important;
        box-shadow: none !important;
      }
      .choose {
        font-size: 12px !important;
        color: rgba(38, 131, 235, 1) !important;
      }
      .container {
        width: 100%;
        background: rgba(255, 255, 255, 1);
        background-blend-mode: normal;
        box-shadow: 0 0 16px rgba(180, 195, 217, 0.5);
        .unitCertList {
          display: flex;
          // align-items: center;
          // justify-content: space-around;
          border-bottom: 1px solid rgba(219, 225, 233, 1);
          .unitCertList_left {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 80px;
          }
          .unitCertList_right {
            flex: 1;
            border-left: 1px solid rgba(219, 225, 233, 1);
            .unitCertList_right_top {
              display: flex;
              flex-wrap: wrap;
              align-items: center;
              margin-top: 8px;
              border-bottom: 1px solid rgba(219, 225, 233, 1);
            }
            .unitCertList_right_bottom {
              // height: 135px;
              margin: 8px 0 8px 10px;
              /deep/.el-upload-dragger {
                width: 192px;
                height: 135px;
              }
              /deep/ .el-upload--picture-card {
                width: 192px;
                height: 135px;
              }
              /deep/ .el-upload-list--picture-card .el-upload-list__item {
                width: 192px;
                height: 135px;
              }
              /deep/.el-upload-dragger .el-upload__text {
                font-size: 12px;
              }
              /deep/.el-upload-dragger .el-icon-upload {
                margin: 0;
                margin-top: 20px;
              }
              /deep/.el-upload--picture-card {
                font-size: 12px;
                line-height: 30px;
              }
            }
            .hoverstyle {
              position: relative;
              &:hover::after {
                position: absolute;
                top: 0;
                left: 0;
                z-index: 999;
                width: 100%;
                height: 100%;
                cursor: not-allowed;
                content: '';
                background-color: rgba(33, 31, 31, 0.5);
                border-radius: 4px;
                opacity: 0.2;
              }
            }
          }
        }
      }
      .boxCardUploadImg {
        position: relative;
        width: 192px;
        // height: 135px;
        margin-left: 8px !important;
        border-radius: 4px;
      }
      .boxCardUploadImg:hover {
        cursor: pointer;
      }
      .boxCardUploadImg:hover::after {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 99;
        width: 100%;
        height: 100%;
        content: '';
        background-color: rgba(0, 0, 0, 0.5);
        border-radius: 4px;
      }
      .boxCardUploadImg i {
        display: none;
      }
      .boxCardUploadImg:hover i {
        position: absolute;
        top: 40%;
        z-index: 999;
        display: initial;
        font-size: 20px;
        color: #fff;
      }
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
  .ms-upload-image-view {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    margin-right: 10px;
    cursor: pointer;
    user-select: none;
    background: #fcfdff;
    border: 1px dashed #a8b6cd;
    border-radius: 2px;
    &-icon {
      position: absolute;
      top: 0;
      left: 2px;
    }
    .ms-upload-image-visible {
      width: 48px;
      height: 48px;
      object-fit: contain;
    }
    .icon_op-Delete-L {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 10;
      display: none;
      width: 100%;
      height: 100%;
      font-size: 18px;
      line-height: 72px;
      color: #fff;
      text-align: center;
      cursor: pointer;
      background: rgba(0, 0, 0, 0.5);
    }
    &:hover .icon_op-Delete-L {
      display: block;
    }
  }
  .ms-upload-image-view-hide {
    border: none;
  }
}
</style>
