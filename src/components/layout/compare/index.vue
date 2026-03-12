<template>
  <!-- 图片对比 -->
  <div class="compare-index">
    <el-dialog custom-class="ms-dialog standard-dialog" :fullscreen="true" popper-class="compare-index-dialog" :visible.sync="dialogVisible" append-to-body>
      <div class="compare-index-dialog-imglist">
        <div class="compare-index-dialog-imglist-item" v-for="(item, index) in compareImgList" :key="index">
          <img :src="item.url" />
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'CompareIndex',
  data() {
    return {
      dialogVisible: false,
      compareImgList: [],
    }
  },
  mounted() {},
  methods: {
    setData(imgList) {
      this.compareImgList = imgList
      this.dialogVisible = true
    },
  },
}
</script>
<style lang="less" scoped>
/deep/ .ms-dialog {
  background: transparent !important;
  .el-dialog__header {
    background: transparent !important;
    padding: 0 !important;
    .el-dialog__headerbtn {
      font-size: 24px !important;
    }
  }
}
.compare-index-dialog-imglist {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 40px 10px !important;
  box-sizing: border-box;

  &-item {
    width: 48%;
    img {
      width: 100% !important;
      // height: 100% !important;
      object-fit: contain !important;
    }
  }
}
</style>
<style></style>
