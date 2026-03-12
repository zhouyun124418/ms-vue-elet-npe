<template>
  <!-- 提醒资料 -->
  <div class="remind-bhk-index">
    <el-dialog custom-class="ms-dialog" title="提醒资料" width="80%" popper-class="remind-bhk-dialog" :visible.sync="dialogVisible" @close="cancel" @open="dialogOpen">
      <div class="remind-bhk-box" ref="box">
        <div class="remind-bhk-box-content">
          <ms-scrollbar-y style="width: 100%; height: 100%">
            <div class="remind-bhk-box-content-part">
              <ms-subtitle :title="`职业禁忌证${contraindicationList.length === 0 ? '(无)' : ''}`" :innerHeight="30"></ms-subtitle>
              <div class="rowbox">
                <el-collapse v-model="activeNamesOne" v-if="contraindicationList.length > 0">
                  <el-collapse-item :title="item.contraindicationName" :name="index" v-for="(item, index) in contraindicationList" :key="index">
                    <div v-if="item.wrkstaList && item.wrkstaList.length > 0">
                      <div class="row-cont" v-for="(it, idx) in item.wrkstaList" :key="idx">
                        <div class="row-cont-tip">{{ it.wrksta }}</div>
                        <div class="row-cont-content">{{ it.badrsnName.replace(/,/g, '、') }}</div>
                      </div>
                    </div>
                  </el-collapse-item>
                </el-collapse>
              </div>
            </div>
            <div class="remind-bhk-box-content-part">
              <ms-subtitle :title="`疑似职业病${aimpathermaList.length === 0 ? '(无)' : ''}`" :innerHeight="30"></ms-subtitle>
              <div class="rowbox">
                <el-collapse v-model="activeNamesTwo" v-if="aimpathermaList.length > 0">
                  <el-collapse-item :title="item.aimpathermaName" :name="index" v-for="(item, index) in aimpathermaList" :key="index">
                    <div v-if="item.wrkstaList && item.wrkstaList.length > 0">
                      <div class="row-cont" v-for="(it, idx) in item.wrkstaList" :key="idx">
                        <div class="row-cont-tip">{{ it.wrksta }}</div>
                        <div class="row-cont-content">{{ it.badrsnName.replace(/,/g, '、') }}</div>
                      </div>
                    </div>
                  </el-collapse-item>
                </el-collapse>
              </div>
            </div>
          </ms-scrollbar-y>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="cancel">关 闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'RemindBhkIndex',
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    bhkId: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      dialogVisible: false,
      contraindicationList: [],
      contraindicationRow: [],
      aimpathermaList: [],
      aimpathermaRow: [],
      activeNamesOne: 0,
      activeNamesTwo: 0,
    }
  },
  watch: {
    visible(newVal, old) {
      if (JSON.stringify(newVal) == JSON.stringify(old)) return
      if (newVal) {
        this.dialogVisible = true
      }
    },
    bhkId(newVal) {
      if (newVal) {
        this.getRemindDataList(newVal)
      }
    },
  },
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    empytIconSvg() {
      return require('@/assets/ico/ic_wushuju.svg')
    },
  },
  methods: {
    getRemindDataList(rid) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getRemindDataList-1', { rid: rid }, true, true, this.getRemindDataListSuccess, this.error)
    },
    getRemindDataListSuccess(data) {
      if (data.type === '00') {
        this.contraindicationList = data.contraindicationList
        this.contraindicationRow.push(this.contraindicationList[0].contraindicationName)
        this.aimpathermaList = data.aimpathermaList
        this.aimpathermaRow.push(this.aimpathermaList[0].aimpathermaName)
      } else if (data.type === '99') {
        this.$router.push({ name: 'MsError', params: { mess: data.mess } })
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
      this.$store.commit('ROUTER_LOADING', false)
    },

    cancel() {
      this.dialogVisible = false
      this.$emit('update:visible', false)
    },
    dialogOpen() {
      this.activeNamesOne = 0
      this.activeNamesTwo = 0
    },
    error() {
      this.$msSystem.message('网络连接失败', 'error')
      this.$store.commit('ROUTER_LOADING', false)
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.remind-bhk-index {
  .remind-bhk-box {
    display: flex;
    flex-direction: column;
    min-height: 50vh !important;
    &-content {
      display: flex;
      flex-direction: column;
      flex: 1;
      height: 0;
      &-part {
        display: flex;
        flex-direction: column;
        width: 100%;
        /deep/ .rowbox {
          border-bottom: 1px solid #c6cfde;
          .row-cont {
            display: flex;
            align-items: center;
            padding: 0 12px 0 28px;
            .row-cont-tip {
              font-size: 12px;
              color: #595959;
              width: 60px;
            }
          }
          .el-collapse-item__header {
            position: relative;
            padding-left: 28px;
            padding-right: 20px;
            height: auto !important;
            min-height: 24px;
            font-weight: 400;
            color: #202937;
            font-size: 12px;
            line-height: 20px;
          }
          .el-collapse-item__content {
            padding: 0;
            font-size: 12px;
            color: #000;
          }
          .el-collapse-item__arrow {
            position: absolute;
            left: 12px;
            &::before {
              content: '' !important;
              font-size: 15px !important;
              color: #9caac2 !important;
            }
          }
          .el-collapse .el-collapse-item:nth-child(2n) {
            .el-collapse-item__header {
              background: #f1fafe;
            }
          }
        }
      }
    }
  }
}
.el-descriptions {
  margin: 5px 0 8px 50px;
  background: red;
}
/deep/.ms-table .el-table__body tr td {
  border-right: unset !important;
}
/deep/.ms-table thead tr th {
  border-right: unset !important;
}
/deep/.el-dialog__footer {
  text-align: center !important;
}
.ms-button-32 {
  font-size: 12px !important;
  height: 32px !important;
  padding: 0 20px !important;
}
</style>

<style lang="less"></style>
