<template>
  <!-- 单科查询-个人信息 -->
  <div class="dept-search-info-index">
    <div class="dept-search-info-index-top">
      <img class="dept-search-info-index-top-portrait" v-if="deptSearchModule !== 7 && deptSearchModule !== 9 && deptSearchModule !== 13 && deptSearchModule !== 14 && deptSearchModule !== 10 && deptSearchModule !== 15" :src="portraitUrl" draggable="false" alt="" />
      <div class="dept-search-info-index-top-right">
        <div class="dept-search-info-index-top-right-user">
          <div class="dept-search-info-index-top-right-user-common dept-search-info-index-top-right-user-username">
            <el-tooltip :content="username" placement="top-start" :disabled="isShowTooltip">
              <div @mouseover="onMouseOver(username)" style="white-space: nowrap;overflow: hidden;text-overflow: ellipsis;">
                <span :ref="username">{{ username }}</span>
              </div>
            </el-tooltip>
          </div>
          <i :class="sexClass"></i>
          <div class="dept-search-info-index-top-right-user-common">{{ ageYear }}</div>
          <!-- 婚姻状况 -->
          <div class="dept-search-info-index-top-right-user-common" v-if="deptSearchModule === 7 || deptSearchModule === 9 || deptSearchModule === 10 || deptSearchModule === 13 || deptSearchModule === 14 || deptSearchModule === 15">
            {{ maritalStatusName }}
          </div>
          <!-- 在岗状态 -->
          <el-tooltip :content="workStateName" placement="top-start" :disabled="!workStateName">
            <div class="dept-search-info-index-top-right-user-common dept-search-info-index-top-right-user-work" v-if="deptSearchModule === 7 || deptSearchModule === 9">{{ workStateName }}</div>
          </el-tooltip>
          <!-- 标记 -->
          <ms-sign style="margin-left: 4px;" v-if="(deptSearchModule > 0 && deptSearchModule < 7) || deptSearchModule === 12 || deptSearchModule === 16" :innerBgColor="ifState ? '#41b678' : '#e75d55'">{{ stateLabel }}</ms-sign>
        </div>
        <div class="dept-search-info-index-top-right-line"></div>
        <div class="dept-search-info-index-top-right-others" v-for="(item, index) in infoOtherRightList" :key="'infoOtherRight' + index">
          <el-tooltip :content="item.content" placement="top-start" :disabled="!item.content">
            <!-- <i :class="item.icon"></i> -->
            <div class="dept-search-info-index-top-right-others-div" :class="{ 'dept-search-info-index-top-right-others-specical': deptSearchModule === 2 || deptSearchModule === 3 || deptSearchModule === 5 || deptSearchModule === 16 }">
              {{ item.content }}
            </div>
          </el-tooltip>
        </div>
      </div>
    </div>
    <div class="dept-search-info-index-line" v-if="infoOtherDownList.length > 0"></div>
    <div class="dept-search-info-index-others" v-for="(item, index) in infoOtherDownList" :key="'infoOtherDown' + index">
      <i :class="item.icon"></i>
      <div>{{ item.content }}</div>
    </div>
    <div class="dept-search-info-index-box">
      <div class="dept-search-info-index-box-keyvalue" v-for="(item, index) in infoKeyValueList" :key="'infoKeyValue' + index" :style="item.lable == '工龄' || item.lable == '接害工龄' ? 'width:45% !important;' : 'width:100% !important;'">
        <div class="lable">{{ item.lable }}：</div>
        <el-tooltip v-if="item.lable == '职业危害'" :content="item.content" placement="top-start" :disabled="!item.content">
          <div class="multilinehide">
            {{ item.content }}
          </div>
        </el-tooltip>
        <div class="content" v-if="item.lable !== '职业危害'" :style="item.lable == ''">{{ item.content }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'DeptSearchInfoIndex',
  props: {
    deptSearchModule: { type: Number, required: true },
    deptSearchType: { type: Number, required: false },
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      // 默认头像地址
      defaultPortraitPath: require('../../../../../../assets/images/img_photo.png'),
      // 头像地址
      portraitPath: '',
      // 人员姓名
      username: '',
      isShowTooltip: false,
      // 性别
      sex: '',
      // 年龄
      age: '',
      // 婚姻状况
      maritalStatusName: '',
      // 在岗状态
      workStateName: '',
      // 状态
      ifState: true,
      // 其他信息-右边 {icon, content}
      infoOtherRightList: [],
      // 其他信息-下边 {icon, content}
      infoOtherDownList: [],
      // key-value {key, value}
      infoKeyValueList: [],
      peType: '',
    }
  },
  watch: {},
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    portraitUrl() {
      if (this.portraitPath === undefined || this.portraitPath === null || this.portraitPath === '') return this.defaultPortraitPath
      return this.file + this.portraitPath
    },
    sexClass() {
      if (this.sex === undefined || this.sex === null || this.sex === '') return ''
      if (this.sex === CodeEnum.CODE_SEX_WOMAN.key) return 'iconfont icon_td-Woman-L woman-color'
      if (this.sex === CodeEnum.CODE_SEX_MAN.key) return 'iconfont icon_td-Man-L man-color'
      return ''
    },
    ageYear() {
      if (this.age === undefined || this.age === null || this.age === '') return ''
      return this.age + '岁'
    },
    stateLabel() {
      if (this.deptSearchModule === 1 || this.deptSearchModule === 12) {
        return this.ifState ? '已问诊' : '未问诊'
      }
      if (this.deptSearchModule === 2 && this.deptSearchType !== 1) {
        return this.ifState ? '已完成' : '未完成'
      }
      if ((this.deptSearchModule === 3 || this.deptSearchModule === 5 || this.deptSearchModule === 16) && this.deptSearchType !== 1) {
        return this.ifState ? '已检查' : '待检查'
      }
      if (this.deptSearchModule === 4) {
        return this.ifState ? '已采集' : '未采集'
      }
      if (this.deptSearchModule === 6) {
        return this.ifState ? '已收表' : '未收表'
      }
      if ((this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 5) && this.deptSearchType === 1) {
        return this.ifState ? '已复核' : '待复核'
      }
      return []
    },
  },
  methods: {
    onMouseOver(str) {
      const tag = this.$refs[str]
      const parentWidth = tag.parentNode.offsetWidth // 获取元素父级可视宽度
      const contentWidth = tag.offsetWidth // 获取元素可视宽度
      this.isShowTooltip = contentWidth <= parentWidth
    },
    // 获取单科查询人员信息
    setDeptSearchInfo(row) {
      if (row === undefined || row === null) return this.$emit('eventInfoShowFalse')
      this.peType = row.peType
      // 查询条件
      const data = {
        rid: row.rid,
        peType: this.deptSearchModule === 7 || this.deptSearchModule === 9 || this.deptSearchModule === 10 || this.deptSearchModule === 14 || this.deptSearchModule === 15 ? row.peType : undefined,
      }
      this.$msSystem.get(this.api + '/npe/getDeptSearchInfo-1', data, true, true, this.deptSearchInfoSuccess, this.error, { row })
    },
    // 获取单科查询人员信息成功
    deptSearchInfoSuccess(data, { row }) {
      if (data.type !== '00') {
        this.$msSystem.message(data.mess, 'error')
        return this.$emit('eventInfoShowFalse')
      }
      // 体检信息对象
      const bhk = data.bhk
      // 显示照片顺序：现场照片、身份证照片、默认照片
      if (bhk.photo !== undefined && bhk.photo !== null && bhk.photo !== '') this.portraitPath = bhk.photo
      else if (bhk.idcPhoto !== undefined && bhk.idcPhoto !== null && bhk.idcPhoto !== '') this.portraitPath = bhk.idcPhoto
      else this.portraitPath = ''
      // 人员姓名
      this.username = bhk.personName || '--'
      // 性别
      this.sex = bhk.sex
      // 年龄
      this.age = bhk.age
      // 婚姻状况
      this.maritalStatusName = bhk.maritalStatusName
      // 在岗状态
      this.workStateName = bhk.workInfoList.map(e => e.workStateName).join('、') || ''

      // 1、职业/放射问诊 2、电测听 3、图文录入  12、公卫问诊
      if ((this.deptSearchModule === 1 || this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 5 || this.deptSearchModule === 12 || this.deptSearchModule === 16) && this.deptSearchType !== 1) {
        this.ifState = row.ifExve || false
      }
      // 电测听复核 图文复核 单科复核
      if ((this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 5) && this.deptSearchType === 1) {
        this.ifState = row.ifComplete
      }
      // 4、采集
      else if (this.deptSearchModule === 4) {
        this.ifState = row.ifCollection || false
      }
      // 6、收表
      else if (this.deptSearchModule === 6) {
        this.ifState = row.ifReceipt || false
      }
      if ((this.deptSearchModule > 0 && this.deptSearchModule < 7) || this.deptSearchModule === 16) {
        // 设置其他信息-右边
        this.infoOtherRightList.splice(0, this.infoOtherRightList.length)
        // 证件号码
        // this.infoOtherRightList.push({ icon: 'iconfont icon_td-Card-F', content: this.$msSm.sm4JsDecrypt(bhk.idc) || '--' })
        // 问诊没有婚姻状况，多出用人单位
        // if (this.deptSearchModule === 1) {
        //   // 用人单位企业名称
        //   this.infoOtherRightList.push({ icon: 'iconfont icon_td-Place-F', content: bhk.perCrptName || '--' })
        // } else {
        //   // 婚姻状况
        //   this.infoOtherRightList.push({ icon: 'iconfont icon_td-Place-F', content: bhk.maritalStatusName || '--' })
        // }
        // 用工单位企业名称
        if (bhk.workCrptName !== '' && bhk.workCrptName !== null && bhk.workCrptName !== undefined) {
          this.infoOtherRightList.push({ icon: '', content: bhk.workCrptName })
        }
        // 套餐名称
        if (bhk.basicBhkschList && bhk.basicBhkschList.map(item => item.progName).join('、')) {
          this.infoOtherRightList.push({
            icon: '',
            content: bhk.basicBhkschList && bhk.basicBhkschList.map(item => item.progName).join('、'),
          })
        }
        // 电测听、图文、单科 展示在岗状态、危害因素类别
        if (this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 16) {
          // 在岗状态
          if (bhk.workInfoList && bhk.workInfoList.length) {
            // 在岗状态去重
            const workStates = this.uniqueWorkStates(bhk.workInfoList, 'workStateName')
            this.infoOtherRightList.push({ icon: '', content: workStates.map(e => e.workStateName).join('、') || '' })
            // 危害因素类别（转岗 在岗状态：危害因素类别拼接）
            // 判断是否转岗
            const flag = this.workTransfer(bhk.workInfoList)
            this.infoOtherRightList.push({
              icon: '',
              content:
                bhk.workInfoList
                  .map(e => {
                    const name = flag ? `${e.workStateName}：${e.expoHazards}` : e.expoHazards
                    return name
                  })
                  .join('；') || '',
            })
          }
        }
        // 设置其他信息-下边
        this.infoOtherDownList.splice(0, this.infoOtherDownList.length)
      } else if (this.deptSearchModule === 7 || this.deptSearchModule === 9) {
        this.infoKeyValueList.splice(0, this.infoKeyValueList.length)
        // 体检编号
        this.infoKeyValueList.push({ lable: '体检编号', content: this.$msSm.sm4JsDecrypt(bhk.bhkCode) || '--' })
        // 用工单位企业名称
        if (bhk.workCrptName || bhk.perCrptName) {
          this.infoKeyValueList.push({
            lable: '企业名称',
            content: bhk.workCrptName || bhk.perCrptName ? bhk.workCrptName || bhk.perCrptName : '--',
          })
        }
        if (bhk.workInfoList && bhk.workInfoList.length > 0) {
          let workTypeNameArr = []
          bhk.workInfoList.map(e => {
            if (e.workTypeName && e.workStateName) {
              let workName = e.workTypeName + '(' + e.workStateName + ')'
              workTypeNameArr.push(workName)
            }
            return workTypeNameArr
          })
          // 工种
          this.infoKeyValueList.push({
            lable: '工种',
            content: workTypeNameArr && workTypeNameArr.length > 0 ? workTypeNameArr.join('、') : '--',
          })
        }
        // 工龄
        this.infoKeyValueList.push({ lable: '工龄', content: bhk.workingYears ? bhk.workingYears : '--' })
        // 接害工龄
        this.infoKeyValueList.push({ lable: '接害工龄', content: bhk.touchBadWorkingYears ? bhk.touchBadWorkingYears : '--' })
        if (bhk.workInfoList && bhk.workInfoList.length > 0) {
          let expoHazardsArr = []
          bhk.workInfoList.map(e => {
            if ((this.peType == '3' && e.expoHazards && e.workStateName) || (this.peType == '4' && e.expoRaHazards && e.workStateName)) {
              let expoHazardsName = this.peType == '3' ? e.expoHazards + '(' + e.workStateName + ')' : e.expoRaHazards + '(' + e.workStateName + ')'
              expoHazardsArr.push(expoHazardsName)
            }
            return expoHazardsArr
          })
          // 职业危害
          this.infoKeyValueList.push({
            lable: '职业危害',
            content: expoHazardsArr && expoHazardsArr.length > 0 ? expoHazardsArr.join('；') : '--',
          })
        }
        // 备注
        if (bhk.rmk) {
          this.infoKeyValueList.push({ lable: '备注', content: bhk.rmk ? bhk.rmk : '--' })
        }
      } else if (this.deptSearchModule === 10 || this.deptSearchModule === 13 || this.deptSearchModule === 14 || this.deptSearchModule === 15) {
        // 公卫、(从业、招工)
        this.infoKeyValueList.splice(0, this.infoKeyValueList.length)
        //体检类型(从业、招工)
        if (this.deptSearchModule === 10) {
          this.infoKeyValueList.push({ lable: '体检类型', content: row.peType ? (row.peType === 2 ? '招工体检' : '从业体检') : '--' })
        }
        // 用工单位企业名称(从业、招工)
        if (this.deptSearchModule === 10 && (bhk.workCrptName || bhk.perCrptName)) {
          this.infoKeyValueList.push({
            lable: '企业名称',
            content: bhk.workCrptName || bhk.perCrptName ? bhk.workCrptName || bhk.perCrptName : '--',
          })
        }
        // 套餐名称
        if (bhk.basicBhkschList && bhk.basicBhkschList.length) {
          this.infoKeyValueList.push({
            lable: '体检套餐',
            content: bhk.basicBhkschList && bhk.basicBhkschList.map(item => item.progName).join('、'),
          })
        }
        if (row.peType !== 2 && bhk.certTypeName) {
          this.infoKeyValueList.push({ lable: '发证类别', content: bhk.certTypeName })
        }
      }
      // 显示
      this.$emit('eventInfoShowTrue')
    },
    // 在岗状态去重
    uniqueWorkStates(arr, val) {
      const res = new Map()
      return arr.filter(item => !res.has(item[val]) && res.set(item[val], 1))
    },
    // 根据岗位信息判断是否转岗
    workTransfer(workInfoList) {
      let flag = false
      for (let i = 0, len = workInfoList.length - 1; i < len; i++) {
        if (workInfoList[i].workState && workInfoList[i + 1].workState && workInfoList[i].workState !== workInfoList[i + 1].workState) {
          flag = true
          break
        }
      }
      return flag
    },
    // 设置状态
    setIfState(ifState) {
      this.ifState = ifState
    },
    error() {
      this.$emit('eventInfoShowFalse')
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.dept-search-info-index {
  &-top {
    &-right {
      width: 100% !important;
      padding: 0 12px !important;
      box-sizing: border-box;

      &-user {
        margin-top: 4px !important;
        display: flex !important;
        align-items: center !important;

        &-common {
          margin-left: 2px !important;
          font-size: 12px !important;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
          font-weight: 400 !important;
          color: #000000 !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
        }

        &-username {
          max-width: 110px !important;
          font-size: 14px !important;
          font-weight: 500 !important;
          color: #244e7d !important;
        }

        &-work {
          flex: 1;
        }

        .iconfont {
          margin-left: 2px !important;
          font-size: 18px !important;
        }

        .man-color {
          color: #75b9eb !important;
        }

        .woman-color {
          color: #ff3ec9 !important;
        }
      }

      &-line {
        margin-top: 8px !important;
        height: 1px !important;
        background: #d8d8d8 !important;
      }

      &-others {
        margin-top: 7px !important;
        line-height: 18px !important;
        font-size: 12px !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-weight: 400 !important;
        color: #202937 !important;
        display: flex !important;
        word-break: break-all !important;

        .iconfont {
          margin-right: 6px !important;
          font-size: 16px !important;
          color: #2683eb !important;
        }

        &-div {
          display: -webkit-box !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          -webkit-box-orient: vertical !important;
          -webkit-line-clamp: 3 !important;
        }

        &-specical {
          display: -webkit-box !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          -webkit-box-orient: vertical !important;
          -webkit-line-clamp: 1 !important;
        }
      }
    }
  }

  &-line {
    margin-top: 8px !important;
    margin-left: 12px !important;
    margin-right: 12px !important;
    height: 1px !important;
    background: #d8d8d8 !important;
  }

  &-others {
    line-height: 18px !important;
    margin-top: 9px !important;
    margin-left: 12px !important;
    margin-right: 12px !important;
    font-size: 12px !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-weight: 400 !important;
    color: #202937 !important;
    display: flex !important;
    word-break: break-all !important;

    .iconfont {
      margin-right: 6px !important;
      font-size: 16px !important;
      color: #2683eb !important;
    }

    & > div {
      display: -webkit-box !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      -webkit-box-orient: vertical !important;
      -webkit-line-clamp: 2 !important;
    }
  }

  &-box {
    display: flex !important;
    flex-wrap: wrap !important;

    &-keyvalue {
      line-height: 18px !important;
      padding: 9px 12px 0px !important;
      font-size: 12px !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-weight: 400 !important;
      color: #202937 !important;
      display: flex;

      .lable {
        width: 60px !important;
        color: #595959 !important;
        text-align: right !important;
      }

      .content {
        width: calc(100% - 72px) !important;
        margin-right: 12px !important;
      }

      .el-tooltip__popper {
        max-width: 320px;
        line-height: 18px;
      }

      .multilinehide {
        width: calc(100% - 60px) !important;
        display: -webkit-box !important;
        overflow: hidden !important;
        -webkit-line-clamp: 2 !important;
        -webkit-box-orient: vertical !important;
      }
    }
  }
}
</style>

<style lang="less"></style>
