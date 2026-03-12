<template>
  <div class="selectlayout-index">
    <div class="selectlayout-container">
      <div class="selectlayout-container-box" :id="item.rid" v-for="item in homeTempList" :key="item.rid" @click="addBorder(item)">
        <img :src="baseUrl + 'img/homeconfigure/' + item.imagePath" draggable="false" />
        <span style="padding:20px 0px;">{{ item.tempTitle }}</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SelectLayout',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      baseUrl: this.$store.state.baseUrl,
      homeTempList: [],
    }
  },
  // 方法集合
  methods: {
    // 获取首页模版列表
    getHomeTempList() {
      this.$msSystem.get(this.api + '/npe/getHomeTempList-1', null, true, true, this.getHomeTempListSuccess, this.error)
    },
    getHomeTempListSuccess(data) {
      if (data.type === '00') {
        this.homeTempList = data.homeTempList
      } else {
        this.$msSystem.message(`${data.mess}`, 'error')
      }
    },
    // 选中的布局
    addBorder(item) {
      if (this.node) {
        this.node.classList.remove('active')
      }
      this.node = document.getElementById(item.rid)
      this.node.classList.add('active')
      this.$emit('currentLayout', item)
    },
    // 关闭弹窗去除边框
    clear() {
      if (this.node) {
        this.node.classList.remove('active')
        this.node = null
      }
    },
  },
  components: {},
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

<style lang="less" scoped>
.selectlayout-index {
  width: 100%;
  height: 100%;
  .selectlayout-container {
    width: 100%;
    height: 100%;
    padding: 0px 171px;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    &-box {
      width: 28%;
      padding: 0px 22px;
      display: flex;
      flex-direction: column;
      align-items: center;
      background: rgba(255, 255, 255, 1);
      box-shadow: 3px 3px 4px -2px rgba(213, 217, 232, 0.88);
      // border: 1px solid rgba(198, 207, 222, 1);
      border-radius: 5%;
      cursor: pointer;
      img {
        width: 100%;
      }
      span {
        // color: rgba(45, 119, 247, 1);
        font-weight: 400;
      }
    }
    .active {
      border: 2px solid rgba(45, 119, 247, 1);
      box-shadow: 0px 4px 14px -2px rgba(213, 217, 232, 0.66);
      border-radius: 5%;
      span {
        color: rgba(45, 119, 247, 1);
        font-weight: 400;
      }
    }
  }
}
</style>
