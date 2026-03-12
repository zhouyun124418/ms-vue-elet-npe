<template>
  <!-- 主检批量合格进度条弹出框 -->
  <div class="revoke-index">
    <el-dialog custom-class="ms-dialog" title="提示" width="500px" :visible.sync="visible" append-to-body :destroy-on-close="true" :close-on-click-modal="false" :close-on-press-escape="false" v-el-drag>
      <div class="dialog-flex">
        <i class="iconfont icon_td-Reconfirm-F" style="font-size: 46px;"></i>
        <span class="dialog-flex-text">请确认是否保留主检日期？</span>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm(1)">保留</el-button>
        <el-button class="ms-button ms-button-secondary-28" @click="confirm(0)">不保留</el-button>
        <el-button class="ms-button ms-button-secondary-28" @click="cancel">取消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'RevokeIndex',
  components: {},
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      visible: false
    }
  },
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  watch: {},
  methods: {
    setShow() {
      this.visible = true
    },
    cancel() {
      this.visible = false
    },
    // 关闭回调事件
    confirm(type) {
      this.visible = false
      this.$emit('confirm', type)
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.dialog-flex {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  padding: 24px 40px;
  &-text {
    margin-left: 12px;
    font-size: 14px;
  }
}
</style>
