<template>
  <ms-scrollbar-y style="width: 100%;height:100%">
    <div class="template-vertical" :style="ishome ? 'background: rgba(245, 250, 252, 1);' : 'background: white;'">
      <div :class="['template-vertical-div', 'template-vertical-div-1', ishome ? 'height-2' : 'height-1']">
        <template-item ref="templatePosition1" positionName="templatePosition1" v-on="$listeners" :ishome="ishome" :istransverse="true"></template-item>
      </div>
      <div :class="['template-vertical-div', 'template-vertical-div-2', ishome ? 'height-2' : 'height-1']">
        <template-item ref="templatePosition2" positionName="templatePosition2" v-on="$listeners" :ishome="ishome"></template-item>
      </div>
      <div :class="['template-vertical-div', 'template-vertical-div-3', ishome ? 'height-2' : 'height-1']">
        <template-item ref="templatePosition3" positionName="templatePosition3" v-on="$listeners" :ishome="ishome"></template-item>
      </div>
      <div :class="['template-vertical-div', 'template-vertical-div-4', ishome ? 'height-2' : 'height-1']">
        <template-item ref="templatePosition4" positionName="templatePosition4" v-on="$listeners" :ishome="ishome"></template-item>
      </div>
      <div :class="['template-vertical-div', 'template-vertical-div-5', ishome ? 'height-2' : 'height-1']">
        <template-item ref="templatePosition5" positionName="templatePosition5" v-on="$listeners" :ishome="ishome"></template-item>
      </div>
      <div :class="['template-vertical-div', 'template-vertical-div-6', ishome ? 'height-2' : 'height-1']">
        <template-item ref="templatePosition6" positionName="templatePosition6" v-on="$listeners" :ishome="ishome"></template-item>
      </div>
      <div :class="['template-vertical-div', 'template-vertical-div-7', ishome ? 'height-2' : 'height-1']">
        <template-item ref="templatePosition7" positionName="templatePosition7" v-on="$listeners" :ishome="ishome"></template-item>
      </div>
    </div>
  </ms-scrollbar-y>
</template>

<script>
import TemplateItem from '@/components/layout/home/templateitem/Index.vue'

export default {
  name: 'TemplateVertical',
  components: { TemplateItem },
  data() {
    return {
      ishome: false
    }
  },
  methods: {
    initWidget(widgetList, ishome) {
      this.ishome = ishome
      widgetList.forEach(widget => {
        const item = this.$refs[widget.positionName]
        if (item) {
          item.loadWidget(widget.widgetName)
        }
      })
    },
    setimagePath(imagePath, positionName) {
      this.$refs[positionName]?.setimagePath(imagePath)
    }
  }
}
</script>

<style lang="less" scoped>
.template-vertical {
  display: flex;
  // background: rgba(245, 250, 252, 1);
  flex-wrap: wrap;
  align-content: flex-start;
  width: 100%;
  height: 100%;
  padding: 20px 40px 0;
  overflow-y: auto;
  .template-vertical-div {
    &-1 {
      width: 100%;
      margin-bottom: 10px;
      &.height-1 {
        height: 28px;
      }
      &.height-2 {
        min-height: 28px;
      }
    }
    &-2 {
      width: 100%;
      margin-bottom: 10px;
      &.height-1 {
        height: 142px;
      }
      &.height-2 {
        min-height: 142px;
      }
    }
    &-3 {
      width: 100%;
      margin-bottom: 10px;
      &.height-1 {
        height: 152px;
      }
      &.height-2 {
        min-height: 152px;
      }
    }
    &-4 {
      width: calc(39% - 10px);
      margin-right: 10px;
      margin-bottom: 10px;
      &.height-1 {
        height: 270px;
      }
      &.height-2 {
        min-height: 270px;
      }
    }
    &-5 {
      width: 61%;
      margin-bottom: 10px;
      &.height-1 {
        height: 270px;
      }
      &.height-2 {
        min-height: 270px;
      }
    }
    &-6 {
      width: calc(39% - 10px);
      margin-right: 10px;
      margin-bottom: 10px;
      &.height-1 {
        height: 270px;
      }
      &.height-2 {
        min-height: 270px;
      }
    }
    &-7 {
      width: 61%;
      margin-bottom: 10px;
      &.height-1 {
        height: 270px;
      }
      &.height-2 {
        min-height: 270px;
      }
    }
  }
}
</style>
