<template>
  <div class="dropdown-index">
    <template v-for="obj in dropdown">
      <el-dropdown class="ms-button-operation-split-32" :class="{ btndisabled: obj.disabled }" type="primary" trigger="click" placement="bottom-start" :key="obj.name" :disabled="obj.disabled" ref="dropdownmenu1" @click.native="click1(obj.disabled)">
        <div class="ms-button-dropdown">
          <div class="ms-button-dropdown-left">
            <el-carousel v-if="obj.istwinkle" height="26px" indicator-position="none" :interval="500" arrow="never">
              <el-carousel-item>
                <img :src="obj.ico" style="height:26px;" />
              </el-carousel-item>
              <el-carousel-item>
                <img :src="obj.switch" style="height:26px;" />
              </el-carousel-item>
              <el-carousel-item>
                <img :src="obj.ico" style="height:26px;" />
              </el-carousel-item>
              <el-carousel-item>
                <img :src="obj.switch" style="height:26px;" />
              </el-carousel-item>
            </el-carousel>
            <img v-else :src="obj.ico" style="height:26px;" />
            <div class="ms-button-dropdown-name">
              {{ obj.reportName }}
            </div>
          </div>
          <div>
            <i class="iconfont icon_dropdown iconstyle"></i>
          </div>
        </div>
        <div class="dropdownmenu-container">
          <el-dropdown-menu class="dropdownmenu" slot="dropdown" ref="dropdownmenu">
            <ms-scrollbar-y ref="dropdownmenuref" :style="{ height: obj.list.length > 8 ? '228px' : obj.list.length * 28 + 1 + 'px' }">
              <template v-for="(menu, index) in obj.list">
                <el-dropdown-item :disabled="menu.disabled" @click.native="click(false, obj.name, index)" v-if="!menu.child" :command="index" :key="menu.menuname + index" :style="[{ background: 'rgba(248, 252, 255, 1)' }, { boxShadow: index !== obj.list.length - 1 ? 'inset 0px -1px 0px rgba(220, 223, 224, 1)' : '' }]">
                  <span style="display:flex;align-items: center;padding-right:12px;">
                    <img v-if="menu.ico" :src="menu.ico" class="imgitem" style="width:16px;height:16px;" />
                    {{ menu.menuname }}
                  </span>
                </el-dropdown-item>
                <el-dropdown-item @click.native="click(true, obj.name, index)" v-else :key="menu.menuname + index" :command="index" :style="[{ background: 'rgba(248, 252, 255, 1)' }, { boxShadow: index !== obj.list.length - 1 ? 'inset 0px -1px 0px rgba(220, 223, 224, 1)' : '' }]">
                  <el-dropdown placement="right-start">
                    <span style="display:flex;align-items: center;justify-content:space-between!important;">
                      <img v-if="menu.ico" :src="menu.ico" class="imgitem" style="width:16px;height:16px;" />
                      <span style="flex:1;">{{ menu.menuname }}</span>
                      <i class="iconfont icon_fr-Right-L"></i>
                    </span>
                    <el-dropdown-menu class="dropdownmenu2" slot="dropdown">
                      <ms-scrollbar-y :style="{ height: menu.child.length > 8 ? '228px' : menu.child.length * 28 + 'px' }">
                        <template v-for="(item, ind) in menu.child">
                          <el-dropdown-item @click.native="click(false, obj.name, index, ind)" :key="item + ind" :command="ind" :style="[{ background: 'rgba(248, 252, 255, 1)' }, { boxShadow: ind !== obj.list.length - 1 ? 'inset 0px -1px 0px rgba(220, 223, 224, 1)' : '' }]">
                            <span style="display:flex;align-items: center;justify-content:space-between!important;">
                              <img v-if="item.ico" :src="item.ico" class="imgitem" style="width:16px;height:16px;" />
                              <span style="flex:1;">
                                {{ item.menuname }}
                              </span>
                              <img v-if="item.showIcon" src="@/assets/ico/ic_right.svg" draggable="false" style="width:16px;height:16px;" />
                            </span>
                          </el-dropdown-item>
                        </template>
                      </ms-scrollbar-y>
                    </el-dropdown-menu>
                  </el-dropdown>
                </el-dropdown-item>
              </template>
            </ms-scrollbar-y>
          </el-dropdown-menu>
        </div>
      </el-dropdown>
    </template>
  </div>
</template>

<script>
export default {
  name: 'DropdownIndex',
  props: {
    dropdown: {
      type: Array,
      default: () => []
    }
  },
  // 定义属性
  data() {
    return {}
  },
  // 方法集合
  methods: {
    click(bool, name, index, ind) {
      this.$refs.dropdownmenu[0].$data.showPopper = bool
      if (bool) {
        return
      }
      if (ind >= 0) {
        this.$emit(name, index, ind)
      } else {
        this.$emit(name, index)
      }
    },
    click1(bool) {
      if (!bool) {
        this.$nextTick(() => {
          this.$refs.dropdownmenu[0].$data.showPopper = true
        })
      }
      this.$nextTick(() => {
        // 滚动条重置
        this.$refs['dropdownmenuref'] && this.$refs['dropdownmenuref'][0].scrollTop(-232)
      })
    }
  },
  components: {},
  // 计算属性，会监听依赖属性值随之变化
  computed: {},
  // 监控data中的数据变化
  watch: {},
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {},
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {}
}
</script>

<style lang="less" scoped>
.dropdown-index {
  .ms-button-operation-split-32 {
    height: 52px;
    .ms-button-dropdown {
      display: flex;
      align-items: center;
      height: 100%;
      cursor: pointer;
      &-left {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 0 10px;
        .el-carousel__item img {
          margin: 0;
          opacity: 1;
        }
        /deep/.el-carousel--horizontal {
          width: 100% !important;
        }
        /deep/.el-carousel__item.is-animating {
          transition: opacity 0.2s ease-in-out !important;
        }
      }
      &-name {
        height: 14px;
        margin-top: 4px;
        font-size: 12px;
        line-height: 14px;
        color: rgba(95, 99, 105, 1);
      }
      .iconstyle {
        padding-right: 5px;
        font-size: 12px;
      }
    }
  }
  /deep/.el-button.ms-button.ms-button-updown.el-button--default:hover {
    background: linear-gradient(135deg, rgba(242, 250, 252, 1) 0%, rgba(206, 227, 235, 1) 100%) !important;
    background-blend-mode: normal !important;
    box-shadow: inset 0 1px 2px rgba(179, 179, 179, 0.3), 0 1px 1px rgba(209, 209, 209, 0.8) !important;
    mix-blend-mode: normal !important;
  }
  /deep/.ms-button-operation-split-32:hover {
    background: linear-gradient(135deg, rgba(242, 250, 252, 1) 0%, rgba(206, 227, 235, 1) 100%) !important;
    background-blend-mode: normal !important;
    box-shadow: inset 0 1px 2px rgba(179, 179, 179, 0.3), 0 1px 1px rgba(209, 209, 209, 0.8);
    mix-blend-mode: normal !important;
  }
  /deep/.ms-button-operation-split-32:active {
    background: linear-gradient(135deg, rgba(242, 250, 252, 1) 0%, rgba(206, 227, 235, 1) 100%) !important;
    background-blend-mode: normal !important;
    box-shadow: inset 0 1px 4px rgba(210, 214, 214, 1), inset 0 1px 2px rgba(179, 179, 179, 0.3), 0 1px 1px rgba(209, 209, 209, 0.8) !important;
    mix-blend-mode: normal !important;
  }
  .ms-button-operation-split-32.btndisabled {
    cursor: not-allowed !important;
    &:hover,
    &:active {
      background: none !important;
      background-blend-mode: normal !important;
      box-shadow: none !important;
      mix-blend-mode: normal !important;
    }
    .ms-button-dropdown {
      pointer-events: none;
      opacity: 0.5;
    }
  }
  .ms-button-operation-split-32 + .ms-button-operation-split-32,
  .ms-button + .ms-button-operation-split-32,
  .ms-button-operation-split-32 + .ms-button {
    margin: 0 !important;
  }
}
.dropdownmenu {
  padding: 0;
  margin-top: 2px;
  // overflow: auto;
  // max-height: 200px;
  // overflow-x: hidden;
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }
  .el-dropdown-menu__item {
    height: 28px;
    padding: 0 0 0 12px;
    line-height: 28px;
  }
  span {
    font-size: 12px;
  }
  .imgitem {
    margin-right: 9px !important;
  }
  .el-dropdown-menu__item:not(.is-disabled):active {
    background: linear-gradient(135deg, rgba(242, 250, 252, 1) 0%, rgba(206, 227, 235, 1) 100%) !important;
    background-blend-mode: normal !important;
    box-shadow: inset 0 1px 4px rgba(210, 214, 214, 1), inset 0 1px 2px rgba(179, 179, 179, 0.3), 0 1px 1px rgba(209, 209, 209, 0.8) !important;
    mix-blend-mode: normal !important;
  }
  .el-dropdown-menu__item:not(.is-disabled):hover {
    background: linear-gradient(135deg, rgba(242, 250, 252, 1) 0%, rgba(206, 227, 235, 1) 100%) !important;
    background-blend-mode: normal !important;
    mix-blend-mode: normal !important;
  }
  .el-dropdown-menu__item--divided {
    margin: 0;
    &::before {
      height: 0 !important;
    }
  }
}
.el-popper /deep/.popper__arrow::after {
  border-width: 0 !important;
}
.el-popper /deep/.popper__arrow {
  border-width: 0 !important;
  border-bottom-color: red !important;
}
.dropdownmenu2 {
  padding: 0;
  margin-top: -1px;
  margin-left: 1px;
  // position: absolute;
  // left: -14px !important;
  // overflow: auto;
  // max-height: 200px;
  // overflow-x: hidden;
  &::-webkit-scrollbar {
    width: 10px !important;
    height: 10px !important;
  }
  .el-dropdown-menu__item {
    height: 28px;
    padding: 0 12px;
    line-height: 28px;
  }
  span {
    font-size: 12px;
  }
  .imgitem {
    margin-right: 9px !important;
  }
  .el-dropdown-menu__item:not(.is-disabled):active {
    background: linear-gradient(135deg, rgba(242, 250, 252, 1) 0%, rgba(206, 227, 235, 1) 100%) !important;
    background-blend-mode: normal !important;
    box-shadow: inset 0 1px 4px rgba(210, 214, 214, 1), inset 0 1px 2px rgba(179, 179, 179, 0.3), 0 1px 1px rgba(209, 209, 209, 0.8) !important;
    mix-blend-mode: normal !important;
  }
  .el-dropdown-menu__item:not(.is-disabled):hover {
    background: linear-gradient(135deg, rgba(242, 250, 252, 1) 0%, rgba(206, 227, 235, 1) 100%) !important;
    background-blend-mode: normal !important;
    mix-blend-mode: normal !important;
  }
  .el-dropdown-menu__item--divided {
    margin: 0;
    &::before {
      height: 0 !important;
    }
  }
}
/deep/.ms-scrollbar-y > .ms-scrollbar-box-y > .el-scrollbar__bar.is-vertical {
  width: 4px !important;
}
/deep/.el-dropdown {
  width: 100% !important;
}
</style>

<style lang="less"></style>
