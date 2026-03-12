<template>
  <div class="template-free">
    <div class="template-free-div template-free-div-1">
      <template-item ref="templatePosition1" positionName="templatePosition1" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="template-free-div template-free-div-2">
      <template-item ref="templatePosition2" positionName="templatePosition2" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="template-free-div template-free-div-3">
      <template-item ref="templatePosition3" positionName="templatePosition3" :istransverse="true" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="template-free-div template-free-div-4">
      <template-item ref="templatePosition4" positionName="templatePosition4" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="template-free-div template-free-div-5">
      <template-item ref="templatePosition5" positionName="templatePosition5" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="template-free-div template-free-div-6">
      <template-item ref="templatePosition6" positionName="templatePosition6" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="template-free-div template-free-div-7">
      <template-item ref="templatePosition7" positionName="templatePosition7" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
  </div>
</template>

<script>
import TemplateItem from '@/components/layout/home/templateitem/Index.vue'

export default {
  name: 'TemplateSimple',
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
.template-free {
  width: 100%;
  height: 100%;
  display: flex;
  background: linear-gradient(to top, #eff2fbff 0vh, #eff2fbff 74vh, #518ff7ff 74vh, #518ff7ff 100%);

  .template-free-div {
    position: absolute;

    &-1 {
      top: 20px;
      left: 20px;
      width: calc((100vw - 80px) * 0.2);
      height: calc(26vh - 40px);
    }

    &-2 {
      top: calc(26vh + 20px);
      left: 20px;
      width: calc((100vw - 80px) * 0.2);
      height: calc(74vh - 40px);
    }

    &-3 {
      top: 20px;
      left: calc((100vw - 80px) * 0.2 + 40px);
      width: calc((100vw - 80px) * 0.8 + 20px);
      height: 28px;
    }

    &-4 {
      top: 58px;
      left: calc((100vw - 80px) * 0.2 + 40px);
      width: calc((100vw - 80px) * 0.8 + 20px);
      height: calc((100vh - 138px) * 0.1099);
    }

    &-5 {
      top: calc((100vh - 138px) * 0.1099 + 78px);
      left: calc((100vw - 80px) * 0.2 + 40px);
      width: calc((100vw - 80px) * 0.8 + 20px);
      height: calc((100vh - 138px) * 0.2967);
    }

    &-6 {
      top: calc((100vh - 138px) * 0.4066 + 98px);
      left: calc((100vw - 80px) * 0.2 + 40px);
      width: calc((100vw - 80px) * 0.8 + 20px);
      height: calc((100vh - 138px) * 0.2967);
    }

    &-7 {
      top: calc((100vh - 138px) * 0.7033 + 118px);
      left: calc((100vw - 80px) * 0.2 + 40px);
      width: calc((100vw - 80px) * 0.8 + 20px);
      height: calc((100vh - 138px) * 0.2967);
    }
  }
}
</style>
