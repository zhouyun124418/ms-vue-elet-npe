<template>
  <div class="template-item" :style="ishome || imagePath ? '' : 'background: rgba(248, 252, 255, 1);box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4);'">
    <component v-show="ishome" v-bind:is="widgetComponent" ref="currentcomponent"></component>
    <div v-show="!ishome && !imagePath" :class="istransverse ? 'template-item-addcomponents1' : 'template-item-addcomponents'" @click="chooseComponent">
      <img class="template-item-addcomponents-img" src="@/assets/images/home/add_components.svg" draggable="false" />
      <span>
        点击可添加组件
      </span>
    </div>
    <div v-show="!ishome && imagePath" class="imgstyle" @click="chooseComponent">
      <img :src="baseUrl + 'img/homeconfigure/' + imagePath" draggable="false" />
    </div>
  </div>
</template>

<script>
export default {
  name: 'TemplateItem',
  props: {
    positionName: {
      type: String,
      default: '',
    },
    istransverse: {
      type: Boolean,
      default: false,
    },
    ishome: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      baseUrl: this.$store.state.baseUrl,
      widgetComponent: null,
      imagePath: null,
    }
  },
  methods: {
    loadWidget(widgetName) {
      // this.widgetComponent = () => import(`@/components/layout/home/widget/${widgetName}/Index.vue`)
      this.widgetComponent = () => import(`@/components/layout/home/widget/${widgetName}/Index.vue`)
    },
    chooseComponent() {
      this.$emit('clickcomponent', this.positionName)
    },
    setimagePath(imagePath) {
      this.imagePath = imagePath
    },
  },
  mounted() {},
}
</script>

<style lang="less" scoped>
.template-item {
  height: 100%;
  width: 100%;
  // background: rgba(248, 252, 255, 1);
  background-blend-mode: normal;
  // box-shadow: 0px 1px 8px 0px rgba(182, 182, 182, 0.4);
  &-addcomponents {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    img {
      margin-bottom: 10px;
    }
    span {
      color: rgba(34, 84, 140, 1);
    }
  }
  &-addcomponents1 {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    img {
      height: 16px;
      margin-right: 8px;
    }
    span {
      color: rgba(34, 84, 140, 1);
    }
  }
  .imgstyle {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    cursor: pointer;
    overflow: hidden;
    // position: relative;
    img {
      // display: block;
      width: 100%;
      // height: 270px;
      //   background-size: cover;
      // background-position: center center;
      // left: 50%;
      // top: 50%;
      // transform: translate(-50%, -50%);
      // max-width: 100%;
      // max-height: 100%;
      // cursor: pointer;
    }
  }
}
</style>
