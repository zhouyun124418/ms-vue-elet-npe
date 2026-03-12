<template>
  <el-dialog :ref="`msHandleModel_${uid}`" custom-class="ms-dialog standard-dialog" title="委托协议信息" width="90%" :visible.sync="dialogVisible" :close-on-click-modal="false" @open="dialogVisibleOpen" @close="dialogVisibleClose" :modal-append-to-body="true" v-el-drag-dialog top="5vh">
    <div class="company-info-index">
      <div><ms-subtitle title="基本信息"></ms-subtitle></div>
      <div class="company-info-index-content">
        <basic-info-index :ifEntagree="ifEntagree" ref="basicInfoRef" @ready="submit" v-show="activeIndex === 0" :typeCodeList="typeCodeList" :econList="econList" :userInfoList="userInfoList" :selectRow="selectRow"></basic-info-index>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import BasicInfoIndex from '@/views/layout/trust/components/BasicInfoIndex'
import Tool from '@/views/layout/trust/js/tool.js'
export default {
  name: 'CompanyInfoIndex',
  components: {
    BasicInfoIndex
  },
  props: {
    typeCodeList: {
      type: Array,
      default: () => []
    },
    econList: {
      type: Array,
      default: () => []
    },
    userInfoList: {
      type: Array,
      default: () => []
    },
    ifEntagree: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      uid: this.$msSystem.uuid(),
      api: this.$store.state.api,
      dialogVisible: false,
      contentList: ['基本信息'],
      activeIndex: 0,
      selectRow: {}
    }
  },
  mounted() {},
  methods: {
    eventActive(index) {
      this.activeIndex = index
    },
    eventSearch() {
      this.$emit('update')
    },
    //弹窗打开
    dialogVisibleOpen() {
      this.$nextTick(() => {
        this.$refs.basicInfoRef.init()
      })
    },

    //确定
    sure() {
      const hasFjPath = this.$refs.basicInfoRef.valxyFjPath()
      if (!hasFjPath && !this.ifEntagree) {
        return this.$msSystem.message('请上传附件协议', 'warning')
      }
      this.$refs.basicInfoRef.$refs.msForm.validate(v => {
        if (v) {
          this.$refs.basicInfoRef.submitfile()
        }
      })
    },
    submit() {
      Tool.addOrModifyCrptentagreeup(
        {
          ...this.$refs.basicInfoRef.msForm,
          fkByCrptconinfoId: {
            ...this.$refs.basicInfoRef.msForm.fkByCrptconinfoId,
            rid: this.$refs.basicInfoRef.jhrid,
            fkByCrptentagreeId: {
              rid: this.$refs.basicInfoRef.jhid
            }
          }
        },
        this
      )
    },
    //弹窗关闭
    dialogVisibleClose() {
      this.selectRow = null
      this.$parent.showWindow = false
    }
  }
}
</script>
<style scoped>
.dialog-footer {
  margin-top: 30px !important;
}
</style>

<style lang="less" scoped>
.company-info-index {
  overflow-x: hidden !important;
}
.company-info-index {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-content {
    flex: 1;
    height: 0;
    width: 100%;
  }
}
</style>
