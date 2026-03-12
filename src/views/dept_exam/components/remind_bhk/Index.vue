<template>
  <!-- 提醒资料 -->
  <div class="remind-bhk-index">
    <el-dialog custom-class="ms-dialog standard-dialog" title="提醒资料" width="960px" popper-class="remind-bhk-dialog" :visible.sync="dialogVisible" @close="cancel" v-el-drag top="5vh">
      <div class="remind-bhk-box" ref="box">
        <div class="remind-bhk-box-content" v-if="workInfoList.length > 0">
          <div v-for="item in workInfoList" :key="item.rid" class="block-box-wrap">
            <ms-subtitle :title="item.workStateName"></ms-subtitle>
            <div class="block-box" v-if="item.aimpathermaList.length > 0">
              <div class="remind-bhk-box-content-block" v-for="it in item.aimpathermaList" :key="it.stndcod">
                <div class="remind-bhk-box-content-title">
                  <div class="remind-bhk-box-content-title-left">
                    <ms-sign innerBgColor="#e75d55" style="flex-shrink: 0;">疑似职业病</ms-sign>
                    <div class="label" :style="{ marginLeft: '12px', maxWidth: !it.fkByDgnStndId ? '91%' : '60%' }">
                      <div class="text-wrap">
                        <el-tooltip :content="it.aimpathermaName" placement="bottom-end" :disabled="!it.aimpathermaName">
                          <span>{{ it.aimpathermaName }}</span>
                        </el-tooltip>
                      </div>
                    </div>
                    <el-divider direction="vertical" v-if="it.fkByDgnStndId"></el-divider>
                    <div style="flex:1;width:0" v-if="it.fkByDgnStndId">
                      <div class="text-wrap">
                        <el-tooltip :content="'《' + it.fkByDgnStndId.stndcod + it.fkByDgnStndId.stndnam + '》'" placement="bottom-end">
                          <span>
                            {{ '《' + it.fkByDgnStndId.stndcod + it.fkByDgnStndId.stndnam + '》' }}
                          </span>
                        </el-tooltip>
                      </div>
                    </div>
                  </div>
                  <el-button v-if="it.fkByDgnStndId && it.fkByDgnStndId.annexPath" class="ms-button ms-button-operation-32" style="height:24px !important;margin-right:12px;color:rgba(19, 49, 154, 1) !important;border-radius:12px !important" @click="eventShowPdf(it.fkByDgnStndId.annexPath)">
                    查看标准
                  </el-button>
                </div>
                <div class="remind-bhk-box-content-cont">
                  <div class="label" style="flex-shrink: 0;">危害因素：</div>
                  <div class="content">{{ it.allBadrsnName }}</div>
                </div>
              </div>
            </div>
            <div class="block-box" v-if="item.contraindicationList.length > 0">
              <div class="remind-bhk-box-content-block" v-for="it in item.contraindicationList" :key="it.stndcod">
                <div class="remind-bhk-box-content-title">
                  <div class="remind-bhk-box-content-title-left">
                    <ms-sign innerBgColor="#ffaf01" style="flex-shrink: 0;">职业禁忌证</ms-sign>
                    <div class="label" :style="{ marginLeft: '12px', maxWidth: !it.fkByDgnStndId ? '91%' : '60%' }">
                      <div class="text-wrap">
                        <el-tooltip :content="it.contraindicationName" placement="bottom-end" :disabled="!it.contraindicationName">
                          <span>
                            {{ it.contraindicationName }}
                          </span>
                        </el-tooltip>
                      </div>
                    </div>
                    <el-divider direction="vertical" v-if="it.fkByDgnStndId"></el-divider>
                    <div style="flex:1;width:0" v-if="it.fkByDgnStndId">
                      <div class="text-wrap">
                        <el-tooltip :content="'《' + it.fkByDgnStndId.stndcod + it.fkByDgnStndId.stndnam + '》'" placement="bottom-end">
                          <span>
                            {{ '《' + it.fkByDgnStndId.stndcod + it.fkByDgnStndId.stndnam + '》' }}
                          </span>
                        </el-tooltip>
                      </div>
                    </div>
                  </div>
                  <el-button v-if="it.fkByDgnStndId && it.fkByDgnStndId.annexPath" class="ms-button ms-button-operation-32" style="height:24px !important;margin-right:12px;margin-left:12px;color:rgba(19, 49, 154, 1) !important;border-radius:12px !important" @click="eventShowPdf(it.fkByDgnStndId.annexPath)">
                    查看标准
                  </el-button>
                </div>
                <div class="remind-bhk-box-content-cont">
                  <div class="label" style="flex-shrink: 0;">危害因素：</div>
                  <div class="content">{{ it.allBadrsnName }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <empty-index v-else style="height: 100% !important;" :type="2"></empty-index>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">关闭</el-button>
      </span>
    </el-dialog>
    <pdf-printer ref="printerRef" :showleft="false" :showHead="false"></pdf-printer>
  </div>
</template>
<script>
import { CodeEnum } from '@/assets/js/enum.js'
import Tool from '@/assets/js/tools.js'
export default {
  name: 'RemindBhkIndex',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      dialogVisible: false,
      workInfoList: [],
      codeEnum: CodeEnum,
      workStateList: Tool.workStateList
    }
  },
  watch: {},
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    empytIconSvg() {
      return require('@/assets/ico/ic_wushuju.svg')
    }
  },
  methods: {
    // 打开弹框-获取资料详情
    setShow(bhkId) {
      this.dialogVisible = true
      if (bhkId) this.getRemindDataList(bhkId)
    },
    eventShowPdf(file) {
      const printList = {
        reportType: '',
        api: '',
        dataList: [{ filepath: file }]
      }
      const http = new XMLHttpRequest()
      http.open('HEAD', this.file + file, false)
      http.send()
      if (http.status == 404) return this.$msSystem.message(`文件地址不存在`, 'error')
      this.$refs.printerRef.showpreview(printList)
    },
    getRemindDataList(rid) {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/getRemindDataList-1', { rid: rid }, true, true, this.getRemindDataListSuccess, this.error)
    },
    getRemindDataListSuccess(data) {
      if (data.type === '00') {
        this.workInfoList = data.workInfoList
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
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$msSystem.message(`网络连接失败`, 'error')
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.remind-bhk-index {
  .remind-bhk-box {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow-y: auto;
    font-size: 12px;
    &-content {
      display: flex;
      flex: 1;
      flex-direction: column;
      height: 0;
      .label {
        color: rgba(0, 0, 0, 1);
      }
      .content {
        flex: 1;
      }
      &-part {
        display: flex;
        flex-direction: column;
        width: 100%;
        /deep/ .rowbox {
          .row-cont {
            display: flex;
            align-items: center;
            padding: 0 12px 0 28px;
            .row-cont-tip {
              width: 60px;
              font-size: 12px;
              color: #595959;
            }
          }
        }
      }
      .block-box-wrap {
        .block-box + .block-box {
          border-top: 1px solid rgba(226, 231, 238, 1);
        }
      }
      .block-box {
        .remind-bhk-box-content-block + .remind-bhk-box-content-block {
          border-top: 1px solid rgba(226, 231, 238, 1);
        }
      }
      &-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 30px;
        padding-left: 12px;
        border-bottom: 1px solid rgba(226, 231, 238, 1);
        &-left {
          display: flex;
          flex: 1;
          align-items: center;
          width: 0;
        }
      }
      &-cont {
        display: flex;
        min-height: 30px;
        padding-left: 12px;
        line-height: 30px;
      }
    }
  }
  .el-divider {
    margin-top: 3px;
    margin-left: 12px;
  }
  .text-wrap {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>

<style lang="less"></style>
