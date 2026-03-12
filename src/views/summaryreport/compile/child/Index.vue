<template>
  <div class="organization-child-index">
    <!-- 选择功能项 -->
    <action-index ref="actionIndexRef" :layoutActionList="layoutActionList" @chex="eventModelOut" @bc="save('1')" @tj="submit" @nextStep="nextStep" @preStep="previous" @eventExit="eventModelOut" :layoutList="[2]"></action-index>
    <!-- 步骤条 -->
    <div class="organization-child-index-step">
      <div class="organization-child-index-step-item" v-for="(item, index) in stepList" :key="index" :class="{ default: active === index, active: active > index }">
        <div class="step-number">{{ index + 1 }}</div>
        <div class="step-tip">{{ item.stepName }}</div>
        <div class="step-line" v-if="index !== stepList.length - 1"></div>
      </div>
    </div>
    <div class="organization-child-index-wrap">
      <!-- 人员选择 -->
      <person-select-index-one ref="personelSelection" v-show="active === 0"></person-select-index-one>
      <!-- 报告分析 -->
      <report-analysis-index-one ref="reportpreparation" v-show="active === 1" @addActive="addActive" v-on="$listeners" @peType="setPeType"></report-analysis-index-one>
    </div>
  </div>
</template>

<script>
import PersonSelectIndexOne from '@/views/summaryreport/compile/components/personelselection/personelselection.vue'
import ReportAnalysisIndexOne from '@/views/summaryreport/compile/components/reportpreparation/reportpreparation.vue'
export default {
  name: 'SummaryReportChild',
  components: { PersonSelectIndexOne, ReportAnalysisIndexOne },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      commonActionList: [{ name: 'chex', chineseaname: '返回', ico: require('@/assets/ico/ic_chexiao.png') }],
      layoutActionList: [],
      stepList: [{ stepName: '人员选择' }, { stepName: '报告编制' }],
      sign: this.$route.params.sign,
      active: this.$route.params.sign ? 1 : 0,
      rid: this.$route.params.rid ? this.$route.params.rid : '',
      ifInit: null,
      peType: 3,
      flage: false
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  watch: {
    active: {
      handler(newValue) {
        switch (newValue) {
          case 0:
            this.layoutActionList = this.commonActionList.concat([{ name: 'nextStep' }])
            break
          case 1:
            this.layoutActionList = this.commonActionList.concat([{ name: 'tj' }, { name: 'bc' }, { name: 'preStep' }])

            break
        }
      },
      immediate: true
    }
  },
  created() {},
  mounted() {},
  methods: {
    setPeType(data) {
      this.peType = data
    },
    // 上一步
    async previous() {
      if (this.active == 1) {
        if (this.sign) {
          const result = await this.$refs.personelSelection.backStep()
          if (result) {
            this.active--
          }
        } else {
          this.active--
        }
        return
      }
    },

    submit() {
      if (this.active === 1) {
        this.$refs.reportpreparation.submit(true)
      }
      // this.$emit('eventSearch')
    },
    save() {
      if (this.active === 1) {
        this.$refs.reportpreparation.submit(false)
      }
    },
    // 下一步
    async nextStep() {
      if (this.active === 0) {
        const result = await this.$refs.personelSelection.nextStep()
        if (result) {
          this.active++
          this.flage = true
          this.$nextTick(() => {
            this.$refs.reportpreparation.setDataList(this.rid)
          })
        }
        return
      }
    },
    // 报告编制页面点击下一步触发的回调
    addActive() {
      this.flage = true
      this.active++
      this.$nextTick(() => {
        this.$refs.annexedTableRef.setDataList(this.rid)
      })
    },
    // 人员选择保存返回rid
    setRid(id, ifInit) {
      this.rid = id
      this.ifInit = ifInit
    },
    // 退出当前模块，返回上级列表页
    eventModelOut() {
      this.$router.replace({ name: 'SummaryReport', params: { fresh: true } })
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.organization-child-index {
  height: 100%;
  background-color: #f2f7f9;
  &-step {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 68px;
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
          background: #007f4c;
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
  &-wrap {
    height: calc(100% - 122px);
  }
}
.action-annexed {
  display: flex;
  justify-content: flex-end;
  min-width: 580px;
  height: 28px;
  margin-right: 10px;
  font-size: 12px;
  line-height: 30px;
  text-align: right;
  &-title {
    font-size: 12px;
    color: rgba(20, 40, 93, 1);
  }
  &-des {
    color: rgba(28, 40, 73, 1);
  }
  &-button-add {
    display: inline-block;
    width: 16px;
    height: 16px;
    margin-right: 4px;
    vertical-align: bottom;
    content: url('../../../../assets/images/basic/add.svg');
  }
  &-button-down {
    display: inline-block;
    width: 12px;
    height: 6px;
    margin-left: 4px;
    content: url('../../../../assets/images/inspection/down.svg');
  }
}
</style>
<style lang="less"></style>
