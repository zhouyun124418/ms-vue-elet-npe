<template>
  <div class="info-detail-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="详细信息" width="80%" :visible.sync="dialogVisible" :close-on-click-modal="false" @open="dialogOpen" @close="dialogClose" v-el-drag-dialog top="5vh">
      <div class="info-detail-index-content">
        <div class="info-detail-index-content-box">
          <div class="tab-box">
            <template v-if="onlyInfo">
              <div class="tab-box-btn" :class="{ _active: activeIndex === 1 }" @click="activeIndex = 1">体检信息</div>
            </template>
            <template v-else>
              <div class="tab-box-btn" :class="{ _active: activeIndex === 1 }" @click="activeIndex = 1">体检信息</div>
              <div class="tab-box-btn" :class="{ _active: activeIndex === 2 }" @click="activeIndex = 2">收费信息</div>
              <div class="tab-box-btn" :class="{ _active: activeIndex === 3 }" @click="activeIndex = 3">主检信息</div>
            </template>
          </div>
          <div class="info-detail-index-content-box-aside" v-show="activeIndex === 1">
            <div>
              <div style="height:30px;padding-left:10px;font-size:12px;line-height:30px;color:#3953b3;text-align:center;background:#dee6ee !important">体检科室</div>
              <div style="flex:1;height:0">
                <el-table ref="departmentRef" class="ms-table" style="width: 100%;" row-key="rid" :data="departmentList" border stripe height="100%" :show-header="false" highlight-current-row @current-change="currentChange">
                  <template slot="empty">
                    <empty-index style="margin-top:30px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column header-align="center" align="left" :resizable="false">
                    <template slot-scope="scope">
                      <div class="department-name">
                        <div class="name">
                          <el-tooltip class="item" :content="scope.row.fkByDeptId.deptName" placement="bottom" :enterable="false">
                            <div style="width:100%;overflow:hidden;  text-overflow: ellipsis;white-space: nowrap;">{{ scope.row.fkByDeptId.deptName }}</div>
                          </el-tooltip>
                        </div>
                        <template v-if="scope.row.ifSupportDockpf">
                          <!-- <el-button class="ms-button ms-button-text-primary-28" size="mini" type="primary" @click="chargeConfirm()">确认</el-button> -->
                          <ms-sign innerBgColor="#2683eb" style="cursor: pointer;" @click.native.stop="searchUpdate(scope.row)">查询</ms-sign>
                        </template>
                        <template v-if="scope.row.collType">
                          <template v-if="!scope.row.ifCollection">
                            <ms-sign innerBgColor="#ffaf01">未采集</ms-sign>
                          </template>
                          <template v-else>
                            <ms-sign innerBgColor="#ffaf01" v-if="!scope.row.ifComplete">未完成</ms-sign>
                          </template>
                        </template>
                        <template v-else>
                          <ms-sign innerBgColor="#ffaf01" v-if="!scope.row.ifComplete">未完成</ms-sign>
                        </template>
                        <div>
                          <i v-if="!scope.row.ifFollow && !scope.row.ifQualified" class="history-inspe-record-index-content-img" :style="smallFollowIconSvg" />
                          <i v-if="scope.row.ifFollow" class="history-inspe-record-index-content-img" :style="bigFollowIconSvg" />
                          <el-tooltip class="item" content="待检查" placement="bottom" v-if="scope.row.processStatus == '1'">
                            <img src="~@/assets/images/graphic_result/img_daijiancha.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
                          </el-tooltip>
                          <el-tooltip class="item" content="已检查" placement="bottom" v-if="scope.row.processStatus == '2'">
                            <img src="~@/assets/images/graphic_result/img_yijiancha.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
                          </el-tooltip>
                          <el-tooltip class="item" content="延期" placement="bottom" v-if="scope.row.processStatus == '3'">
                            <img src="~@/assets/images/graphic_result/img_yanqi.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
                          </el-tooltip>
                          <el-tooltip class="item" content="缺项" placement="bottom" v-if="scope.row.processStatus == '4'">
                            <img src="~@/assets/images/graphic_result/img_quexiang.png" width="15.27px" height="15.09px" style="vertical-align:middle " />
                          </el-tooltip>
                          <el-tooltip class="item" content="待审核" placement="bottom" v-if="scope.row.processStatus == '5'">
                            <img src="~@/assets/images/graphic_result/img_nocheck.svg" width="15.27px" height="15.09px" style="vertical-align:middle " />
                          </el-tooltip>
                        </div>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>
          <div class="info-detail-index-content-box-content" v-show="activeIndex === 1">
            <div class="wrap">
              <div v-show="selectDepart.deptType === undefined">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </div>
              <general-department-info ref="generalDepartmentInfo" v-show="selectDepart.deptType == 1" :info-detail="info" :peTypeList="peTypeList" :selectDepart="selectDepart" :dctdata-info="dctdataInfo" :parameterDctList="parameterDctList" :GDIShowAll="GDIShowAll"></general-department-info>
              <occupational-radiation-info ref="occupationalRadiationInfo" v-show="selectDepart.deptType == 2" :exmitmblas-info="exmitmblasInfo" :symptom-list="symptomList"></occupational-radiation-info>
              <public-health-info ref="publicHealthInfo" v-show="selectDepart.deptType == 3" :exmitmph-info="exmitmphInfo" :parameterPgsxList="parameterPgsxList"></public-health-info>
            </div>

            <div class="project-box" v-show="!GDIShowAll">
              <div style="height:30px;padding-left:10px;font-size:12px;line-height:30px;color:#3953b3;text-align:center;background:#dee6ee !important">项目组合信息</div>
              <div style="flex:1;height:0">
                <el-table class="ms-table" style="width: 100%;" row-key="rid" :data="projectList" border stripe height="100%" :show-header="false">
                  <template slot="empty">
                    <empty-index style="margin-top:30px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column prop="rid" label="项目组合" header-align="center" align="left">
                    <template slot-scope="scope">
                      <i class="iconfont icon_td-Added-F" v-if="scope.row.ifAfter"></i>
                      <div>
                        <el-tooltip class="item" :content="scope.row.fkByBhkitmcombiId.bhkitmcombiName" placement="bottom">
                          <div style="width:100%;padding-left:7px;overflow:hidden;  text-overflow: ellipsis;white-space: nowrap">{{ scope.row.fkByBhkitmcombiId.bhkitmcombiName }}</div>
                        </el-tooltip>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
          </div>
          <charge-info ref="chargeInfoRef" :selectRow="selectRow" v-show="activeIndex === 2" :charge-info="chargeInfo"></charge-info>
          <div class="info-detail-index-content-box-content" v-show="activeIndex === 3">
            <div class="wrap">
              <div v-if="dgnList.length === 0">
                <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
              </div>
              <ms-scrollbar-y v-else style="height: 100%">
                <div v-for="(infoObj, index) in dgnList" :key="index">
                  <template v-if="infoObj.peType == 3 || infoObj.peType == 4">
                    <div v-for="(item, index) in infoObj.dgnadvList" :key="index">
                      <div class="history-inspe-record-index-content-header" style="border-top: unset">
                        <div class="history-inspe-record-index-content-header-text">
                          {{ getPeType(infoObj.peType) + '(' + item.wrkstaName + ')' }}
                          <!-- infoObj.peType == 3 &&  -->
                          <span v-if="item.dgnmhkadvList && item.dgnmhkadvList.length">：{{ item.dgnmhkadvList.map(e => e.mhkadvTypeName).join('、') }}</span>
                        </div>
                      </div>
                      <div class="history-inspe-record-index-content-cont">
                        <div class="title">科室结果：</div>
                        <div class="content">
                          {{ infoObj.chkcsion }}
                        </div>
                      </div>
                      <div class="history-inspe-record-index-content-cont">
                        <div class="title">主检结论：</div>
                        <div class="content">
                          {{ item.mhkadv }}
                        </div>
                      </div>
                      <div class="history-inspe-record-index-content-cont">
                        <div class="title">处理建议：</div>
                        <div class="content">
                          {{ item.dgnadv }}
                        </div>
                      </div>
                    </div>
                  </template>
                  <template v-if="infoObj.peType == 6">
                    <div class="history-inspe-record-index-content-header" style="border-top: unset">
                      <div class="history-inspe-record-index-content-header-text">福利体检</div>
                    </div>
                    <div class="history-inspe-record-index-content-cont">
                      <div class="title">科室结果：</div>
                      <div class="content">
                        {{ infoObj.chkcsion }}
                      </div>
                    </div>
                    <div class="history-inspe-record-index-content-cont">
                      <div class="title">健康建议：</div>
                      <div class="content">
                        {{ infoObj.advice }}
                      </div>
                    </div>
                    <div class="history-inspe-record-index-content-cont">
                      <div class="title">异常指标：</div>
                      <div class="content">
                        {{ infoObj.sickness }}
                      </div>
                    </div>
                  </template>

                  <template v-if="infoObj.peType == 1 || infoObj.peType == 2">
                    <div class="history-inspe-record-index-content-header" style="border-top: unset">
                      <div class="history-inspe-record-index-content-header-text">{{ infoObj.peType == 1 ? '从业体检' : '招工体检' }}</div>
                    </div>
                    <div class="history-inspe-record-index-content-cont">
                      <div class="title">检查结果：</div>
                      <div class="content">
                        {{ infoObj.chkcsion }}
                      </div>
                    </div>
                    <div class="history-inspe-record-index-content-cont">
                      <div class="title">主检结论：</div>
                      <div class="content">
                        {{ infoObj.mhkadv }}
                      </div>
                    </div>
                  </template>
                  <template v-if="infoObj.peType == 5">
                    <div class="history-inspe-record-index-content-header" style="border-top: unset">
                      <div class="history-inspe-record-index-content-header-text">公卫体检</div>
                    </div>
                    <div class="history-inspe-record-index-content-cont">
                      <div class="title">健康评价：</div>
                      <div class="content">
                        {{ infoObj.ifErr ? '有异常' : '无异常' }}
                      </div>
                    </div>
                    <div class="history-inspe-record-index-content-cont">
                      <div class="title">健康建议：</div>
                      <div class="content">
                        {{ infoObj.advice }}
                      </div>
                    </div>
                  </template>
                </div>
              </ms-scrollbar-y>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
    <!-- 获取当前支持实时查询结果的对接平台 -->
    <el-dialog ref="dockRef" custom-class="ms-dialog" title="选择对接平台" width="360px" :visible.sync="dockPlatformVisible" :close-on-click-modal="false" v-el-drag top="5vh">
      <div style="margin: 12px 0 12px 20px;">
        <el-select class="ms-select model-select" popper-class="ms-select-popper" style="width:320px !important;" v-model="dockUid" placeholder="请选择" clearable>
          <el-option v-for="item in dockpfExpList" :key="item.uid" :label="item.dockpfName" :value="item.uid"></el-option>
        </el-select>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dockPlatformVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="dockpfExpInfo()">确认</el-button>
      </div>
    </el-dialog>
    <!-- 获取对接平台的体检项目结果集合 -->
    <el-dialog ref="dockRef" height="500px" custom-class="ms-dialog ms-dialog-project" title="体检项目结果集合" :visible.sync="projectResultVisible" :close-on-click-modal="false" v-el-drag-dialog top="5vh">
      <div class="ms-dialog-div">
        <div style="flex:1;">
          <el-table class="ms-table" row-key="rid" :data="bhksubExpList" border stripe height="100%">
            <template slot="empty">
              <empty-index style="margin-top:30px !important;" :type="2"></empty-index>
            </template>
            <el-table-column label="项目名称" width="250" header-align="center" align="left" show-overflow-tooltip>
              <template slot-scope="scope">
                {{ scope.row.bhkitmName }}
              </template>
            </el-table-column>
            <el-table-column prop="rslt" label="检查结果" min-width="100" header-align="center" align="left" show-overflow-tooltip>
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
          </el-table>
        </div>
        <div v-if="fileList.length > 0">
          <ms-headline title="检查图像" />
          <div class="dept-exam-layout-info" v-if="fileList.length">
            <img class="dept-exam-layout-info-item" :src="file + it" v-for="(it, idx) in fileList" :key="idx" @click="seeFilesImage(idx)" />
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button v-if="selectDepart.deptSpecFunc == codeEnum.GRAPHICDEPT.key" class="ms-button ms-button-primary-28" type="primary" @click="getPicDetpResult()">重新获取图文结果</el-button>
        <el-button class="ms-button ms-button-secondary-28" @click="projectResultVisible = false">{{ processStatus != 2 ? '取消' : '关闭' }}</el-button>
        <el-button class="ms-button ms-button-primary-28" v-if="processStatus != 2" type="primary" @click="upDataProjectResultInfo()">获取</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import GeneralDepartmentInfo from './GeneralDepartmentInfo.vue'
import OccupationalRadiationInfo from './OccupationalRadiationInfo.vue'
import PublicHealthInfo from './PublicHealthInfo.vue'
import ChargeInfo from './ChargeInfo.vue'
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'InfoDetailIndex',
  components: { GeneralDepartmentInfo, ChargeInfo, OccupationalRadiationInfo, PublicHealthInfo },
  props: {
    selectRow: {
      type: Object,
      default: () => {}
    },
    onlyInfo: {
      type: Boolean,
      default: false
    },
    GDIShowAll: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      dialogVisible: false,
      departmentList: [],
      projectList: [],
      activeIndex: 1,
      selectDepart: {},
      info: {},
      dctdataInfo: {},
      peTypeList: [],
      chargeInfo: {},
      exmitmblasInfo: {},
      symptomList: [],
      exmitmphInfo: {},
      parameterPgsxList: [],
      dgnList: [],
      parameterDctList: [],
      dockPlatformVisible: false,
      dockpfExpList: [],
      dockUid: '',
      bhksubExpList: [],
      rawData: [], // 对接原始结果
      fileList: [], // PACS图片
      projectResultVisible: false,
      processStatus: '', // 检查状态
      codeEnum: CodeEnum
    }
  },
  watch: {
    activeIndex: {
      handler(v) {
        this.getHistory()
      }
    }
  },
  created() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
  },
  computed: {
    smallFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_normaldanger.svg')}) center center no-repeat`
    },
    bigFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_danger.png')}) center center no-repeat`
    }
  },
  methods: {
    //获取体检类型
    getPeType(val) {
      const obj = this.peTypeList.find(item => item.key == val)
      return obj?.value
    },
    getHistory() {
      this.$msSystem.get(this.api + '/npe/getDgnInfo-1', { bhkId: this.selectRow.rid }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.dgnList = res.dgnList
      })
    },
    //弹窗打开
    dialogOpen() {
      //获取部门和项目信息
      this.getInfo()
      //获取收费信息
      this.getChargeInfo()
      //获取职业和放射信息
      // this.getExmitmblasInfo()
    },
    //获取部门和项目信息
    getInfo() {
      this.$msSystem.get(this.api + '/npe/bhkRecordInfo-1', { rid: this.selectRow.rid }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.departmentList = res.flwcntList
        this.projectList = res.bhkitmcombiList
        //有职业放射问诊的时候获取详情
        if (this.departmentList.some(it => it.deptType == 2)) {
          this.getExmitmblasInfo()
          this.getSignSymptomList()
        }
        //有公卫问诊的时候获取详情
        if (this.departmentList.some(it => it.deptType == 3)) {
          this.getPublicHealthInfo()
          this.getParameterPgsxList()
        }
        if (this.departmentList.length > 0) {
          this.$refs.departmentRef.setCurrentRow(this.departmentList[0])
        }
      })
    },
    //获取老年人评估
    getParameterPgsxList() {
      this.$msSystem.get(this.api + '/npe/getParameterPgsxList-1', {}, true, true, res => {
        this.parameterPgsxList = res.parameterPgsxList
      })
    },
    //获取公卫问诊的详情
    getPublicHealthInfo() {
      this.$msSystem.get(this.api + '/npe/getPublicHealthConsultationDetail-1', { bhkId: this.selectRow.rid }, true, true, data => {
        if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
        this.exmitmphInfo = data.exmitmphDetail
      })
    },
    //获取收费信息
    getChargeInfo() {
      this.$msSystem.get(
        this.api + '/npe/getBhkRecordBhkchgList-1',
        {
          bhkId: this.selectRow.rid
        },
        true,
        true,
        res => {
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.chargeInfo = res.bhk
        }
      )
    },
    //获取症状列表
    getSignSymptomList() {
      this.$msSystem.get(this.api + '/npe/getSignSymptomList-1', { bhkId: this.selectRow.rid }, true, true, res => {
        this.symptomList = res.symptomList
      })
    },
    //获取职业和放射信息
    getExmitmblasInfo() {
      this.$msSystem.get(this.api + '/npe/getExmitmblas-1', { bhkId: this.selectRow.rid }, true, true, res => {
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.exmitmblasInfo = res.exmitmblas
      })
    },
    //获取信息
    getDepartmentInfo() {
      if (this.selectDepart.deptType == 1) {
        //普通科室
        this.getGeneralInfo()
      }
    },
    getGeneralInfo() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getBhkRecordFlwcntInfo-1',
        {
          deptId: this.selectDepart.fkByDeptId.rid,
          bhkId: this.selectRow.rid
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.info = res.flwcntConc
          //电测听
          this.dctdataInfo = res.dctdata || {}
          this.parameterDctList = res.parameterDctList || []
        }
      )
    },
    currentChange(row) {
      this.selectDepart = row
      this.getDepartmentInfo()
    },
    // list pacs 查询
    searchUpdate(row) {
      if (row.rid != this.selectDepart?.rid) {
        // 默认选中当前
        this.$refs.departmentRef && this.$refs.departmentRef.setCurrentRow(row)
      }
      // 获取对接平台
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getCurrentSupportDockpf-1', { deptId: row.fkByDeptId?.rid }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.dockpfExpList = res?.dockpfExpList || []
        this.dockPlatformVisible = true
        this.dockUid = ''
      })
    },

    // 查询 获取对接平台的体检项目结果集合
    dockpfExpInfo() {
      if (!this.dockUid) return this.$msSystem.message('选择对接平台', 'error')
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/getBhkitmResultFromDockpf-1', { dockpfUid: this.dockUid, bhkId: this.selectRow.rid, deptId: this.selectDepart.fkByDeptId.rid }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.dockPlatformVisible = false
        this.bhksubExpList = res?.bhksubExpList || []
        this.rawData = res?.rawData || []
        this.fileList = res?.fileList || []
        this.processStatus = this.selectDepart?.processStatus
        this.projectResultVisible = true
      })
    },
    // 更新对接平台的体检项目结果集合
    upDataProjectResultInfo() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/updateBhkitmResultFromDockpf-1', { dockpfUid: this.dockUid, bhkId: this.selectRow.rid, deptId: this.selectDepart.fkByDeptId.rid, bhkAndDeptBoList: this.rawData }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.projectResultVisible = false
        // 更新页面体检信息
        this.getDepartmentInfo()
      })
    },
    // 图片预览
    seeFilesImage(idx) {
      const reviewFileList = this.fileList.map(e => this.file + e)
      this.$msSystem.windowTop()['imagePreview'](reviewFileList, idx)
    },
    dialogClose() {
      this.selectDepart = {}
      this.info = {}
      this.departmentList = []
      this.departmentList = []
      this.activeIndex = 1
      this.$parent.infoShow = false
    },
    // 重新获取图文结果
    getPicDetpResult() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(this.api + '/npe/updateBhkitmPicResultFromDockpf-1', { dockpfUid: this.dockUid, bhkId: this.selectRow.rid, deptId: this.selectDepart.fkByDeptId.rid, bhkAndDeptBoList: this.rawData }, true, true, res => {
        this.$store.commit('ROUTER_LOADING', false)
        if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
        this.$msSystem.message(res.mess, 'success')
      })
    }
  }
}
</script>

<style lang="less" scoped>
.info-detail-index-content {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  // height: 85vh;
  padding: 20px 12px 12px;
  overflow: auto;
  &-box {
    position: relative;
    display: flex;
    width: 100%;
    min-width: 1400px;
    height: 100%;
    border: 1px solid rgba(198, 207, 222, 1);
    border-radius: 3px;
    .tab-box {
      position: absolute;
      left: 50%;
      display: flex;
      padding: 2px;
      font-size: 12px;
      background: rgba(237, 240, 241, 1);
      border: 1px solid rgba(198, 207, 222, 1);
      border-radius: 4px;
      transform: translate(-50%, -50%);
      &-btn {
        width: 75px;
        height: 28px;
        line-height: 28px;
        text-align: center;
        cursor: pointer;
        border: 1px solid transparent;
        &._active {
          color: rgba(57, 83, 179, 1);
          background: linear-gradient(180deg, rgba(255, 255, 255, 1) 0%, rgba(242, 247, 249, 1) 100%);
          border: 1px solid rgba(0, 0, 0, 0.1);
          box-shadow: 0 1px 1px 0 rgba(0, 0, 0, 0.11);
        }
      }
    }
    &-aside {
      display: flex;
      flex-direction: column;
      width: 250px;
      height: 100%;
      border-right: 1px solid #c6cfde;
      /deep/ .ms-table {
        .el-table__row {
          .cell {
            padding: 0 !important;
          }
        }
        .iconfont {
          position: absolute;
          top: -8px;
          left: -2px;
          color: rgba(255, 152, 75, 1);
        }
      }
      > div {
        display: flex;
        flex-direction: column;
        height: 100%;
      }
      .department-name {
        display: flex;
        align-items: center;
        justify-content: space-between;
        .name {
          flex: 1;
          width: 0;
        }
        /deep/ .ms-sign {
          margin-right: 5px;
          > div {
            height: 16px !important;
            line-height: 16px !important;
          }
        }
      }
    }
    &-content {
      display: flex;
      flex: 1;
      width: 0;
      height: 100%;
      overflow: hidden;
      .wrap {
        box-sizing: border-box;
        flex: 1;
        width: 0;
        height: 100%;
        padding-top: 20px;
        background: rgba(242, 247, 249, 1);
      }
      .project-box {
        display: flex;
        flex-direction: column;
        flex-shrink: 0;
        width: 200px;
        height: 100%;
        border-left: 1px solid #c6cfde !important;
        /deep/ .ms-table {
          .el-table__row {
            .cell {
              padding: 0 !important;
            }
          }
          .iconfont {
            position: absolute;
            top: -8px;
            left: -2px;
            color: rgba(255, 152, 75, 1);
          }
        }
      }
    }
  }
  .wrap {
    box-sizing: border-box;
    // width: 100%;
    height: 100%;
    padding-top: 20px;
    background: var(--pageBackGroundColor);
  }
  .history-inspe-record-index-content {
    &-header {
      display: flex;
      align-items: center;
      width: 100%;
      height: 36px;
      border-top: 1px solid #c6cfde;
      &-text {
        position: relative;
        padding-left: 26px;
        font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
        font-size: 12px;
        font-weight: bold;
        line-height: 12px;
        color: #191919;
        text-align: left;
      }
      &-text::before {
        position: absolute;
        top: 0;
        left: 15px;
        width: 3px;
        height: 11px;
        content: '';
        background: #f29542;
      }
    }
    &-cont {
      display: flex;
      margin: 0 15px 15px 26px;
      font-size: 12px;
      line-height: 20px;
      .title {
        flex-shrink: 0;
        margin-right: 5px;
        color: #606266;
      }
      .content {
        flex: 1;
        width: 0;
        white-space: pre-line;
      }
    }
    &-img {
      display: inline-block;
      width: 15px;
      height: 15px;
      margin-right: 3px;
      margin-left: 8px;
      vertical-align: middle;
      background-size: 100% 100% !important;
    }
  }
}
/deep/ .ms-dialog.ms-dialog-project .el-dialog__body {
  height: calc(100% - 80px);
}
.ms-dialog-div {
  display: flex column;
  height: 100%;
  overflow: auto;
  // 扫描图片展示
  .dept-exam-layout-info {
    box-sizing: border-box;
    display: flex;
    width: 100%;
    padding: 12px 12px 12px 4px;
    &-item {
      width: 99px;
      height: 139px;
      margin-left: 8px;
      cursor: pointer;
      box-shadow: rgba(0, 0, 0, 0.5) 0 0 5px;
      object-fit: cover;
    }
  }
}
</style>
<style lang="less"></style>
