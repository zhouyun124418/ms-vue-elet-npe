<template>
  <!-- 单科查询-个人信息 -->
  <div class="dept-search-info-index">
    <div class="dept-search-info-index-top">
      <img class="dept-search-info-index-top-portrait" :class="{ 'dept-search-info-index-top-success': ifFace === 1, 'dept-search-info-index-top-error': ifFace === 2 }" :src="portraitUrl" draggable="false" alt="" />
      <div v-if="ifFace !== 0" class="dept-search-info-index-top-title" :class="{ 'dept-search-info-index-top-title-success': ifFace === 1, 'dept-search-info-index-top-title-error': ifFace === 2 }">{{ ifFace === 1 ? '验证通过' : '验证不通过' }}</div>
      <div class="dept-search-info-index-top-right">
        <div class="dept-search-info-index-top-right-user">
          <div class="dept-search-info-index-top-right-user-common dept-search-info-index-top-right-user-username">
            <el-tooltip :content="username" placement="top-start" :disabled="isShowTooltip">
              <div @mouseover="onMouseOver(username)" style="overflow: hidden;text-overflow: ellipsis;white-space: nowrap;">
                <span :ref="username">{{ username }}</span>
              </div>
            </el-tooltip>
          </div>
          <i :class="sexClass"></i>
          <div class="dept-search-info-index-top-right-user-common">{{ ageYear }}</div>
          <!-- 标记 -->
          <ms-sign style="margin-left: 4px;" :innerBgColor="ifState ? '#41b678' : '#e75d55'">{{ stateLabel }}</ms-sign>
        </div>
        <div class="dept-search-info-index-top-right-line"></div>
        <div class="dept-search-info-index-top-right-others" v-if="mobileTel">
          <div class="dept-search-info-index-top-right-others-div">联系方式：{{ mobileTel }}</div>
        </div>
        <div class="dept-search-info-index-top-right-others" v-for="(item, index) in infoOtherRightList" :key="'infoOtherRight' + index">
          <el-tooltip :content="item.content" placement="top-start" :disabled="!item.content">
            <!-- <i :class="item.icon"></i> -->
            <div class="dept-search-info-index-top-right-others-div dept-search-info-index-top-right-others-specical">
              {{ item.content }}
            </div>
          </el-tooltip>
        </div>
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
    deptSearchType: { type: Number, required: false }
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
      ifFaceState: 0,
      // 人员姓名
      username: '',
      isShowTooltip: false,
      // 性别
      sex: '',
      // 年龄
      age: '',
      // 婚姻状况
      // maritalStatusName: '',
      // 在岗状态
      workStateName: '',
      // 状态
      ifState: true,
      // 其他信息-右边 {icon, content}
      infoOtherRightList: [],
      // 其他信息-下边 {icon, content}
      // infoOtherDownList: [],
      // key-value {key, value}
      // infoKeyValueList: [],
      peType: '',
      mobileTel: ''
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
    ifFace() {
      let flag = 0
      if (this.portraitPath !== undefined && this.portraitPath !== null && this.portraitPath !== '' && this.ifFaceState === 1) {
        flag = 1
      }
      if (this.portraitPath !== undefined && this.portraitPath !== null && this.portraitPath !== '' && this.ifFaceState === 2) {
        flag = 2
      }
      return flag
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
      if (this.deptSearchModule === 2 && this.deptSearchType !== 1) {
        return this.ifState ? '已完成' : '未完成'
      }
      if (this.deptSearchModule === 2 && this.deptSearchType === 1) {
        return this.ifState ? '已复核' : '待复核'
      }
      return []
    }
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
        peType: undefined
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
      this.ifFaceState = 0
      // 头像传递到父组件
      this.$emit('outHeadFile', this.portraitPath)
      // 人员姓名
      this.username = bhk.personName || '--'
      // 性别
      this.sex = bhk.sex
      // 年龄
      this.age = bhk.age
      // 手机号
      this.mobileTel = bhk.mobileTel ? this.$msSm.sm4JsDecrypt(bhk.mobileTel) : ''
      // 婚姻状况
      // this.maritalStatusName = bhk.maritalStatusName
      // 在岗状态
      this.workStateName = bhk.workInfoList.map(e => e.workStateName).join('、') || ''

      // 1、职业/放射问诊 2、电测听 3、图文录入  12、公卫问诊
      if (this.deptSearchModule === 2 && this.deptSearchType !== 1) {
        this.ifState = row.ifExve || false
      }
      // 电测听复核 图文复核 单科复核
      if (this.deptSearchModule === 2 && this.deptSearchType === 1) {
        this.ifState = row.ifComplete
      }
      // if ((this.deptSearchModule > 0 && this.deptSearchModule < 7) || this.deptSearchModule === 16) {
      // 设置其他信息-右边
      this.infoOtherRightList.splice(0, this.infoOtherRightList.length)
      // 用工单位企业名称
      if (bhk.workCrptName !== '' && bhk.workCrptName !== null && bhk.workCrptName !== undefined) {
        this.infoOtherRightList.push({ icon: '', content: bhk.workCrptName })
      }
      // 套餐名称
      if (bhk.basicBhkschList && bhk.basicBhkschList.map(item => item.progName).join('、')) {
        this.infoOtherRightList.push({
          icon: '',
          content: bhk.basicBhkschList && bhk.basicBhkschList.map(item => item.progName).join('、')
        })
      }
      // 电测听、图文、单科 展示在岗状态、危害因素类别
      // if (this.deptSearchModule === 2 || this.deptSearchModule === 3 || this.deptSearchModule === 16) {
      // 在岗状态
      if (bhk.workInfoList && bhk.workInfoList.length) {
        // 在岗状态去重
        // const workStates = this.uniqueWorkStates(bhk.workInfoList, 'workStateName')
        // this.infoOtherRightList.push({ icon: '', content: workStates.map(e => e.workStateName).join('、') || '' })
        const arr = bhk.workInfoList.filter(item => item.peType == 3 || item.peType == 4)
        const id = 'workState'
        const newArr = arr.reduce((all, next) => (all.some(item => item[id] == next[id]) ? all : [...all, next]), []) // 2、数组属性对象 去重
        newArr.map(item => {
          this.infoOtherRightList.push({
            icon: '',
            content: `${item.workStateName}：${item.workTypeName ?? ''}`
          })
        })
        // 危害因素类别（转岗 在岗状态：危害因素类别拼接）
        // 判断是否转岗 expoRaHazards
        // `${e.workStateName}：${e.peType == 3}?${e.expoHazards}:${e.expoRaHazards}` : `${e.peType == 3}?${e.expoRaHazards}:${e.expoHazards}`
        const flag = this.workTransfer(bhk.workInfoList)
        this.infoOtherRightList.push({
          icon: '',
          content:
            bhk.workInfoList
              .map(e => {
                const key = e.peType == 3 ? 'expoHazards' : 'expoRaHazards'
                const name = flag ? `${e.workStateName}：${e[key]}` : e[key]
                return name
              })
              .join('；') || ''
        })
      }
      // }
      // 设置其他信息-下边
      // this.infoOtherDownList.splice(0, this.infoOtherDownList.length)
      // }
      // 显示
      this.$emit('eventInfoShowTrue')
    },
    setFaceResult(state) {
      this.ifFaceState = state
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
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.dept-search-info-index {
  box-sizing: border-box;
  width: 100%;
  padding-top: 12px !important;
  padding-bottom: 8px !important;
  &-top {
    position: relative;
    display: flex !important;
    width: 100% !important;
    &-portrait {
      width: 100px !important;
      height: 133px !important;
      margin-bottom: 3px !important;
      margin-left: 12px !important;
      border: 1px solid #dddfe9;
      border-radius: 3px !important;
    }
    &-right {
      box-sizing: border-box;
      width: 100% !important;
      padding: 0 12px !important;
      &-user {
        display: flex !important;
        align-items: center !important;
        margin-top: 4px !important;
        &-common {
          margin-left: 2px !important;
          overflow: hidden !important;
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
          font-size: 12px !important;
          font-weight: 400 !important;
          color: #000 !important;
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
        height: 1px !important;
        margin-top: 8px !important;
        background: #d8d8d8 !important;
      }
      &-others {
        display: flex !important;
        margin-top: 7px !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        line-height: 18px !important;
        color: #202937 !important;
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
    height: 1px !important;
    margin-top: 8px !important;
    margin-right: 12px !important;
    margin-left: 12px !important;
    background: #d8d8d8 !important;
  }
  &-others {
    display: flex !important;
    margin-top: 9px !important;
    margin-right: 12px !important;
    margin-left: 12px !important;
    font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    line-height: 18px !important;
    color: #202937 !important;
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
      display: flex;
      padding: 9px 12px 0 !important;
      font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
      font-size: 12px !important;
      font-weight: 400 !important;
      line-height: 18px !important;
      color: #202937 !important;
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
        display: -webkit-box !important;
        width: calc(100% - 60px) !important;
        overflow: hidden !important;
        -webkit-line-clamp: 2 !important;
        -webkit-box-orient: vertical !important;
      }
    }
  }
}
</style>

<style lang="less"></style>
