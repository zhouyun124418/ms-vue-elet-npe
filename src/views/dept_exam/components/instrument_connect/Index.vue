<template>
  <!-- 仪器选择组件 -->
  <div class="instrument-connect-index">
    <!-- 仪器 -->
    <div class="instrument-connect" v-show="instList.length > 0">
      <div class="instrument-connect-wrap">
        <div class="instrument-connect-wrap-scroll">
          <div v-for="(inst, index) in instList" :key="inst.instCode" style="display:flex;">
            <inst-index :ref="'instIndex' + inst.instCode" @setCallback="state => setCallback(state, inst)" @resultCallback="resultCallback"></inst-index>
            <div class="instrument-connect-wrap-split" v-if="index !== 0"></div>
            <div class="instrument-connect-wrap-state">
              <span>{{ inst.instName }}：</span>
              <el-switch
                v-model="inst.instState"
                @change="changeInstState(inst)"
                active-value="1"
                inactive-value="0"
                active-color="#13ce66"
                inactive-color="#E4E7ED"
                :class="{
                  'switch-is-actived': inst.instState === '1',
                }"
              ></el-switch>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!--添加仪器弹出框-->
    <el-dialog custom-class="ms-dialog" width="700px" title="添加仪器" :visible.sync="instVisable" :close-on-click-modal="false" top="15vh" :modal-append-to-body="false">
      <div class="common-words-main">
        <el-table ref="multipleTable" class="ms-table" style="width: 100%;" height="300px" row-key="instCode" :data="instrumentList" border stripe>
          <template slot="empty">
            <empty-index v-if="instrumentList.length === 0" style="height: 200px !important;" :type="2"></empty-index>
          </template>
          <el-table-column prop="" width="53" label="选择" align="center" :resizable="false">
            <template slot-scope="scope">
              <el-checkbox v-model="scope.row.checked" @change="changeCheckValue(scope.row)"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column prop="instTypeName" label="仪器类别" header-align="center" width="180" :resizable="false" align="left"></el-table-column>
          <el-table-column prop="instName" label="仪器名称" header-align="center" :resizable="false" align="left"></el-table-column>
        </el-table>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="instVisable = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="changeInstrument">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'

export default {
  name: 'InstrumentConnectIndex',
  props: {},
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      codeEnum: CodeEnum,
      // 科室UUID
      deptUuid: '',
      // 已选择的仪器列表
      instList: [],
      instVisable: false,
      // 所有的仪器列表
      instrumentList: [],
    }
  },
  created() {},
  mounted() {},
  methods: {
    /**
     * 初始化仪器列表
     * type == 1 单科（去除电测听的）
     * type == 2 电测听（只要电测听的）
     */
    initInstrumentList(deptUuid, type) {
      this.deptUuid = deptUuid
      this.$msSystem.get(
        this.api + '/npe/getDeptInstList-1',
        { ifEnable: true },
        true,
        true,
        async data => {
          this.$store.commit('ROUTER_LOADING', false)
          if (data.type === '00') {
            let instTypeList = data.instTypeList || []
            this.instrumentList = []
            instTypeList.forEach(item => {
              if (type === 1 && item.instType !== CodeEnum.INSTRUMENT_ELECTRIC.key) {
                this.instrumentList.push(item)
              } else if (type === 2 && item.instType === CodeEnum.INSTRUMENT_ELECTRIC.key) {
                this.instrumentList.push(item)
              }
            })
            let instList = []
            // 磁盘中读取用户历史选择的仪器
            let instCache = await this.$msJsStore.getJsStore(CodeEnum.DEPT_INSTRUMENT_CACHE.key + deptUuid)
            if (instCache) {
              let instCodeArr = instCache.split(',')
              this.instrumentList.forEach(inst => {
                if (instCodeArr.indexOf(inst.instCode) !== -1) {
                  instList.push(inst)
                  this.$set(inst, 'checked', true)
                } else {
                  this.$set(inst, 'checked', false)
                }
              })
            }
            this.instList = JSON.parse(JSON.stringify(instList))
          } else if (data.type === '99') {
            this.$router.push({ name: 'MsError', params: { mess: data.mess } })
          } else {
            this.$msSystem.message(`${data.mess}`, 'error')
          }
        },
        this.error
      )
    },
    // 仪器开关
    changeInstState(row) {
      if (!row.instCode) {
        this.$msSystem.message(`仪器注册失败`, 'error')
        this.$refs['instIndex' + row.instCode][0].instBeforeDestroy()
        return
      }
      // 仪器开启连接
      if (row.instState === '1') {
        this.$refs['instIndex' + row.instCode][0].setInstCode(row.instCode)
      } else {
        this.$msSystem.message(`已断开仪器连接`, 'success')
        // 仪器关闭，仪器销毁
        this.$refs['instIndex' + row.instCode][0].instBeforeDestroy()
        this.$emit('closeConnect')
      }
    },
    /**
     * 连接状态
     */
    setCallback(state, row) {
      if (state === 1) {
        this.$msSystem.message(`仪器连接成功`, 'success')
      } else {
        this.$msSystem.message(`仪器连接失败`, 'error')
        this.$set(row, 'instState', false)
      }
    },
    /**
     * 特殊仪器的自定义指令
     */
    customSerial() {
      this.instList.forEach(inst => {
        if (inst.instState === '1') {
          this.$refs['instIndex' + inst.instCode][0] && this.$refs['instIndex' + inst.instCode][0].customIndexSerial()
        }
      })
    },
    /**
     * 切换仪器推送值回调
     */
    resultCallback(data) {
      this.$emit('change', data)
    },
    /**
     * 打开仪器选择仪器选择
     */
    openInstSelectDialog() {
      this.instVisable = true
    },
    /**
     * 仪器选择事件
     * 同一类型的仪器只能选一次
     */
    changeCheckValue(row) {
      if (row.checked) {
        this.instrumentList.forEach(inst => {
          if (inst.checked && inst.rid !== row.rid && inst.instType === row.instType) {
            this.$set(inst, 'checked', false)
          }
        })
      }
    },
    /**
     * 确定仪器选择
     */
    async changeInstrument() {
      let instCodes = []
      let instList = []
      this.instrumentList.forEach(inst => {
        if (inst.checked) {
          instCodes.push(inst.instCode)
          instList.push(inst)
        }
      })
      this.instList = JSON.parse(JSON.stringify(instList))
      // 将选中的采集类型存入磁盘
      await this.$msJsStore.addJsStore([{ key: CodeEnum.DEPT_INSTRUMENT_CACHE.key + this.deptUuid, value: instCodes.join(',') }])
      this.instVisable = false
    },
  },
  beforeDestroy() {},
}
</script>

<style lang="less" scoped>
.instrument-connect {
  height: 42px;
  opacity: 1;
  padding: 10px 8px;
  border-radius: 4px;
  background: rgba(244, 248, 250, 1);
  box-shadow: inset 0px -1px 2px 0px rgba(227, 231, 232, 1), inset 0px 1px 2px 0px rgba(220, 225, 227, 1);
  margin-left: 10px;
  margin-top: 6px;
  display: flex;
  position: relative;

  .instrument-connect-wrap {
    &-scroll {
      box-sizing: border-box;
      display: flex;
    }

    &-state {
      position: relative;
      white-space: nowrap;
      font-size: 12px;

      > span:first-child {
        position: relative;
        top: 2px;
      }

      > span:last-child {
        position: absolute;
        font-size: 12px;
        z-index: 9999;
        top: 2px;
        color: white;
      }
    }

    &-split {
      height: 20px;
      width: 2px;
      background: rgba(221, 227, 228, 1);
      margin-right: 10px;
      margin-left: 10px;
    }

    &-data {
      display: flex;

      > img {
        cursor: pointer;
      }
    }
  }

  .instrument-wrap-btn {
    line-height: 23px;
    width: 13px;
    position: relative;
  }

  .instrument-wrap-btn-left {
    margin-right: 5px;
  }

  .instrument-wrap-btn-right {
    margin-left: 5px;
  }

  .instrument-wrap-btn:hover {
    cursor: pointer !important;
    color: #5e8ff0 !important;
    border-radius: 4px;
    background: #ffffff;
  }
}

.el-switch {
  /deep/ .el-switch__core {
    &::before {
      content: '关';
      color: #fff;
      position: absolute;
      // font-size: 14px;
      transform: scale(0.85);
      left: 20px;
    }
  }

  &.switch-is-actived {
    /deep/ .el-switch__core {
      &::before {
        content: '开';
        left: 5px;
        transform: scale(0.85);
      }
    }
  }
}
</style>

<style lang="less"></style>
