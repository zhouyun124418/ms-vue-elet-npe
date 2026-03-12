<template>
  <div class="reservation-children-index">
    <el-dialog custom-class="ms-dialog ms-dialog-drag standard-dialog" title="预约信息批量导入" :visible.sync="childrenVisible" top="5vh" v-if="refresh" :close-on-click-modal="false" v-el-drag-dialog width="80%">
      <div class="reservation-children-index-content">
        <div class="reservation-children-index-content-step">
          <div class="reservation-children-index-content-step-item" v-for="(item, index) in stepList" :key="index" :class="{ default: activeIndex === index, active: activeIndex > index }">
            <div class="step-number">{{ index + 1 }}</div>
            <div class="step-tip">{{ item.stepName }}</div>
            <div class="step-line" v-if="index !== stepList.length - 1"></div>
          </div>
        </div>
        <div class="reservation-children-index-content-contentner">
          <children-import-index ref="childrenImport" v-show="activeIndex === 0" @nextStep="nextStep"></children-import-index>
          <children-plan-index ref="childrenPlan" v-show="activeIndex === 1" :asignList="asignList" @preStep="preStep" @submit="submit"></children-plan-index>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import ChildrenImportIndex from './layout/import/Index.vue'
import ChildrenPlanIndex from './layout/plan/Index.vue'
import CommonJs from '@/views/medical/js/common.js'
import { CodeEnum } from '@/assets/js/enum.js'
import ToolsA from './js/tool'
import * as _ from 'lodash'
export default {
  name: 'ReservationChildrenIndex',
  data() {
    return {
      api: this.$store.state.api,
      stepList: [{ stepName: '人员导入' }, { stepName: '套餐选择' }, { stepName: '登记完成' }],
      activeIndex: 0,
      asignList: [],
      bhkList: [],
      childrenVisible: false,
      refresh: false,
      ifPortfolio: 2 // 项目组合 1：在岗状态-危害因素2：套餐匹配
    }
  },
  components: { ChildrenImportIndex, ChildrenPlanIndex },
  created() {
    // 主动监测企业缓存
    this.$msSystem.get(this.api + '/npe/getCrptList-1', { ifActive: true, enableFlag: 1 }, true, true, async data => {
      if (data.type !== '00') return
      await this.$msJsStore.addJsStore([{ key: 'CURRENCY_' + this.$msSm.md5(CodeEnum.ACTIVE_CRPT_LIST.KEY), value: JSON.stringify(data.crptList || []) }])
    })
    // 获取等价项目组合列表（缓存）
    CommonJs.equBhkitmcombiList(this)
  },
  mounted() {
    ToolsA.setThat(this)
  },
  methods: {
    // 打开弹框
    setShow() {
      this.childrenVisible = true
      this.refresh = true
      this.activeIndex = 0
      this.$refs.childrenImport && this.$refs.childrenImport.setClear()
    },
    // 下一步
    nextStep(flag, ifPortfolio) {
      this.activeIndex++
      this.getAsignList()
      // 设置编辑状态
      this.$nextTick(() => {
        this.$refs.childrenPlan && this.$refs.childrenPlan.setEditFlag(flag, ifPortfolio)
      })
    },
    preStep() {
      if (this.activeIndex === 0) {
        return
      }
      this.$refs.childrenImport && this.$refs.childrenImport.setEditFlag(false)
      this.activeIndex--
    },
    submit(dataList, ifPortfolio) {
      this.ifPortfolio = ifPortfolio
      const batchList = this.$refs.childrenImport.getImportInfoList()
      const msForm = this.$refs.childrenImport.getFormInfo()
      const submitList = ToolsA.handlerSubmitData(this, dataList, batchList, msForm)
      const bhkcombiList = [],
        bhkchgList = []
      submitList.map(e => {
        bhkcombiList.push(...e.bhkcombiList)
        bhkchgList.push(...e.bhkchgList)
      })
      if (CommonJs.submitEnableNot(bhkcombiList, bhkchgList)) return this.$msSystem.message(`选择的项目组合中包含停用项目、或停用收费项目，不能添加`, 'error')
      // 跳转到批量导入
      this.childrenVisible = false
      this.refresh = false
      const currentTableList = _.filter(this.$store.state.currentTableList, ['hasError', false])
      _.map(submitList, (m, index) => {
        if (m.labelList == '') {
          m.labelList = []
        }
        _.map(m.workInfoList, b => {
          b.workNum = _.filter(currentTableList[index].verList, ['key', 'workNum'])[0]?.value ?? ''
          b.orgName = _.filter(currentTableList[index].verList, ['key', 'orgName'])[0]?.value ?? ''
        })
      })
      this.$emit('batchImportFile', { submitList: JSON.stringify(submitList) })
    },
    // 从子组件获取人群分类列表
    getAsignList() {
      this.asignList = this.$refs.childrenImport.getAsignList()
    }
  },
  beforeDestroy() {
    // 清空数组
    this.asignList && this.asignList.splice(0, this.asignList.length)
    this.bhkList && this.bhkList.splice(0, this.bhkList.length)
  }
}
</script>

<style lang="less" scoped>
.reservation-children-index {
  &-tip {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 34px;
    padding: 0 12px;
    background: #22548c;
    .title {
      font-size: 14px;
      color: #fff;
    }
  }
  &-content {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-size: 12px;
    &-step {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 50px;
      border-bottom: 1px solid #c6cfde;
      &-item {
        display: flex;
        align-items: center;
        height: 50px;
        &.default {
          .step-number {
            color: #1ca06a;
          }
          .step-tip {
            color: #007f4c;
          }
        }
        &.active {
          .step-number {
            color: #fff;
            background: #1ca06a;
          }
          .step-tip {
            color: #007f4c;
          }
          .step-line {
            background: #1ca06a;
          }
        }
        .step-number {
          width: 28px;
          height: 28px;
          margin-right: 6px;
          font-family: HelveticaNeue, HelveticaNeue-Bold;
          font-size: 15px;
          font-weight: 700;
          line-height: 26px;
          color: #c6d1e0;
          text-align: center;
          border: 1px solid;
          border-radius: 50%;
        }
        .step-tip {
          font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
          font-size: 14px;
          font-weight: 500;
          color: #99adc5;
        }
        .step-line {
          width: 83px;
          height: 2px;
          margin: 0 6px;
          background: #c6d1e0;
          border-radius: 1px;
        }
      }
    }
    &-contentner {
      flex: 1;
      height: 0;
    }
  }
}
</style>
