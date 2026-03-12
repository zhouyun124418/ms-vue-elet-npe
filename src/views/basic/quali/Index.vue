<template>
  <div class="basic-quali-index">
    <div class="basic-quali-index-toolbar">
      <action-index :layoutActionList="layoutActionList" :layoutList="[2]" @bc="save" @xg="update" @qx="eventBack" @eventExit="eventExit"></action-index>
    </div>
    <div class="basic-quali-index-main">
      <div class="aside" width="260px">
        <config-search-index :only-key="onlyKey" :default-props="defaultProps" ref="configSearchIndex" @eventSelectChange="selectChange" :show-switch="true"></config-search-index>
      </div>
      <div class="content-box">
        <div class="content" style="position: relative;">
          <ms-tab-more style="line-height: 30px;" :contentList="contentList" @eventActive="eventActive" :active="activeIndex"></ms-tab-more>
          <div style="position: absolute;top: 8px;right: 20px;">
            <div class="ms-subtitle-button" @click="eventOpenDialog" v-if="!isEdit && activeIndex == 0">
              <el-button type="text">
                <i class="ms-subtitle-button-edit" />
                编辑
              </el-button>
            </div>
            <div class="ms-subtitle-button" v-if="!isEdit && activeIndex == 1">
              <el-button type="text" @click="addDeptFrontRow()">
                <i class="ms-subtitle-button-add" />
                增加
              </el-button>
            </div>
          </div>
          <template v-if="!routerLoading">
            <!-- <ms-scrollbar-y style="height:100%"> -->
            <div class="tree-box" style="flex:1;min-height: 0;" v-if="activeIndex == 0">
              <el-table class="ms-table" height="100%" style="width: 100%;" ref="tableRef" :tree-props="{ children: 'children1' }" row-key="badrsnCode" :data="harzardsListFilter" highlight-current-row border stripe @header-dragend="(newWidth, oldWidth, column) => $msSystem.tableHeaderWidth($refs[tableSortRef], tableHeaderList, column.index, newWidth)" @header-contextmenu="(column, event) => $refs[tableSortRef] && $refs[tableSortRef].eventShowTh(event)">
                <el-table-column prop="upBadrsnName" label="危害因素大类"></el-table-column>
                <el-table-column prop="name" label="危害因素"></el-table-column>
              </el-table>
            </div>
            <!-- 分页器部分 -->
            <el-pagination v-if="activeIndex == 0" class="ms-pagination" background @current-change="currentChange" layout="prev, pager, next, slot" :pager-count="7" :page-size.sync="pageSize" :current-page.sync="currentPage" :total="total">
              <span>查询到 {{ total }} 条记录</span>
            </el-pagination>
            <div class="certificate-box" v-show="activeIndex == 1">
              <el-form v-show="certificateForm.certInfoList.length > 0" ref="certificateFormRef" :model="certificateForm" class="ms-form" key="msForm" :rules="certificateFormRules" label-position="right" @submit.native.prevent>
                <div class="certificate-box-item" v-for="(item, index) in certificateForm.certInfoList" :key="index">
                  <div class="certificate-box-item-right">
                    <i class="el-icon-delete" v-if="isEdit"></i>
                    <i class="el-icon-delete" v-if="!isEdit" @click="eventDeleteCertificate(index)"></i>
                  </div>
                  <div class="certificate-box-item-left">
                    <div class="info">
                      <el-form-item label-width="60px" label="证书类型" :prop="'certInfoList.' + index + '.certType'" style="margin-left:12px" :rules="certificateFormRules.certType">
                        <el-select :disabled="isEdit" class="ms-select" popper-class="ms-select-popper" v-model="item.certType" placeholder="请选择" clearable style="width:150px !important">
                          <el-option :key="1" label="诊断医师" :value="1"></el-option>
                          <el-option :key="2" label="实验室人员" :value="2"></el-option>
                          <el-option :key="3" label="信息报告" :value="3"></el-option>
                          <el-option :key="4" label="质控人员" :value="4"></el-option>
                        </el-select>
                      </el-form-item>
                      <el-form-item label-width="60px" label="证书编号" :prop="'certInfoList.' + index + '.certCode'" style="margin-left:20px" :rules="certificateFormRules.certCode">
                        <el-input :disabled="isEdit" class="ms-input" type="text" v-model="item.certCode" placeholder="请输入" style="width:120px !important" clearable maxlength="50"></el-input>
                      </el-form-item>
                      <el-form-item label-width="60px" label="有效日期" style="margin-left:20px" :prop="'certInfoList.' + index + '.certEffStartDate'" :rules="certificateFormRules.certEffStartDate">
                        <el-date-picker ref="datePickerStart" :disabled="isEdit" :class="{ 'wraing-picker': !isOverdue(item.certEffEndDate) }" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="item.certEffStartDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noOverToday()"></el-date-picker>
                        <span class="line"></span>
                      </el-form-item>
                      <el-form-item :prop="'certInfoList.' + index + '.certEffEndDate'" :rules="certificateFormRules.certEffEndDate">
                        <el-date-picker ref="datePickerEnd" :disabled="isEdit" :class="{ 'wraing-picker': !isOverdue(item.certEffEndDate) }" class="ms-date-picker" popper-class="ms-date-picker-popper" v-model="item.certEffEndDate" format="yyyy-MM-dd" value-format="yyyy-MM-dd" type="date" placement="bottom-start" placeholder="选择日期" clearable :picker-options="$msValidate.noSmallDate($data, 'day')"></el-date-picker>
                      </el-form-item>
                      <div class="tip-message" v-if="!isOverdue(item.certEffEndDate)">
                        <i class="iconfont icon_op-Dangerous-F"></i>
                        已到期
                      </div>
                    </div>
                    <div class="image-box">
                      <div class="image-box-mantle" v-if="isEdit"></div>
                      <el-form-item label-width="0px" :prop="'certInfoList.' + index + '.certPath'" :rules="certificateFormRules.certPath">
                        <ms-upload v-show="!isEdit" diabled :ref="'uploadRef' + index" class="upload-box" :class="{ wraing: certPathValiate.includes(index) }" @fileUrl="fileUrl($event, index)" @success="fileUploadSuccess($event, index)" @error="error" :drag="true" accept=".jpg,.png,.jpeg" :multiple="true" @showFileList="showFileList($event, index)">
                          <div class="upload-window">
                            <i class="el-icon-upload"></i>
                            <span style="font-size:12px;color:rgba(32, 41, 55, 1);">
                              将文件拖到此处，或
                              <em style="color:rgba(34, 84, 140, 1);">点击上传</em>
                            </span>
                          </div>
                        </ms-upload>
                      </el-form-item>
                      <div class="image-item image-wrap" v-for="(it, idx) in item.certPath" :key="idx">
                        <img :src="it.filePath" />
                        <div class="operate-btn">
                          <i class="iconfont icon_op-amplification-L" @click="enlarge(it, idx)"></i>
                          <i class="iconfont icon_op-Delete-L" @click="deleteImg(index, idx)"></i>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </el-form>
              <div v-show="certificateForm.certInfoList.length === 0">
                <empty-index style="height: 100% !important;" :type="2"></empty-index>
              </div>
            </div>
            <!-- </ms-scrollbar-y> -->
          </template>
        </div>
      </div>
    </div>
    <hazard-dialog ref="hazardDialogRef" :dept-list="treeList" @eventStdcombiConfirm="eventStdcombiConfirm"></hazard-dialog>
  </div>
</template>

<script>
import HazardDialog from '@/views/basic/quali/components/HazardDialog'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'BasicQualiIndex',
  components: {
    HazardDialog
  },
  data() {
    return {
      menuCode: '7a1a0c815d4b9145',
      api: this.$store.state.api,
      file: this.$store.state.file,
      layoutActionList: [
        { name: 'xg', disabled: true },
        { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: true },
        { name: 'bc', disabled: true }
      ],
      day: new Date(),
      searchVal: '',
      onlyKey: 'uid',
      dialogVisible: false,
      dialogImageUrl: '',
      defaultProps: {
        children: 'adminDeptList',
        label: 'deptName'
      },
      harzardsList: [], //选中的危害因素集合
      certificateForm: {
        certInfoList: []
      },
      certificateFormRules: {
        certType: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择证书类型')
            },
            trigger: ['change', 'blur']
          },
          {
            validator: (rule, value, callback) => {
              this.validateCertType(value, callback)
            },
            trigger: ['change', 'blur']
          }
        ],
        certCode: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入证书编号')
            },
            trigger: ['change', 'blur']
          },
          {
            validator: (rule, value, callback) => {
              this.validateCertCode(value, callback)
            },
            trigger: ['change', 'blur']
          }
        ],
        certPath: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请上传照片')
            },
            trigger: ['change', 'blur']
          }
        ],
        certEffEndDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '选择时间')
            },
            trigger: ['change', 'blur']
          }
        ],
        certEffStartDate: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '选择时间')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      selectNode: {},
      certPathValiate: [],
      isEdit: true, //是否保存
      autosize: {
        minRows: 5
      },
      treeList: [],
      sourceData: '',
      timer: null,
      deleteFilePath: [],
      ifOut: false,
      activeIndex: 0,
      contentList: ['资质信息', '证书信息'],
      currentPage: 1,
      pageSize: 18,
      total: 0,
      harzardsListFilter: [] //分页用
    }
  },
  async created() {
    // 获取是否外出体检(获取接口参数)
    this.ifOut = await Tools.getIfOut(this)
  },
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.eventExit()
    }
    this.getTreeBadrsnList()
    this.getTreeDepartmentList()
  },
  watch: {
    searchVal: {
      handler(newV) {
        this.$refs.factorTree.filter(newV)
      }
    }
  },
  computed: {
    routerLoading() {
      return this.$store.state.routerLoading
    }
  },
  methods: {
    currentChange() {
      this.harzardsListFilter = this.harzardsList.filter((item, index) => {
        return index >= (this.currentPage - 1) * 18 && index < this.currentPage * 18
      })
    },
    eventActive(idx) {
      if (this.activeIndex == idx) return
      this.activeIndex = idx
      this.$nextTick(() => {
        // this.eventSearch()
      })
    },
    // 保存资质
    save() {
      if (this.activeIndex == 0) {
        this.$msSystem.postJson(
          this.api + '/npe/addOrModifyParameterHazards-1',

          {
            examDoctorUid: this.selectNode.uid,
            examDoctor: this.selectNode.deptName,
            harzardsList: this.harzardsList.length > 0 ? this.harzardsList.map(it => it.badrsnCode) : null
          },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            this.deleteFilePath = []
            if (res.type !== '00') {
              return this.$msSystem.message(res.mess, 'error')
            }
            this.$msSystem.message(res.mess, 'success')
            this.getTreeDepartmentList(false)
          }
        )
      } else {
        this.certPathValiate = []
        this.$refs.certificateFormRef.validate((val, object) => {
          //检验图片是否上传
          for (const key in object) {
            if (key.indexOf('certPath') !== -1) {
              this.certPathValiate.push(key.split('.')[1] - 0)
            }
          }
          if (!val) return
          const fileNum = this.certificateForm.certInfoList.length
          this.count = 0
          this.fileSubmit()
          this.timer = setInterval(() => {
            if (this.count == fileNum) {
              clearInterval(this.timer)
              const certInfoList = JSON.parse(JSON.stringify(this.certificateForm.certInfoList))
              const reg = new RegExp(this.api)
              certInfoList.forEach(item => {
                if (item.certPath.length > 0) {
                  item.certPath.forEach(it => {
                    it.filePath = it.filePath.replace(reg, '')
                  })
                  item.certPath = item.certPath.map(i => {
                    return i.filePath
                  })
                }
              })
              this.$store.commit('ROUTER_LOADING', true)
              this.$msSystem.postJson(
                this.api + '/npe/addOrModifyParameterCertPath-1',
                {
                  examDoctorUid: this.selectNode.uid,
                  examDoctor: this.selectNode.deptName,
                  certInfoList: certInfoList
                },
                true,
                true,
                res => {
                  this.$store.commit('ROUTER_LOADING', false)
                  this.deleteFilePath = []
                  if (res.type !== '00') {
                    this.againRevewImage()
                    return this.$msSystem.message(res.mess, 'error')
                  }
                  this.$msSystem.message(res.mess, 'success')
                  this.getTreeDepartmentList(false)
                }
              )
            }
          }, 500)
        })
      }
    },
    // 重新赋值图片
    againRevewImage() {
      if (this.certificateForm?.certInfoList && this.certificateForm?.certInfoList?.length) {
        this.certificateForm.certInfoList.forEach((item, index) => {
          if (item.certPath.length > 0) {
            const arr = []
            item.certPath.forEach((it, idx) => {
              arr.push({
                fileName: it.fileName,
                filePath: it.filePath
              })
            })
            this.$nextTick(() => {
              this.$refs['uploadRef' + index][0] && this.$refs['uploadRef' + index][0].setInitFilePathList(arr)
            })
          }
        })
      } else {
        this.certificateForm.certInfoList = []
      }
    },
    //取消
    eventBack() {
      //刷新资质信息，并且可编辑状态
      this.selectChange(this.selectNode, true)
      this.deleteFilePath = []
    },
    update() {
      this.layoutActionList = [
        { name: 'xg', disabled: true },
        { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false },
        { name: 'bc', disabled: false }
      ]
      this.isEdit = false
    },
    // 提交图片
    fileSubmit() {
      if (!this.certificateForm.certInfoList.length && this.deleteFilePath.length) {
        // 获取文件上传UID
        return this.getFileUid(this.deleteFilePath.join(',')).then(data => {
          this.$msSystem.uploadFile(this.file + '/files/uploadFile?uid=' + data.uid, {}, () => {}, this.error)
        })
      }
      // 上传
      this.certificateForm.certInfoList.forEach((obj, index) => {
        let willDeletePaths = ''
        if (index === 0) {
          willDeletePaths = this.deleteFilePath.length ? this.deleteFilePath.join(',') : ''
        }
        // if (!willDeletePaths) return
        // 获取文件上传UID
        this.getFileUid(willDeletePaths).then(data => {
          const uid = data.uid
          // if (this.$refs['uploadRef' + index] && this.$refs['uploadRef' + index][0]) {
          this.$refs['uploadRef' + index] && this.$refs['uploadRef' + index][0] && this.$refs['uploadRef' + index][0].submit(uid)
          // } else {
          //   this.count++
          // }
        })
      })
    },

    // 获取文件上传UID
    getFileUid(willDeletePaths) {
      return new Promise(resolve => {
        this.$msSystem.get(
          this.api + '/npe/generateUploadFileUid-1',
          { willDeletePaths, folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_2.key },
          true,
          true,
          data => {
            if (data.type === '00') {
              resolve(data)
            }
          },
          this.onError
        )
      })
    },

    //  获取科室人员
    getTreeDepartmentList(flag = true) {
      this.$msSystem.get(this.api + '/npe/getAdminDeptList1-1', {}, true, true, result => {
        if (result.type !== '00') {
          return this.$msSystem.message(result.mess, 'error')
        }
        this.$refs.configSearchIndex.setDataList(result.adminDeptList)
        if (result.adminDeptList.length > 0) {
          this.$nextTick(() => {
            if (flag) {
              let flags = true
              for (let j = 0; j < result.adminDeptList.length; j++) {
                if (result.adminDeptList[j].adminDeptList.length > 0) {
                  const keshi = result.adminDeptList[j].adminDeptList
                  for (let i = 0; i < keshi.length; i++) {
                    if (keshi[i].adminDeptList.length > 0) {
                      const arr = keshi[i].adminDeptList
                      for (let o = 0; o < arr.length; o++) {
                        if (arr[o].ifEnable) {
                          flags = false
                          this.$refs.configSearchIndex.setCurrentNode(arr[o].uid)
                          this.selectChange(arr[o], true)
                          return
                        }
                      }
                    }
                  }
                }
              }

              if (flags) {
                this.$store.commit('ROUTER_LOADING', false)
              }
            } else {
              this.$refs.configSearchIndex.setCurrentNode(this.selectNode.uid)
              this.selectChange(this.selectNode, true)
            }
          })
        }
      })
    },
    //获取危害因素树
    getTreeBadrsnList() {
      this.$msSystem.get(this.api + '/npe/getTreeBadrsnList-1', {}, true, true, result => {
        if (result.type !== '00') {
          return this.$msSystem.message(result.mess, 'error')
        }
        this.treeList = result.badrsnList
      })
    },
    //回显资质信息
    async selectChange(node, flag = false) {
      if (node.adminDeptList) {
        return this.$refs.configSearchIndex.setCurrentNode(this.selectNode.uid)
      }
      if (
        this.$msSm.md5(
          JSON.stringify({
            harzardsList: this.harzardsList,
            certInfoList: this.certificateForm.certInfoList
          })
        ) != this.sourceData &&
        !flag
      ) {
        const res = await this.$msSystem
          .windowTop()
          .vm.$confirm('当前资质未保存，请确认是否重新编辑？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .catch(err => err)
        if (res !== 'confirm') {
          this.$refs.configSearchIndex.setCurrentNode(this.selectNode.uid)
          return
        }
      }
      this.selectNode = node
      this.certPathValiate = [] //取消图片校验
      if (this.selectNode.ifBanned) {
        this.layoutActionList = [
          { name: 'xg', disabled: false },
          { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: true },
          { name: 'bc', disabled: true }
        ]
        this.isEdit = true
      } else {
        this.layoutActionList = [
          { name: 'xg', disabled: true },
          { name: 'qx', chineseaname: '取消', ico: require('@/assets/ico/ic_chexiao.png'), disabled: false },
          { name: 'bc', disabled: false }
        ]
        this.isEdit = false
      }
      if (this.ifOut) {
        // 外出体检禁用 新增、修改、取消、保存、删除按钮
        Tools.disabledLayoutActionBtn(this.layoutActionList)
      }
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getParameterQualByDoctor-1',
        {
          examDoctorUid: this.selectNode.uid
        },
        true,
        true,
        res => {
          this.currentPage = 1
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          if (res.parameterQual && res.parameterQual.certInfoList) {
            this.certificateForm.certInfoList = res.parameterQual.certInfoList
            this.$nextTick(() => {
              this.certificateForm.certInfoList.forEach((item, index) => {
                if (item.certPath.length > 0) {
                  const arr = []
                  item.certPath.forEach((it, idx) => {
                    arr.push({
                      fileName: index + '' + idx,
                      filePath: this.api + it
                    })
                  })
                  item.certPath = [...arr]
                  this.$refs['uploadRef' + index][0].setInitFilePathList(arr)
                }
                this.$refs.datePickerStart[index].popperOptions.boundariesElement = document.querySelector('#app')
                this.$refs.datePickerEnd[index].popperOptions.boundariesElement = document.querySelector('#app')
              })
            })
          } else {
            this.certificateForm.certInfoList = []
          }
          this.setClearTime()
          this.time = setTimeout(() => {
            this.sourceData = this.$msSm.md5(
              JSON.stringify({
                harzardsList: this.harzardsList,
                certInfoList: this.certificateForm.certInfoList
              })
            )
          }, 0)

          this.harzardsList = [] //回显选中的因素
          let arrList = [] //获取接口返回的数据
          if (res.parameterQual && res.parameterQual.harzardsList) {
            arrList = res.parameterQual.harzardsList
          }
          this.treeList.forEach(item => {
            this.selectNodes(item, arrList, this.harzardsList)
            this.deleteFilePath = []
          })
          this.harzardsListFilter = this.harzardsList.filter((item, index) => {
            return index >= 0 && index < 18
          })
          this.total = this.harzardsList.length
        }
      )
    },
    setClearTime() {
      if (this.time) {
        clearTimeout(this.time)
        this.time = null
      }
      if (this.timer) {
        clearTimeout(this.timer)
        this.timer = null
      }
    },
    selectNodes(item, arrList, harzardsList) {
      if (!item.children) {
        if (arrList.includes(item.badrsnCode)) {
          harzardsList.push(item)
        }
        return
      }

      if (arrList.includes(item.badrsnCode)) {
        harzardsList.push(item)
      }
      item.children.forEach(it => {
        this.selectNodes(it, arrList, harzardsList)
      })
    },
    // 判断证书是否过期
    isOverdue(time) {
      if (time) {
        const endData = new Date(time.split(' ')[0])
        return endData > this.day
      } else {
        return true
      }
    },
    //证书编码检验
    validateCertCode(value, callback) {
      if (this.certificateForm.certInfoList && this.certificateForm.certInfoList.length > 1) {
        const certCodeMap = this.certificateForm.certInfoList.map(item => item.certCode)
        const arr = certCodeMap.filter(it => it === value)
        if (arr.length > 1) {
          return callback(new Error('证书编号不能重复'))
        } else {
          callback()
        }
      } else {
        callback()
      }
    },
    validateCertType(val, callback) {
      const obj = this.certificateForm.certInfoList.find(item => item.certType === val)
      if (!obj) {
        callback(new Error('选中的类型已经存在!'))
      } else {
        callback()
      }
    },
    //验证是否过期
    validateTime(value, callback) {
      const endData = new Date(value.split(' ')[0])
      if (endData > this.day) {
        callback()
      } else {
        callback(new Error('证书过期'))
      }
    },
    //添加证书
    addDeptFrontRow() {
      if (this.certificateForm.certInfoList && this.certificateForm.certInfoList.length == 2) {
        return
      }
      this.certificateForm.certInfoList.push({
        certType: '',
        certCode: '',
        certEffStartDate: '',
        certEffEndDate: '',
        certPath: []
      })
      this.$nextTick(() => {
        this.certificateForm.certInfoList.forEach((item, index) => {
          this.$refs.datePickerStart[index].popperOptions.boundariesElement = document.querySelector('#app')
          this.$refs.datePickerEnd[index].popperOptions.boundariesElement = document.querySelector('#app')
        })
      })
    },
    //删除证书
    eventDeleteCertificate(index) {
      const res = this.certificateForm.certInfoList[index]
      if (res.certPath && res.certPath.length) {
        res.certPath.map(e => {
          if (e.fileName) {
            this.deleteFilePath.push(this.getDeletFilePath(e.filePath))
          }
        })
      }
      this.certificateForm.certInfoList.splice(index, 1)
    },
    // 获取文件地址
    getDeletFilePath(filePath) {
      const str = filePath.split('file')[1]
      return `/file${str}`
    },
    // 上传文件的暂时路径
    fileUrl(blob, index) {
      if (this.certPathValiate.includes(index)) {
        this.certPathValiate.splice(this.certPathValiate.indexOf(index), 1)
      }
      this.certificateForm.certInfoList[index].certPath.push({
        filePath: blob
      })
      this.$refs.certificateFormRef.validate()
    },
    fileUploadSuccess(filePathList, index) {
      const certPathArr = filePathList.map(item => {
        if (item.filePath.indexOf(this.api) !== -1) {
          return item
        } else {
          item.filePath = this.api + item.filePath
          return item
        }
      })
      this.certificateForm.certInfoList[index].certPath = certPathArr
      this.count++
    },
    // 放大图片
    enlarge(url, index) {
      this.$msSystem.windowTop()['imagePreview']([url.filePath], 0)
      // this.dialogImageUrl = url.filePath
      // this.dialogVisible = true
    },
    //浏览图片关闭
    dialogVisibleClose() {
      this.dialogImageUrl = ''
    },
    // 删除图片
    deleteImg(index, idx) {
      const res = this.certificateForm.certInfoList[index].certPath[idx]
      if (res.fileName) {
        // 获取删除的文件地址
        this.deleteFilePath.push(this.getDeletFilePath(res.filePath))
      }
      this.certificateForm.certInfoList[index].certPath.splice(idx, 1)
      this.$nextTick(() => {
        this.$refs['uploadRef' + index][0].deleteIndex(idx)
      })
    },
    showFileList(list, index) {},
    // 打开危害因素弹窗
    eventOpenDialog() {
      this.$refs.hazardDialogRef.title = '危害因素'
      this.$refs.hazardDialogRef.selectNode = this.harzardsList
      this.$refs.hazardDialogRef.itemVisible = true
    },
    //返回选中的危害因素
    eventStdcombiConfirm(arr) {
      this.harzardsList = arr
      this.total = arr.length
      this.harzardsListFilter = arr.filter((item, index) => {
        return index >= 0 && index < 18
      })
    },
    error() {},
    eventExit() {
      if (
        this.$msSm.md5(
          JSON.stringify({
            harzardsList: this.harzardsList,
            certInfoList: this.certificateForm.certInfoList
          })
        ) != this.sourceData
      ) {
        this.$msSystem
          .windowTop()
          .vm.$confirm('请确认是否退出？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
          .then(() => {
            this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
          })
          .catch(() => {})
      } else {
        this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
      }
    }
  },
  beforeDestroy() {
    this.setClearTime()
  }
}
</script>

<style lang="less" scoped>
.basic-quali-index {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  /deep/ .el-tree {
    background: transparent;
  }
  &-wrap {
    position: absolute;
    z-index: 99;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.3);
  }
  &-main {
    display: flex;
    flex: 1;
    width: 100%;
    height: 0;
    .aside {
      width: 260px;
      height: 100%;
      /deep/.config-search-index {
        background: transparent;
      }
    }
    .content-box {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      // overflow: hidden;
    }
    .content {
      position: relative;
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      .ms-subtitle-button {
        margin-left: 9px;
        .el-button {
          padding: 0;
          font-size: 12px;
          color: rgba(0, 0, 0, 1);
          i {
            float: left;
            width: 12px;
            height: 12px;
            margin-right: 4px;
          }
        }
        &-edit {
          content: url('../../../assets/images/basic/edit.svg');
        }
        &-add {
          content: url('../../../assets/images/basic/add.svg');
        }
      }
      .certificate-box {
        flex: 1;
        height: 0;
        overflow: auto;
        &-item {
          display: flex;
          width: 100%;
          height: auto;
          background: rgba(255, 255, 255, 1);
          border-bottom: 1px solid #dbe1e9;
          &-left {
            display: flex;
            flex: 1;
            flex-direction: column;
            width: 0;
            height: 100%;
            .info {
              display: flex;
              flex-shrink: 0;
              align-items: center;
              min-width: 850px;
              height: 45px;
              border-bottom: 1px solid rgba(219, 225, 233, 1);
              .line {
                display: inline-block;
                width: 12px;
                height: 1px;
                margin: 0 4px;
                vertical-align: middle;
                background: rgba(32, 41, 55, 1);
              }
            }
            .image-box {
              position: relative;
              display: flex;
              flex: 1;
              flex-wrap: wrap;
              padding: 4px 0;
              &-mantle {
                position: absolute;
                z-index: 3;
                width: 100%;
                height: 100%;
              }
              .upload-box {
                margin: 4px 0 4px 12px;
                &.wraing {
                  /deep/ .el-upload-dragger {
                    border-color: red;
                  }
                }
                /deep/ .el-upload-dragger {
                  width: 192px;
                  height: 135px;
                }
              }
              .image-wrap {
                width: 192px;
                height: 135px;
              }
              .upload-window {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 100%;
              }
              .image-item {
                position: relative;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 4px 0 4px 12px;
                border: 1px solid rgba(168, 182, 205, 1);
                border-radius: 6px;
                img {
                  max-width: 100%;
                  max-height: 100%;
                }
                &:hover {
                  cursor: pointer;
                  &::after {
                    position: absolute;
                    top: 0;
                    left: 0;
                    z-index: 1;
                    width: 100%;
                    height: 100%;
                    content: '';
                    background-color: rgba(0, 0, 0, 0.5);
                    border-radius: 2px;
                  }
                  .operate-btn {
                    opacity: 1;
                  }
                }
                .operate-btn {
                  position: absolute;
                  z-index: 2;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  width: 100%;
                  height: 100%;
                  opacity: 0;
                  i {
                    margin: 0 20px;
                    font-size: 20px;
                    color: #fff;
                  }
                }
              }
            }
          }
          &-right {
            display: flex;
            flex-shrink: 0;
            align-items: center;
            justify-content: center;
            width: 80px;
            border-right: 1px solid #e3e7ed;
            i {
              cursor: pointer;
            }
          }
        }
        /deep/ .ms-form {
          min-width: 1020px;
          .el-form-item {
            margin-bottom: 0 !important;
          }
          .tip-message {
            display: flex;
            align-items: center;
            color: rgba(255, 64, 79, 1);
            i {
              margin: 0 5px 0 10px;
            }
          }
        }
      }
    }
  }
  .wraing-picker {
    /deep/ .el-input__inner {
      border: 1px solid #ff404f !important;
    }
  }
  /deep/ .quali-textarea {
    textarea {
      height: 250px !important;
      min-height: 250px !important;
      overflow: auto !important;
      resize: none;
    }
  }
  .ms-pagination {
    display: flex;
    justify-content: center;
  }
}
</style>
