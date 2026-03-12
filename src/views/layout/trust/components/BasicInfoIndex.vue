<template>
  <div class="basic-info-index">
    <ms-scrollbar-y style="height:100%" ref="scrollbarRef">
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right">
        <div style="margin-top:8px;">
          <el-form-item label-width="100px" label="企业名称" prop="fkByCrptId.rid">
            <unit-index ref="crptRef" :innerWidth="256" @eventCrptChange="setUnitName"></unit-index>
          </el-form-item>
          <el-form-item label-width="100px" label="社会信用代码" :prop="!ifEntagree ? 'socialCode' : ''">
            <el-input class="ms-input" style="width:232px !important" v-model.trim="msForm.socialCode" clearable maxlength="50" placeholder="请输入" :disabled="true"></el-input>
          </el-form-item>
          <br />
          <el-form-item label-width="100px" label="所属地区" :prop="!ifEntagree ? 'zoneCode12' : ''">
            <ms-cascader-area class="msqqq cascader-area" ref="msCascaderAreaRef" zoneCode12From="000000000000" zoneTypeMax="1" zoneTypeMin="4" :clearable="true" :disabled="true" placeholder="请选择" @change="eventAreaChange" @input="validateField('crptZone12')" :disable="true"></ms-cascader-area>
          </el-form-item>
          <el-form-item label-width="100px" label="协议年份" prop="xyYear" style="display:flex">
            <span><el-date-picker class="ms-date-picker" value-format="yyyy" format="yyyy" style="width: 100px!important;" popper-class="ms-date-picker-popper" v-model="msForm.xyYear" type="year" placement="bottom-start" placeholder="" clearable :picker-options="pickerOptions"></el-date-picker></span>
          </el-form-item>
          <br />
          <el-form-item label-width="100px" label="协议有效日期" :prop="!ifEntagree ? 'xyStartDate' : ''">
            <el-date-picker style="width: 122px!important;" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.xyStartDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
          </el-form-item>
          -
          <el-form-item label-width="0px" :prop="!ifEntagree ? 'xyEndDate' : ''">
            <el-date-picker :picker-options="$msValidate.noSmallDate($data['msForm'], 'xyStartDate', true)" style="width: 123px!important;" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="msForm.xyEndDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable></el-date-picker>
          </el-form-item>

          <el-form-item label-width="100px" label="附件协议" :prop="!ifEntagree ? 'xyFjPath' : ''">
            <div class="upload" style="display:flex;width:100%! important;">
              <ms-upload ref="uploadRef1" @showFileList="showFileList1" @fileUrl="fileUrl1" @success="success1" @error="fileError" accept=".pdf" :multiple="false" :limit="1">
                <el-button class="ms-button ms-button-text-icon-28">
                  <i class="iconfont icon_op-Upload-F"></i>
                  <span style="color:rgba(0,0,0)">上传</span>
                </el-button>
              </ms-upload>
              <template>
                <div class="file-box" v-for="(item, index) in fileList1" :key="index">
                  <div class="file-name">
                    {{ item }}
                  </div>
                  <i class="el-icon-error" @click="delteIcon1(index)" />
                </div>
              </template>
            </div>
          </el-form-item>
          <el-form-item label-width="100px" label="报告检测" prop="jcReportPath">
            <div class="upload" style="display:flex;width:100%!important">
              <ms-upload ref="uploadRef2" @showFileList="showFileList2" @fileUrl="fileUrl2" @success="success2" @error="fileError" accept=".pdf" :multiple="false" :limit="1">
                <el-button class="ms-button ms-button-text-icon-28">
                  <span><i class="iconfont icon_op-Upload-F"></i></span>
                  <span style="color:rgba(0,0,0)">上传</span>
                </el-button>
              </ms-upload>
              <template>
                <div class="file-box" v-for="(item, index) in fileList2" :key="index">
                  <div class="file-name">
                    {{ item }}
                  </div>
                  <i class="el-icon-error" @click="delteIcon2(index)" />
                </div>
              </template>
            </div>
          </el-form-item>
        </div>

        <ms-subtitle title="接害信息"></ms-subtitle>
        <div class="info-box">
          <div style="display:flex">
            <div>
              <el-form-item label-width="180px" style="width:100%;" label="本年度职业因素开展情况" prop="ifYearocc">
                <el-radio-group v-model="msForm.ifYearocc" @change="changeRadio">
                  <el-radio class="ms-radio" :label="true">已展开</el-radio>
                  <el-radio class="ms-radio" :label="false">未展开</el-radio>
                </el-radio-group>
              </el-form-item>
            </div>
            <div>
              <el-form-item label-width="150px" label="本年度接害作业人数" prop="fkByCrptconinfoId.yearConjobNum">
                <div style="display:flex">
                  <el-input class="ms-input" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.yearConjobNum" clearable maxlength="6" placeholder="请输入"></el-input>
                  <span style="margin-left:5px">人</span>
                </div>
              </el-form-item>
            </div>
          </div>
          <div>
            <el-form-item label-width="100px" label="职工总人数" prop="fkByCrptconinfoId.worksNum">
              <div style="display:flex">
                <el-input class="ms-input" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.worksNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="女职工总人数" prop="fkByCrptconinfoId.femaleWorksNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valworksNum(msForm.fkByCrptconinfoId.femaleWorksNum)" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.femaleWorksNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="上岗前应检" prop="fkByCrptconinfoId.sgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valworksNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.sgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="100px" label="生产工人数" prop="fkByCrptconinfoId.produceNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valworksNum(msForm.fkByCrptconinfoId.produceNum)" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.produceNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="女生产工人数" prop="fkByCrptconinfoId.femaleProduceNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valproduceNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.femaleProduceNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="在岗前期应检" prop="fkByCrptconinfoId.zgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valproduceNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.zgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
          </div>
          <div>
            <el-form-item label-width="100px" label="接害作业人数" prop="fkByCrptconinfoId.conjobNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valworksNum(msForm.fkByCrptconinfoId.conjobNum)" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.conjobNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="接害女工人数" prop="fkByCrptconinfoId.confemaleNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valconjobNum(msForm.fkByCrptconinfoId.confemaleNum)" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.confemaleNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" :disabled="!msForm.ifYearocc" label="离岗时应检" prop="fkByCrptconinfoId.lgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.lgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
          </div>
        </div>
        <!-- 粉尘接害情况 -->
        <div>
          <div style="display:flex ">
            <div class="before"></div>
            <div class="name" style="display:flex ">
              <div style="width:90px">粉尘接害情况</div>
              <div class="after"></div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;">
            <el-form-item label-width="100px" label="接害作业人数" prop="fkByCrptconinfoId.fcConjobNum">
              <div style="display:flex">
                <el-input class="ms-input" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.fcConjobNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="上岗前应检" prop="fkByCrptconinfoId.fcsgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valfcConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.fcsgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="在岗期间应检" prop="fkByCrptconinfoId.fczgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valfcConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.fczgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="离岗时应检" prop="fkByCrptconinfoId.fclgInsNum" style="margin-left:">
              <div style="display:flex">
                <el-input class="ms-input" @change="valfcConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.fclgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
          </div>
        </div>
        <!-- 化学毒物接害情况 -->
        <div>
          <div style="display:flex ">
            <div class="before"></div>
            <div class="name" style="display:flex ">
              <div style="width:115px">化学毒物接害情况</div>
              <div class="after"></div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;">
            <el-form-item label-width="100px" label="接害作业人数" prop="fkByCrptconinfoId.hxConjobNum">
              <div style="display:flex">
                <el-input class="ms-input" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.hxConjobNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="上岗前应检" prop="fkByCrptconinfoId.hxsgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valhxConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.hxsgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="在岗期间应检" prop="fkByCrptconinfoId.hxzgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valhxConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.hxzgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="离岗时应检" prop="fkByCrptconinfoId.hxlgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valhxConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.hxlgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
          </div>
        </div>
        <!-- 噪声接害情况 -->
        <div>
          <div style="display:flex ">
            <div class="before"></div>
            <div class="name" style="display:flex ">
              <div style="width:90px">噪声接害情况</div>
              <div class="after"></div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;">
            <el-form-item label-width="100px" label="接害作业人数" prop="fkByCrptconinfoId.zsConjobNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valzsConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.zsConjobNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="上岗前应检" prop="fkByCrptconinfoId.zssgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valzsConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.zssgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="在岗期间应检" prop="fkByCrptconinfoId.zszgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valzsConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.zszgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="离岗时应检" prop="fkByCrptconinfoId.zslgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valzsConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.zslgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
          </div>
        </div>
        <!-- 其他物理接害情况 -->
        <div>
          <div style="display:flex ">
            <div class="before"></div>
            <div class="name" style="display:flex ">
              <div style="width:120px">其他物理接害情况</div>
              <div class="after"></div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;">
            <el-form-item label-width="100px" label="接害作业人数" prop="fkByCrptconinfoId.wlConjobNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valwlConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.wlConjobNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="上岗前应检" prop="fkByCrptconinfoId.wlsgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valwlConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.wlsgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="在岗期间应检" prop="fkByCrptconinfoId.wlzgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valwlConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.wlzgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="离岗时应检" prop="fkByCrptconinfoId.wllgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valwlConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.wllgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
          </div>
        </div>
        <!-- 生物接害情况 -->
        <div>
          <div style="display:flex ">
            <div class="before"></div>
            <div class="name" style="display:flex ">
              <div style="width:90px">生物接害情况</div>
              <div class="after"></div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;">
            <el-form-item label-width="100px" label="接害作业人数" prop="fkByCrptconinfoId.swConjobNum">
              <div style="display:flex">
                <el-input class="ms-input" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.swConjobNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="上岗前应检" prop="fkByCrptconinfoId.swsgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valswConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.swsgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="在岗期间应检" prop="fkByCrptconinfoId.swzgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valswConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.swzgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
            <el-form-item label-width="100px" label="离岗时应检" prop="fkByCrptconinfoId.swlgInsNum">
              <div style="display:flex">
                <el-input class="ms-input" @change="valswConjobNum" :disabled="!msForm.ifYearocc" style="width:80px !important;" v-model.number="msForm.fkByCrptconinfoId.swlgInsNum" clearable maxlength="6" placeholder="请输入"></el-input>
                <span style="margin-left:5px">人</span>
              </div>
            </el-form-item>
          </div>
        </div>
      </el-form>
    </ms-scrollbar-y>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'BasicInfoIndex',
  components: {},
  props: {
    typeCodeList: {
      type: Array,
      default: () => []
    },
    econList: {
      type: Array,
      default: () => []
    },
    userInfoList: {
      type: Array,
      default: () => []
    },
    selectRow: {
      type: Object,
      default: () => {}
    },
    ifEntagree: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      uid: this.$msSystem.uuid(),
      api: this.$store.state.api,
      codeTypeCodeEconType: CodeEnum.CODE_ECON_TYPE.key,
      codeTypeCodeEnteScale: CodeEnum.CODE_ENTESCALE_TYPE.key,
      fileList1: [], // 协议附件
      fileList2: [], //报告检测
      jhrid: '',
      uid1: '',
      uid2: '',
      msForm: {
        rid: '', //委托协议
        //企业信息名称
        fkByCrptId: {
          rid: ''
        },
        socialCode: '', //社会信用代码
        zoneCode12: '', //所属地区
        ifYearocc: true, //是否展开
        jcReportPath: '', //报告地址
        xyEndDate: '', //协议结束日期
        xyFjPath: '', //附件地址
        xyStartDate: '', //协议开始日期
        xyYear: '', //协议年份

        fkByCrptconinfoId: {
          rid: null,
          fkByCrptentagreeId: {
            rid: this.rid
          },
          yearConjobNum: '', // 本年度接害作业人数
          worksNum: '', //职工总人数
          produceNum: '', //生产工人数
          conjobNum: '', //接害作业人数
          femaleWorksNum: '', //女职工总人数
          femaleProduceNum: '', //女生产工人数
          confemaleNum: '', //* 接害女工人数
          sgInsNum: '', //上岗前应检人数
          zgInsNum: '', //在岗期间应检人数
          lgInsNum: '', //离岗时应检人数
          fcConjobNum: '', //粉尘接害作业人数
          fcsgInsNum: '', //粉尘上岗前应检人数
          fczgInsNum: '', //粉尘在岗期间应检人数
          fclgInsNum: '', //粉尘离岗时应检人数
          hxConjobNum: '', //化学接害作业人数
          hxsgInsNum: '', // 化学上岗前应检人数
          hxzgInsNum: '', //化学在岗期间应检人数
          hxlgInsNum: '', //化学离岗时应检人数
          zsConjobNum: '', //噪声接害作业人数
          zssgInsNum: '', //,噪声上岗前应检人数
          zszgInsNum: '', // 噪声在岗期间应检人数
          zslgInsNum: '', //噪声离岗时应检人数
          wlConjobNum: '', // 物理接害作业人数
          wlsgInsNum: '', //物理上岗前应检人数
          wlzgInsNum: '', //* 物理在岗期间应检人数
          wllgInsNum: '', //  * 物理离岗时应检人数
          swConjobNum: '', //生物接害作业人数
          swsgInsNum: '', //生物上岗前应检人数
          swzgInsNum: '', //生物在岗期间应检人数
          swlgInsNum: '' //生物离岗时应检人数
        }
      },
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now() - 8.64e7
        }
      },
      jhid: '',
      rules: {
        socialCode: [{ required: true, message: '信用代码不能为空', trigger: ['change', 'blur'] }],
        xyStartDate: [{ required: true, message: '协议有效日期不能为空', trigger: ['change', 'blur'] }],
        xyEndDate: [{ required: true, message: '协议有效日期不能为空', trigger: ['change', 'blur'] }],
        xyYear: [{ required: true, message: '协议年份不能为空', trigger: ['change', 'blur'] }],
        zoneCode12: [{ required: true, message: '所属地区不能为空', trigger: ['change', 'blur'] }],
        xyFjPath: [{ required: true, message: '请上传附件协议', trigger: ['change', 'blur'] }],
        'fkByCrptId.rid': [{ required: true, message: '企业名称不能为空', trigger: ['change', 'blur'] }],
        'fkByCrptconinfoId.yearConjobNum': [
          { required: true, message: '本年度接害作业人数不能为空' },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.worksNum': [
          { required: true, message: '职工总人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] },
          { validator: this.checkWorksNum, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.produceNum': [
          { required: true, message: '生产工人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] },
          { validator: this.checkProduceNum, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.conjobNum': [
          { required: true, message: '接害作业人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] },
          { validator: this.checkConjobNum, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.femaleWorksNum': [
          { required: true, message: '女职工总人数不能为空' },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.femaleProduceNum': [
          { required: true, message: '女生产工人数不能为空' },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.confemaleNum': [
          { required: true, message: '接害女工人数不能为空' },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.sgInsNum': [
          { required: true, message: '上岗前应检人数不能为空' },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.zgInsNum': [
          { required: true, message: '在岗期间应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.lgInsNum': [
          { required: true, message: '离岗时应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.fcConjobNum': [
          { required: true, message: '粉尘接害作业人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] },
          { validator: this.checkfcConjobNum, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.fcsgInsNum': [
          { required: true, message: '粉尘上岗前应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.fczgInsNum': [
          { required: true, message: '粉尘在岗期间应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.fclgInsNum': [
          { required: true, message: '粉尘离岗时应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.hxConjobNum': [
          { required: true, message: '化学接害作业人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] },
          { validator: this.checkhxConjobNum, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.hxsgInsNum': [
          { required: true, message: '化学上岗前应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.hxzgInsNum': [
          { required: true, message: '化学在岗期间应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.hxlgInsNum': [
          { required: true, message: '化学离岗时应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.zsConjobNum': [
          { required: true, message: '噪声接害作业人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] },
          { validator: this.checkzsConjobNum, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.zssgInsNum': [
          { required: true, message: '噪声上岗前应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.zszgInsNum': [
          { required: true, message: '噪声在岗期间应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.zslgInsNum': [
          { required: true, message: '噪声离岗时应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.wlConjobNum': [
          { required: true, message: '物理接害作业人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] },
          { validator: this.checkwlConjobNum, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.wlsgInsNum': [
          { required: true, message: '物理上岗前应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.wlzgInsNum': [
          { required: true, message: '物理在岗期间应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.wllgInsNum': [
          { required: true, message: '物理离岗时应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.swConjobNum': [
          { required: true, message: '生物接害作业人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] },
          { validator: this.checkswConjobNum, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.swsgInsNum': [
          { required: true, message: '生物上岗前应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.swzgInsNum': [
          { required: true, message: '生物在岗期间应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ],
        'fkByCrptconinfoId.swlgInsNum': [
          { required: true, message: '生物离岗时应检人数不能为空', trigger: ['change', 'blur'] },
          { type: 'number', message: '必须为数字类型' },
          { validator: this.validateNumber, trigger: ['change', 'blur'] }
        ]
      }
    }
  },
  created() {},

  mounted() {
    this.init()
  },

  watch: {
    msForm: {
      handler() {
        this.$nextTick(() => {
          this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef'])
        })
      },
      deep: true
    },
    'msForm.peTypes'(list) {
      const flag = list.some(it => it == CodeEnum.PE_PROFESSIONAL.key || it == CodeEnum.PE_RADIATION.key)
      if (!flag) {
        this.$nextTick(() => {
          this.$refs.msForm.clearValidate(['crptZone12', 'induClas', 'crptAddr', 'socialCode'])
        })
      }
    },
    'msForm.ifHuman': {
      handler(val) {
        if (val) {
          this.$set(this.msForm, 'ifClientUnit', true)
          this.isDisabled = true
        } else {
          this.isDisabled = false
        }
      },
      immediate: true
    },
    // 粉尘
    'msForm.fkByCrptconinfoId.fcConjobNum': {
      handler(nV) {
        if (nV === 0) {
          this.$set(this.msForm.fkByCrptconinfoId, 'fcsgInsNum', 0)
          this.$set(this.msForm.fkByCrptconinfoId, 'fczgInsNum', 0)
          this.$set(this.msForm.fkByCrptconinfoId, 'fclgInsNum', 0)
        }
      },
      deep: true
    },
    // 化学
    'msForm.fkByCrptconinfoId.hxConjobNum': {
      handler(nV) {
        if (nV === 0) {
          this.$set(this.msForm.fkByCrptconinfoId, 'hxsgInsNum', 0)
          this.$set(this.msForm.fkByCrptconinfoId, 'hxzgInsNum', 0)
          this.$set(this.msForm.fkByCrptconinfoId, 'hxlgInsNum', 0)
        }
      },
      deep: true
    },
    // 噪声
    'msForm.fkByCrptconinfoId.zsConjobNum': {
      handler(nV) {
        if (nV === 0) {
          this.$set(this.msForm.fkByCrptconinfoId, 'zssgInsNum', 0)
          this.$set(this.msForm.fkByCrptconinfoId, 'zszgInsNum', 0)
          this.$set(this.msForm.fkByCrptconinfoId, 'zslgInsNum', 0)
        }
      },
      deep: true
    },
    // 物理
    'msForm.fkByCrptconinfoId.wlConjobNum': {
      handler(nV) {
        if (nV === 0) {
          this.$set(this.msForm.fkByCrptconinfoId, 'wlsgInsNum', 0)
          this.$set(this.msForm.fkByCrptconinfoId, 'wlzgInsNum', 0)
          this.$set(this.msForm.fkByCrptconinfoId, 'wllgInsNum', 0)
        }
      },
      deep: true
    },
    // 生物因素
    'msForm.fkByCrptconinfoId.swConjobNum': {
      handler(nV) {
        if (nV === 0) {
          this.$set(this.msForm.fkByCrptconinfoId, 'swsgInsNum', 0)
          this.$set(this.msForm.fkByCrptconinfoId, 'swzgInsNum', 0)
          this.$set(this.msForm.fkByCrptconinfoId, 'swlgInsNum', 0)
        }
      },
      deep: true
    }
  },

  methods: {
    // 职工总人数
    valworksNum(value) {
      value && this.$refs.msForm.validateField('fkByCrptconinfoId.worksNum')
    },
    // 生产工人数
    valproduceNum(value) {
      value && this.$refs.msForm.validateField('fkByCrptconinfoId.produceNum')
    },
    // 接害人数
    valconjobNum(value) {
      value && this.$refs.msForm.validateField('fkByCrptconinfoId.conjobNum')
    },
    // 粉尘接害人数
    valfcConjobNum() {
      this.$refs.msForm.validateField('fkByCrptconinfoId.fcConjobNum')
    },
    // 化学粉尘接害情况
    valhxConjobNum() {
      this.$refs.msForm.validateField('fkByCrptconinfoId.hxConjobNum')
    },
    // 噪声接害人数校验
    valzsConjobNum() {
      this.$refs.msForm.validateField('fkByCrptconinfoId.zsConjobNum')
    },
    // 物理接害人数校验
    valwlConjobNum() {
      this.$refs.msForm.validateField('fkByCrptconinfoId.wlConjobNum')
    },
    // 生物接害情况
    valswConjobNum() {
      this.$refs.msForm.validateField('fkByCrptconinfoId.swConjobNum')
    },
    // 输入框校验方法
    validateNumber(rule, value, callback) {
      if (this.ifEntagree && (value === '' || value === null || value === undefined)) {
        callback()
      }
      const intValue = parseInt(value)
      if (!Number.isInteger(intValue) || intValue < 0) {
        callback(new Error('必须为大于等于0的整数'))
      } else {
        callback()
      }
    },

    // 输入框校验方法
    isNumber(rule, value, callback) {
      if (value === '' || value === null || value === undefined) {
        callback()
      } else if (!/^-?\d+(\.\d+)?$/.test(value)) {
        callback(new Error('必须为数字类型'))
      } else {
        callback()
      }
    },

    // 粉尘接害人数校验
    checkfcConjobNum(rule, value, callback) {
      if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.fcsgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于上岗前应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.fczgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于在岗期间应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.fclgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于离岗时应检人数'))
      } else {
        callback()
      }
    },
    // 化学接害人数校验

    checkhxConjobNum(rule, value, callback) {
      if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.hxsgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于上岗前应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.hxzgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于在岗期间应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.hxlgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于离岗时应检人数'))
      } else {
        callback()
      }
    },
    // 噪声接害情况接害人数校验
    checkzsConjobNum(rule, value, callback) {
      if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.zssgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于上岗前应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.zszgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于在岗期间应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.zslgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于离岗时应检人数'))
      } else {
        callback()
      }
    },
    // 其他物理接害情况接害人数校验
    checkwlConjobNum(rule, value, callback) {
      if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.wlsgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于上岗前应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.wlzgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于在岗期间应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.wllgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于离岗时应检人数'))
      } else {
        callback()
      }
    },
    // 生物接害情况校验
    checkswConjobNum(rule, value, callback) {
      if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.swsgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于上岗前应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.swzgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于在岗期间应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.swlgInsNum)) {
        callback(new Error('接害作业人数人数必须大于等于离岗时应检人数'))
      } else {
        callback()
      }
    },

    checkWorksNum(rule, value, callback) {
      if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.produceNum)) {
        callback(new Error('职工总人数必须大于等于生产工人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.femaleWorksNum)) {
        callback(new Error('职工人数必须大于等于女职工总人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.conjobNum)) {
        callback(new Error('职工总人数必须大于等于接害作业人数'))
      } else {
        callback()
      }
    },
    checkProduceNum(rule, value, callback) {
      if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.femaleProduceNum)) {
        callback(new Error('生产工人数必须大于等于女生产工人数'))
      } else {
        callback()
      }
    },
    checkConjobNum(rule, value, callback) {
      if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.confemaleNum)) {
        callback(new Error('接害作业人数必须大于等于接害女工人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.yearConjobNum)) {
        callback(new Error('接害作业人数必须大于等于本年度接害作业人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.sgInsNum)) {
        callback(new Error('接害作业人数必须大于等于上岗前应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.zgInsNum)) {
        callback(new Error('接害作业人数必须大于等于在岗期间应检人数'))
      } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.lgInsNum)) {
        callback(new Error('接害作业人数必须大于等于离岗时应检人数'))
      } else {
        callback()
      }
    },
    // checkYearConjobNum(rule, value, callback) {
    //   if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.fcConjobNum)) {
    //     callback(new Error('本年度接害作业人数必须大于等于接害作业人数'))
    //   } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.hxConjobNum)) {
    //     callback(new Error('本年度接害作业人数必须大于等于化学接害作业人数'))
    //   } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.zsConjobNum)) {
    //     callback(new Error('本年度接害作业人数必须大于等于噪声接害作业人数'))
    //   } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.wlConjobNum)) {
    //     callback(new Error('本年度接害作业人数必须大于等于其他物理接害作业人数'))
    //   } else if (parseInt(value) < parseInt(this.msForm.fkByCrptconinfoId.swConjobNum)) {
    //     callback(new Error('本年度接害作业人数必须大于等于生物接害作业人数'))
    //   } else {
    //     callback()
    //   }
    // },
    // 展开点击事件
    changeRadio(status) {
      this.$set(this.msForm, 'ifYearocc', status)
      this.$set(this.msForm, 'fkByCrptconinfoId', {})
      if (status) {
        if (!this.ifEntagree) {
          this.rules = {
            socialCode: [{ required: true, message: '信用代码不能为空' }],
            xyStartDate: [{ required: true, message: '协议有效日期不能为空' }],
            xyEndDate: [{ required: true, message: '协议有效日期不能为空', trigger: ['change', 'blur'] }],
            xyYear: [{ required: true, message: '协议年份不能为空' }],
            zoneCode12: [{ required: true, message: '所属地区不能为空' }],
            'fkByCrptId.rid': [{ required: true, message: '企业名称不能为空' }],
            xyFjPath: [{ required: true, message: '附件协议不能为空' }],
            'fkByCrptconinfoId.yearConjobNum': [
              { required: true, message: '本年度接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.worksNum': [
              { required: true, message: '职工总人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkWorksNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.produceNum': [{ required: true, message: '生产工人数不能为空' }, { type: 'number', message: '必须为数字类型' }, { validator: this.validateNumber }, { validator: this.checkProduceNum }],
            'fkByCrptconinfoId.conjobNum': [
              { required: true, message: '接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.femaleWorksNum': [
              { required: true, message: '女职工总人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.femaleProduceNum': [
              { required: true, message: '女生产工人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.confemaleNum': [
              { required: true, message: '接害女工人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.sgInsNum': [
              { required: true, message: '上岗前应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zgInsNum': [
              { required: true, message: '在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.lgInsNum': [
              { required: true, message: '离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fcConjobNum': [
              { required: true, message: '粉尘接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkfcConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fcsgInsNum': [
              { required: true, message: '粉尘上岗前应检人数不能为空', trigger: ['change', 'blur'] },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fczgInsNum': [
              { required: true, message: '粉尘在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fclgInsNum': [
              { required: true, message: '粉尘离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxConjobNum': [
              { required: true, message: '化学接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkhxConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxsgInsNum': [
              { required: true, message: '化学上岗前应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxzgInsNum': [
              { required: true, message: '化学在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxlgInsNum': [
              { required: true, message: '化学离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zsConjobNum': [
              { required: true, message: '噪声接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkzsConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zssgInsNum': [{ required: true, message: '噪声上岗前应检人数不能为空' }, { type: 'number', message: '必须为数字类型' }, { validator: this.validateNumber }, { validator: this.validateNumber }],
            'fkByCrptconinfoId.zszgInsNum': [
              { required: true, message: '噪声在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zslgInsNum': [
              { required: true, message: '噪声离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlConjobNum': [
              { required: true, message: '物理接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkwlConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlsgInsNum': [
              { required: true, message: '物理上岗前应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlzgInsNum': [
              { required: true, message: '物理在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wllgInsNum': [
              { required: true, message: '物理离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swConjobNum': [
              { required: true, message: '生物接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkswConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swsgInsNum': [
              { required: true, message: '生物上岗前应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swzgInsNum': [
              { required: true, message: '生物在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swlgInsNum': [
              { required: true, message: '生物离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ]
          }
        } else {
          this.rules = {
            socialCode: [{ required: true, message: '信用代码不能为空' }],
            xyStartDate: [{ required: true, message: '协议有效日期不能为空' }],
            xyEndDate: [{ required: true, message: '协议有效日期不能为空', trigger: ['change', 'blur'] }],
            xyYear: [{ required: true, message: '协议年份不能为空' }],
            zoneCode12: [{ required: true, message: '所属地区不能为空' }],
            'fkByCrptId.rid': [{ required: true, message: '企业名称不能为空' }],
            xyFjPath: [{ required: true, message: '附件协议不能为空' }],
            'fkByCrptconinfoId.yearConjobNum': [
              { required: false, message: '本年度接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.worksNum': [
              { required: false, message: '职工总人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkWorksNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.produceNum': [
              { required: false, message: '生产工人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber },
              { validator: this.checkProduceNum }
            ],
            'fkByCrptconinfoId.conjobNum': [
              { required: false, message: '接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.femaleWorksNum': [
              { required: false, message: '女职工总人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.maleWorksNum': [
              { required: false, message: '男职工总人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.femaleProduceNum': [
              { required: false, message: '女生产工人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.confemaleNum': [
              { required: false, message: '接害女工人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.sgInsNum': [
              { required: false, message: '上岗前应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zgInsNum': [
              { required: false, message: '在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.lgInsNum': [
              { required: false, message: '离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fcConjobNum': [
              { required: false, message: '粉尘接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkfcConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fcsgInsNum': [
              { required: false, message: '粉尘上岗前应检人数不能为空', trigger: ['change', 'blur'] },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fczgInsNum': [
              { required: false, message: '粉尘在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fclgInsNum': [
              { required: false, message: '粉尘离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxConjobNum': [
              { required: false, message: '化学接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkhxConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxsgInsNum': [
              { required: false, message: '化学上岗前应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxzgInsNum': [
              { required: false, message: '化学在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxlgInsNum': [
              { required: false, message: '化学离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zsConjobNum': [
              { required: false, message: '噪声接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkzsConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zssgInsNum': [
              { required: false, message: '噪声上岗前应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber },
              { validator: this.validateNumber }
            ],
            'fkByCrptconinfoId.zszgInsNum': [
              { required: false, message: '噪声在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zslgInsNum': [
              { required: false, message: '噪声离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlConjobNum': [
              { required: false, message: '物理接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkwlConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlsgInsNum': [
              { required: false, message: '物理上岗前应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlzgInsNum': [
              { required: false, message: '物理在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wllgInsNum': [
              { required: false, message: '物理离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swConjobNum': [
              { required: false, message: '生物接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkswConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swsgInsNum': [
              { required: false, message: '生物上岗前应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swzgInsNum': [
              { required: false, message: '生物在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swlgInsNum': [
              { required: false, message: '生物离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ]
          }
        }
      } else {
        this.rules = {
          socialCode: [{ required: true, message: '信用代码不能为空' }],
          xyStartDate: [{ required: true, message: '协议有效日期不能为空' }],
          xyEndDate: [{ required: true, message: '协议有效日期不能为空', trigger: ['change', 'blur'] }],
          xyYear: [{ required: true, message: '协议年份不能为空' }],
          zoneCode12: [{ required: true, message: '所属地区不能为空' }],
          'fkByCrptId.rid': [{ required: true, message: '企业名称不能为空' }],
          xyFjPath: [{ required: true, message: '附件协议不能为空' }]
        }
      }
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    // 企业信息回显
    setUnitName() {
      const obj = this.$refs.crptRef.getCrpt()
      this.$set(this.msForm, 'socialCode', obj.socialCode)
      this.$set(this.msForm, 'zoneCode12', obj.crptZone12)
      this.$set(this.msForm.fkByCrptId, 'rid', obj.rid)
      this.$refs['msCascaderAreaRef'].initSearch(obj.crptZone12 || '')
    },
    // 地区选择
    eventAreaChange() {
      const str = this.$refs.msCascaderAreaRef.getChooseArea()
      this.areaObj = str

      this.msForm.crptZone12 = str ? str.zoneCode12 : ''
      if (!this.msForm.crptAddr) this.msForm.crptAddr = str ? str.fullName.replaceAll('_', '/') : ''
    },
    // 上传
    showFileList1(fileList, path) {
      this.ifUpload = true
      this.fileList1 = fileList
      this.$set(this.msForm, 'xyFjPath', path ? path : 123)
    },
    showFileList2(fileList, path) {
      this.ifUpload = true
      this.fileList2 = fileList
      this.$set(this.msForm, 'jcReportPath', path ? path : 123)
    },
    fileUrl1() {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_10.key }, true, true, data => {
        if (data.type === '00') {
          this.uid1 = data.uid
        }
      })
    },
    fileUrl2() {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_10.key }, true, true, data => {
        if (data.type === '00') {
          this.uid2 = data.uid
        }
      })
    },
    valxyFjPath() {
      return this.fileList1.length
    },
    submitfile() {
      if (this.msForm.xyFjPath == 123) {
        return this.$refs.uploadRef1.submit(this.uid1)
      } else {
        if (this.msForm.jcReportPath == 123) {
          this.$refs.uploadRef2.submit(this.uid2)
        } else {
          this.$emit('ready')
        }
      }
    },
    success1(filePathList) {
      if (filePathList.length > 0) {
        this.$set(this.msForm, 'xyFjPath', filePathList[0].filePath)
        this.fileName = filePathList[0].fileName
        if (this.fileList2.length) {
          this.$refs.uploadRef2.submit(this.uid2)
        } else {
          this.$emit('ready')
        }
      }
    },
    success2(filePathList) {
      if (filePathList.length > 0) {
        this.$set(this.msForm, 'jcReportPath', filePathList[0].filePath)
        this.fileName = filePathList[0].fileName
        this.$emit('ready')
      }
    },
    // 点击输入框的×号，清空输入框中的内容
    delteIcon1() {
      this.fileList1 = []
      this.msForm.xyFjPath = ''
      this.ifUpload = false
      this.$refs.uploadRef1.deleteIndex(1)
    },
    fileError() {
      this.$refs.uploadRef.showFileList([])
    },
    delteIcon2() {
      this.fileList2 = []
      this.msForm.jcReportPath = ''
      this.ifUpload = false
      this.$refs.uploadRef2.deleteIndex(1)
    },
    //初始化地区
    init() {
      this.$refs['msCascaderAreaRef'] && this.$refs['msCascaderAreaRef'].initSearch()
      if (this.selectRow.rid) {
        this.getCrptInfo()
      } else {
        this.changeRadio(this.msForm.ifYearocc)
      }
      this.$nextTick(() => {
        const nowYear = new Date().getFullYear()
        this.$set(this.msForm, 'xyYear', this.$msSystem.formatDate(Date.now(), 'YYYY'))
        this.$set(this.msForm, 'xyStartDate', nowYear + '-01-01')
        this.$set(this.msForm, 'xyEndDate', nowYear + '-12-31')
      })
    },

    //获取上级企业
    getCrptList() {
      this.$msSystem.get(this.api + '/npe/getCrptList-1', {}, true, true, this.crptListSuccess)
    },
    // 获取企业名称列表成功
    crptListSuccess(data) {
      if (data.type !== '00') return
      this.crptList = data.crptList
    },
    //获取详情
    getCrptInfo() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getCrptentagree-1',
        {
          rid: this.selectRow.rid
        },
        true,
        true,
        this.infoSuccess
      )
    },

    infoSuccess(res) {
      this.$store.commit('ROUTER_LOADING', false)
      if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
      const obj = res.crptentagree
      this.msForm = {
        ...obj
      }
      this.jhid = obj.fkByCrptconinfoId.fkByCrptentagreeId.rid
      this.jhrid = obj.fkByCrptconinfoId.rid
      if (obj.xyFjPath) {
        this.showFileList1([obj.xyFjPath.split('/').pop()], obj.xyFjPath)
      }
      if (obj.jcReportPath) {
        this.showFileList2([obj.jcReportPath.split('/').pop()], obj.jcReportPath)
      }
      this.$refs.crptRef.setEchoCrptId(obj.fkByCrptId.rid)
      this.$refs['msCascaderAreaRef'].initSearch(obj.zoneCode12 || '')

      if (!obj.ifYearocc) {
        this.rules = {
          socialCode: [{ required: true, message: '信用代码不能为空' }],
          xyStartDate: [{ required: true, message: '协议有效日期不能为空' }],
          xyEndDate: [{ required: true, message: '协议有效日期不能为空', trigger: ['change', 'blur'] }],
          xyYear: [{ required: true, message: '协议年份不能为空' }],
          zoneCode12: [{ required: true, message: '所属地区不能为空' }],
          'fkByCrptId.rid': [{ required: true, message: '企业名称不能为空' }],
          xyFjPath: [{ required: true, message: '附件协议不能为空' }]
        }
      } else {
        if (!this.ifEntagree) {
          this.rules = {
            socialCode: [{ required: true, message: '信用代码不能为空' }],
            xyStartDate: [{ required: true, message: '协议有效日期不能为空' }],
            xyEndDate: [{ required: true, message: '协议有效日期不能为空', trigger: ['change', 'blur'] }],
            xyYear: [{ required: true, message: '协议年份不能为空' }],
            zoneCode12: [{ required: true, message: '所属地区不能为空' }],
            'fkByCrptId.rid': [{ required: true, message: '企业名称不能为空' }],
            xyFjPath: [{ required: true, message: '附件协议不能为空' }],
            'fkByCrptconinfoId.yearConjobNum': [
              { required: true, message: '本年度接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.worksNum': [
              { required: true, message: '职工总人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkWorksNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.produceNum': [{ required: true, message: '生产工人数不能为空' }, { type: 'number', message: '必须为数字类型' }, { validator: this.validateNumber }, { validator: this.checkProduceNum }],
            'fkByCrptconinfoId.conjobNum': [
              { required: true, message: '接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.femaleWorksNum': [
              { required: true, message: '女职工总人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.femaleProduceNum': [
              { required: true, message: '女生产工人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.confemaleNum': [
              { required: true, message: '接害女工人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.sgInsNum': [
              { required: true, message: '上岗前应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zgInsNum': [
              { required: true, message: '在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.lgInsNum': [
              { required: true, message: '离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fcConjobNum': [
              { required: true, message: '粉尘接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkfcConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fcsgInsNum': [
              { required: true, message: '粉尘上岗前应检人数不能为空', trigger: ['change', 'blur'] },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fczgInsNum': [
              { required: true, message: '粉尘在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fclgInsNum': [
              { required: true, message: '粉尘离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxConjobNum': [
              { required: true, message: '化学接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkhxConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxsgInsNum': [
              { required: true, message: '化学上岗前应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxzgInsNum': [
              { required: true, message: '化学在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxlgInsNum': [
              { required: true, message: '化学离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zsConjobNum': [
              { required: true, message: '噪声接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkzsConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zssgInsNum': [{ required: true, message: '噪声上岗前应检人数不能为空' }, { type: 'number', message: '必须为数字类型' }, { validator: this.validateNumber }, { validator: this.validateNumber }],
            'fkByCrptconinfoId.zszgInsNum': [
              { required: true, message: '噪声在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zslgInsNum': [
              { required: true, message: '噪声离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlConjobNum': [
              { required: true, message: '物理接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkwlConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlsgInsNum': [
              { required: true, message: '物理上岗前应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlzgInsNum': [
              { required: true, message: '物理在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wllgInsNum': [
              { required: true, message: '物理离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swConjobNum': [
              { required: true, message: '生物接害作业人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkswConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swsgInsNum': [
              { required: true, message: '生物上岗前应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swzgInsNum': [
              { required: true, message: '生物在岗期间应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swlgInsNum': [
              { required: true, message: '生物离岗时应检人数不能为空' },
              { type: 'number', message: '必须为数字类型' },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ]
          }
        } else {
          this.rules = {
            socialCode: [{ required: true, message: '信用代码不能为空' }],
            xyStartDate: [{ required: true, message: '协议有效日期不能为空' }],
            xyEndDate: [{ required: true, message: '协议有效日期不能为空', trigger: ['change', 'blur'] }],
            xyYear: [{ required: true, message: '协议年份不能为空' }],
            zoneCode12: [{ required: true, message: '所属地区不能为空' }],
            'fkByCrptId.rid': [{ required: true, message: '企业名称不能为空' }],
            xyFjPath: [{ required: true, message: '附件协议不能为空' }],
            'fkByCrptconinfoId.yearConjobNum': [
              { required: false, message: '本年度接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.worksNum': [
              { required: false, message: '职工总人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkWorksNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.produceNum': [
              { required: false, message: '生产工人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber },
              { validator: this.checkProduceNum }
            ],
            'fkByCrptconinfoId.conjobNum': [
              { required: false, message: '接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.femaleWorksNum': [
              { required: false, message: '女职工总人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.maleWorksNum': [
              { required: false, message: '男职工总人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.femaleProduceNum': [
              { required: false, message: '女生产工人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.confemaleNum': [
              { required: false, message: '接害女工人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.sgInsNum': [
              { required: false, message: '上岗前应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zgInsNum': [
              { required: false, message: '在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.lgInsNum': [
              { required: false, message: '离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fcConjobNum': [
              { required: false, message: '粉尘接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkfcConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fcsgInsNum': [
              { required: false, message: '粉尘上岗前应检人数不能为空', trigger: ['change', 'blur'] },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fczgInsNum': [
              { required: false, message: '粉尘在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.fclgInsNum': [
              { required: false, message: '粉尘离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxConjobNum': [
              { required: false, message: '化学接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkhxConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxsgInsNum': [
              { required: false, message: '化学上岗前应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxzgInsNum': [
              { required: false, message: '化学在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.hxlgInsNum': [
              { required: false, message: '化学离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zsConjobNum': [
              { required: false, message: '噪声接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkzsConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zssgInsNum': [
              { required: false, message: '噪声上岗前应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber },
              { validator: this.validateNumber }
            ],
            'fkByCrptconinfoId.zszgInsNum': [
              { required: false, message: '噪声在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.zslgInsNum': [
              { required: false, message: '噪声离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlConjobNum': [
              { required: false, message: '物理接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkwlConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlsgInsNum': [
              { required: false, message: '物理上岗前应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wlzgInsNum': [
              { required: false, message: '物理在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.wllgInsNum': [
              { required: false, message: '物理离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swConjobNum': [
              { required: false, message: '生物接害作业人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] },
              { validator: this.checkswConjobNum, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swsgInsNum': [
              { required: false, message: '生物上岗前应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swzgInsNum': [
              { required: false, message: '生物在岗期间应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ],
            'fkByCrptconinfoId.swlgInsNum': [
              { required: false, message: '生物离岗时应检人数不能为空' },
              // { type: 'number', message: '必须为数字类型' },
              { validator: this.isNumber, trigger: ['change', 'blur'] },
              { validator: this.validateNumber, trigger: ['change', 'blur'] }
            ]
          }
        }
      }
      this.$nextTick(() => {
        this.$refs.msForm.clearValidate()
      })
    },
    //重置表单
    reSet() {
      this.msForm = {
        //企业信息名称
        fkByCrptId: {
          rid: ''
        },
        socialCode: '', //社会信用代码
        zoneCode12: '', //所属地区
        ifYearocc: true, //是否展开
        jcReportPath: '', //报告地址
        xyEndDate: '', //协议结束日期
        xyFjPath: '', //附件地址
        xyStartDate: '', //协议开始日期
        xyYear: '', //协议年份
        fkByCrptconinfoId: {
          yearConjobNum: '', // 本年度接害作业人数
          worksNum: '', //职工总人数
          produceNum: '', //生产工人数
          conjobNum: '', //接害作业人数
          femaleWorksNum: '', //女职工总人数
          femaleProduceNum: '', //女生产工人数
          confemaleNum: '', //* 接害女工人数
          sgInsNum: '', //上岗前应检人数
          zgInsNum: '', //在岗期间应检人数
          lgInsNum: '', //离岗时应检人数
          fcConjobNum: '', //粉尘接害作业人数
          fcsgInsNum: '', //粉尘上岗前应检人数
          fczgInsNum: '', //粉尘在岗期间应检人数
          fclgInsNum: '', //粉尘离岗时应检人数
          hxConjobNum: '', //化学接害作业人数
          hxsgInsNum: '', // 化学上岗前应检人数
          hxzgInsNum: '', //化学在岗期间应检人数
          hxlgInsNum: '', //化学离岗时应检人数
          zsConjobNum: '', //噪声接害作业人数
          zssgInsNum: '', //,噪声上岗前应检人数
          zszgInsNum: '', // 噪声在岗期间应检人数
          zslgInsNum: '', //噪声离岗时应检人数
          wlConjobNum: '', // 物理接害作业人数
          wlsgInsNum: '', //物理上岗前应检人数
          wlzgInsNum: '', //* 物理在岗期间应检人数
          wllgInsNum: '', //  * 物理离岗时应检人数
          swConjobNum: '', //生物接害作业人数
          swsgInsNum: '', //生物上岗前应检人数
          swzgInsNum: '', //生物在岗期间应检人数
          swlgInsNum: '' //生物离岗时应检人数
        }
      }
      this.$nextTick(() => {
        this.$refs.msForm && this.$refs.msForm.clearValidate()
      })
    },
    //上级企业选择项
    eventCompanySelect() {
      const obj = this.$refs.companySelect.getCrpt()
      this.msForm.upCrptId = obj ? obj.rid : ''
    },

    //企业拼音改变
    pyxNameChange() {
      this.msForm.pyxName = this.$msBases.pyCamelChars(this.msForm.pyxName).toUpperCase()
    }
  }
}
</script>

<style lang="less" scoped>
.basic-info-index {
  width: 100%;
  height: 100%;
}
.symptom-box {
  &-title {
    height: 30px;
    line-height: 30px;
    color: #14285d !important;
    background: #dee6ee !important;
    > div {
      border-bottom: none !important;
    }
  }
  &-content {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    border-bottom: 1px solid #c6cfde;
    .flex-line {
      border-right: 1px solid #c6cfde;
    }
    .symptom-box-row:last-child {
      .symptom-box-col {
        border-bottom: none !important;
      }
    }
    &.evenLine {
      .symptom-box-row:nth-last-child(-n + 2) {
        .symptom-box-col {
          border-bottom: none !important;
        }
      }
    }
  }
  .symptom-box-row {
    display: flex;
    .symptom-box-col {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 5px 10px;
      font-size: 12px;
      border-bottom: 1px solid #c6cfde;
      &:nth-child(n + 2) {
        border-left: 1px solid #c6cfde;
      }
    }
  }
}
/deep/.empty-index {
  padding-bottom: 20px;
}
.ms-form {
  /deep/.ms-cascader-area .ms-input {
    width: 256px !important;
  }
  .info-box {
    width: 800px !important;
    padding-top: 10px;
  }
  .add-box {
    display: flex;
    align-items: center;
    padding-left: 15px;
    cursor: pointer;
    i {
      margin-right: 4px;
      font-size: 16px;
      color: #2683eb;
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
          color: #9caac2 !important;
        }
      }
    }
    .el-input {
      // width: 361px !important;
    }
  }
  /deep/ .econ-cascader {
    .el-input {
      width: 180px !important;
    }
  }
}
/deep/ .ms-form .el-form-item.is-error .ms-cascader {
  .el-input__inner {
    border-color: #ff404f !important;
    box-shadow: 0 1px 1px 0 #ff404f33, 0 1px 2px 0 #ff404f4d inset !important;
  }
}
/deep/ .ms-table .el-table__body tr:last-child td {
  // border-bottom: 1px solid #c6cfde !important;
}
.table-action {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  .icon_op-AddLine-L {
    color: #2683eb !important;
    cursor: pointer !important;
    &.disabled {
      cursor: not-allowed !important;
    }
  }
  .icon_op-SubtractLine-L {
    color: #f5636f !important;
    cursor: pointer !important;
    &.disabled {
      cursor: not-allowed !important;
    }
  }
  .icon_op-Delete-L {
    font-size: 14px !important;
    color: #202937 !important;
    cursor: pointer !important;
    &.disabled {
      cursor: not-allowed !important;
    }
  }
  .ms-upload-image {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    font-size: 12px;
    color: #22548c;
    cursor: pointer;
    background: #fcfdff;
    border: 1px dashed #a8b6cd;
    border-radius: 2px;
    .el-icon-upload {
      font-size: 18px;
      color: #9caac2;
    }
    &:hover {
      border: 1px dashed #4a75f5;
    }
  }
}
.before {
  width: 3px !important;
  height: 12px !important;
  margin-top: 8px !important;
  margin-left: 12px !important;
  background: #409eff !important;
}
.name {
  width: 100%;
  padding: 1px 4px 0 0 !important;
  margin-left: 5px !important;
  font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
  font-size: 12px !important;
  font-weight: 400 !important;
  line-height: 28px !important;
  color: #202937 !important;
}
.after {
  width: 100%;
  margin: 15px 5px;
  border-bottom: 1px solid #cccc;
}
</style>
<style lang="less">
.ms-cascader-popper {
  .el-radio {
    position: absolute;
    z-index: 10;
    width: 100%;
    height: 100%;
  }
  .el-radio__input {
    visibility: hidden; //隐藏单选框，不隐藏就不用设置
  }
  .in-checked-path {
    span {
      color: #3953b3 !important;
    }
  }
  .el-cascader-node,
  .el-cascader__suggestion-item,
  .el-cascader__empty-text {
    height: 28px !important;
    padding: 0 8px !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    line-height: 28px !important;
    color: #202937 !important;
  }
}
.file-box {
  position: relative;
  flex: 1;
  max-width: 200px;
  .file-name {
    display: inline-block;
    max-width: calc(100% - 20px);
    margin-left: 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.el-icon-error {
  position: absolute;
  top: 5px;
  font-size: 14px !important;
  color: #a7acb3;
  cursor: pointer;
}
</style>
