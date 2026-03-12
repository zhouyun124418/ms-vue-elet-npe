<template>
  <div class="preview-dialog">
    <el-dialog custom-class="ms-dialog" title="预览" width="80%" :visible.sync="dialogVisible" :close-on-click-modal="false">
      <div class="preview-dialog-box">
        <PdfPrintIndex ref="setPrintList" @eventPrintAllComplete="eventPrintAllComplete" />
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'PreviewDialog',
  components: {},
  data() {
    return {
      dialogVisible: false,
    }
  },
  methods: {
    eventPrintAllComplete() {},
  },
}
</script>

<style lang="less" scoped>
.preview-dialog-box {
  height: 600px;
  position: relative;
}
</style>
