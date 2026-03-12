<template>
  <el-dialog custom-class="ms-dialog" title="选择地点位置" width="960px" :visible.sync="visible" :close-on-click-modal="false" :destroy-on-close="true" @closed="close" top="5vh" v-el-drag>
    <ms-scrollbar-y class="dialog-scrollbar-y">
      <el-input class="ms-input ms-input-append-button tx-map-input" id="place" style="width: 280px !important;" v-model.trim="address" placeholder="搜索位置" clearable @keyup.enter.native="search" @focus.native.prevent>
        <el-button slot="append" icon="el-icon-search" @click.prevent="search"></el-button>
      </el-input>
      <!-- 地图 -->
      <div class="tx-map" :ref="txMapRef" :id="txMapRef" @click.prevent.stop></div>
      <div class="tx-map-result">
        <div :class="['result-1', chooseIndex == index ? 'active' : '']" v-for="(item, index) in searchList" :key="index" @click="setLocation(item, index)">
          <p class="name">{{ item.title }}</p>
          <p class="adderss">{{ item.address }}</p>
        </div>
      </div>
    </ms-scrollbar-y>
    <div slot="footer" class="dialog-footer ms-dialog-footer-specical">
      <div>
        <span class="ms-dialog-footer-specical-des">当前坐标：</span>
        <span class="ms-dialog-footer-specical-value">{{ position.latitude }}, {{ position.longitude }}</span>
      </div>
      <div>
        <el-button class="ms-button ms-button-primary-28" type="primary" @click="confirm()">确定</el-button>
        <el-button class="ms-button ms-button-secondary-28" @click="visible = false">取消</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'TxMap',
  props: {},
  data() {
    return {
      api: this.$store.state.api,
      users: this.$store.state.users,
      txMapRef: this.$msSystem.uuid(),
      visible: false,
      map: null,
      marker: null,
      markerInfo: null,
      unitAddr: '',
      address: '',
      markerUrl: require('@/assets/ico/img_coordinate.svg'),
      position: {
        longitude: 0, //经度
        latitude: 0, //纬度
        city: ''
      },
      searchList: [],
      content: '',
      dom: null,
      initPosition: {
        longitude: 0, //经度
        latitude: 0 //纬度
      },
      chooseIndex: 'aa'
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  created() {},
  mounted() {},
  methods: {
    initMap() {
      this.map = new BMapGL.Map(this.txMapRef) // 创建Map实例
      this.map.enableScrollWheelZoom()
      this.address = this.unitAddr
      if (this.position.latitude && this.position.longitude) {
        this.map.centerAndZoom(new BMapGL.Point(this.position.longitude, this.position.latitude), 15)
        this.createMarker()
      } else {
        this.map.centerAndZoom(new BMapGL.Point(120.31375803947726, 31.485105750923143), 15)
        this.search()
      }

      const that = this
      this.map.addEventListener('click', function(e) {
        that.position.latitude = e.latlng.lat
        that.position.longitude = e.latlng.lng
        that.createMarker()
      })
    },

    // 创建marker
    createMarker() {
      //创建前先清除图标
      this.map.clearOverlays()
      // 创建图标
      const myIcon = new BMapGL.Icon(this.markerUrl, new BMapGL.Size(22, 34))
      // 创建Marker标注，使用小车图标
      const pt = new BMapGL.Point(this.position.longitude, this.position.latitude)
      const marker = new BMapGL.Marker(pt, {
        icon: myIcon
      })
      // 将标注添加到地图
      this.map.addOverlay(marker)
      this.map.centerAndZoom(new BMapGL.Point(this.position.longitude, this.position.latitude))
    },
    setLocation(item, index) {
      this.chooseIndex = index
      this.position.latitude = item.point.lat
      this.position.longitude = item.point.lng
      this.createMarker()
    },

    // 搜索地址获取经纬度
    search() {
      const that = this
      if (!this.address) return
      const myKeys = [this.address]
      const local = new BMapGL.LocalSearch(this.map, {
        renderOptions: { map: this.map },
        pageCapacity: 100,
        onMarkersSet: function(res) {
          that.searchList = res
          that.map.clearOverlays()
        }
      })
      local.search(myKeys)
    },

    // 打开地图弹框
    setShow(locationX, locationY, unitAddr) {
      this.position.latitude = locationX
      this.position.longitude = locationY
      this.unitAddr = unitAddr || ''
      this.visible = true
      this.$nextTick(() => {
        // 初始化地图
        this.initMap()
      })
    },
    // 确认
    confirm() {
      this.$emit('locationChange', this.position)
      this.close()
    },
    // 关闭
    close() {
      this.position = {
        longitude: 0,
        latitude: 0,
        city: ''
      }
      this.searchList = []
      this.visible = false
    }
  },
  beforeDestroy() {
    // 销毁点击事件
    this.map && this.map.on('click', this.mouseClick)
  }
}
</script>

<style lang="less" scoped>
/deep/.el-dialog {
  .el-dialog__title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 100%;
  }
  .tx-map {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 500px;
    &-input {
      position: absolute;
      top: 20px;
      left: 24px;
      z-index: 10000;
    }
    &-result {
      position: absolute;
      top: 48px;
      left: 25px;
      z-index: 10000;
      width: 280px;
      height: 300px;
      overflow-y: auto;
      .result-1 {
        &.active {
          background: #f1f1f1;
        }

        padding: 10px;
        cursor: pointer;
        background: #fff;
        border-bottom: 1px dashed #333;
        &:last-child {
          border-bottom: none;
        }
        .name {
          font-size: 14px;
          font-weight: bold;
        }
        .address {
          font-size: 12px;
        }
      }
    }
  }
  .dom_overlay_customer {
    position: absolute;
    top: -72px;
    left: 0;
    padding: 8px 12px;
    font-family: 'PingFang SC', 'PingFang SC-Regular';
    font-size: 14px;
    font-weight: 400;
    line-height: 14px;
    color: #333;
    text-align: left;
    background: #fff;
    border: 1px solid #ccc;
    box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.2);
    &::after {
      position: absolute;
      top: 30px;
      left: calc(50% - 8px);
      width: 0;
      height: 0;
      content: '';
      border: 8px solid #fff;
      border-color: #fff transparent transparent;
    }
  }
  .ms-dialog-footer-specical {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    &-des {
      font-family: 'PingFang SC', 'PingFang SC-Regular';
      font-size: 13px;
      color: #475669;
    }
    &-value {
      font-family: Roboto, Roboto-Regular;
      font-size: 15px;
      color: #000;
    }
  }
}
</style>

<style lang="less"></style>
