<template>
  <div class="medical-waitprint-index">
    <div class="medical-waitprint-index-box">
      <div v-for="(item, index) in peTypeList" :key="index" class="medical-waitprint-index-box-item" :class="item.className">
        <div class="medical-waitprint-index-box-item-border" :class="item.className">
          <div class="medical-waitprint-index-box-item-border-number">
            <span>{{ item.count }}</span>
            份
          </div>
          <div class="medical-waitprint-index-box-item-border-petype">{{ item.value }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import tools from '@/assets/js/tools.js'

export default {
  name: 'MedicalWaitprintIndex',
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      printDataList: {},
      peTypeList: []
    }
  },
  computed: {
    skin() {
      return this.$store.state.skin
    }
  },
  created() {},
  mounted() {
    tools.peTypeList(this, data => {
      this.peTypeList = data
      this.getPrintcount()
    })
  },
  methods: {
    getPrintcount() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getBhkrptIssueCount-1', {}, true, true, data => {
        if (data.type === '00') {
          this.printDataList = data
          this.peTypeList.forEach(obj => {
            switch (obj.value) {
              case '职业体检':
                this.$set(obj, 'count', data.zy)
                this.$set(obj, 'className', 'border-zhiye')
                break
              case '放射体检':
                this.$set(obj, 'count', data.fs)
                this.$set(obj, 'className', 'border-fangshe')
                break
              case '福利体检':
                this.$set(obj, 'count', data.fl)
                this.$set(obj, 'className', 'border-fuli')
                break
              case '公卫体检':
                this.$set(obj, 'count', data.gw)
                this.$set(obj, 'className', 'border-gongwei')
                break
              case '从业体检':
                this.$set(obj, 'count', data.cy)
                this.$set(obj, 'className', 'border-congye')
                break
              case '招工体检':
                this.$set(obj, 'count', data.zg)
                this.$set(obj, 'className', 'border-zhaogong')
                break
            }
          })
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
