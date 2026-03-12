<template>
  <div class="upload-statistics-index">
    <ms-headline title="上传统计" class="ms-headline"></ms-headline>
    <div class="notice-waitprint-index-box">
      <div class="notice-waitprint-index-box-item">
        <div class="notice-waitprint-index-box-item-petype border-zhiye">上传失败</div>
        <div class="notice-waitprint-index-box-item-noticetype">
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ uploadstatisticslist.failCount }}</span>
              条
            </div>
          </div>
        </div>
      </div>
      <div class="notice-waitprint-index-box-item" style="margin-top: 12px">
        <div class="notice-waitprint-index-box-item-petype border-fangshe">上传成功</div>
        <div class="notice-waitprint-index-box-item-noticetype">
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ uploadstatisticslist.successCount }}</span>
              条
            </div>
          </div>
        </div>
      </div>
      <div class="notice-waitprint-index-box-item" style="margin-top: 12px" v-if="ifReview">
        <div class="notice-waitprint-index-box-item-petype border-congye">等待上传</div>
        <div class="notice-waitprint-index-box-item-noticetype">
          <div class="notice-waitprint-index-box-item-noticetype-item">
            <div class="notice-waitprint-index-box-item-noticetype-item-number">
              <span>{{ uploadstatisticslist.noneProcessedCount }}</span>
              条
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'MedicalWaitprintIndex',
  props: [],
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      uploadstatisticslist: {},
      physicalList: [],
      CodeEnum: CodeEnum,
      ifReview: false
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  created() {},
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
    // 设置待上传是否显示
    setUploadReview(flag) {
      this.ifReview = flag
    },
    getPrintcount(params) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/queryUploadCensusData-1',
        { ...params },
        true,
        true,
        data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            this.uploadstatisticslist = data
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        err => {
          this.$store.commit('ROUTER_LOADING', false)
          this.uploadstatisticslist = []
        }
      )
    }
  }
}
</script>

<style lang="less" scoped>
.upload-statistics-index {
  .notice-waitprint-index-box {
    padding: 12px !important;
    &-item {
      display: flex;
      height: 54px;
      padding: 4px !important;
      background: #fff;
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
  }
}
</style>

<style lang="less"></style>
