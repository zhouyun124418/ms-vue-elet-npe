<template>
  <div class="organization-child-index">
    <!-- 选择功能项 -->
    <action-index ref="actionIndexRef" :layoutActionList="layoutActionList" @back="back" @bc="bc" @qk="qk" @preStep="preStep" @nextStep="nextStep" @eventExit="exit" :layoutList="[2]">
      <template slot="right-left">
        <el-button v-if="activeIndex === 0" class="ms-button ms-button-big-icon-28 action-index-right-btn" style="margin-right:14px;" @click="openName">套餐名称</el-button>
      </template>
    </action-index>
    <!-- 步骤条 -->
    <div class="organization-child-index-step">
      <div class="organization-child-index-step-item" v-for="(item, index) in stepList" :key="index" :class="{ default: activeIndex === index, active: activeIndex > index }">
        <div class="step-number">{{ index + 1 }}</div>
        <div class="step-tip">{{ item.stepName }}</div>
        <div class="step-line" v-if="index !== stepList.length - 1"></div>
      </div>
    </div>
    <div class="organization-child-index-wrap">
      <!-- 选择名单 -->
      <roster ref="rosterRef" v-if="activeIndex === 0" :personRuleList="personRuleList" :nameRule="nameRule" :rawData="rawData" />
      <!-- 套餐制作 -->
      <packages ref="packagesRef" v-else-if="activeIndex === 1" :rawData="rawData" />
      <!-- 信息确认 -->
      <confirmation ref="confirmationRef" v-else-if="activeIndex === 2" :rawData="rawData" />
    </div>
    <!-- 套餐名称规则配置 -->
    <name-dialog ref="nameDialogRef" :fixedRuleList="fixedRuleList" @nameRule="handleNameRules" />
  </div>
</template>

<script>
import NameDialog from './components/NameDialog.vue'
import Roster from './components/Roster.vue'
import Packages from './components/Packages.vue'
import Confirmation from './components/Confirmation.vue'
export default {
  name: 'PackageBatch',
  components: { NameDialog, Roster, Packages, Confirmation },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      layoutActionList: [
        { name: 'back', disabled: false },
        { name: 'bc', disabled: false },
        { name: 'qk', disabled: false },
        { name: 'preStep', disabled: false },
        { name: 'nextStep', disabled: false }
      ],
      stepList: [{ stepName: '选择名单' }, { stepName: '套餐制作' }, { stepName: '信息确认' }],
      activeIndex: -1,
      fixedRuleList: [],
      personRuleList: [],
      nameRule: '',
      rawData: {}
    }
  },
  computed: {},
  watch: {
    'rawData.rid': {
      handler(newValue) {
        const qkObj = this.layoutActionList.find(e => e.name === 'qk')
        if (qkObj) {
          qkObj.disabled = !newValue
        }
      },
      immediate: true
    },
    activeIndex: {
      handler(newValue) {
        switch (newValue) {
          case 0:
            this.layoutActionList.forEach(e => {
              if (e.name === 'preStep') {
                e.disabled = true
              } else if (e.name === 'qk') {
                e.disabled = !this.rawData?.rid
              } else {
                e.disabled = false
              }
            })
            break
          case 1:
            this.layoutActionList.forEach(e => {
              e.disabled = false
            })
            break
          case 2:
            this.layoutActionList.forEach(e => {
              if (e.name === 'nextStep' || e.name === 'bc') {
                e.disabled = true
              } else {
                e.disabled = false
              }
            })
            break
        }
      },
      immediate: true
    }
  },
  created() {},
  mounted() {
    this.getFixedParams()
    this.getRawData()
  },
  methods: {
    // 获取固定参数
    getFixedParams() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/queryBatchParameters-1',
        {},
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
          if (Array.isArray(data.fixedRuleList)) {
            this.fixedRuleList = data.fixedRuleList
          } else {
            this.fixedRuleList = []
          }
          if (Array.isArray(data.personRuleList)) {
            this.personRuleList = data.personRuleList
          } else {
            this.personRuleList = []
          }
        },
        this.error
      )
    },
    // 获取数据
    getRawData(index) {
      this.$store.commit('ROUTER_LOADING', true)
      if (index === 0 || index === 2) {
        this.$msSystem.get(
          this.api + '/npe/getBhkschBatchOperator-1',
          {
            rid: this.rawData.rid,
            progress: index + 1
          },
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            this.rawData = data.bhkschBatch
            this.activeIndex = index
            if (this.activeIndex == 0) {
              this.nameRule = data.bhkschBatch?.nameRule ?? ''
            }
          },
          this.error
        )
      } else {
        this.$msSystem.get(
          this.api + '/npe/getBhkschBatchOperator-1',
          {},
          true,
          true,
          data => {
            this.$store.commit('ROUTER_LOADING', false)
            if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
            this.rawData = data.bhkschBatch
            const progress = data.bhkschBatch?.progress ?? 1
            this.activeIndex = index ?? progress - 1
            if (this.activeIndex == 0) {
              this.nameRule = data.bhkschBatch?.nameRule ?? ''
            }
          },
          this.error
        )
      }
    },
    // 返回
    back() {
      if (this.activeIndex === 0 || this.activeIndex === 2) {
        this.exit()
      } else if (this.activeIndex === 1) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('确认是否保存当前制单信息？', '提示', {
            customClass: 'ms-message-box',
            iconClass: 'iconfont icon_td-Reconfirm-F',
            confirmButtonClass: 'ms-button ms-button-primary-28',
            cancelButtonClass: 'ms-button ms-button-secondary-28',
            confirmButtonText: '确认',
            showCancelButton: true,
            cancelButtonText: '取消',
            closeOnClickModal: false,
            type: 'warning'
          })
          .then(() => {
            this.$refs.packagesRef.save().then(() => {
              this.exit()
            })
          })
          .catch(() => {
            this.exit()
          })
      }
    },
    // 保存
    bc() {
      switch (this.activeIndex) {
        case 0:
          this.$refs.rosterRef?.save().then(() => {
            this.getRawData()
          })
          break
        case 1:
          this.$refs.packagesRef?.save()
          break
        default:
          break
      }
    },
    // 清空当前制单信息
    qk() {
      if (!this.rawData?.rid) return this.$msSystem.message('已是最新制单！', 'error')
      this.$msSystem
        .windowTop()
        .vm.$confirm('确认是否清空当前制单信息？', '提示', {
          customClass: 'ms-message-box',
          iconClass: 'iconfont icon_td-Reconfirm-F',
          confirmButtonClass: 'ms-button ms-button-primary-28',
          cancelButtonClass: 'ms-button ms-button-secondary-28',
          confirmButtonText: '确认',
          showCancelButton: true,
          cancelButtonText: '取消',
          closeOnClickModal: false,
          type: 'warning'
        })
        .then(() => {
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/updateBatchStatusList-1',
            { rid: this.rawData.rid, ifDelete: true },
            true,
            true,
            data => {
              this.$store.commit('ROUTER_LOADING', false)
              if (data.type !== '00') return this.$msSystem.message(data.mess, 'error')
              this.$msSystem.message('清空成功！', 'success')
              this.activeIndex = -1
              this.$nextTick(() => {
                this.getRawData()
              })
            },
            this.error
          )
        })
        .catch(() => {})
    },
    // 上一步
    preStep() {
      if (this.activeIndex === 1) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('确认是否保存当前制单信息？', '提示', {
            customClass: 'ms-message-box',
            iconClass: 'iconfont icon_td-Reconfirm-F',
            confirmButtonClass: 'ms-button ms-button-primary-28',
            cancelButtonClass: 'ms-button ms-button-secondary-28',
            confirmButtonText: '确认',
            showCancelButton: true,
            cancelButtonText: '取消',
            closeOnClickModal: false,
            type: 'warning'
          })
          .then(() => {
            this.$refs.packagesRef.save().then(() => {
              this.getRawData(this.activeIndex - 1)
            })
          })
          .catch(() => {
            this.getRawData(this.activeIndex - 1)
          })
      } else if (this.activeIndex === 2) {
        this.getRawData(this.activeIndex - 1)
      }
    },
    // 下一步
    nextStep() {
      switch (this.activeIndex) {
        case 0:
          this.$refs.rosterRef?.submit()?.then(() => {
            this.getRawData()
          })
          break
        case 1:
          this.$refs.packagesRef?.submit()?.then(() => {
            this.getRawData(2)
          })
          break
        default:
          break
      }
    },
    // 打开套餐名称规则配置
    openName() {
      this.$refs.nameDialogRef.openDialog(this.nameRule)
    },
    // 提交套餐名称规则配置
    handleNameRules(nameRule) {
      this.nameRule = nameRule
    },
    // 退出当前模块，返回之前页面
    exit() {
      this.$router.replace({ name: 'PackageIndex', params: { fresh: true } })
    },
    error() {
      this.$msSystem.message(`网络连接失败`, 'error')
      this.$store.commit('ROUTER_LOADING', false)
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
    content: url('~@/assets/images/basic/add.svg');
  }
  &-button-down {
    display: inline-block;
    width: 12px;
    height: 6px;
    margin-left: 4px;
    content: url('~@/assets/images/inspection/down.svg');
  }
}
</style>
<style lang="less"></style>
