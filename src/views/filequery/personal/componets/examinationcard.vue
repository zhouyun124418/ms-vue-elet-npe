<template>
  <div class="examination-card-index">
    <el-card>
      <div class="examination-card-index-top" :style="[setBackgroundColor]">
        <div class="examination-card-index-top-word">
          <span>体检编号：</span>
          <span>777777777</span>
        </div>
        <div class="examination-card-index-top-date">
          <span>2022.02.02</span>
        </div>
      </div>
      <div class="examination-card-index-content">
        <div class="examination-card-index-content-first">
          <div>
            <img src="../image/safe.svg" alt="" />
            <span>职业体检套餐（男VIP）</span>
          </div>
          <div>
            <ExaminationLabel :examinationcolor="examinationcolor" :examinationdirection="4" :examinationname="examinationname"></ExaminationLabel>
          </div>
        </div>
        <div class="examination-card-index-content-second">
          <div>
            <img src="../image/navigation.svg" alt="" />
            <span>南京中卫信软件科技股份有限公司无锡分公司</span>
          </div>
        </div>
        <div class="examination-card-index-content-dash"></div>
        <div class="examination-card-index-content-conclusion">本次放射健康检查符合放射工作人员健康标准，可从事放射工作。</div>
      </div>
      <div class="examination-card-index-bottom">
        <div class="examination-card-index-bottom-left">
          <div class="examination-card-index-bottom-left-circle" :style="setCircle"></div>
          <span>{{ isCompleted ? '已完成' : '进行中' }}</span>
        </div>
        <div v-show="isCompleted" class="examination-card-index-bottom-right">
          <div class="examination-card-index-bottom-right-btn">
            <span>查看</span>
            <div>
              <i class="iconfont icon_fr-Right-L"></i>
            </div>
          </div>
          <div class="examination-card-index-bottom-right-btn">
            <span>下载</span>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
import ExaminationLabel from './examinationlabel.vue'

export default {
  name: '',
  // 定义属性
  data() {
    return {}
  },
  props: {
    cardtype: {
      type: Number,
      default: 1,
    },
    examinationcolor: {
      type: Number,
      default: 1,
    },
    examinationname: {
      type: String,
      default: '',
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  // 方法集合
  methods: {},
  components: {
    ExaminationLabel,
  },
  // 计算属性，会监听依赖属性值随之变化
  computed: {
    setBackgroundColor() {
      switch (this.cardtype) {
        case 1:
          return { background: 'rgba(211, 242, 223, 1)', color: 'rgba(2, 102, 42, 1)' }
        case 2:
          return { background: 'rgba(240, 247, 255, 1)', color: 'rgba(85, 116, 223, 1)' }
      }
      return ''
    },
    setCircle() {
      if (this.isCompleted) {
        return { backgroundColor: 'rgba(67, 207, 124, 1)' }
      } else {
        return { backgroundColor: 'rgba(42, 130, 228, 1)' }
      }
    },
  },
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
.examination-card-index {
  width: 100%;
  // height: 236px;
  /deep/.el-card__body,
  .el-main {
    padding: 0px !important;
  }
  &-top {
    width: 100%;
    height: 40px;
    display: flex;
    justify-content: space-between;
    padding: 12px;
    font-size: 16px;
    font-weight: 600;
    line-height: 16px;
    &-word {
    }
    &-date {
      color: rgba(108, 109, 112, 1);
    }
  }
  &-content {
    width: 100%;
    font-size: 14px;
    line-height: 14px;
    padding: 20px 0px 20px 17px;
    &-first {
      display: flex;
      justify-content: space-between;
      align-items: center;
      div:nth-child(1) {
        display: flex;
        align-items: center;
        padding-bottom: 18px;
        img {
          width: 18px;
          height: 18px;
          padding-right: 6px;
        }
      }
    }
    &-second {
      div {
        display: flex;
        align-items: center;
        img {
          width: 18px;
          height: 18px;
          padding-right: 6px;
        }
      }
    }
    &-dash {
      width: 97%;
      height: 0;
      margin: 20px 0px;
      border-top: 2px dashed rgba(218, 227, 237, 1);
    }
    &-conclusion {
      font-size: 16px;
      line-height: 16px;
      font-weight: 600;
    }
  }
  &-bottom {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid rgba(220, 227, 255, 1);
    &-left {
      height: 39px;
      font-size: 16px;
      line-height: 16px;
      display: flex;
      align-items: center;
      &-circle {
        width: 8px;
        height: 8px;
        border-radius: 4px;
        margin-left: 20px;
        margin-right: 6px;
      }
    }
    &-right {
      padding-right: 12px;
      display: flex;
      cursor: pointer;
      &-btn {
        width: 70px;
        height: 28px;
        font-size: 16px;
        line-height: 16px;

        margin-right: 12px;
        color: rgba(0, 55, 199, 1);
        background-color: rgba(240, 247, 255, 1);
        border: 1px solid rgba(220, 227, 255, 1);
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        div {
          width: 16px;
          height: 16px;
          display: flex;
          justify-content: flex-end;
          align-items: center;
          i {
            font-size: 12px;
            padding-left: 6px;
          }
        }
      }
    }
  }
}
</style>
