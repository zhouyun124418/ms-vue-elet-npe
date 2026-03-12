<template>
  <div class="selectcomponents-index">
    <component v-bind:is="template" ref="template" @clickcomponent="clickcomponent"></component>
    <ConfigurationComponents ref="configurationcomponents" @getimagePath="getimagePath"></ConfigurationComponents>
  </div>
</template>

<script>
import ConfigurationComponents from './configurationcomponents.vue'
export default {
  name: 'SelectComponents',
  // 定义属性
  data() {
    return {
      api: this.$store.state.api,
      template: null,
      positionName: null,
      assemblyList: []
    }
  },
  components: {
    ConfigurationComponents
  },
  // 方法集合
  methods: {
    // 加载模版以及组件
    loadTemplate(templateData) {
      this.template = () => import(`@/components/layout/ytj/template/${templateData.tempName}/Index.vue`)
    },
    // 获取图片地址显示对应位置
    getimagePath(imagePath, rid, iconPosition, actionName, type) {
      const index = this.assemblyList.findIndex(item => {
        return item.positionName == this.positionName
      })
      if (index != -1) {
        this.assemblyList[index] = {
          positionName: this.positionName,
          rid,
          iconPosition,
          actionName,
          type
        }
      } else {
        this.assemblyList.push({
          positionName: this.positionName,
          rid,
          iconPosition,
          actionName,
          type
        })
      }
      this.$emit('getassemblyList', this.assemblyList)
      this.$refs.template.setimagePath(imagePath, this.positionName)
    },
    clear() {
      this.assemblyList = []
    },
    // 选择组件
    clickcomponent(positionName) {
      const obj = this.assemblyList.filter(item => item.areaCode == positionName)
      this.positionName = positionName
      this.$refs.configurationcomponents.showChooseComponent(obj[0]?.rid)
    }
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
  activated() {} // 如果页面有keep-alive缓存功能，这个函数会触发
}
</script>

<style lang="less" scoped>
.selectcomponents-index {
  height: 100%;
}
</style>
