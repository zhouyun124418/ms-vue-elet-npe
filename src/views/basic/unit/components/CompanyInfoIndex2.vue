<template>
  <el-dialog custom-class="ms-dialog standard-dialog" title="企业信息维护" width="80%" :visible.sync="dialogVisible" :close-on-click-modal="false" @open="dialogVisibleOpen" @close="dialogVisibleClose" :modal-append-to-body="false" v-el-drag top="5vh">
    <div class="company-info-index">
      <ms-tab-more :contentList="contentList" @eventActive="eventActive" :active="activeIndex"></ms-tab-more>
      <div class="company-info-index-content">
        <basic-info-index ref="basicInfoRef" :ifCrptinfo="ifCrptinfo" :activeIndex="activeIndex" :typeCodeList="typeCodeList" :econList="econList" :userInfoList="userInfoList" :selectRow="selectRow"></basic-info-index>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
      <el-button class="ms-button ms-button-primary-28" type="primary" @click="sure">确认</el-button>
    </span>
  </el-dialog>
</template>

<script>
import BasicInfoIndex from '@/views/basic/unit/components/BasicInfoIndex'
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
    }
  },
  data() {
    return {
      uid: this.$msSystem.uuid(),
      api: this.$store.state.api,
      dialogVisible: false,
      contentList: ['基本信息', '企业简介'],
      activeIndex: 0,
      selectRow: {},
      ifCrptinfo: false
    }
  },
  created() {
    this.$msApiCache.parameterCacheValue(this, 'IF_CRPTINFO_MODIFY_BYSELF', value => {
      this.ifCrptinfo = value == 1 ? true : false
    })
  },
  mounted() {},
  methods: {
    eventActive(index) {
      this.activeIndex = index
    },
    //弹窗打开
    dialogVisibleOpen() {
      this.$nextTick(() => {
        this.$refs.basicInfoRef.init()
      })
    },

    //确定
    sure() {
      const promiseOne = this.$refs.basicInfoRef.submit()
      Promise.all([promiseOne])
        .then(res => {
          this.$msSystem.message('保存成功！', 'success')
          this.dialogVisible = false
          this.$parent.eventCompanySearch()
        })
        .catch(err => {
          if (!err) return
          this.$msSystem.message(err, 'error')
        })
    },
    //弹窗关闭
    dialogVisibleClose() {
      this.$refs.basicInfoRef.reSet()
      this.selectRow = null
      this.$parent.showWindow = false
    }
  }
}
</script>

<style lang="less" scoped>
.company-info-index {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  &-content {
    flex: 1;
    width: 100%;
    height: 0;
  }
}
</style>
