<template>
  <el-dialog custom-class="ms-dialog" title="收费项目变更确认" width="450px" :visible.sync="checkVisible" :close-on-click-modal="false" append-to-body @closed="checkVisible = false" top="5vh" v-el-drag>
    <el-form class="ms-form" style="padding-top: 12px !important" key="msForm" ref="msForm" :model="msForm" label-position="right" @submit.native.prevent>
      <el-form-item class="el-form-item--focus" label-width="90px" label="应收金额：">
        <span class="check-charge-index-item">{{ msForm.amouMoney }}</span>
        <!-- <el-input class="ms-input" style="width: 275px !important" v-model="msForm.amount" clearable readonly></el-input> -->
      </el-form-item>
      <br />
      <el-form-item class="el-form-item--focus" label-width="90px" label="增项金额：">
        <span class="check-charge-index-item">{{ msForm.addMoney }}</span>
        <!-- <el-input class="ms-input" style="width: 100px !important" v-model="msForm.amount" clearable readonly></el-input> -->
      </el-form-item>
      <el-form-item class="el-form-item--focus" label-width="90px" label="减项金额：">
        <span class="check-charge-index-item" style="color: red;">{{ msForm.minusMoney }}</span>
        <!-- <el-input class="ms-input" style="width: 100px !important;" v-model="msForm.amount" clearable readonly></el-input> -->
      </el-form-item>
      <br />
      <el-form-item class="el-form-item--focus" label-width="90px" label="应收合计：">
        <span class="check-charge-index-item">{{ msForm.totalMoney }}</span>
        <!-- <el-input class="ms-input" style="width: 275px !important" v-model="msForm.amount" clearable readonly></el-input> -->
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">费用不变</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="chargeConfirm">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'CheckChargeIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      checkVisible: false,
      msForm: {
        amouMoney: 0,
        addMoney: 0,
        minusMoney: 0,
        totalMoney: 0
      }
    }
  },
  watch: {},
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 打开
    setShow(originalList, allSeclectList) {
      this.checkVisible = true
      if (this.routerLoading) return
      this.$store.commit('ROUTER_LOADING', true)
      const chgitmList = this.$store.state.Register.registerChgitm.duplicateList
      const data = {
        newBhkcombiList: allSeclectList.map(e => {
          return {
            bhkitmcombiId: e.rid,
            bhkschId: e.bhkschRid || ''
          }
        }),
        oldBhkcombiList: originalList.map(e => {
          return {
            bhkitmcombiId: e.rid,
            bhkschId: e.bhkschRid || ''
          }
        }),
        chgitmList: chgitmList.map(e => {
          return {
            agreeAmount: e.agreeAmount,
            cnum: e.cnum,
            chgitmId: e.rid
          }
        })
      }
      this.$msSystem.postJson(this.api + '/npe/calculateBhkchgitm-1', data, true, true, this.getAmounSuccess, this.error)
    },
    // 获取项目组合收费项目增加减少金额项目
    getAmounSuccess(data) {
      this.$store.commit('ROUTER_LOADING', false)
      if (data.type !== '00') return this.$msSystem.message(`${data.mess}`, 'error')
      // 处理数据
      this.msForm.amouMoney = data.amouMoney || 0
      this.msForm.addMoney = data.addMoney || 0
      this.msForm.minusMoney = data.minusMoney || 0
      this.msForm.totalMoney = data.totalMoney || 0
    },
    // 确认
    chargeConfirm() {
      this.$emit('confirm')
      this.checkVisible = false
    },
    // 取消 费用不变
    cancel() {
      this.$emit('cancel')
      this.checkVisible = false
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
.check-charge-index-item {
  display: inline-block;
  width: 100px;
  color: #409eff;
}
</style>

<style lang="less"></style>
