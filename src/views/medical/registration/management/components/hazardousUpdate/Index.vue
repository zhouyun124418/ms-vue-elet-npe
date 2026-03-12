<template>
  <div class="hazardous-update">
    <el-dialog custom-class="ms-dialog standard-dialog" title="危害因素修改" width="50%" :visible.sync="dialogVisible" :close-on-click-modal="false" top="5vh" @close="closeDialog" @open="openDialog">
      <div class="base-info">
        <el-form class="ms-form queryform" ref="msForm" label-position="right" :model="msForm" :inline="true">
          <el-form-item label="部门" label-width="60px">
            <organ-index ref="organSelect" :innerWidth="160" @eventInputContentChange="organChange" placeholder="请选择部门"></organ-index>
          </el-form-item>
          <el-form-item label="工号" label-width="60px">
            <el-input class="ms-input" v-model="msForm.workNum" placeholder="请输入部门" clearable></el-input>
          </el-form-item>
          <el-form-item label="工种" label-width="60px">
            <work-type-index ref="workType" @eventSimpleCodeChange="simpleCodeChangeWorkType" :innerWidth="160"></work-type-index>
          </el-form-item>
          <br />
          <el-form-item label="危害因素" label-width="60px" class="form-item-t">
            <el-input style="width:100% !important" class="ms-textarea" type="textarea" ref="backReasonRef" v-model="msForm.expoHazards" placeholder="请输入..." maxlength="500" :rows="4" resize="none"></el-input>
          </el-form-item>
        </el-form>
      </div>
      <div class="transfer-list">
        <report-compile-transfer ref="reportCompileTransfer" />
      </div>
      <span slot="footer" class="dialog-footer">
        <div style="display:flex;justify-content: space-between;">
          <div style="display:flex;align-items: center;justify-content: space-between;color:#202937">
            <i class="history-inspe-record-index-content-img" :style="smallFollowIconSvg" />
            修改危害因素后，将撤回主检，需要重新主检
          </div>
          <div>
            <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
            <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
          </div>
        </div>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import ReportCompileTransfer from './ReportCompileTransfer'
import Tool from '@/assets/js/tools.js'

export default {
  name: 'HazardousUpdate',
  components: { ReportCompileTransfer },
  data() {
    return {
      api: this.$store.state.api,
      tool: Tool,
      dialogVisible: false,
      msForm: {
        orgName: '',
        workNum: '',
        workType: '',
        workOther: '',
        badrsnList: [],
        expoHazards: ''
      },
      selectObj: {}
    }
  },
  computed: {
    smallFollowIconSvg() {
      return `background: url(${require('@/assets/images/graphic_result/img_normaldanger.svg')}) center center no-repeat`
    }
  },
  methods: {
    cancel() {},
    sure() {
      const arr = this.$refs.reportCompileTransfer.rightDataList
      if (arr.length === 0) {
        return this.$msSystem.message('至少要保留一条危害因素!', 'warning')
      }

      const params = {
        ...this.msForm,
        badrsnList: arr
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/specialDelBadrsn-1',
        {
          rid: this.selectObj.rid,
          workInfoList: [params]
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(res.mess, 'error')
          this.$msSystem.message(res.mess, 'success')
          this.dialogVisible = false
        }
      )
    },
    closeDialog() {
      Object.assign(this.msForm, this.$options.data.call(this).msForm)
    },
    setShow(row) {
      this.selectObj = { ...row }
      this.getSpecialBadrsnList()
    },

    // 工种
    simpleCodeChangeWorkType() {
      const res = this.$refs.workType && this.$refs.workType.getSimpleCode()
      if (res) {
        this.msForm.workType = res?.codeNo
        this.msForm.workOther = res?.otherValue
      } else {
        this.msForm.workType = ''
        this.msForm.workOther = ''
      }
    },
    organChange() {
      this.msForm.orgName = this.$refs.organSelect.getInput()
    },
    openDialog() {
      this.$nextTick(() => {
        this.$refs.reportCompileTransfer.leftDataList = []
        this.$refs.reportCompileTransfer.rightDataList = []
        this.$refs['organSelect'].setInput('')
        if (this.selectObj.crptId) {
          this.$refs['organSelect'].setCrptId(this.selectObj.crptId)
          if (this.msForm.orgName) {
            this.$nextTick(() => {
              this.$refs['organSelect'].setInput(this.msForm.orgName)
            })
          }
        }
        this.$refs.workType && this.$refs.workType.setEchoCodeNo(this.msForm.workType, this.msForm.workOther)
        if (this.msForm.badrsnList.length > 0) {
          this.msForm.badrsnList.forEach(it => {
            it.workState = this.msForm.workState ? this.getWorkStatus(this.msForm.workState) : ''
            it.mhkadvStr = it.mhkadv ? this.getBasiceTemplate(it.mhkadv) : ''
            this.$set(it, 'checked', false)
          })
          this.$refs.reportCompileTransfer.leftDataList = this.msForm.badrsnList
        }
      })
    },
    getWorkStatus(type) {
      if (!type) return
      return Tool.workStateList.find(item => item.key == type).value
    },
    getBasiceTemplate(type) {
      if (!type) return
      return Tool.basiceConclusionList.find(item => item.key == type).value
    },
    getSpecialBadrsnList() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getSpecialBadrsnList-1',
        {
          rid: this.selectObj.rid
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') return this.$msSystem.message(`${res.mess}`, 'error')
          this.dialogVisible = true
          this.selectObj.crptId = res.workCrptId
          if (res.workInfoList && res.workInfoList.length > 0) {
            this.msForm = { ...res.workInfoList[0] }
          }
        }
      )
    }
  }
}
</script>

<style lang="less" scoped>
.base-info {
  padding-top: 20px;
}
.transfer-list {
  flex: 1;
  height: 0;
}
.history-inspe-record-index-content-img {
  display: inline-block;
  width: 20px;
  height: 20px;
  margin-right: 3px;
  margin-left: 8px;
  vertical-align: middle;
  background-size: 100% 100% !important;
}
.form-item-t {
  display: flex !important;
  width: 100%;
  /deep/ .el-form-item__content {
    flex: 1 !important;
    padding-right: 20px;
    .el-textarea {
      textarea {
        overflow-y: auto !important;
      }
    }
  }
}
</style>
