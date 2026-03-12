<template>
  <div class="notice-waitprint-index">
    <div class="notice-waitprint-index-box">
      <div class="notice-waitprint-index-box-item" v-if="physicalList.includes(CodeEnum.PE_PROFESSIONAL.key)">
        <div class="notice-waitprint-index-box-item-petype border-zhiye">职业体检</div>
        <div class="notice-waitprint-index-box-item-noticetype">
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.zyFj }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">复检</div>
          </div>
          <div class="notice-waitprint-index-box-item-noticetype-linestyle"></div>
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.zyJjz }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">禁忌证</div>
          </div>
          <div class="notice-waitprint-index-box-item-noticetype-linestyle"></div>
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.zyYszyb }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">疑似职业病</div>
          </div>
        </div>
      </div>
      <div class="notice-waitprint-index-box-item" v-if="physicalList.includes(CodeEnum.PE_RADIATION.key)">
        <div class="notice-waitprint-index-box-item-petype border-fangshe">放射体检</div>
        <div class="notice-waitprint-index-box-item-noticetype">
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.fsFj }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">复检</div>
          </div>
          <div class="notice-waitprint-index-box-item-noticetype-linestyle"></div>
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.fsBycs }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">不宜从事</div>
          </div>
          <div class="notice-waitprint-index-box-item-noticetype-linestyle"></div>
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.fsZstl }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">暂时脱离</div>
          </div>
        </div>
      </div>
      <div class="notice-waitprint-index-box-item" v-if="physicalList.includes(CodeEnum.PE_EMPLOYED.key)">
        <div class="notice-waitprint-index-box-item-petype border-congye">从业体检</div>
        <div class="notice-waitprint-index-box-item-noticetype">
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.cyFj }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">复检</div>
          </div>
          <div class="notice-waitprint-index-box-item-noticetype-linestyle"></div>
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.cyBhg }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">不合格</div>
          </div>
        </div>
      </div>
      <div class="notice-waitprint-index-box-item" v-if="physicalList.includes(CodeEnum.PE_HIRE.key)">
        <div class="notice-waitprint-index-box-item-petype border-zhaogong">招工体检</div>
        <div class="notice-waitprint-index-box-item-noticetype">
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.zgFj }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">复检</div>
          </div>
          <div class="notice-waitprint-index-box-item-noticetype-linestyle"></div>
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.zgBhg }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">不合格</div>
          </div>
        </div>
      </div>
      <div class="notice-waitprint-index-box-item" v-if="physicalList.includes(CodeEnum.PE_WELFARE.key)">
        <div class="notice-waitprint-index-box-item-petype border-fuli">福利体检</div>
        <div class="notice-waitprint-index-box-item-noticetype">
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ printDataList.flFj }}</span>
              份
            </div>
            <div class="notice-waitprint-index-box-item-noticetype-item-typename">复检</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'NoticeWaitprintIndex',
  props: ['selectTypeList'],
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      printDataList: {},
      physicalList: [],
      CodeEnum: CodeEnum
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  watch: {
    selectTypeList: {
      handler(list) {
        this.physicalList = list.map(it => it.key)
      },
      deep: true
    }
  },
  created() {
    this.getPrintcount()
  },
  mounted() {},
  methods: {
    getPrintcount() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBhkdhxPrintCount-1', {}, true, true, data => {
        if (data.type === '00') {
          this.printDataList = data
        } else if (data.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: data.mess } })
        } else {
          this.$msSystem.message(`${data.mess}`, 'error')
        }
        this.$store.commit('ROUTER_LOADING', false)
      })
    }
  }
}
</script>

<style lang="less" scoped>
.notice-waitprint-index {
  height: 330px !important;
  &-box {
    padding: 12px !important;
    &-item {
      display: flex;
      height: 54px;
      padding: 4px !important;
      background: #fff;
      box-shadow: 0 1px 5px 0 rgba(38, 38, 38, 0.1);
      &-petype {
        width: 48px;
        padding: 0 8px;
        margin-left: 4px;
        font-size: 12px;
        line-height: 24px;
      }
      .border-zhiye {
        border-left: 2px solid rgba(234, 32, 32, 1) !important;
      }
      .border-fangshe {
        border-left: 2px solid rgba(15, 180, 112, 1) !important;
      }
      .border-congye {
        border-left: 2px solid rgba(40, 127, 237, 1) !important;
      }
      .border-zhaogong {
        border-left: 2px solid rgba(121, 72, 234, 1) !important;
      }
      .border-fuli {
        border-left: 2px solid rgba(165, 214, 63, 1) !important;
      }
      &-noticetype {
        display: flex;
        align-items: center;
        width: calc(100% - 48px);
        background: rgba(242, 247, 249, 1);
        box-shadow: inset 1px 1px 4px rgba(235, 235, 235, 0.5), inset -1px -1px 4px rgba(235, 235, 235, 0.5);
        &-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          &-number {
            font-size: 10px;
            line-height: 12px;
            color: #000;
            span {
              font-size: 18px;
              line-height: 16px;
              color: rgba(34, 84, 140, 1);
            }
          }
          &-typename {
            margin-top: 6px;
            font-size: 12px;
            line-height: 14px;
            color: rgba(0, 0, 0, 1);
          }
        }
        &-linestyle {
          width: 1px;
          height: 20px;
          background: rgba(211, 220, 230, 1);
        }
      }
    }
    &-item + &-item {
      margin-top: 12px !important;
    }
  }
}
</style>

<style lang="less"></style>
