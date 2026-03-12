<template>
  <!-- 人像采集 -->
  <div class="register-portrait-index">
    <ms-camera :ref="msCamera" :innerWidth="157" :innerHeight="209" @success="success" @takePhotoSuccess="takePhotoBase64Success" :type="cameraType">
      <!-- v-show="cameraState !== 3"  -->
      <img class="register-portrait-index-portrait" :class="{ 'register-portrait-index-success': ifFace === 1, 'register-portrait-index-error': ifFace === 2 }" :src="portraitUrl" draggable="false" alt="" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave" />
      <!-- 鼠标移上去显示身份证照片 -->
      <img v-if="isHoverShow" class="register-portrait-index-portrait register-portrait-index-portrait-hover" :src="!idcPhotoPath ? idcPhotoBase64 : file + idcPhotoPath" draggable="false" alt="" />
      <div v-if="ifFace !== 0" class="register-portrait-index-title" :class="{ 'register-portrait-index-title-success': ifFace === 1, 'register-portrait-index-title-error': ifFace === 2 }">{{ ifFace === 1 ? '验证通过' : '验证不通过' }}</div>
    </ms-camera>
    <el-button class="ms-button ms-button-operation-32" style="width: 100%;" @click="takePhoto">
      <i class="ms-button-icon" :style="btnPortraitIconSvg"></i>
      {{ cameraState === 1 || cameraState === 2 ? '确定' : '人像采集' }}
    </el-button>
  </div>
</template>

<script>
import { CodeEnum } from '@/assets/js/enum.js'
export default {
  name: 'RegisterPortraitIndex',
  props: {
    menuCode: {
      type: String,
      value: ''
    }
  },
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      msCamera: 'msCamera' + this.$msSystem.uuid(),
      cameraType: 0,
      // 默认头像地址
      defaultPortraitPath: require('@/assets/images/img_photo.png'),
      // 取景框
      finderFrame: require('@/assets/images/img_photobg.png'),
      // 0、显示默认，1、正在打开摄像头，显示取景框，2、显示取景框，3、显示拍照图片（现场照片Base64），4、显示回显照片（现场照片、身份证照片Base64、身份证照片）
      cameraState: 0,
      // 身份证照片Base64
      idcPhotoBase64: '',
      // 现场照片Base64
      livePhotoBase64: '',
      // 身份证照片
      idcPhotoPath: '',
      // 现场照片
      livePhotoPath: '',
      // 双目摄像头比对结果
      ifFaceState: 0,
      isHoverShow: false
    }
  },
  watch: {
    portraitUrl: {
      handler(newValue) {
        let url = ''
        // 文件
        if (newValue && newValue.startsWith(this.file)) {
          url = newValue.replace(this.file, '')
        }
        // 身份证照片(读卡器)
        if (newValue && newValue.startsWith('data:image/jpeg;base64') && this.idcPhotoBase64) {
          url = newValue
        }
        // 判断是否是本地图片
        this.$emit('portraitUrl', url)
      },
      immediate: true
    }
  },
  created() {},
  mounted() {},
  computed: {
    skin() {
      return this.$store.state.skin
    },
    portraitUrl() {
      // 显示取景框
      if (this.cameraState === 1 || this.cameraState === 2) return this.finderFrame
      // 隐藏img
      if (this.cameraState === 3) return this.livePhotoBase64
      // 显示身份证照片或现场照片
      if (this.cameraState === 4) {
        if (this.livePhotoPath !== '') return this.file + this.livePhotoPath
        if (this.idcPhotoBase64 !== '') return this.idcPhotoBase64
        return this.file + this.idcPhotoPath
      }
      // 显示默认照片
      return this.defaultPortraitPath
    },
    ifFace() {
      let flag = 0
      if (this.cameraState === 4 && (this.livePhotoPath || this.idcPhotoBase64 || this.idcPhotoPath || this.livePhotoBase64) && this.ifFaceState === 1) {
        flag = 1
      }
      if (this.cameraState === 4 && (this.livePhotoPath || this.idcPhotoBase64 || this.idcPhotoPath || this.livePhotoBase64) && this.ifFaceState === 2) {
        flag = 2
      }
      return flag
    },
    btnPortraitIconSvg() {
      return `background: url(${require(`@/assets/ico/ic_cz-portrait-collection.svg`)}) center center no-repeat;`
    }
  },
  methods: {
    // 拍照
    takePhoto() {
      // 正在打开摄像头，不能立马操作
      if (this.cameraState === 1) return
      // 显示取景框，则可以进行拍照操作
      if (this.cameraState === 2) {
        this.$refs[this.msCamera] && this.$refs[this.msCamera].takePhoto()
        this.cameraState = 3
        // 拍照成功
        this.$emit('takePhotoSuccess')
        // 设置摄像头存储状态
        this.setLocalStorageCamera(0)
        return
      }
      const flag = JSON.parse(this.$msLocalStorage.getLocalStorage('IF_CAMERA_OPEN'))
      const registerFlag = JSON.parse(this.$msLocalStorage.getLocalStorage('IF_REGISTER_CAMERA_OPEN'))
      // if ((flag && registerFlag && this.menuCode === '03eb158f3e75ef8d') || (flag && !this.menuCode)) return this.$msSystem.message(`摄像头被占用，请先关闭摄像头`, 'error')
      // 打开摄像头
      this.cameraState = 1
      this.$refs[this.msCamera] && this.$refs[this.msCamera].playCamera()
      this.livePhotoBase64 = ''
      this.livePhotoPath = ''
      this.ifFaceState = 0
    },
    // 拍照成功
    takePhotoBase64Success(value) {
      this.livePhotoBase64 = value
    },
    // 成功打开摄像头
    success() {
      this.cameraState = 2
      // 设置摄像头状态缓存
      this.setLocalStorageCamera(1)
    },
    // 设置摄像头开启缓存
    setLocalStorageCamera(flag) {
      this.$msLocalStorage.addLocalStorage('IF_REGISTER_CAMERA_OPEN', JSON.stringify(flag))
    },
    // 提交
    commit() {
      if (this.idcPhotoBase64 === '' && this.livePhotoBase64 === '') return this.$emit('success')
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_7.key }, true, true, this.generateBase64ImageUidSuccess, this.error)
    },
    // 获取Base64图片上传UID成功
    generateBase64ImageUidSuccess(data) {
      if (data.type !== '00') return this.error()
      const uploadBase64List = []
      if (this.idcPhotoBase64 !== '') uploadBase64List.push(this.idcPhotoBase64)
      if (this.livePhotoBase64 !== '') uploadBase64List.push(this.livePhotoBase64)
      if (uploadBase64List.length === 0) {
        this.$store.commit('ROUTER_LOADING', false)
        this.$emit('success')
        return
      }
      this.$msSystem.postJson(this.file + '/files/uploadBase64Image?uid=' + data.uid, uploadBase64List, false, false, this.uploadBase64ImageSuccess, this.error)
    },
    // Base64图片上传成功
    uploadBase64ImageSuccess(data) {
      if (data.type !== '00') return this.error()
      this.$store.commit('ROUTER_LOADING', false)
      const imagePathList = data.imagePathList
      // 如果返回的数据长度为1
      if (imagePathList.length === 1) {
        if (this.idcPhotoBase64 !== '') this.idcPhotoPath = imagePathList[0]
        else if (this.livePhotoBase64 !== '') this.livePhotoPath = imagePathList[0]
      }
      // 如果返回的数据长度为2
      else if (imagePathList.length === 2) {
        if (this.idcPhotoBase64 !== '') this.idcPhotoPath = imagePathList[0]
        if (this.livePhotoBase64 !== '') this.livePhotoPath = imagePathList[1]
      }
      this.$emit('success')
    },
    // 关闭摄像头
    setClearCamera() {
      this.$refs[this.msCamera] && this.$refs[this.msCamera].stopCamera()
      this.setLocalStorageCamera(0)
    },
    // 重置
    reset() {
      if (this.cameraState === 1 || this.cameraState === 2) this.$refs[this.msCamera] && this.$refs[this.msCamera].stopCamera()
      this.cameraState = 0
      this.ifFaceState = 0
      this.idcPhotoBase64 = ''
      this.livePhotoBase64 = ''
      this.idcPhotoPath = ''
      this.livePhotoPath = ''
      this.setLocalStorageCamera(0)
    },
    // 当鼠标进入时触发的函数
    handleMouseEnter() {
      this.isHoverShow = false
      if (this.menuCode !== '03eb158f3e75ef8d') return
      if ((this.livePhotoBase64 || (this.livePhotoPath && this.livePhotoPath != this.idcPhotoPath)) && (this.cameraState === 4 || this.cameraState === 3) && (this.idcPhotoBase64 || this.idcPhotoPath)) {
        this.isHoverShow = true
      }
    },
    // 当鼠标离开时触发的函数
    handleMouseLeave() {
      this.isHoverShow = false
    },
    // 设置双目摄像头类型
    setCamareType(flag) {
      this.cameraType = flag ? 1 : 0
    },
    // 设置身份证照片Base64
    setIdcPhotoBase64(idcPhotoBase64) {
      // 重置组件
      this.reset()
      // 赋值
      if (idcPhotoBase64 === undefined || idcPhotoBase64 === null || idcPhotoBase64 === '') {
        this.idcPhotoBase64 = ''
      } else {
        this.idcPhotoBase64 = idcPhotoBase64
      }
      // 如果身份证照片Base64存在，则显示
      if (this.idcPhotoBase64 !== '') this.cameraState = 4
    },
    // 设置身份证照片和现场照片
    setPhotoPath({ idcPhotoPath, livePhotoPath }) {
      // 重置组件
      this.reset()
      // 赋值
      if (idcPhotoPath === undefined || idcPhotoPath === null || idcPhotoPath === '') {
        this.idcPhotoPath = ''
      } else {
        this.idcPhotoPath = idcPhotoPath
      }
      if (livePhotoPath === undefined || livePhotoPath === null || livePhotoPath === '') {
        this.livePhotoPath = ''
      } else {
        this.livePhotoPath = livePhotoPath
      }
      // 如果身份证照片或现场照片存在，则显示
      if (this.idcPhotoPath !== '' || this.livePhotoPath !== '') this.cameraState = 4
    },
    setFaceSuccess(state) {
      this.ifFaceState = state
    },
    // 获取上传之后的身份证照片和现场照片地址
    getPhotoPath() {
      return { idcPhotoPath: this.idcPhotoPath, livePhotoPath: this.livePhotoPath }
    },
    // 失败
    error() {
      this.$store.commit('ROUTER_LOADING', false)
      this.$emit('error')
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.register-portrait-index {
  width: 157px !important;
  .ms-camera {
    position: relative;
    background: black !important;
    border-radius: 4px !important;
  }
  &-portrait {
    width: 100% !important;
    height: 100% !important;
    cursor: pointer;
  }
  &-portrait-hover {
    position: absolute;
    z-index: 1000;
    margin-left: 10px;
    box-shadow: 7px 7px 12px rgba(0, 0, 0, 0.4), -7px -7px 12px rgba(255, 255, 255, 0.9), inset 0 0 0 rgba(255, 255, 255, 0.9), inset 0 0 0 rgba(0, 0, 0, 0.4);
  }
  &-success {
    border: 3px solid #46ac00 !important;
    border-radius: 3px !important;
  }
  &-error {
    border: 3px solid #ff654b !important;
    border-radius: 3px !important;
  }
  &-title {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 22px;
    font-size: 12px;
    font-weight: 500;
    line-height: 22px;
    color: #fff;
    text-align: center;
    border-radius: 0 0 4px 4px;
    opacity: 0.7;
  }
  &-title-success {
    background: #1a6 !important;
  }
  &-title-error {
    background: #ff654b !important;
  }
  .ms-button-operation-32 {
    margin-top: 6px !important;
  }
}
</style>

<style lang="less"></style>
