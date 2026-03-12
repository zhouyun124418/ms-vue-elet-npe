<template>
  <el-dialog custom-class="ms-dialog" title="通知公告" :visible.sync="dialogVisible" width="837px" @close="dialogClose" @open="dialogOpen" v-el-drag top="5vh">
    <ms-headline :title="msForm.infoTitle"></ms-headline>
    <div class="detail-content">
      <div v-html="msForm.infoContent"></div>
    </div>
    <div class="file-box" v-if="msForm.informationAnnexList.length > 0">
      附件信息：
      <template v-if="msForm.informationAnnexList.length == 1">
        {{ msForm.informationAnnexList[0].annexName }}
      </template>
      <template v-else>
        {{ `${msForm.informationAnnexList.length}个(${msForm.informationAnnexList[0].annexName}等)` }}
      </template>
      <span style="font-size:12px;color:rgba(42, 130, 228, 1);  cursor: pointer;margin-left:20px" @click="eventDownLoad(msForm.informationAnnexList)">下载</span>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: '',
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      dialogVisible: false,
      msForm: {
        rid: '',
        infoTitle: '',
        infoContent: '',
        informationAnnexList: [],
        userIdList: []
      }
    }
  },
  mounted() {},
  methods: {
    dialogOpen() {},
    dialogClose() {
      this.msForm = {
        rid: '',
        infoTitle: '',
        infoContent: '',
        informationAnnexList: [],
        userIdList: []
      }
    },
    setOpen(info) {
      this.msForm.rid = info.rid
      this.msForm.infoTitle = info.infoTitle
      this.msForm.infoContent = info.infoContent
      this.msForm.informationAnnexList = info.informationAnnexList
      this.msForm.userIdList = info.userIdList
      this.dialogVisible = true
    },
    eventDownLoad(list) {
      for (let index = 0; index < list.length; index++) {
        this.fileDownload(list[index].annexName, this.file + list[index].annexPath)
      }
    },

    fileDownload(name, href) {
      this.$msSystem.downloadUrlFile(name, href)
    }
  }
}
</script>
<style lang="less" scoped>
/deep/ .detail-content {
  height: 568px;
  overflow-y: auto;
  em {
    font-style: italic !important;
  }
}
.file-box {
  // height: 48px;
  border-top: 1px solid rgba(198, 207, 222, 1);
  padding: 0 18px;
  line-height: 48px;
}
</style>
