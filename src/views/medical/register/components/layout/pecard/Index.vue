<template>
  <div class="pecard-index" :style="{ width: showPanel ? '360px' : 'auto' }">
    <div class="pecard-index-top">
      <div class="pecard-index-top-title" v-show="showPanel">使用体检卡</div>
      <div class="pecard-index-top-btn" @click="showPanel = !showPanel">
        <i class="iconfont icon_fr-DoubleRight-L" v-show="showPanel"></i>
        <i class="iconfont icon_fr-DoubleLeft-L" v-show="!showPanel"></i>
      </div>
    </div>
    <div class="pecard-index-content" v-show="showPanel">
      <div class="pecard-index-content-box">
        <div class="pecard-index-content-box-list" v-if="cardList.length">
          <div class="pecard-index-content-box-list-item" v-for="(item, index) in cardList" :key="item.rid">
            <div class="cell">
              <div class="cell-row1">
                <img v-if="item.cardType === 1" src="@/assets/ico/ic_pecard1.svg" />
                <img v-else src="@/assets/ico/ic_pecard2.svg" />
                <div class="cell-row1-text">{{ item.cardNo }}</div>
                <div class="cell-row1-tip" :class="item.cardType === 1 ? 'tip1' : 'tip2'">{{ getLabel(item.cardType, cardTypeOptions) }}</div>
              </div>
              <div class="cell-row2">
                <span class="cell-row2-label">有效期至：</span>
                <span class="cell-row2-value">{{ $msSystem.formatDate(item.validDate, 'YYYY-MM-DD') }}</span>
              </div>
              <div class="cell-row3">
                <div class="cell-row3-c">
                  <div class="cell-row3-c-label">卡面金额</div>
                  <div class="cell-row3-c-value">
                    <span class="cell-row3-c-value-unit">￥</span>
                    <span class="cell-row3-c-value-num">{{ item.cardAmount }}</span>
                  </div>
                </div>
                <div class="cell-row3-c" v-if="item.cardType === 1">
                  <div class="cell-row3-c-label">余额</div>
                  <div class="cell-row3-c-value orange">
                    <span class="cell-row3-c-value-unit">￥</span>
                    <span class="cell-row3-c-value-num">{{ item.remainAmount }}</span>
                  </div>
                </div>
              </div>
            </div>
            <i class="iconfont icon_op-Delete-L" @click="delPecard(index)" v-if="!disabled"></i>
          </div>
        </div>
        <div class="pecard-index-content-box-empty" v-else>
          <div class="pecard-index-content-box-empty-img">
            <img src="@/assets/ico/img_nocard.svg" />
          </div>
          <div class="pecard-index-content-box-empty-text">未查询到体检卡</div>
        </div>
      </div>
      <div class="pecard-index-content-bottom">
        <div class="pecard-index-content-bottom-text">
          已添加
          <span class="pecard-index-content-bottom-text-num">{{ cardList.length }}</span>
          张
        </div>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="showPecardAdd" :disabled="disabled">
          <i class="iconfont icon_op-AddLine-F"></i>
          体检卡
        </el-button>
      </div>
    </div>
    <div class="pecard-index-col" v-show="!showPanel">
      展开体检卡
    </div>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'PecardIndex',
  props: { differenceType: { type: Number, default: 0 } },
  data() {
    return {
      showPanel: true,
      cardList: [],
      cardTypeOptions: CodeEnum.PECARD_TYPE_LIST
    }
  },
  watch: {
    cardList: {
      handler() {
        this.$emit('pecardChange')
      },
      deep: true
    }
  },
  computed: {
    disabled() {
      return ![0, 1].includes(this.differenceType)
    }
  },
  created() {},
  mounted() {},
  methods: {
    // 获取label展示
    getLabel(value, options) {
      let label = ''
      if (value != null && Array.isArray(options)) {
        label = options.find(item => item.value === value)?.label || ''
      }
      return label
    },
    showPecardAdd() {
      this.$emit('showPecardAdd')
    },
    addPecard(pecard) {
      if (this.cardList.some(item => item.rid === pecard.rid)) {
        this.$message.warning('已添加过此卡')
        return
      }
      this.cardList.push(pecard)
    },
    delPecard(index) {
      this.cardList.splice(index, 1)
    },
    // 获取体检卡列表
    getPecardList() {
      if (Array.isArray(this.cardList)) {
        return this.cardList
      } else {
        return []
      }
    },
    // 设置体检卡（回显用）
    setPecardList(list) {
      if (Array.isArray(list)) {
        // 去重
        const tempArr = []
        list.forEach(item => {
          if (!tempArr.some(tempItem => tempItem.rid === item.rid)) {
            tempArr.push(item)
          }
        })
        this.cardList = tempArr
      } else {
        this.cardList = []
      }
    }
  }
}
</script>

<style lang="less" scoped>
.pecard-index {
  flex-shrink: 0;
  height: 100%;
  border-left: 4px solid #d1d6df;
  &-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 40px;
    padding: 6px 12px;
    border-bottom: 1px solid #c6cfde;
    &-title {
      font-weight: 500;
      color: #22548c;
      text-align: center;
    }
    &-btn {
      cursor: pointer;
    }
  }
  &-content {
    height: calc(100% - 40px);
    &-box {
      position: relative;
      height: calc(100% - 52px);
      margin: 8px;
      overflow-y: auto;
      background-color: #fff;
      border-radius: 4px;
      &-list {
        padding: 8px;
        &-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px dashed #b7c9df;
          .cell {
            &-row1 {
              display: flex;
              align-items: center;
              img {
                width: 20px;
              }
              &-text {
                margin-left: 6px;
                font-size: 12px;
              }
              &-tip {
                padding: 2px 4px;
                margin-left: 10px;
                font-size: 10px;
                color: #fff;
              }
              .tip1 {
                background-color: #2fcfb7;
              }
              .tip2 {
                background-color: #217dea;
              }
            }
            &-row2 {
              padding-left: 26px;
              margin-top: 5px;
              &-label {
                font-size: 10px;
                color: #8c939b;
              }
              &-value {
                font-size: 10px;
                color: #333;
              }
            }
            &-row3 {
              display: flex;
              align-items: center;
              padding-left: 26px;
              margin-top: 8px;
              &-c {
                &-label {
                  font-size: 10px;
                  color: #8c939b;
                }
                &-value {
                  color: #333;
                  &.orange {
                    color: #ff6d04;
                  }
                  &-unit {
                    font-size: 10px;
                  }
                  &-num {
                    font-size: 14px;
                  }
                }
              }
              .cell-row3-c + .cell-row3-c {
                margin-left: 20px;
              }
            }
          }
          .iconfont {
            cursor: pointer;
          }
        }
      }
      &-empty {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        &-img {
          width: 200px;
          img {
            width: 100%;
            object-fit: contain;
          }
        }
        &-text {
          margin-top: 12px;
          font-size: 12px;
          text-align: center;
        }
      }
    }
    &-bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 36px;
      padding: 0 8px;
      &-text {
        font-size: 12px;
        &-num {
          color: #22548c;
        }
      }
    }
  }
  &-col {
    height: calc(100% - 40px);
    margin-left: 8px;
    color: #22548c !important;
    text-align: center;
    writing-mode: vertical-rl;
  }
}
</style>
