<template>
  <div v-if="dialogVisible">
    <el-dialog custom-class="ms-dialog" title="问诊结果修改" width="80%" top="5vh" :visible.sync="dialogVisible" :close-on-click-modal="false" @close="closeDialog">
      <ms-scrollbar-y ref="scrollbarRef" style="width: 100%; height: 75vh;">
        <InquiryIndex ref="inquiryindex" @closedialog="dialogVisible = false" @scrollbarRef="scrollbarRef"></InquiryIndex>
      </ms-scrollbar-y>
      <span slot="footer" class="dialog-footer">
        <el-button class="ms-button ms-button-secondary-28" @click="dialogVisible = false">取消</el-button>
        <el-button class="ms-button ms-button-primary-28" @click="submit">提交</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import InquiryIndex from '../../../../../public/inquiry/components/index.vue'

export default {
  name: 'PublicInquiry',
  // 定义属性
  data() {
    return {
      dialogVisible: false,
    }
  },
  // 方法集合
  methods: {
    showDialog(row) {
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.inquiryindex.showRight()
        this.$refs.inquiryindex.deptSearchTableCurrent(row)
      })
    },
    closeDialog() {},
    submit() {
      this.$refs.inquiryindex.submitOrSave(3)
    },
    scrollbarRef() {
      this.$nextTick(() => {
        this.$msSystem.formErrorScrollbarY(this, this.$refs['scrollbarRef'])
      })
    },
  },
  components: {
    InquiryIndex,
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {},
  beforeCreate() {}, // 生命周期 - 创建之前
  beforeMount() {}, // 生命周期 - 挂载之前
  beforeUpdate() {}, // 生命周期 - 更新之前
  updated() {}, // 生命周期 - 更新之后
  beforeDestroy() {}, // 生命周期 - 销毁之前
  destroyed() {}, // 生命周期 - 销毁完成
  activated() {}, // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style scoped></style>
