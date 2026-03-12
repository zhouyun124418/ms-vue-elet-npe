<template>
  <ms-scrollbar-y style="height:100%;width: 100%">
    <div class="template-simplicity" :style="ishome ? 'background: rgba(245, 250, 252, 1);' : 'background: white;'">
      <div class="template-simplicity-div template-simplicity-div-1">
        <template-item ref="templatePosition1" positionName="templatePosition1" v-on="$listeners" :ishome="ishome" :istransverse="true"></template-item>
      </div>
      <div class="template-simplicity-div template-simplicity-div-2">
        <template-item ref="templatePosition2" positionName="templatePosition2" v-on="$listeners" :ishome="ishome"></template-item>
      </div>
      <div class="template-simplicity-div template-simplicity-div-3">
        <template-item ref="templatePosition3" positionName="templatePosition3" v-on="$listeners" :ishome="ishome"></template-item>
      </div>
    </div>
  </ms-scrollbar-y>
</template>

<script>
import TemplateItem from '@/components/layout/home/templateitem/Index.vue'

export default {
  name: 'TemplatePerpendicular',
  components: { TemplateItem },
  data() {
    return {
      ishome: false,
    }
  },
  methods: {
    initWidget(widgetList, ishome) {
      this.ishome = ishome
      widgetList.forEach(widget => {
        var item = this.$refs[widget.positionName]
        if (item) {
          item.loadWidget(widget.widgetName)
        }
      })
    },
    setimagePath(imagePath, positionName) {
      this.$refs[positionName]?.setimagePath(imagePath)
    },
  },
}
</script>

<style lang="less" scoped>
/deep/.el-scrollbar__view {
  height: 100% !important;
}
.template-simplicity {
  width: 100%;
  height: 100%;
  display: flex;
  padding: 20px 40px 0 40px;
  // background: rgba(245, 250, 252, 1);
  flex-wrap: wrap;
  align-content: flex-start;
  overflow-y: auto;
  .template-simplicity-div {
    &-1 {
      width: 100%;
      height: 28px;
      margin-bottom: 10px;
    }

    &-2 {
      width: 100%;
      height: 152px;
      margin-bottom: 10px;
    }

    &-3 {
      width: 100%;
      height: calc(100% - 210px);
      margin-bottom: 10px;
    }
  }
}
</style>
