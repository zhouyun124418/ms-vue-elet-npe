<template>
  <div class="home-index-button-content">
    <div class="home-index-button-content-common1">
      <template-item ref="position1" positionName="position1" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="home-index-button-content-common1">
      <template-item ref="position2" positionName="position2" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="home-index-button-content-common2">
      <template-item ref="position3" positionName="position3" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="home-index-button-content-common3">
      <template-item ref="position4" positionName="position4" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="home-index-button-content-common3">
      <template-item ref="position5" positionName="position5" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="home-index-button-content-common4">
      <template-item ref="position6" positionName="position6" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="home-index-button-content-common4">
      <template-item ref="position7" positionName="position7" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
    <div class="home-index-button-content-common5">
      <template-item ref="position8" positionName="position8" v-on="$listeners" :ishome="ishome"></template-item>
    </div>
  </div>
</template>

<script>
import TemplateItem from '@/components/layout/ytj/templateitem/Index.vue'

export default {
  name: 'Template1',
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
        var item = this.$refs[widget.positionName]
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
.home-index-button-content {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  width: 468px;
  padding: 35px 27px;
  margin: 30px auto;
  background: #f2f9f9;
  border-radius: 7px;
  box-shadow: 0 1px 6px 0 rgba(135, 135, 135, 0.5);
  &-common1 {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 199px;
    height: 144px;
    margin-bottom: 13px;
    border-radius: 7px;
    box-shadow: 0 1px 6px 0 rgba(135, 135, 135, 0.5);
  }
  &-common2 {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 414px;
    height: 93.5px;
    margin-bottom: 13px;
    border-radius: 7px;
    box-shadow: 0 1px 6px 0 rgba(135, 135, 135, 0.5);
  }

  &-common3 {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 199px;
    height: 100px;
    margin-bottom: 13px;
    border-radius: 7px;
    box-shadow: 0 1px 6px 0 rgba(135, 135, 135, 0.5);
  }

  &-common4 {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 127px;
    height: 120px;
    border-radius: 7px;
    box-shadow: 0 1px 6px 0 rgba(135, 135, 135, 0.5);
  }
  &-common5 {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 127px;
    height: 120px;
    border-radius: 7px;
    box-shadow: 0 1px 6px 0 rgba(135, 135, 135, 0.5);
  }
}
</style>
