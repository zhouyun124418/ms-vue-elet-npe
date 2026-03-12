<template>
  <div class="notice-announcement-index">
    <!-- <span class="notice-announcement-index-title">最新公告</span> -->
    <img class="notice-announcement-index-title" src="@/assets/images/home/latest_announcement.svg" draggable="false" />
    <div class="notice-announcement-index-content">
      <img class="notice-announcement-index-content-img" src="@/assets/images/home/horn.svg" draggable="false" />
      <div class="notice-announcement-index-content-title">
        <el-carousel height="24px" direction="vertical" @change="change" :autoplay="true" indicator-position="none">
          <el-carousel-item v-for="(item, index) in informationList" :key="index">
            <span class="medium">{{ item.infoTitle }}</span>
          </el-carousel-item>
        </el-carousel>
      </div>
      <!-- <span class="notice-announcement-index-content-detail" @click="detail">
        查看详情
        <i class="iconfont icon_fr-DoubleRight-L"></i>
      </span> -->
    </div>
  </div>
</template>

<script>
export default {
  name: 'NoticeAnnouncement',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      informationList: [],
      index: 0,
    }
  },
  // 方法集合
  methods: {
    // 获取最新的N条消息列表
    getNewNInformationList() {
      let params = {
        infoType: 1,
        messageSize: 5,
      }
      this.$msSystem.get(this.api + '/systematic/getNewNInformationList-1', params, true, true, this.getNewNInformationListSuccess, this.onError)
    },
    getNewNInformationListSuccess(data) {
      if (data.type === '00') {
        this.informationList = data.informationList
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    change(index) {
      this.index = index
    },
    detail() {},
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    this.getNewNInformationList()
  },
}
</script>

<style lang="less" scoped>
.notice-announcement-index {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  &-title {
    font-size: 22px;
    font-weight: 400;
    color: rgba(23, 93, 173, 1);
    padding-right: 8px;
  }
  &-content {
    flex: 1;
    height: 100%;
    background: rgba(248, 252, 255, 1);
    box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4);
    border-radius: 14px;
    display: flex;
    align-items: center;
    &-img {
      padding-left: 18px;
      padding-right: 4px;
    }
    &-title {
      flex: 1;
      .medium {
        font-size: 12px;
        font-weight: 400;
        line-height: 26px;
        color: rgba(61, 61, 61, 1);
      }
    }
    &-detail {
      font-size: 12px;
      font-weight: 400;
      color: rgba(23, 93, 173, 1);
      cursor: pointer;
      padding-right: 21px;
    }
  }
}
</style>
