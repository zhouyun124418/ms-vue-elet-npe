<template>
  <div class="info-detail-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="详细信息" width="90%" :visible.sync="dialogVisible" :close-on-click-modal="false" @open="dialogOpen" @close="dialogClose" v-el-drag-dialog top="5vh">
      <div class="info-detail-index-content">
        <div class="wrap">
          <div class="info-box">
            <!-- <ms-scrollbar-y style="width:100%;height:100%"> -->
            <ms-headline title="电测听" class="ms-headline">
              <div class="info-box-head">
                <div class="ms-headline-iconfont">
                  <el-button style="margin-left:5px;font-size:12px" type="text" @click="eventChange">
                    <i style="color: rgb(38, 131, 235)" class="iconfont " :class="[!isOpen ? 'icon_fr-DoubleUp-L' : 'icon_fr-DoubleDown-L']"></i>
                  </el-button>
                  <span>{{ isOpen ? '展开' : '收起' }}图像</span>
                </div>
                <!-- 检查时间 检查医生-->
                <div class="info-box-head-flex">
                  <div>
                    <span>检查时间：</span>
                    {{ info.examTime ? info.examTime : '--' }}
                  </div>
                  <el-divider direction="vertical"></el-divider>
                  <div>
                    <span>检查医生：</span>
                    {{ info.examDoctor ? info.examDoctor : '--' }}
                  </div>
                </div>
              </div>
            </ms-headline>
            <div class="info-box-content">
              <div v-if="dctAnnexList.length > 0">
                <div class="image-box" v-if="dctAnnexList.length > 0 && !isOpen">
                  <div v-for="(it, idx) in dctAnnexList" :key="idx" style="flex:1">
                    <div class="image-box-wrap" v-if="it.annexPath">
                      <div class="image-box-wrap-title">{{ it.annexType == 2 ? '左耳' : '右耳' }}(修正前)</div>
                      <img class="image-box-item" :src="file + it.annexPath" />
                    </div>
                    <div class="image-box-wrap" v-if="it.annexOtherPath">
                      <div class="image-box-wrap-title">{{ it.annexType == 2 ? '左耳' : '右耳' }}(修正后)</div>
                      <img class="image-box-item" :src="file + it.annexOtherPath" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <ms-headline title="检查结果" class="ms-headline"></ms-headline>
            <!--电测听表格数据-->
            <div class="info-box-content-wrap-table">
              <!--气导-->
              <div class="info-box-content-wrap-table-item" :class="[conductanceData.length && boneConductionData.length ? 'half-width' : 'all-width']" v-if="conductanceData.length">
                <el-table :key="5" class="ms-table electro-table" row-key="rid" :data="conductanceData" border stripe>
                  <template slot="empty">
                    <empty-index style="height: 216px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column v-for="(item, index) in conductanceHead" :key="index" :label="item" :width="item === '气导' ? '60px' : ''" :min-width="item === '气导' ? '60px' : '80px'" header-align="center" align="center">
                    <template slot-scope="scope">
                      <span>{{ scope.row[`${index}`].yl }}</span>
                      <span :style="!scope.row[`${index}`].ifQualified ? 'color: red' : ''" v-if="scope.row[`${index}`].xzyl !== null">（{{ scope.row[`${index}`].xzyl }}）</span>
                      <div>
                        <span v-if="scope.row[`${index}`].ifPb" style="color: #e75d55">屏蔽</span>
                        <span v-if="scope.row[`${index}`].ifNone" style="margin-left: 4px;color: #41b678">无反应</span>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
              <!--骨导-->
              <div class="info-box-content-wrap-table-item" :class="[conductanceData.length && boneConductionData.length ? 'half-width' : 'all-width']" v-if="boneConductionData.length">
                <el-table :key="2" class="ms-table electro-table" row-key="rid" :data="boneConductionData" border stripe>
                  <template slot="empty">
                    <empty-index style="height: 216px !important;" :type="2"></empty-index>
                  </template>
                  <el-table-column v-for="(item, index) in boneConductionHead" :key="index + 1" :label="item" :width="item === '骨导' ? '60px' : ''" :min-width="item === '骨导' ? '60px' : '80px'" header-align="center" align="center">
                    <template slot-scope="scope">
                      <span>{{ scope.row[`${index}`].yl }}</span>
                      <span :style="!scope.row[`${index}`].ifQualified ? 'color: red' : ''" v-if="scope.row[`${index}`].xzyl !== null">（{{ scope.row[`${index}`].xzyl }}）</span>
                      <div>
                        <span v-if="scope.row[`${index}`].ifPb" style="color: #e75d55">屏蔽</span>
                        <span v-if="scope.row[`${index}`].ifNone" style="margin-left: 4px;color: #41b678">无反应</span>
                      </div>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
            <!-- 检查值 -->
            <div style="display:flex;background: #fff;">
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
              <!-- 竖线 -->
              <el-divider direction="vertical"></el-divider>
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
              <!-- 竖线 -->
              <el-divider direction="vertical"></el-divider>
              <div class="ear-value-main">
                <div class="ear-value-main-title">左耳</div>
                <div class="ear-value-main-line">
                  <div>
                    <span class="ear-content">气导</span>
                    <span class="specific" v-show="checkValue.leftYuPingShow" :style="checkValue.leftYuPingYc ? 'color: red' : ''">语频&nbsp;&nbsp;{{ checkValue.leftYuPing || 0 }}</span>
                    <span class="specific" v-show="checkValue.leftJiaQuanShow" :style="checkValue.leftJiaQuanYc ? 'color: red' : ''">加权&nbsp;&nbsp;{{ checkValue.leftJiaQuan || 0 }}</span>
                  </div>
                  <div v-if="leftCheckMark">
                    <span class="ear-content">骨导</span>
                    <span class="specific" v-show="checkValue.leftGdYuPingShow" :style="checkValue.leftGdYuPingYc ? 'color: red' : ''">语频&nbsp;&nbsp;{{ checkValue.leftGdYuPing || 0 }}</span>
                    <span class="specific" v-show="checkValue.leftGdJiaQuanShow" :style="checkValue.leftGdJiaQuanYc ? 'color: red' : ''">加权&nbsp;&nbsp;{{ checkValue.leftGdJiaQuan || 0 }}</span>
                  </div>
                </div>
              </div>
            </div>
            <ms-headline title="检查结论" class="ms-headline" style="border-top: 1px solid #c6cfde;"></ms-headline>
            <div style="padding:10px;background-color: #fff;border-bottom: 1px solid #C6CFDE;">
              <el-input class="ms-textarea" type="textarea" v-model="organSummary" :autosize="{ minRows: 3 }" style="width: 100%!important;" disabled></el-input>
            </div>
            <!-- </ms-scrollbar-y> -->
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import Tools from '@/assets/js/tools.js'
import GeneralDepartmentInfo from '@/views/statis/condition/components/GeneralDepartmentInfo.vue'
export default {
  name: 'InfoDetailIndex',
  components: { GeneralDepartmentInfo },
  props: {
    selectRow: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      dialogVisible: false,
      departmentList: [],
      info: {},
      peTypeList: [],
      parameterDctList: {},
      dctAnnexList: [],
      isOpen: false,
      conductanceData: [], // 气导
      boneConductionData: [], // 骨导
      conductanceHead: [],
      boneConductionHead: [],
      rightBoneGuideList: [],
      leftBoneGuideList: [],
      // 检查值
      checkValue: {},
      leftCheckMark: false,
      rightCheckMark: false,
      organSummary: ''
    }
  },
  watch: {},
  created() {
    // 获取体检类型
    Tools.peTypeList(this, data => {
      this.peTypeList = data
    })
  },
  computed: {},
  methods: {
    //弹窗打开
    dialogOpen() {
      this.getGeneralInfo()
    },
    getGeneralInfo() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDctFlwcntInfo-1',
        {
          bhkId: this.selectRow.rid
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.info = res.flwcntConc
          this.dctAnnexList = this.info.dctAnnexList ? this.info.dctAnnexList : []
          if (this.dctAnnexList.length > 0) {
            this.isOpen = false
          }
          // 检查结论
          this.organSummary = this.info.organSummary
          //电测听列表
          this.initTableData(res)
          // 检查值
          this.parameterDctList = res.resultMap || {}
          this.initCheckValue()
        }
      )
    },
    dialogClose() {
      this.info = {}
      this.departmentList = []
      this.$parent.infoShow = false
    },
    initCheckValue() {
      this.parameterDctList
      this.leftCheckMark = false
      this.rightCheckMark = false
      //左耳气导语频
      const item17Air = this.parameterDctList?.leftQd || null
      if (item17Air) {
        this.$set(this.checkValue, 'leftYuPing', item17Air.yp)
        this.$set(this.checkValue, 'leftYuPingShow', true)
        this.$set(this.checkValue, 'leftYuPingYc', !item17Air.ypIfQualified)
      } else {
        this.$set(this.checkValue, 'leftYuPingShow', false)
      }
      //左耳骨导语频
      const item17Bone = this.parameterDctList?.leftGd || null
      if (item17Bone) {
        this.leftCheckMark = true
        this.$set(this.checkValue, 'leftGdYuPing', item17Bone.yp)
        this.$set(this.checkValue, 'leftGdYuPingShow', true)
        this.$set(this.checkValue, 'leftGdYuPingYc', !item17Bone.ypIfQualified)
      } else {
        this.$set(this.checkValue, 'leftGdYuPingShow', false)
      }

      //右耳气导语频
      const item18Air = this.parameterDctList?.rightQd || null
      if (item18Air) {
        this.$set(this.checkValue, 'rightYuPing', item18Air.yp)
        this.$set(this.checkValue, 'rightYuPingShow', true)
        this.$set(this.checkValue, 'rightYuPingYc', !item18Air.ypIfQualified)
      } else {
        this.$set(this.checkValue, 'rightYuPingShow', false)
      }
      //右耳骨导语频
      const item18Bone = this.parameterDctList?.rightGd || null
      if (item18Bone) {
        this.rightCheckMark = true
        this.$set(this.checkValue, 'rightGdYuPing', item18Bone.yp)
        this.$set(this.checkValue, 'rightGdYuPingShow', true)
        this.$set(this.checkValue, 'rightGdYuPingYc', !item18Bone.ypIfQualified)
      } else {
        this.$set(this.checkValue, 'rightGdYuPingShow', false)
      }

      //双耳气导高频
      const item19Air = this.parameterDctList?.doubleQd || null
      if (item19Air) {
        this.$set(this.checkValue, 'binauralGaoPing', item19Air.gp)
        this.$set(this.checkValue, 'binauralGaoPingShow', true)
        this.$set(this.checkValue, 'binauralGaoPingYc', !item19Air.gpIfQualified)
      } else {
        this.$set(this.checkValue, 'rightYuPingShow', false)
      }
      //双耳骨导高频
      const item19Bone = this.parameterDctList?.doubleGd || null
      if (item19Bone) {
        this.$set(this.checkValue, 'binauralGdGaoPing', item19Bone.gp)
        this.$set(this.checkValue, 'binauralGdGaoPingShow', true)
        this.$set(this.checkValue, 'binauralGdGaoPingYc', !item19Bone.gpIfQualified)
      } else {
        this.$set(this.checkValue, 'binauralGdGaoPingShow', false)
      }

      //双耳气导语频
      const item20Air = this.parameterDctList?.doubleQd || null
      if (item20Air) {
        this.$set(this.checkValue, 'binauralYuPing', item20Air.yp)
        this.$set(this.checkValue, 'binauralYuPingShow', true)
        this.$set(this.checkValue, 'binauralYuPingYc', !item20Air.ypIfQualified)
      } else {
        this.$set(this.checkValue, 'binauralYuPingShow', false)
      }
      //双耳骨导语频
      const item20Bone = this.parameterDctList?.doubleGd || null
      if (item20Bone) {
        this.$set(this.checkValue, 'binauralGdYuPing', item20Bone.yp)
        this.$set(this.checkValue, 'binauralGdYuPingShow', true)
        this.$set(this.checkValue, 'binauralGdYuPingYc', !item20Bone.ypIfQualified)
      } else {
        this.$set(this.checkValue, 'binauralGdYuPingShow', false)
      }

      //左耳气导加权
      const item21Air = this.parameterDctList?.leftQd || null
      if (item21Air) {
        this.$set(this.checkValue, 'leftJiaQuan', item21Air.jq)
        this.$set(this.checkValue, 'leftJiaQuanShow', true)
        this.$set(this.checkValue, 'leftJiaQuanYc', !item21Air.jqIfQualified)
      } else {
        this.$set(this.checkValue, 'leftJiaQuanShow', false)
      }
      //左耳骨导加权
      const item21Bone = this.parameterDctList?.leftGd || null
      if (item21Bone) {
        this.leftCheckMark = true
        this.$set(this.checkValue, 'leftGdJiaQuan', item21Bone.jq)
        this.$set(this.checkValue, 'leftGdJiaQuanShow', true)
        this.$set(this.checkValue, 'leftGdJiaQuanYc', !item21Bone.jqIfQualified)
      } else {
        this.$set(this.checkValue, 'leftGdJiaQuanShow', false)
      }

      //右耳气导加权
      const item22Air = this.parameterDctList?.rightQd || null
      if (item22Air) {
        this.$set(this.checkValue, 'rightJiaQuan', item22Air.jq)
        this.$set(this.checkValue, 'rightJiaQuanShow', true)
        this.$set(this.checkValue, 'rightJiaQuanYc', !item22Air.jqIfQualified)
      } else {
        this.$set(this.checkValue, 'rightJiaQuanShow', false)
      }
      //右耳骨导加权
      const item22Bone = this.parameterDctList?.rightGd || null
      if (item22Bone) {
        this.rightCheckMark = true
        this.$set(this.checkValue, 'rightGdJiaQuan', item22Bone.jq)
        this.$set(this.checkValue, 'rightGdJiaQuanShow', true)
        this.$set(this.checkValue, 'rightGdJiaQuanYc', !item22Bone.jqIfQualified)
      } else {
        this.$set(this.checkValue, 'rightGdJiaQuanShow', false)
      }
    },
    initTableData(res) {
      this.conductanceHead = []
      this.boneConductionHead = []
      this.boneConductionData = []
      this.conductanceData = []
      if (res?.gdList?.length > 0) {
        const columnArr = res.gdList[0]
        this.boneConductionHead = ['骨导', ...columnArr]
        const leftArr = res.gdList[1]
        const rightArr = res.gdList[2] || []
        this.boneConductionData.push([{ yl: '左耳', xzyl: null }, ...leftArr])
        this.boneConductionData.push([{ yl: '右耳', xzyl: null }, ...rightArr])
      }
      if (res?.qdList?.length > 0) {
        const columnArr = res.qdList[0]
        this.conductanceHead = ['气导', ...columnArr]
        const leftArr = res.qdList[1]
        const rightArr = res.qdList[2] || []
        this.conductanceData.push([{ yl: '左耳', xzyl: null }, ...leftArr])
        this.conductanceData.push([{ yl: '右耳', xzyl: null }, ...rightArr])
      }
    },
    eventChange() {
      this.isOpen = !this.isOpen
    }
  }
}
</script>

<style lang="less" scoped>
.info-detail-index-content {
  // display: grid;
  width: 100%;
  height: 100%;
  overflow: auto;
  .wrap {
    width: 100%;
    height: 100%;
    background: rgba(242, 247, 249, 1);
  }
}
.info-box {
  width: 100%;
  height: 100%;
  &-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    font-size: 12px;
    color: #202937;
    &-flex {
      display: flex;
      align-items: center;
    }
  }
  &-content {
    // padding-left: 20px;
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
.info-box-content-wrap-table {
  box-sizing: border-box;
  width: 100%;
  padding: 12px;
  background: #fff;
  &-item {
    display: inline-block;
    margin-right: 16px;
    vertical-align: text-top;
    border: 1px solid #c6cfde;
    &:last-of-type {
      margin-right: 0;
    }
  }
  .half-width {
    width: calc(50% - 8px);
  }
  .all-width {
    width: 100%;
  }
}
.image-box {
  display: flex;
  width: 100%;
  overflow-x: auto;
  &-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    border-right: 1px solid #c6cfde;
    border-bottom: 1px solid #c6cfde;
    &-title {
      margin: 6px auto;
      color: rgb(38, 131, 235);
    }
  }
  &-item {
    max-height: 450px;
    margin-bottom: 10px;
    cursor: pointer;
  }
  &-item:nth-child(n + 1) {
    margin-left: 10px;
  }
}
.ear-value-main {
  box-sizing: border-box;
  display: flex;
  padding: 0 0 10px 10px;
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
<style lang="less"></style>
