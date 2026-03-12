<template>
  <div class="children-plan-index">
    <!-- 企业、体检类型、收费方式等信息 -->
    <children-medical-info-index :examNum="examNum">
      <el-button class="ms-button ms-button-secondary-28" @click="stepSubmit">上一步</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="submit">完成导入</el-button>
    </children-medical-info-index>
    <!-- 人群分类、 套餐信息-->
    <children-medical-crowd-index ref="childrenMedicalCrowd" :ifPortfolio="ifPortfolio" @changeTableRow="changeTableRow"></children-medical-crowd-index>
    <div class="children-plan-index-bottom" :style="maxHeight">
      <div class="children-plan-index-bottom-left">
        <!-- 项目组合 -->
        <children-comb-index ref="childrenComb"></children-comb-index>
      </div>
      <div class="children-plan-index-bottom-right">
        <!-- 收费项目 -->
        <children-charge-index ref="childrenCharge"></children-charge-index>
      </div>
    </div>
  </div>
</template>

<script>
import ChildrenMedicalInfoIndex from '../medical/info/Index.vue'
import ChildrenMedicalCrowdIndex from '../medical/crowd/Index.vue'
import ChildrenCombIndex from '../comb/Index.vue'
import ChildrenChargeIndex from '../charge/Index.vue'
import CommonJs from '@/views/medical/js/common.js'
import ToolsA from '../../js/tool'
import Tool from './js/tool'
export default {
  name: 'ChildrenPlanIndex',
  components: { ChildrenMedicalInfoIndex, ChildrenMedicalCrowdIndex, ChildrenCombIndex, ChildrenChargeIndex },
  props: {
    asignList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      origAsignList: [],
      bhkschsignList: [],
      maxHeight: '',
      flag: false,
      ifPortfolio: 2 // 项目组合 1：在岗状态-危害因素2：套餐匹配
    }
  },
  computed: {
    // 获取vuex中的体检类型
    reservationPeType() {
      return this.$store.state.Reservation.reservationPeType
    },
    // 获取vuex中的转岗信息
    ifTransfer() {
      return this.$store.state.Reservation.reservationIfTransfer
    },
    // 获取vuex中的企业信息
    reservationPerCrpt() {
      return this.$store.state.Reservation.reservationPerCrpt
    },
    // 获取体检人数
    examNum() {
      let totalNum = 0
      this.bhkschsignList.map(item => {
        totalNum += this.ifPortfolio === 2 ? ~~item.num : ~~item.personNumber
      })
      return totalNum
    }
  },
  created() {},
  mounted() {
    // 获取宽度
    this.$msBases.listenDocumentWH(document.getElementsByClassName('children-medical-crowd-index'), this.crowdWidth)
  },
  methods: {
    crowdWidth(offsetWidth, offsetHeight) {
      this.maxHeight = { height: `calc(100% - ${offsetHeight + 55}px)` }
    },
    // 根据人群标记类型获取配对套餐列表
    planList() {
      this.ifPortfolio === 2 ? Tool.getsignBhkSchList(this) : Tool.getBadrsnsignBadrsnList(this)
    },
    // 切换人群分类套餐选择
    changeTableRow() {
      // 获取收费项目
      this.$refs.childrenMedicalCrowd.setChangeSaveInfo(this.$refs.childrenCharge.getBhkchgList())
    },
    // 上一步
    stepSubmit() {
      this.$emit('preStep')
    },
    submit() {
      const bhkchgList = this.$refs.childrenCharge.getBhkchgList()
      const dataList = this.$refs.childrenMedicalCrowd.getDataList(bhkchgList)
      if (!dataList || (dataList && !dataList.length)) return
      this.flag = 0
      if (dataList && dataList.length) {
        for (let i = 0; i < dataList.length; i++) {
          if ((!dataList[i].bhkschList || (dataList[i].bhkschList && !dataList[i].bhkschList.length)) && (!dataList[i].bhkcombiList || (dataList[i].bhkcombiList && !dataList[i].bhkcombiList.length))) {
            this.flag = 1
            break
          }
          // 根据体检类型，xx体检请至少选择1个项目组合
          if (!this.flag && this.ifPortfolio == 2) {
            const bhkcombiList = dataList[i].bhkcombiList || CommonJs.handlerBhkcombiWorkInfoList(dataList[i].bhkschList) || []
            CommonJs.BhkitmcombiValidate(this, dataList[i].workInfoList || [], bhkcombiList, this.reservationPeType, this.ifTransfer)
          }
        }
      }
      if (~~this.flag === 2) return
      if (this.flag) return this.$msSystem.message(`部分人员未选择项目组合，请完成选择后导入`, 'error')
      this.$emit('submit', dataList, this.ifPortfolio)
    },
    // 获取岗位信息
    getWorkInfoList() {
      return this.$refs.childrenMedicalCrowd.getWorkInfoList()
    },
    // 设置编辑
    setEditFlag(flag, ifPortfolio) {
      // 上一步未做任何改变，保留当前页面的数据
      if (!flag) return
      // 清除vuex中关于人群分类的套餐、项目组合、收费信息
      ToolsA.clearVuex(this)
      this.origAsignList = [...this.asignList]
      this.ifPortfolio = ifPortfolio
      this.planList()
    },
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message('网络连接失败', 'error')
    }
  },
  beforeDestroy() {
    // 清空数组
    this.origAsignList && this.origAsignList.splice(0, this.origAsignList.length)
    this.bhkschsignList && this.bhkschsignList.splice(0, this.bhkschsignList.length)
  }
}
</script>

<style lang="less" scoped>
.children-plan-index {
  height: 100%;
  &-bottom {
    display: flex;
    width: 100%;
    &-left,
    &-right {
      width: 50%;
    }
    &-left {
      border-right: 1px solid #c6cfde;
    }
  }
  .ms-button {
    line-height: 1 !important;
  }
}
</style>

<style lang="less"></style>
