<template>
  <!-- 卡片 -->
  <div class="card-index">
    <el-card :body-style="{ padding: '0px' }" class="item-card">
      <div class="card-tag" :style="setTagColor" />
      <div class="item-legend" v-if="tubeType !== '10140002' && tubeType !== '10140005'">
        <template>
          <div class="custom-tube-suffix" style="margin-top: 12px;margin-left: -4px" v-if="suffix">
            {{ suffix }}
          </div>
        </template>
        <!-- 采尿 -->
        <template v-if="tubeType === '10140003'">
          <div class="item-legend-img urine-collected" v-if="state" />
          <div class="item-legend-img urine-uncollected" v-if="!state" />
        </template>
        <!-- 采片 -->
        <template v-else-if="tubeType === '10140004' || tubeType === '10140006'">
          <div class="item-legend-img x-ray" />
        </template>
        <template v-else>
          <div class="item-legend-img test-tube-collected" v-if="state" />
          <div class="item-legend-img test-tube-uncollected" v-if="!state" />
        </template>
      </div>
      <!-- 定制管 -->
      <div class="item-legend" v-if="tubeType === '10140002' || tubeType === '10140005'">
        <div class="custom-tube-suffix">
          {{ suffix }}
        </div>
        <div class="custom-tube-cover" :style="setCoverColor">
          <i class="iconfont icon_a-bd-gumcap-L" />
        </div>
        <div class="item-legend-img custom-tube-collected" v-if="state"></div>
        <div class="item-legend-img custom-tube-uncollected" v-if="!state"></div>
      </div>
      <div class="item-info">
        <div class="item-info-desc">
          <div class="item-info-desc-bar-code">
            <i class="iconfont icon_td-Card-F" />
            <span v-if="!state && customTube">{{ '--' }}</span>
            <span v-else>{{ code || '--' }}</span>
          </div>
          <div class="item-info-desc-text">
            <i class="iconfont icon_td-Card-F" />
            <el-tooltip class="item" effect="light" :content="desc" placement="bottom">
              <div>{{ desc }}</div>
            </el-tooltip>
          </div>
        </div>
        <div class="item-info-bottom">
          <div class="item-caiji">
            <span>{{ collDoctor }}</span>
            <span style="margin-left:20px">{{ collTime }}</span>
          </div>
          <div class="item-status">
            <span class="ms-circle-text ms-circle-finish" v-if="!state">
              未采集
            </span>
            <span class="ms-circle-text ms-circle-complete" v-if="state">
              已采集
            </span>
          </div>
        </div>
      </div>
      <!-- 撤销按钮添加 -->
      <slot />
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'CardIndex',
  props: {
    tubeType: { type: String, default: '' },
    customTube: { type: Boolean, default: false },
    customColor: { type: String, default: '' },
    suffix: { type: String, default: '' },
    code: { type: String, default: '' },
    desc: { type: String, default: '' },
    state: { type: Boolean, default: false },
    collDoctor: { type: String, default: '' },
    collTime: { type: String, default: '' }
  },
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users
    }
  },
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    setTagColor() {
      return this.customColor === '' ? '' : 'background:' + this.customColor
    },
    setCoverColor() {
      return this.customColor === '' ? '' : 'color:' + this.customColor
    }
  },
  methods: {
    getTime(date) {
      return date ? date.split(' ')[0] : ''
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.item-card {
  position: relative;
  float: left;
  width: 448px;
  height: 209px;
  margin: 12px 0 0 12px;
  cursor: pointer;
  background: #faffff;
  border: 0.5px solid #6d7ca5;
  border-radius: 4px;
  box-shadow: 0 3px 5px 0 #dee8f0, 0 1px 6px -2px rgba(170, 182, 193, 0.5);
  .icon_td-Card-F {
    color: #2683eb;
  }
  /deep/ .el-card__body {
    display: inline-flex;
    width: 100%;
    height: 100%;
  }
  .card-tag {
    display: inline-flex;
    width: 6px;
    height: 100%;
    background: #7ed9cd;
  }
  .item-legend {
    position: relative;
    width: 100px;
    height: 100%;
    background: #f5fbfd;
    .item-legend-img {
      position: absolute;
      bottom: 12px;
      left: 29px;
    }
    .test-tube-collected {
      content: url('../../../../../assets/images/dept_exam/img_test_tube_collected.svg');
    }
    .test-tube-uncollected {
      content: url('../../../../../assets/images/dept_exam/img_test_tube_uncollected.svg');
    }
    .urine-collected {
      content: url('../../../../../assets/images/dept_exam/img_urine_collected.svg');
    }
    .urine-uncollected {
      content: url('../../../../../assets/images/dept_exam/img_urine_uncollected.svg');
    }
    .x-ray {
      bottom: 60px;
      left: 11.5px;
      content: url('../../../../../assets/images/dept_exam/img_X_ray.svg');
    }
    .custom-tube-suffix {
      margin-top: 18px;
      font-size: 15px;
      font-weight: bold;
      color: #22548c;
      text-align: center;
    }
    .custom-tube-cover {
      position: absolute;
      bottom: 113px;
      left: 17px;
      color: #0060ff;
      .iconfont {
        font-size: 66px !important;
      }
    }
    .custom-tube-collected {
      content: url('../../../../../assets/images/dept_exam/img_custom_tube_collected.svg');
    }
    .custom-tube-uncollected {
      content: url('../../../../../assets/images/dept_exam/img_custom_tube_uncollected.svg');
    }
  }
  .item-info {
    display: flex;
    flex-direction: column;
    width: calc(100% - 106px);
    height: 100%;
    &-desc {
      flex: 1;
      padding: 18px 12px;
      .iconfont {
        height: fit-content;
        margin-right: 6px;
        vertical-align: middle;
      }
      &-bar-code {
        display: inline-flex;
        width: 100%;
        margin-bottom: 16px;
        font-family: 'Harmony Medium', 'Microsoft YaHei', '微软雅黑';
        font-size: 14px;
        font-weight: 500;
        line-height: 14px;
        color: #22548c;
        text-align: left;
      }
      &-text {
        display: inline-flex;
        width: 100%;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑';
        font-size: 14px;
        font-weight: 400;
        line-height: 28px;
        color: #202937;
        text-align: left;
      }
      &-text > div {
        display: -webkit-box;
        max-height: 120px;
        overflow: hidden;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 4;
      }
    }
    &-bottom {
      display: flex;
      align-content: space-between;
      padding-right: 16px;
      padding-bottom: 12px;
      padding-left: 15px;
      .item-status {
        flex-shrink: 0;
        // position: absolute;
        // bottom: 12px;
        // right: 16px;
        margin-left: 10px;
        /deep/ span {
          color: black !important;
        }
      }
      .item-caiji {
        flex: 1;
        // width: 0;
        /deep/ span {
          font-size: 14px;
          color: black !important;
        }
      }
    }
  }
}
.item-card:hover,
.item-card:active {
  border-color: #ffaf01;
  box-shadow: 0 3px 5px 0 #dee8f0, 0 1px 6px -2px rgba(170, 182, 193, 0.5), 0 1px 10px 0 rgba(255, 175, 1, 0.2);
}
</style>

<style lang="less">
.el-tooltip__popper {
  max-width: 400px;
  line-height: 25px;
}
</style>
