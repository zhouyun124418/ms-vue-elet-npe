<template>
  <div class="medical-waitprint-index">
    <div class="medical-waitprint-index-box">
      <div class="medical-waitprint-index-box-item border-zhiye" v-if="physicalList.includes(CodeEnum.PE_PROFESSIONAL.key)">
        <div class="medical-waitprint-index-box-item-border border-zhiye">
          <div class="medical-waitprint-index-box-item-border-number">
            <span>{{ printDataList.zy }}</span>
            份
          </div>
          <div class="medical-waitprint-index-box-item-border-petype">职业体检</div>
        </div>
      </div>
      <div class="medical-waitprint-index-box-item" v-if="physicalList.includes(CodeEnum.PE_RADIATION.key)">
        <div class="medical-waitprint-index-box-item-border border-fangshe">
          <div class="medical-waitprint-index-box-item-border-number">
            <span>{{ printDataList.fs }}</span>
            份
          </div>
          <div class="medical-waitprint-index-box-item-border-petype">放射体检</div>
        </div>
      </div>
      <div class="medical-waitprint-index-box-item" v-if="physicalList.includes(CodeEnum.PE_WELFARE.key)">
        <div class="medical-waitprint-index-box-item-border border-fuli">
          <div class="medical-waitprint-index-box-item-border-number">
            <span>{{ printDataList.fl }}</span>
            份
          </div>
          <div class="medical-waitprint-index-box-item-border-petype">福利体检</div>
        </div>
      </div>
      <div class="medical-waitprint-index-box-item" v-if="physicalList.includes(CodeEnum.PE_PUBLIC.key)">
        <div class="medical-waitprint-index-box-item-border border-gongwei">
          <div class="medical-waitprint-index-box-item-border-number">
            <span>{{ printDataList.gw }}</span>
            份
          </div>
          <div class="medical-waitprint-index-box-item-border-petype">公卫体检</div>
        </div>
      </div>
      <div class="medical-waitprint-index-box-item" v-if="physicalList.includes(CodeEnum.PE_EMPLOYED.key)">
        <div class="medical-waitprint-index-box-item-border border-congye">
          <div class="medical-waitprint-index-box-item-border-number">
            <span>{{ printDataList.cy }}</span>
            份
          </div>
          <div class="medical-waitprint-index-box-item-border-petype">从业体检</div>
        </div>
      </div>
      <div class="medical-waitprint-index-box-item" v-if="physicalList.includes(CodeEnum.PE_HIRE.key)">
        <div class="medical-waitprint-index-box-item-border border-zhaogong">
          <div class="medical-waitprint-index-box-item-border-number">
            <span>{{ printDataList.zg }}</span>
            份
          </div>
          <div class="medical-waitprint-index-box-item-border-petype">招工体检</div>
        </div>
      </div>
      <div v-if="[2, 5].includes(2)" class="medical-waitprint-index-box-item-last"></div>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'MedicalWaitprintIndex',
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
  created() {
    this.getPrintcount()
  },
  mounted() {},
  watch: {
    selectTypeList: {
      handler(list) {
        this.physicalList = list.map(it => it.key)
      },
      deep: true
    }
  },
  methods: {
    getPrintcount() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getElectronicPrintCount-1',
        {},
        true,
        true,
        data => {
          if (data.type === '00') {
            this.printDataList = data
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
          this.$store.commit('ROUTER_LOADING', false)
        },
        error => {
          this.$store.commit('ROUTER_LOADING', false)
        }
      )
    }
  }
}
</script>

<style lang="less" scoped>
.medical-waitprint-index {
  &-box {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    height: 120px;
    padding: 0 12px !important;
    &-item {
      width: 30%;
      height: 54px;
      padding: 8px !important;
      margin-top: 12px;
      background: #fff;
      box-shadow: 0 1px 5px 0 rgba(38, 38, 38, 0.1);
      &-border {
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding: 0 8px !important;
        &-number {
          font-size: 12px;
          line-height: 12px;
          color: #000;
          span {
            font-size: 18px;
            line-height: 18px;
            color: rgba(34, 84, 140, 1);
          }
        }
        &-petype {
          margin-top: 5px;
          font-size: 14px;
          line-height: 14px;
        }
      }
      &-last {
        width: 30%;
        background: transparent;
      }
      .border-zhiye {
        border-left: 2px solid rgba(234, 32, 32, 1) !important;
      }
      .border-fangshe {
        border-left: 2px solid rgba(15, 180, 112, 1) !important;
      }
      .border-gongwei {
        border-left: 2px solid rgba(254, 159, 37, 1) !important;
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
    }

    // &-item + &-item {
    //   margin-left: 12px !important;
    // }
  }
}
</style>

<style lang="less"></style>
