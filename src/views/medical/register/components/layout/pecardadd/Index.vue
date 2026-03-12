<template>
  <el-dialog custom-class="ms-dialog" title="添加体检卡" width="600px" :visible.sync="visible" :close-on-click-modal="false" v-el-drag top="5vh">
    <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" label-width="auto" label-position="right" :inline="true" :rules="msRules">
      <el-form-item label="体检卡号：" prop="cardNo">
        <el-input class="ms-input" v-model="msForm.cardNo" placeholder="请输入" clearable></el-input>
      </el-form-item>
      <el-form-item label="体检卡密：" prop="cdKey">
        <el-input class="ms-input" v-model="msForm.cdKey" placeholder="请输入" clearable></el-input>
      </el-form-item>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="search">查询</el-button>
    </el-form>
    <template v-if="pecard">
      <div class="pecard">
        <div class="pecard-left">
          <div class="row1">
            <img v-if="pecard.cardType === 1" src="@/assets/ico/ic_pecard1.svg" />
            <img v-else src="@/assets/ico/ic_pecard2.svg" />
            <div class="row1-text">{{ pecard.cardNo }}</div>
            <div class="row1-tip" :class="pecard.cardType === 1 ? 'tip1' : 'tip2'">{{ getLabel(pecard.cardType, cardTypeOptions) }}</div>
          </div>
          <div class="row2" v-if="pecard.cardState === 2 || pecard.remainAmount">
            <span class="row2-label">有效期至：</span>
            <span class="row2-value">{{ $msSystem.formatDate(pecard.validDate, 'YYYY-MM-DD') }}</span>
          </div>
          <div class="row2" v-if="pecard.cardState === 3 && pecard.cardType === 2">
            <span class="row2-label">体检人：</span>
            <span class="row2-value">{{ pecard.personName }}</span>
            <span class="row2-label">体检日期：</span>
            <span class="row2-value">{{ pecard.peDate }}</span>
          </div>
        </div>
        <div class="pecard-split"></div>
        <div class="pecard-right">
          <div class="row3">
            <div class="row3-label">卡面金额</div>
            <div class="row3-value">
              <span class="row3-value-unit">￥</span>
              <span class="row3-value-num">{{ pecard.cardAmount }}</span>
            </div>
          </div>
          <div class="row3" v-if="pecard.cardType === 1">
            <div class="row3-label">余额</div>
            <div class="row3-value orange">
              <span class="row3-value-unit">￥</span>
              <span class="row3-value-num">{{ pecard.remainAmount }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="tip-msg" v-if="pecard && pecard.message">
        <i class="tip-msg-icon el-icon-info"></i>
        <span class="tip-msg-text">{{ pecard.message }}</span>
      </div>
    </template>
    <div class="empty" v-else>
      <div class="empty-img">
        <img src="@/assets/ico/img_nocard.svg" />
      </div>
      <div class="empty-text">未查询到体检卡</div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'PecardAddIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      visible: false,
      msForm: {
        cardNo: '',
        cdKey: ''
      },
      msRules: {
        cardNo: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入体检卡号')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      pecard: null,
      cardTypeOptions: CodeEnum.PECARD_TYPE_LIST
    }
  },
  watch: {},
  computed: {},
  created() {},
  mounted() {},
  methods: {
    // 父组件调用
    setShow() {
      this.visible = true
      this.msForm = {
        cardNo: '',
        cdKey: ''
      }
      this.pecard = null
      this.$nextTick(() => {
        this.$refs.msForm?.clearValidate()
      })
    },
    search() {
      this.$refs.msForm.validate(val => {
        if (val) {
          this.pecard = null
          this.$store.commit('ROUTER_LOADING', true)
          this.$msSystem.postJson(
            this.api + '/npe/getTjExamCardByCardNo-1',
            this.msForm,
            true,
            true,
            res => {
              this.$store.commit('ROUTER_LOADING', false)
              if (res.type !== '00') {
                return this.$msSystem.message(res.mess, 'error')
              }
              this.pecard = res.tjExamCard
            },
            this.error
          )
        }
      })
    },
    // 获取label展示
    getLabel(value, options) {
      let label = ''
      if (value != null && Array.isArray(options)) {
        label = options.find(item => item.value === value)?.label || ''
      }
      return label
    },
    // 确认提交
    confirm() {
      if (!this.pecard || this.pecard.message) return this.$msSystem.message('未检测到正常的体检卡', 'warning')
      this.$emit('addPecard', this.pecard)
      this.visible = false
    },
    // 取消
    cancel() {
      this.visible = false
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.ms-form {
  padding: 10px;
  border-bottom: 1px solid #b7c9df;
}
.pecard {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  margin: 4px;
  background: #fcfcfc;
  border-radius: 4px;
  &-split {
    width: 1px;
    height: 30px;
    margin: 0 30px;
    background-color: #d8d8d8;
  }
  &-left {
    .row1 {
      display: flex;
      align-items: center;
      img {
        width: 20px;
      }
      &-text {
        margin-left: 6px;
        font-size: 12px;
      }
      &-tip {
        padding: 2px 4px;
        margin-left: 10px;
        font-size: 10px;
        color: #fff;
      }
      .tip1 {
        background-color: #2fcfb7;
      }
      .tip2 {
        background-color: #217dea;
      }
    }
    .row2 {
      padding-left: 26px;
      margin-top: 5px;
      &-label {
        font-size: 10px;
        color: #8c939b;
      }
      &-value {
        font-size: 10px;
        color: #333;
      }
      .row2-value + .row2-label {
        margin-left: 15px;
      }
    }
  }
  &-right {
    display: flex;
    .row3 {
      &-label {
        font-size: 10px;
        color: #8c939b;
      }
      &-value {
        margin-top: 8px;
        color: #333;
        &.orange {
          color: #ff6d04;
        }
        &-unit {
          font-size: 10px;
        }
        &-num {
          font-size: 14px;
        }
      }
    }
    .row3 + .row3 {
      margin-left: 20px;
    }
  }
}
.tip-msg {
  padding: 4px 8px;
  margin: 4px;
  font-size: 12px;
  color: #f00;
  background-color: #ffeded;
  &-text {
    margin-left: 5px;
  }
}
.empty {
  margin: 10px;
  &-img {
    width: 200px;
    margin: auto;
    img {
      width: 100%;
      object-fit: contain;
    }
  }
  &-text {
    margin-top: 12px;
    font-size: 12px;
    text-align: center;
  }
}
</style>
