<template>
  <!-- 单科查询-个人信息 -->
  <div class="dept-search-info-index">
    <div class="dept-search-info-index-top">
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
          <!-- 婚姻状况 -->
          <div class="dept-search-info-index-top-right-user-common">
            {{ maritalStatusName }}
          </div>
          <!-- 在岗状态 -->
          <el-tooltip :content="workStateName" placement="top-start" :disabled="!workStateName">
            <div class="dept-search-info-index-top-right-user-common dept-search-info-index-top-right-user-work">{{ workStateName }}</div>
          </el-tooltip>
        </div>
        <div class="dept-search-info-index-top-right-line"></div>
        <div class="dept-search-info-index-top-right-others" v-for="(item, index) in infoOtherRightList" :key="'infoOtherRight' + index">
          <el-tooltip :content="item.content" placement="top-start" :disabled="!item.content">
            <!-- <i :class="item.icon"></i> -->
            <div class="dept-search-info-index-top-right-others-div">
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
    deptSearchType: { type: Number, required: false }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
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
      peType: ''
    }
  },
  watch: {},
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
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
        peType: row.peType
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

      // if (this.deptSearchModule === 7 || this.deptSearchModule === 9) {
      this.infoKeyValueList.splice(0, this.infoKeyValueList.length)
      // 体检编号
      this.infoKeyValueList.push({ lable: '体检编号', content: this.$msSm.sm4JsDecrypt(bhk.bhkCode) || '--' })
      // 用工单位企业名称
      if (bhk.workCrptName || bhk.perCrptName) {
        this.infoKeyValueList.push({
          lable: '企业名称',
          content: bhk.workCrptName || bhk.perCrptName ? bhk.workCrptName || bhk.perCrptName : '--'
        })
      }
      if (bhk.workInfoList && bhk.workInfoList.length > 0) {
        const workTypeNameArr = []
        bhk.workInfoList.map(e => {
          if (e.workTypeName && e.workStateName) {
            let workName = e.workTypeName
            if (e.workOther) {
              workName = workName + '(' + e.workOther + ')'
            }
            workTypeNameArr.push(workName)
          }
          return workTypeNameArr
        })
        // 工种
        this.infoKeyValueList.push({
          lable: '工种',
          content: workTypeNameArr && workTypeNameArr.length > 0 ? workTypeNameArr.join('、') : '--'
        })
      }
      // 工龄
      this.infoKeyValueList.push({ lable: '工龄', content: bhk.workingYears ? bhk.workingYears : '--' })
      // 接害工龄
      this.infoKeyValueList.push({ lable: '接害工龄', content: bhk.touchBadWorkingYears ? bhk.touchBadWorkingYears : '--' })
      if (bhk.workInfoList && bhk.workInfoList.length > 0) {
        const expoHazardsArr = []
        bhk.workInfoList.map(e => {
          if ((this.peType == '3' && e.expoHazards && e.workStateName) || (this.peType == '4' && e.expoRaHazards && e.workStateName)) {
            const expoHazardsName = this.peType == '3' ? e.expoHazards + '(' + e.workStateName + ')' : e.expoRaHazards + '(' + e.workStateName + ')'
            expoHazardsArr.push(expoHazardsName)
          }
          return expoHazardsArr
        })
        // 职业危害
        this.infoKeyValueList.push({
          lable: '职业危害',
          content: expoHazardsArr && expoHazardsArr.length > 0 ? expoHazardsArr.join('；') : '--'
        })
      }
      // 备注
      if (bhk.rmk) {
        this.infoKeyValueList.push({ lable: '备注', content: bhk.rmk ? bhk.rmk : '--' })
      }
      // }
      // 显示
      this.$emit('eventInfoShowTrue')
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
    display: flex !important;
    width: 100% !important;
    &-portrait {
      width: 100px !important;
      height: 133px !important;
      margin-bottom: 3px !important;
      margin-left: 12px !important;
      border: 1px solid #dddfe9 !important;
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
        // display: -webkit-box !important;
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
