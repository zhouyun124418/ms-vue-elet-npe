<template>
  <!-- 步骤条 -->
  <div class="report-compile-components-index">
    <div class="report-compile-components-box">
      <div v-for="(item, index) in list" class="report-compile-components-card" :class="index + 1 < active ? (index + 2 <= active ? 'on' : '') : index + 1 <= active ? 'default' : ''" :key="index">
        <span class="report-compile-components-inde">{{ index + 1 }}</span>
        <span class="report-compile-components-step-name">{{ item.stepName }}</span>
        <span class="report-compile-components-line" v-if="list.length - 1 != index"></span>
      </div>
    </div>

    <div class="report-compile-components-step">
      <Personelselection ref="personelSelection" v-show="active == 1" :rid="rid" />
      <Reportpreparation ref="reportpreparation" v-show="active == 2" @addActive="addActive" v-on="$listeners" @peType="setPeType" />
      <Attachmentpreview ref="attachmentpreview" v-show="active == 3" :peType="peType" />
    </div>

    <div class="report-compile-components-buttonlist">
      <el-button class="ms-button ms-button-primary-28" type="primary" v-show="active !== 1" @click="submit">提交</el-button>
      <el-button class="ms-button ms-button-secondary-28" type="primary" v-show="active == 2" @click="save">保存</el-button>
      <el-button class="ms-button ms-button-secondary-28" type="primary" v-show="active == 1" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-secondary-28" type="primary" v-show="active !== 1" @click="previous">上一步</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" v-show="active !== 3" @click="next">下一步</el-button>
    </div>
  </div>
</template>

<script>
import Reportpreparation from './reportpreparation/reportpreparation.vue'
import Attachmentpreview from './attachmentpreview/attachmentpreview.vue'
import Personelselection from './personelselection/personelselection.vue'
export default {
  name: 'ReportCompileCpmponentsIndex',
  props: ['sign', 'rid'],
  components: {
    Personelselection,
    Reportpreparation,
    Attachmentpreview
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      active: this.sign ? 2 : 1,
      peType: 3,
      list: [{ stepName: '人员选择' }, { stepName: '报告编制' }, { stepName: '附表预览' }],
      // rid: this.$route.query.rid ? this.$route.query.rid : '',
      flage: false
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  methods: {
    setPeType(data) {
      this.peType = data
    },
    // 上一步
    async previous() {
      if (this.sign) {
        let result = await this.$refs.personelSelection.backStep()
        if (result) {
          this.active--
        }
      } else {
        this.active--
      }
      if (this.active == 1) {
        this.$refs.reportpreparation.resetData()
      }
    },
    cancel() {
      this.$emit('closeDialog')
    },
    submit() {
      if (this.active === 2) {
        this.$refs.reportpreparation.submit(true)
      }
      if (this.active === 3) {
        this.$refs.reportpreparation.submit(true)
      }
      this.$emit('eventSearch')
    },
    save() {
      if (this.active === 2) {
        this.$refs.reportpreparation.submit(false)
      }
    },
    // 下一步
    async next() {
      if (this.active === 1) {
        let result = await this.$refs.personelSelection.nextStep()
        if (result) {
          this.$refs.reportpreparation.setDataList(this.rid)
          this.active++
          this.flage = true
        }
        return
      }
      if (this.active == 2) {
        this.$refs.reportpreparation.submit(false, 'isnext')
      }
    },
    // 报告编制页面点击下一步触发的回调
    addActive() {
      this.flage = true
      this.active++
      this.$nextTick(() => {
        this.$refs.attachmentpreview.setDataList(this.rid)
      })
    },
    // 人员选择保存返回rid
    setRid(id) {
      this.rid = id
    }
  }
}
</script>

<style lang="less" scoped>
.report-compile-components-index {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.report-compile-components-box {
  width: 100%;
  height: 28px;
  display: flex;
  justify-content: center;
  padding: 30px;
  border-bottom: 1px solid rgba(198, 207, 222, 1);
  .report-compile-components-card {
    cursor: pointer;
    display: flex;
    align-items: center;
    font-size: 12px;
    font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
    font-weight: 500;
    text-align: left;
    color: #99adc5;
    line-height: 12px;
    .report-compile-components-inde {
      display: inline-block;
      width: 28px;
      height: 28px;
      text-align: center;
      line-height: 28px;
      border: 1px solid #c6d1e0;
      border-radius: 50%;
      margin-right: 6px;
    }
    .report-compile-components-step-name {
      min-width: 56px;
      margin-right: 6px;
    }
    .report-compile-components-line {
      min-width: 83px;
      height: 2px;
      margin: 0 6px;
      border-radius: 1px;
      background: #c6d1e0;
    }
  }

  .report-compile-components-card.default {
    color: rgba(28, 160, 106, 1);
    .report-compile-components-inde {
      background: #ffffff;
      border: 1px solid rgba(28, 160, 106, 1);
      font-size: 15px;
      font-family: Roboto, Roboto-Bold;
    }
  }
}
.report-compile-components-step {
  flex: 1;
  height: 0;
  position: relative;
}
.report-compile-components-buttonlist {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 48px;
  border-top: 1px solid #c6cfde;
  padding: 0 12px;
  box-sizing: border-box;
}
</style>

<style lang="less"></style>
