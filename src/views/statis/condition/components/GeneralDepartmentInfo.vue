<template>
  <div class="info-box">
    <ms-scrollbar-y style="width:100%;height:100%">
      <div class="info-box-tip">
        <div class="tag"></div>
        检查小结
      </div>
      <div class="info-box-content">
        <div v-if="fileList.length > 0 && !isDc">
          <div class="box-item">
            <span>检查图像:</span>
            <template v-if="fileList.length > 0">
              <img src="~@/assets/ico/ic_wenjianjia.svg" style=" cursor: pointer;" />
              <span style=" margin-left:5px;color: #0045f9">{{ getFilesImage.length }}</span>
              <el-button style="margin-left:5px;font-size:12px" type="text" @click="eventChange">{{ !isOpen ? '展开' : '收起' }}</el-button>
            </template>
          </div>
          <div class="image-box" v-if="fileList.length > 0 && isOpen">
            <img class="image-box-item" :src="file + it" v-for="(it, idx) in getFilesImage" :key="idx" @click="seeFilesImage(getFilesImage)" />
          </div>
        </div>
        <div v-if="dctAnnexList.length > 0 && isDc">
          <div class="box-item">
            <span>检查图像:</span>
            <template v-if="dctAnnexList.length > 0">
              <img src="~@/assets/ico/ic_wenjianjia.svg" style=" cursor: pointer;" />
              <!-- <span style=" margin-left:5px;color: #0045f9">{{ getFilesImage.length }}</span> -->
              <el-button style="margin-left:5px;font-size:12px" type="text" @click="eventChange">{{ isOpen ? '展开' : '收起' }}</el-button>
            </template>
          </div>
          <div class="image-box" v-if="dctAnnexList.length > 0 && !isOpen">
            <!-- <img class="image-box-item" :src="file + it" v-for="(it, idx) in getFilesImage" :key="idx" @click="seeFilesImage(getFilesImage)" /> -->
            <div v-for="(it, idx) in dctAnnexList" :key="idx" style="flex:1">
              <div v-if="it.annexPath">
                <div>{{ it.annexType == 2 ? '左耳' : '右耳' }}(修正前)</div>
                <img class="image-box-item" :src="file + it.annexPath" />
              </div>
              <div v-if="it.annexOtherPath">
                <div>{{ it.annexType == 2 ? '左耳' : '右耳' }}(修正后)</div>
                <img class="image-box-item" :src="file + it.annexOtherPath" />
              </div>
            </div>
          </div>
        </div>
        <div>
          <div class="box-item">
            <span>检查时间:</span>
            {{ infoDetail.examTime ? infoDetail.examTime : '--' }}
          </div>
          <div class="box-item">
            <span>检查医生:</span>
            {{ infoDetail.examDoctor ? infoDetail.examDoctor : '--' }}
          </div>
          <div class="box-item" v-if="infoDetail.exveTime">
            <span>审核时间:</span>
            {{ infoDetail.exveTime ? infoDetail.exveTime : '--' }}
          </div>
          <div class="box-item" v-if="infoDetail.exveDoctor">
            <span>审核医生:</span>
            {{ infoDetail.exveDoctor ? infoDetail.exveDoctor : '--' }}
          </div>
        </div>
        <div v-if="flwcntConcDetailList.length > 0 && !isDc">
          <div class="box-item" style=" align-items: flex-start" v-for="(item, index) in flwcntConcDetailList" :key="index">
            <span>{{ '【' + getPeType(item.peType) + '】' }}:</span>
            <div v-if="selectDepart.deptSpecFunc !== '10180005'">{{ getOrganSummary(item.organSummary) }}</div>
            <div v-else style="white-space:pre-wrap">{{ item.organSummary }}</div>
          </div>
        </div>
      </div>
      <div class="info-box-tip">
        <div class="tag"></div>
        检查结果
      </div>
      <div v-if="!isDc">
        <el-table class="ms-table" style="width: 100%;" :data="bhksubExpList" border stripe highlight-current-row :cell-style="cellStyle" :header-cell-style="{ textAlign: 'center', borderTop: '1px solid #c6cfde ' }">
          <template slot="empty">
            <empty-index :type="2"></empty-index>
          </template>
          <el-table-column label="项目名称" width="250" header-align="center" align="left" show-overflow-tooltip>
            <template slot-scope="scope">
              {{ scope.row.fkByBhkitmId.bhkitmName }}
            </template>
          </el-table-column>
          <el-table-column prop="rslt" label="检查结果" min-width="100" header-align="center" align="left" :show-overflow-tooltip="!GDIShowAll || selectDepart.deptSpecFunc !== '10180005'">
            <template slot-scope="scope">
              <span>
                <span>
                  {{ scope.row.rslt && scope.row.judgMode == 2 && scope.row.symbolMark ? scope.row.symbolMark : '' }}
                </span>
                {{ scope.row.rslt || '' }}
                <span v-if="scope.row.rslt && scope.row.hlFlag" style="margin-left:3px;color:red">{{ scope.row.hlFlag == 1 ? '↑' : '↓' }}</span>
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="stnd" label="参考值" width="150" header-align="center" align="center">
            <template slot-scope="scope">
              {{ scope.row.judgMode == 2 ? (scope.row.stnd || '') + ' ' + (scope.row.unitMeasure || '') : scope.row.stnd || '' }}
            </template>
          </el-table-column>
          <el-table-column v-if="GDIShowAll && selectDepart.deptSpecFunc === '10180005'" prop="proSummary" label="检查小结" min-width="100" header-align="center" align="left"></el-table-column>
        </el-table>
      </div>
      <div v-else>
        <!--电测听表格数据-->
        <el-row style="background: #fff;border-top:1px solid #c6cfde;border-bottom:1px solid #c6cfde">
          <!--右耳-->
          <el-col :span="12">
            <el-row style="width:100%;">
              <el-col :span="12" style="border-right:1px solid #C6CFDE; border-left:none ">
                <el-table :key="5" class="ms-table electro-table" row-key="rid" :data="rightEarData.airConductionList" border stripe>
                  <template slot="empty">
                    <empty-index style="height: 216px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column label="气导" header-align="center" align="center">
                    <el-table-column prop="frequency" label="频率" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <span>{{ scope.row.frequency }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="decibel" label="音量" min-width="14.5%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-input class="ms-input table-input" v-model="scope.row.decibel" disabled></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column prop="xzyl" label="修正" min-width="14.5%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-input disabled :class="scope.row.ifQualified ? 'ms-input table-input' : 'ms-input table-input input-error-text'" v-model="scope.row.xzyl" disabled :readonly="true"></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column prop="shield" label="屏蔽" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-checkbox class="ms-checkbox" v-model="scope.row.shield" disabled></el-checkbox>
                      </template>
                    </el-table-column>
                    <el-table-column prop="noReaction" label="无反应" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-checkbox class="ms-checkbox" v-model="scope.row.noReaction" disabled></el-checkbox>
                      </template>
                    </el-table-column>
                  </el-table-column>
                </el-table>
              </el-col>
              <el-col :span="12" style="border-right:1px solid #C6CFDE;border-left: none">
                <el-table :key="3" class="ms-table electro-table" row-key="rid" :data="rightCheckMark ? rightEarData.boneGuideList : rightBoneGuideList" border stripe>
                  <template slot="empty">
                    <empty-index style="height: 216px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column label="骨导" header-align="center" align="center">
                    <template slot="header" slot-scope="scope">
                      <el-checkbox class="ms-checkbox ms-header-check" :key="scope.row" v-model="rightCheckMark" disabled>
                        骨导
                      </el-checkbox>
                    </template>
                    <el-table-column prop="frequency" label="频率" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <span>{{ scope.row.frequency }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="yl" label="音量" min-width="14.5%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-input class="ms-input table-input" v-model="scope.row.decibel" disabled></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column prop="requestIp" label="修正" min-width="14.5%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-input :class="scope.row.ifQualified ? 'ms-input table-input' : 'ms-input table-input input-error-text'" v-model="scope.row.xzyl" :readonly="true" disabled></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column prop="requestIp" label="屏蔽" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-checkbox class="ms-checkbox" v-model="scope.row.shield" disabled></el-checkbox>
                      </template>
                    </el-table-column>
                    <el-table-column prop="requestIp" label="无反应" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-checkbox class="ms-checkbox" v-model="scope.row.noReaction" disabled></el-checkbox>
                      </template>
                    </el-table-column>
                  </el-table-column>
                </el-table>
              </el-col>
            </el-row>
          </el-col>
          <!--左耳-->
          <el-col :span="12">
            <el-row style="width:100%;">
              <el-col :span="12" style="border-right: 1px solid #C6CFDE;">
                <el-table :key="2" class="ms-table electro-table" row-key="rid" :data="leftEarData.airConductionList" border stripe>
                  <template slot="empty">
                    <empty-index style="height: 216px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column label="气导" header-align="center" align="center">
                    <el-table-column prop="frequency" label="频率" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <span>{{ scope.row.frequency }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="yl" label="音量" min-width="14.5%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-input class="ms-input table-input" v-model="scope.row.decibel" disabled></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column prop="xzyl" label="修正" min-width="14.5%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-input :class="scope.row.ifQualified ? 'ms-input table-input' : 'ms-input table-input  input-error-text'" v-model="scope.row.xzyl" disabled :readonly="true"></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column prop="shield" label="屏蔽" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-checkbox class="ms-checkbox" v-model="scope.row.shield" disabled></el-checkbox>
                      </template>
                    </el-table-column>
                    <el-table-column prop="noReaction" label="无反应" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-checkbox class="ms-checkbox" v-model="scope.row.noReaction" disabled></el-checkbox>
                      </template>
                    </el-table-column>
                  </el-table-column>
                </el-table>
              </el-col>
              <el-col :span="12">
                <el-table :key="8" class="ms-table electro-table" row-key="rid" :data="leftCheckMark ? leftEarData.boneGuideList : leftBoneGuideList" border stripe>
                  <template slot="empty">
                    <empty-index style="height: 216px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column label="骨导" header-align="center" align="center">
                    <template slot="header" slot-scope="scope">
                      <el-checkbox class="ms-checkbox ms-header-check" :key="scope.row" v-model="leftCheckMark" disabled>骨导</el-checkbox>
                    </template>
                    <el-table-column prop="frequency" label="频率" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <span>{{ scope.row.frequency }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="yl" label="音量" min-width="14.5%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-input class="ms-input table-input" v-model="scope.row.decibel" disabled></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column prop="xzyl" label="修正" min-width="14.5%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-input :class="scope.row.ifQualified ? 'ms-input table-input' : 'ms-input table-input input-error-text'" v-model="scope.row.xzyl" :readonly="true" disabled></el-input>
                      </template>
                    </el-table-column>
                    <el-table-column prop="shield" label="屏蔽" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-checkbox class="ms-checkbox" v-model="scope.row.shield" disabled></el-checkbox>
                      </template>
                    </el-table-column>
                    <el-table-column prop="noReaction" label="无反应" min-width="13%" header-align="center" align="center">
                      <template slot-scope="scope">
                        <el-checkbox class="ms-checkbox" v-model="scope.row.noReaction" disabled></el-checkbox>
                      </template>
                    </el-table-column>
                  </el-table-column>
                </el-table>
              </el-col>
            </el-row>
          </el-col>
        </el-row>
      </div>

      <!-- 检查值 -->
      <div class="info-box-tip" v-if="isDc">
        <div class="tag"></div>
        检查值（dB）
      </div>
      <el-row style="background: #fff;" v-if="isDc">
        <el-col :span="8">
          <div class="ear-value-main">
            <div class="ear-value-main-title">右耳</div>
            <div class="ear-value-main-line">
              <div>
                <span class="ear-content">气导</span>
                <span class="specific" v-show="checkValue.rightYuPingShow" :style="checkValue.rightYuPingYc ? 'color: red' : ''">语频&nbsp;&nbsp;{{ checkValue.rightYuPing || 0 }}</span>
                <span class="specific" v-show="checkValue.rightJiaQuanShow" :style="checkValue.rightJiaQuanYc ? 'color: red' : ''">加权&nbsp;&nbsp;{{ checkValue.rightJiaQuan || 0 }}</span>
              </div>
              <div v-if="rightCheckMark">
                <span class="ear-content">骨导</span>
                <span class="specific" v-show="checkValue.rightGdYuPingShow" :style="checkValue.rightGdYuPingYc ? 'color: red' : ''">语频&nbsp;&nbsp;{{ checkValue.rightGdYuPing || 0 }}</span>
                <span class="specific" v-show="checkValue.rightGdJiaQuanShow" :style="checkValue.rightGdJiaQuanYc ? 'color: red' : ''">加权&nbsp;&nbsp;{{ checkValue.rightGdJiaQuan || 0 }}</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="ear-value-main">
            <div class="ear-value-main-title">双耳</div>
            <div class="ear-value-main-line">
              <div>
                <span class="ear-content">气导</span>
                <span class="specific" v-show="checkValue.binauralYuPingShow" :style="checkValue.binauralYuPingYc ? 'color: red' : ''">语频&nbsp;&nbsp;{{ checkValue.binauralYuPing || '0' }}</span>
                <span class="specific" v-show="checkValue.binauralGaoPingShow" :style="checkValue.binauralGaoPingYc ? 'color: red' : ''">高频&nbsp;&nbsp;{{ checkValue.binauralGaoPing || '0' }}</span>
              </div>
              <div v-if="leftCheckMark && rightCheckMark">
                <span class="ear-content">骨导</span>
                <span class="specific" v-show="checkValue.binauralGdYuPingShow" :style="checkValue.binauralGdYuPingYc ? 'color: red' : ''">语频&nbsp;&nbsp;{{ checkValue.binauralGdYuPing || '0' }}</span>
                <span class="specific" v-show="checkValue.binauralGdGaoPingShow" :style="checkValue.binauralGdGaoPingYc ? 'color: red' : ''">高频&nbsp;&nbsp;{{ checkValue.binauralGdGaoPing || '0' }}</span>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="ear-value-main">
            <div class="ear-value-main-title">左耳</div>
            <div class="ear-value-main-line">
              <div>
                <span class="ear-content">气导</span>
                <span class="specific" v-show="checkValue.leftYuPingShow" :style="checkValue.leftYuPingYc ? 'color: red' : ''">语频{{ checkValue.leftYuPing || 0 }}</span>
                <span class="specific" v-show="checkValue.leftJiaQuanShow" :style="checkValue.leftJiaQuanYc ? 'color: red' : ''">加权{{ checkValue.leftJiaQuan || 0 }}</span>
              </div>
              <div v-if="leftCheckMark">
                <span class="ear-content">骨导</span>
                <span class="specific" v-show="checkValue.leftGdYuPingShow" :style="checkValue.leftGdYuPingYc ? 'color: red' : ''">语频{{ checkValue.leftGdYuPing || 0 }}</span>
                <span class="specific" v-show="checkValue.leftGdJiaQuanShow" :style="checkValue.leftGdJiaQuanYc ? 'color: red' : ''">加权{{ checkValue.leftGdJiaQuan || 0 }}</span>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>

      <div class="info-box-tip" v-if="isDc">
        <div class="tag"></div>
        检查结论
      </div>
      <div style="padding:10px;background-color: #fff;border-bottom: 1px solid #C6CFDE;" v-if="isDc">
        <el-input class="ms-textarea" type="textarea" v-model="organSummary" :autosize="{ minRows: 3 }" style="width: 100%!important;" disabled></el-input>
      </div>
    </ms-scrollbar-y>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: '',
  components: {},
  props: {
    infoDetail: {
      type: Object,
      default: () => {}
    },
    peTypeList: {
      type: Array,
      default: () => []
    },
    selectDepart: {
      type: Object,
      default: () => {}
    },
    dctdataInfo: {
      type: Object,
      default: () => {}
    },
    parameterDctList: {
      type: Array,
      default: () => []
    },
    GDIShowAll: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      file: this.$store.state.file,
      flwcntConcDetailList: [],
      bhksubExpList: [],
      fileList: [],
      dctAnnexList: [],
      isOpen: false,
      isDc: false,
      // 右耳
      rightEarData: {
        airConductionList: [],
        boneGuideList: []
      },
      // 左耳
      leftEarData: {
        airConductionList: [],
        boneGuideList: []
      },
      rightBoneGuideList: [],
      leftBoneGuideList: [],
      // 检查值
      checkValue: {},
      leftCheckMark: false,
      rightCheckMark: false,
      organSummary: ''
    }
  },
  computed: {
    getFilesImage() {
      const arr = []
      this.fileList.map(item => {
        if (item.split(',').length > 1) {
          const arr1 = item.split(',')
          arr.push(...arr1)
        } else {
          arr.push(item)
        }
      })
      return arr
    }
  },
  watch: {
    infoDetail: {
      handler(obj) {
        this.fileList = obj.fileList ? obj.fileList : []
        this.dctAnnexList = obj.dctAnnexList ? obj.dctAnnexList : []
        if (this.fileList.length > 0) {
          this.isOpen = false
        }
        this.flwcntConcDetailList = obj.flwcntConcDetailList ? obj.flwcntConcDetailList : []
        this.bhksubExpList = obj.bhksubExpList ? obj.bhksubExpList : []
      },
      deep: true
    },
    dctdataInfo: {
      handler(obj) {
        if (Object.keys(obj).length > 0) {
          this.isDc = true
          this.leftCheckMark = obj.leftCheckMark
          this.rightCheckMark = obj.rightCheckMark
          this.initTableData()
          this.initOrganSummary()
        } else {
          this.isDc = false
        }
      },
      deep: true
    },
    parameterDctList: {
      handler(obj) {
        if (obj.length > 0) {
          this.initCheckValue()
        }
      },
      deep: true
    }
  },
  methods: {
    initOrganSummary() {
      // 电测听所有的体检类型存的结论都相同
      const flwcntConcDetailList = this.dctdataInfo.flwcntConcDetailList
      this.organSummary = flwcntConcDetailList.length > 0 ? flwcntConcDetailList[0].organSummary : ''
    },
    initCheckValue() {
      // 计算项目分组
      const dctMap = Object.fromEntries(this.parameterDctList.map(item => [item.contType + ',' + item.testtype, item]))
      //左耳气导语频
      const item17Air = dctMap[CodeEnum.CONT_TYPE_28.key + ',0']
      if (item17Air) {
        this.$set(this.checkValue, 'leftYuPing', item17Air.value)
        this.$set(this.checkValue, 'leftYuPingShow', true)
        this.$set(this.checkValue, 'leftYuPingYc', !item17Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'leftYuPingShow', false)
      }
      //左耳骨导语频
      const item17Bone = dctMap[CodeEnum.CONT_TYPE_28.key + ',1']
      if (item17Bone) {
        this.$set(this.checkValue, 'leftGdYuPing', item17Bone.value)
        this.$set(this.checkValue, 'leftGdYuPingShow', true)
        this.$set(this.checkValue, 'leftGdYuPingYc', !item17Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'leftGdYuPingShow', false)
      }

      //右耳气导语频
      const item18Air = dctMap[CodeEnum.CONT_TYPE_29.key + ',0']
      if (item18Air) {
        this.$set(this.checkValue, 'rightYuPing', item18Air.value)
        this.$set(this.checkValue, 'rightYuPingShow', true)
        this.$set(this.checkValue, 'rightYuPingYc', !item18Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'rightYuPingShow', false)
      }
      //右耳骨导语频
      const item18Bone = dctMap[CodeEnum.CONT_TYPE_29.key + ',1']
      if (item18Bone) {
        this.$set(this.checkValue, 'rightGdYuPing', item18Bone.value)
        this.$set(this.checkValue, 'rightGdYuPingShow', true)
        this.$set(this.checkValue, 'rightGdYuPingYc', !item18Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'rightGdYuPingShow', false)
      }

      //双耳气导高频
      const item19Air = dctMap[CodeEnum.CONT_TYPE_30.key + ',0']
      if (item19Air) {
        this.$set(this.checkValue, 'binauralGaoPing', item19Air.value)
        this.$set(this.checkValue, 'binauralGaoPingShow', true)
        this.$set(this.checkValue, 'binauralGaoPingYc', !item19Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'rightYuPingShow', false)
      }
      //双耳骨导高频
      const item19Bone = dctMap[CodeEnum.CONT_TYPE_30.key + ',1']
      if (item19Bone) {
        this.$set(this.checkValue, 'binauralGdGaoPing', item19Bone.value)
        this.$set(this.checkValue, 'binauralGdGaoPingShow', true)
        this.$set(this.checkValue, 'binauralGdGaoPingYc', !item19Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'binauralGdGaoPingShow', false)
      }

      //双耳气导语频
      const item20Air = dctMap[CodeEnum.CONT_TYPE_31.key + ',0']
      if (item20Air) {
        this.$set(this.checkValue, 'binauralYuPing', item20Air.value)
        this.$set(this.checkValue, 'binauralYuPingShow', true)
        this.$set(this.checkValue, 'binauralYuPingYc', !item20Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'binauralYuPingShow', false)
      }
      //双耳骨导语频
      const item20Bone = dctMap[CodeEnum.CONT_TYPE_31.key + ',1']
      if (item20Bone) {
        this.$set(this.checkValue, 'binauralGdYuPing', item20Bone.value)
        this.$set(this.checkValue, 'binauralGdYuPingShow', true)
        this.$set(this.checkValue, 'binauralGdYuPingYc', !item20Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'binauralGdYuPingShow', false)
      }

      //左耳气导加权
      const item21Air = dctMap[CodeEnum.CONT_TYPE_21.key + ',0']
      if (item21Air) {
        this.$set(this.checkValue, 'leftJiaQuan', item21Air.value)
        this.$set(this.checkValue, 'leftJiaQuanShow', true)
        this.$set(this.checkValue, 'leftJiaQuanYc', !item21Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'leftJiaQuanShow', false)
      }
      //左耳骨导加权
      const item21Bone = dctMap[CodeEnum.CONT_TYPE_21.key + ',1']
      if (item21Bone) {
        this.$set(this.checkValue, 'leftGdJiaQuan', item21Bone.value)
        this.$set(this.checkValue, 'leftGdJiaQuanShow', true)
        this.$set(this.checkValue, 'leftGdJiaQuanYc', !item21Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'leftGdJiaQuanShow', false)
      }

      //右耳气导加权
      const item22Air = dctMap[CodeEnum.CONT_TYPE_22.key + ',0']
      if (item22Air) {
        this.$set(this.checkValue, 'rightJiaQuan', item22Air.value)
        this.$set(this.checkValue, 'rightJiaQuanShow', true)
        this.$set(this.checkValue, 'rightJiaQuanYc', !item22Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'rightJiaQuanShow', false)
      }
      //右耳骨导加权
      const item22Bone = dctMap[CodeEnum.CONT_TYPE_22.key + ',1']
      if (item22Bone) {
        this.$set(this.checkValue, 'rightGdJiaQuan', item22Bone.value)
        this.$set(this.checkValue, 'rightGdJiaQuanShow', true)
        this.$set(this.checkValue, 'rightGdJiaQuanYc', !item22Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'rightGdJiaQuanShow', false)
      }

      //左耳气导平均
      const item23Air = dctMap[CodeEnum.CONT_TYPE_23.key + ',0']
      if (item23Air) {
        this.$set(this.checkValue, 'leftPingJun', item23Air.value)
        this.$set(this.checkValue, 'leftPingJunShow', true)
        this.$set(this.checkValue, 'leftPingJunYc', !item23Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'leftPingJunShow', false)
      }
      //左耳骨导平均
      const item23Bone = dctMap[CodeEnum.CONT_TYPE_23.key + ',1']
      if (item23Bone) {
        this.$set(this.checkValue, 'leftGdPingJun', item23Bone.value)
        this.$set(this.checkValue, 'leftGdPingJunShow', true)
        this.$set(this.checkValue, 'leftGdPingJunYc', !item23Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'leftGdPingJunShow', false)
      }

      //右耳气导平均
      const item24Air = dctMap[CodeEnum.CONT_TYPE_24.key + ',0']
      if (item24Air) {
        this.$set(this.checkValue, 'rightPingJun', item24Air.value)
        this.$set(this.checkValue, 'rightPingJunShow', true)
        this.$set(this.checkValue, 'rightPingJunYc', !item24Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'rightPingJunShow', false)
      }
      //右耳骨导平均
      const item24Bone = dctMap[CodeEnum.CONT_TYPE_24.key + ',1']
      if (item24Bone) {
        this.$set(this.checkValue, 'rightGdPingJun', item24Bone.value)
        this.$set(this.checkValue, 'rightGdPingJunShow', true)
        this.$set(this.checkValue, 'rightGdPingJunYc', !item24Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'rightGdPingJunShow', false)
      }

      //双耳气导平均
      const item25Air = dctMap[CodeEnum.CONT_TYPE_25.key + ',0']
      if (item25Air) {
        this.$set(this.checkValue, 'binauralPingJun', item25Air.value)
        this.$set(this.checkValue, 'binauralPingJunShow', true)
        this.$set(this.checkValue, 'binauralPingJunYc', !item25Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'binauralPingJunShow', false)
      }
      //双耳骨导平均
      const item25Bone = dctMap[CodeEnum.CONT_TYPE_25.key + ',1']
      if (item25Bone) {
        this.$set(this.checkValue, 'binauralGdPingJun', item25Bone.value)
        this.$set(this.checkValue, 'binauralGdPingJunShow', true)
        this.$set(this.checkValue, 'binauralGdPingJunYc', !item25Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'binauralGdPingJunShow', false)
      }

      //左耳气导高频
      const item26Air = dctMap[CodeEnum.CONT_TYPE_26.key + ',0']
      if (item26Air) {
        this.$set(this.checkValue, 'leftGaoPing', item26Air.value)
        this.$set(this.checkValue, 'leftGaoPingShow', true)
        this.$set(this.checkValue, 'leftGaoPingYc', !item26Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'leftGaoPingShow', false)
      }
      //左耳骨导高频
      const item26Bone = dctMap[CodeEnum.CONT_TYPE_26.key + ',1']
      if (item26Bone) {
        this.$set(this.checkValue, 'leftGdGaoPing', item26Bone.value)
        this.$set(this.checkValue, 'leftGdGaoPingShow', true)
        this.$set(this.checkValue, 'leftGdGaoPingYc', !item26Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'leftGdGaoPingShow', false)
      }

      //右耳气导高频
      const item27Air = dctMap[CodeEnum.CONT_TYPE_27.key + ',0']
      if (item27Air) {
        this.$set(this.checkValue, 'rightGaoPing', item27Air.value)
        this.$set(this.checkValue, 'rightGaoPingShow', true)
        this.$set(this.checkValue, 'rightGaoPingYc', !item27Air.ifQualified)
      } else {
        this.$set(this.checkValue, 'rightGaoPingShow', false)
      }
      //右耳骨导高频
      const item27Bone = dctMap[CodeEnum.CONT_TYPE_27.key + ',1']
      if (item27Bone) {
        this.$set(this.checkValue, 'rightGdGaoPing', item27Bone.value)
        this.$set(this.checkValue, 'rightGdGaoPingShow', true)
        this.$set(this.checkValue, 'rightGdGaoPingYc', !item27Bone.ifQualified)
      } else {
        this.$set(this.checkValue, 'rightGdGaoPingShow', false)
      }
    },
    initTableData() {
      // 左耳气导
      const leftAirConductionList = []
      // 左耳骨导
      const leftBoneGuideList = []
      // 右耳气导
      const rightAirConductionList = []
      // 右耳骨导
      const rightBoneGuideList = []

      // 右耳骨导初始数据
      const rightBoneGuideInitList = []
      // 左耳骨导初始数据
      const leftBoneGuideInitList = []

      this.dctdataInfo.dctdataList.forEach(item => {
        // 0、左耳，1、右耳
        if (item.ear === 0) {
          // 0、气导，1、骨导
          if (item.testtype === 0) {
            // 默认值
            const defaultValue = item.bhkitm.defaultValue
            // 根据参数判断空值是否需要默认值
            if (!item.yl && item.yl !== 0 && this.isDefault) {
              this.$set(item, 'yl', defaultValue)
              this.updateXzyl(item, item.yl)
            }
            leftAirConductionList.push({
              rid: item.rid,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: item.yl,
              xzyl: item.xzyl,
              xzxs: item.xzxs,
              ifQualified: item.ifQualified,
              shield: item.ifPb || false,
              noReaction: item.ifNone || false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          } else {
            const defaultValue = item.bhkitm.defaultValue
            // 如果骨导勾选且没有音量值则查询默认值
            if (this.leftCheckMark) {
              if (!item.yl && item.yl !== 0 && this.isDefault) {
                this.$set(item, 'yl', defaultValue)
                this.updateXzyl(item, item.yl)
              }
              leftBoneGuideList.push({
                rid: item.rid,
                bhkitm: item.bhkitm,
                frequency: item.pl,
                decibel: item.yl,
                xzyl: item.xzyl,
                xzxs: item.xzxs,
                ifQualified: item.ifQualified,
                shield: item.ifPb || false,
                noReaction: item.ifNone || false,
                maxValue: item.bhkitm.maxValue,
                minValue: item.bhkitm.minValue
              })
            }
            leftBoneGuideInitList.push({
              rid: item.rid || null,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: '',
              xzyl: '',
              xzxs: item.xzxs,
              ifQualified: true,
              shield: false,
              noReaction: false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          }
        } else {
          // 0、气导，1、骨导
          if (item.testtype === 0) {
            // 判断非空音量是否为空如果为空赋检测项目的默认值
            if (!item.yl && item.yl !== 0 && this.isDefault) {
              this.$set(item, 'yl', item.bhkitm.defaultValue)
              this.updateXzyl(item, item.yl)
            }
            rightAirConductionList.push({
              rid: item.rid,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: item.yl,
              xzyl: item.xzyl,
              xzxs: item.xzxs,
              ifQualified: item.ifQualified,
              shield: item.ifPb || false,
              noReaction: item.ifNone || false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          } else {
            const defaultValue = item.bhkitm.defaultValue
            // 如果骨导勾选且没有音量值则查询默认值
            if (this.rightCheckMark) {
              if (!item.yl && item.yl !== 0 && this.isDefault) {
                this.$set(item, 'yl', defaultValue)
                this.updateXzyl(item, item.yl)
              }
              rightBoneGuideList.push({
                rid: item.rid || null,
                bhkitm: item.bhkitm,
                frequency: item.pl,
                decibel: item.yl,
                xzyl: item.xzyl,
                xzxs: item.xzxs,
                ifQualified: item.ifQualified,
                shield: item.ifPb || false,
                noReaction: item.ifNone || false,
                maxValue: item.bhkitm.maxValue,
                minValue: item.bhkitm.minValue
              })
            }
            rightBoneGuideInitList.push({
              rid: item.rid || null,
              bhkitm: item.bhkitm,
              frequency: item.pl,
              decibel: '',
              xzyl: '',
              xzxs: item.xzxs,
              ifQualified: true,
              shield: false,
              noReaction: false,
              maxValue: item.bhkitm.maxValue,
              minValue: item.bhkitm.minValue
            })
          }
        }
      })
      // 电测听默认配置
      this.leftEarData.airConductionList = leftAirConductionList
      this.leftEarData.boneGuideList = leftBoneGuideList
      this.rightEarData.airConductionList = rightAirConductionList
      this.rightEarData.boneGuideList = rightBoneGuideList
      this.rightBoneGuideList = rightBoneGuideInitList
      this.leftBoneGuideList = leftBoneGuideInitList
      // 传给父组件
    },
    updateXzyl(item, value) {
      if ((value || value === 0) && value !== '-') {
        const calcXzyl = value - Number(item.xzxs) < 0 ? 0 : value - Number(item.xzxs)
        this.$set(item, 'xzyl', calcXzyl)
        const ifQualified = (item.bhkitm.minValue && Number(item.xzyl) < item.bhkitm.minValue) || (item.bhkitm.maxValue && Number(item.xzyl) > Number(item.bhkitm.maxValue))
        this.$set(item, 'ifQualified', !ifQualified)
      } else {
        this.$set(item, 'xzyl', '')
      }
    },
    eventChange() {
      this.isOpen = !this.isOpen
    },
    getOrganSummary(val) {
      if (val) {
        let str = val.replaceAll(/\r?\n/g, '；').trim()
        if (str.charAt(0) === '；') {
          str = str.slice(1)
        }
        if (str.slice(-1) === '；') {
          str = str.slice(0, -1)
        }
        return str
      }
    },
    getPeType(val) {
      return this.peTypeList.find(it => it.key == val).value
    },

    seeFilesImage() {
      const arr = []
      this.getFilesImage.forEach(item => {
        arr.push(this.file + item)
      })
      this.$msSystem.windowTop()['imagePreview'](arr, 0)
    },
    getImgList(imgList) {
      const arr = imgList.map(item => {
        if (item.split(',').length > 1) {
          return item
            .split(',')
            .map(it => `${process.env.VUE_APP_FILE}${it}`)
            .join(',')
        }
        return `${process.env.VUE_APP_FILE}${item}`
      })
      this.$msSystem.windowTop()['imagePreview'](arr, 0)
    },

    //修改指定单元格样式
    cellStyle({ row }) {
      if (this.selectDepart.processStatus == '2' || this.selectDepart.processStatus == '5') {
        if (row.ifFollow) {
          return 'background:rgb(249,193,206) !important;color:red !important'
        }
        if (!row.ifQualified) {
          return 'color:red !important'
        }
      }
    }
  }
}
</script>

<style lang="less" scoped>
.info-box {
  width: 100%;
  height: 100%;
  &-tip {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    height: 35px;
    padding-left: 14px;
    font-size: 12px;
    font-weight: bold;
    color: rgba(32, 41, 55, 1);
    .tag {
      width: 3px;
      height: 12px;
      margin-right: 5px;
      background: rgba(242, 149, 66, 1);
    }
  }
  &-content {
    box-sizing: border-box;
    padding-left: 20px;
    font-size: 12px;
    line-height: 24px;
    > div {
      display: flex;
      flex-wrap: wrap;
      .box-item {
        display: flex;
        align-items: flex-start;
        align-items: center;
        margin-right: 20px;
        span {
          flex-shrink: 0;
          margin-right: 5px;
        }
      }
    }
  }
}
.image-box {
  display: flex;
  width: 100%;
  // background: #fff;
  padding: 0 10px;
  overflow-x: auto;
  border: 1px solid;
  &-item {
    max-height: 450px;
    margin-bottom: 10px;
    cursor: pointer;
  }
  &-item:nth-child(n + 1) {
    margin-left: 10px;
  }
}
/deep/ .ms-table {
  .el-table__body tr td {
    // border-bottom: 1px solid #c6cfde !important;
  }
}
/deep/ .electro-table table > thead > tr > th .cell {
  padding: 0 !important;
}
/deep/ .electro-table table > tbody > tr {
  height: 36px !important;
}
/deep/ .electro-table table > tbody > tr > td {
  padding: 0 3px !important;
}
/deep/ .electro-table table > tbody > tr > td .cell {
  padding: 0 !important;
  line-height: 28px !important;
}
/deep/ .electro-table table > thead > tr:last-child > th:nth-child(5) {
  border-right: unset !important;
}
/deep/ .ms-input.table-input {
  width: auto !important;
}
/deep/ .ms-input.table-input .el-input__inner {
  padding: 0 0 0 3px !important;
}
/deep/ .input-error-text .el-input__inner {
  color: red !important;
}
/deep/ .electro-table .el-form-item__error {
  text-align: left !important;
}
.ear-value-main {
  display: flex;
  padding: 10px;
  line-height: 18px;
  &-title {
    width: 40px;
    height: 18px;
    font-size: 12px;
    line-height: 18px;
    color: #fff;
    text-align: center;
    background: linear-gradient(275deg, #64c7a6 3%, #38ab84 97%);
    border-radius: 4px;
  }
  &-line {
    width: 100%;
    > div {
      display: inline-block;
    }
  }
}
/deep/ .ear-content {
  width: 24px;
  height: 12px;
  margin-left: 5px;
  font-size: 12px;
  font-weight: 500;
  line-height: 12px;
  color: #22548c;
  text-align: center;
}
/deep/ .specific {
  width: 39px;
  height: 12px;
  margin: 5px;
  font-size: 12px;
  font-weight: 400;
  line-height: 12px;
  color: #202937;
  text-align: left;
}
</style>
