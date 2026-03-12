<template>
  <div class="person-edit-index">
    <!-- 用户信息 -->
    <div class="person-info">
      <ms-headline title="用户信息"></ms-headline>
      <el-form class="ms-form" key="msForm" ref="msForm" :model="msForm" :rules="rules" label-position="right" inline>
        <div class="person-info-left">
          <!-- 上传头像 -->
          <div class="person-info-avtor">
            <div class="image-box">
              <img class="avtor-img" v-if="userHead" style="width:100%;height:100%" :src="userHead" alt="" />
              <img v-if="!userHead" class="avtor-img" style="width:100%;height:100%" src="~@/assets/images/img_photo.png" alt="" />
            </div>
            <div class="btn-box">
              <ms-upload v-show="!isEdit" ref="avtorUploadRef" @fileUrl="avtorFileUrl" @success="avtorFileSuccess" accept=".jpg,.png,.jpeg" :multiple="false" :limit="1" @error="avtorFileError">
                <el-button class="ms-button ms-button-operation-32">
                  <i class="ms-button-icon" :style="btnDaoIconSvg"></i>
                  导入
                </el-button>
              </ms-upload>
              <el-button v-show="isEdit" disabled class="ms-button ms-button-operation-32">
                <i class="ms-button-icon" :style="btnDaoIconSvg"></i>
                导入
              </el-button>
              <el-button :disabled="isEdit" class="ms-button ms-button-operation-32" @click="avtorRemoves">
                <i class="ms-button-icon" :style="btnClearIconSvg"></i>
                清除
              </el-button>
            </div>
          </div>
          <!-- 右侧表单 -->
          <div class="person-info-content">
            <div>
              <el-form-item label="登录账号" prop="userNo">
                <el-input ref="userNoRef" :disabled="isEdit" style="width:291px !important" class="ms-input" v-model="msForm.userNo" clearable></el-input>
              </el-form-item>
              <!-- <el-form-item label="用户编码">
              <el-input disabled style="width:100px !important" class="ms-input" v-model="msForm.uid"></el-input>
            </el-form-item> -->
            </div>
            <div>
              <el-form-item label="用户名称" prop="userName">
                <el-input :disabled="isEdit" style="width:129px !important" class="ms-input" v-model.trim="trimmedUserName" placeholder="请输入" clearable></el-input>
              </el-form-item>
              <el-form-item label="职务">
                <el-input :disabled="isEdit" class="ms-input" style="width:124px !important" v-model="msForm.position" placeholder="请输入" clearable></el-input>
              </el-form-item>
            </div>
            <div>
              <el-form-item label="身份证号" prop="idc" label-width="59px">
                <el-input :disabled="isEdit" style="width:291px !important" class="ms-input" v-model="msForm.idc" placeholder="请输入" clearable></el-input>
              </el-form-item>
            </div>
            <div>
              <el-form-item label="联系电话" prop="mobileTel" label-width="59px">
                <el-input :disabled="isEdit" style="width:291px !important" class="ms-input" v-model="msForm.mobileTel" placeholder="请输入" clearable></el-input>
              </el-form-item>
            </div>
            <div>
              <el-form-item label="所属机构" prop="fkByUnitId.uid" :rules="rules.fkByUnitId">
                <el-select :disabled="isEdit" class="ms-select" style="width:291px !important" v-model="msForm.fkByUnitId.uid" placeholder="请选择" clearable @change="fkByUnitIdChange" filterable :filter-method="selectUnitFilter" popper-class="ms-select-popper">
                  <el-option v-for="it in unitList" :key="it.uid" :label="it.unitName" :value="it.uid"></el-option>
                </el-select>
              </el-form-item>
            </div>
            <div>
              <el-form-item label="所属科室" prop="organUidList.uid" :rules="rules.organUid">
                <el-select :disabled="isEdit" class="ms-select" style="width:129px !important" v-model="msForm.organUidList.uid" placeholder="请选择" clearable popper-class="ms-select-popper">
                  <el-option v-for="it in deptList" :key="it.uid" :label="it.deptName" :value="it.uid"></el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="状态">
                <el-radio :disabled="isEdit" class="ms-radio" v-model="msForm.ifEnable" :label="false">停用</el-radio>
                <el-radio :disabled="isEdit" class="ms-radio" v-model="msForm.ifEnable" :label="true">启用</el-radio>
              </el-form-item>
            </div>
            <el-form-item label="拒检项目" label-width="59px">
              <el-tooltip class="item" :content="getContent" placement="top-start" :disabled="!getContent">
                <RefusalIndex ref="refusalIndex" :innerWidth="291" :disabled="isEdit" @eventConfirm="eventRefusalConfirm"></RefusalIndex>
              </el-tooltip>
            </el-form-item>
          </div>
        </div>
        <!-- 右边签名 -->
        <div class="person-info-right">
          <div class="sign-box">
            <img style="width:100%;height:100%" :src="userSign" v-if="userSign" />
            <div v-if="!userSign" class="no-image-box">
              <img src="~@/assets/images/basic/im_signature.svg" />
            </div>
          </div>
          <div class="btn-box">
            <ms-upload v-show="!isEdit" ref="signUploadRef" @fileUrl="signFileUrl" @success="signFileSuccess" accept=".jpg,.png,.jpeg" :multiple="false" :limit="1" @error="signFileError">
              <el-button class="ms-button ms-button-operation-32">
                <i class="ms-button-icon" :style="btnDaoIconSvg"></i>
                导入
              </el-button>
            </ms-upload>
            <el-button v-if="isEdit" disabled class="ms-button ms-button-operation-32" style="width:68px">
              <i class="ms-button-icon" :style="btnDaoIconSvg"></i>
              导入
            </el-button>
            <el-button :disabled="isEdit" class="ms-button ms-button-operation-32" @click="signRemoves">
              <i class="ms-button-icon" :style="btnClearIconSvg"></i>
              清除
            </el-button>
          </div>
        </div>
      </el-form>
    </div>
    <div class="person-power">
      <div style="width:70%;border-right:1px solid #c6cfde">
        <!-- 角色 -->
        <ms-subtitle title="角色"></ms-subtitle>
        <!-- 角色搜索框 -->
        <div class="search-tool">
          <el-input style="width:100% !important" class="ms-input ms-input-append-button" v-model="roleValue" :disabled="isEdit" placeholder="可输入关键词进行模糊搜索" clearable>
            <el-button slot="append" icon="el-icon-search"></el-button>
          </el-input>
        </div>
        <!-- 角色表格 -->
        <div class="search-content" style="border-top:1px solid #c6cfde">
          <el-table class="ms-table" style="width: 100%;" height="100%" row-key="rid" :data="roleDataList" border stripe>
            <template slot="empty">
              <empty-index style="margin-top:50px !important;" :type="2"></empty-index>
            </template>
            <el-table-column label="操作" width="60" header-align="center" align="center">
              <template slot-scope="scope">
                <el-checkbox :disabled="isEdit || scope.row.disabled" class="ms-checkbox" @change="checkboxChange" v-model="scope.row.checked"></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column prop="roleName" label="角色名称" header-align="center" align="left"></el-table-column>
          </el-table>
        </div>
      </div>
      <div style="width:30%">
        <!-- 权限 -->
        <ms-subtitle title="权限"></ms-subtitle>
        <!-- 权限搜索框 -->
        <div class="search-tool">
          <el-input style="width:100% !important" class="ms-input ms-input-append-button" v-model="powerValue" :disabled="isEdit" placeholder="可输入关键词进行模糊搜索" clearable>
            <el-button slot="append" icon="el-icon-search"></el-button>
          </el-input>
        </div>
        <!-- 权限树 -->
        <div class="search-content">
          <ms-scrollbar-y style="height:100%">
            <el-tree class="ms-tree" ref="menuTreeRef" v-if="menuList.length" :data="menuList" node-key="uid" :default-expanded-keys="defaultExpandedKeys" :default-checked-keys="checkedKeys" :filter-node-method="menuFilterNode" :props="defaultMenuProps" show-checkbox @check="menuTreeCheckChange" :check-strictly="true"></el-tree>
            <empty-index v-if="!menuList.length" style="margin-top:50px !important;" :type="2"></empty-index>
          </ms-scrollbar-y>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import tool from '@/views/medical/register/components/layout/user/js/tool.js'
import { CodeEnum } from '@/assets/js/enum.js'
import Tools from '@/assets/js/tools.js'
export default {
  name: 'PersonEditIndex',
  props: {
    isEdit: {
      require: true,
      type: Boolean,
      default: true
    }
  },
  components: {},
  data() {
    return {
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      menuCode: 'e615d2700bd3cafa',
      defaultExpandedKeys: [],
      checkedKeys: [],
      unitList: [], //机构列表
      sourceUnitList: [],
      deptList: [], //科室列表
      roleList: [],
      menuList: [], //权限树
      sourceMenuList: [],
      sourceRoleList: [],
      userHead: '',
      userSign: '',
      msForm: {
        uid: '',
        userSign: '', //签名
        userHead: '', //头像
        userNo: '', //账号
        userName: '', //用户名
        position: '', //职务
        idc: '', //身份证号
        mobileTel: '', // 联系方式
        organUidList: {
          uid: '' //所属科室
        },
        fkByUnitId: {
          uid: '' //所属机构
        },
        ifEnable: true,
        roleCodeList: [], //角色  ---不是用来提交，用来验证是否编辑改变内容
        treeCodeList: [], //菜单\按钮
        bhkitmIdList: []
      },
      rules: {
        userNo: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入账号')
            },
            trigger: ['change', 'blur']
          }
        ],
        userName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入用户名')
            },
            trigger: ['change', 'blur']
          }
        ],
        idc: [
          {
            validator: (rule, value, callback) => {
              return tool.validatorTypeIdc(rule, value, callback, CodeEnum.CODE_TYPE_IDC.key, this)
            },
            trigger: ['change', 'blur']
          }
        ],
        mobileTel: [
          {
            required: false,
            validator: this.$msValidate.mobilePhone,
            trigger: ['change', 'blur']
          }
        ],
        organUid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择科室')
            },
            trigger: ['change', 'blur']
          }
        ],
        fkByUnitId: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择机构')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      roleValue: '',
      powerValue: '',
      fileData: undefined,
      defaultMenuProps: {
        children: 'childer',
        label: 'name'
      }
    }
  },
  watch: {
    isEdit: {
      handler(value) {
        if (value) {
          // 非编辑状态下不准许选择
          this.closeClick(this.menuList)
        } else {
          // 编辑状态下准许选择
          this.openClick(this.menuList)
        }
      }
    },
    // 树节点过滤
    powerValue: {
      handler(newV) {
        this.$refs.menuTreeRef.filter(newV)
      }
    }
  },
  computed: {
    getContent() {
      if (this.msForm.bhkitmIdList.length > 0) {
        const strArr = this.$refs.refusalIndex.getCheckDataList().map(it => it.bhkitmName)
        return strArr.join('、')
      }
      return ''
    },
    btnDaoIconSvg() {
      return `background: url(${require(`../../../../assets/images/basic/ic_daoru.svg`)}) center center no-repeat;`
    },
    btnClearIconSvg() {
      return `background: url(${require(`../../../../assets/images/basic/ic_shanchu.svg`)}) center center no-repeat;`
    },
    //显示的角色列表
    roleDataList() {
      return this.roleList.filter(item => {
        return item.roleName.indexOf(this.roleValue) !== -1
      })
    },
    // 去除“用户名称”空格
    trimmedUserName: {
      get() {
        return this.msForm.userName
      },
      set(value) {
        this.msForm.userName = value.replace(/\s+/g, '')
      }
    }
  },
  mounted() {
    window['eventTabsWillRemove'] = () => {
      this.$msSystem.windowTop()['tabsRemove'](this.menuCode)
    }
    // this.getRoleList() // 获取角色列表
    this.getUnitList() //获取机构列表
  },
  methods: {
    eventRefusalConfirm() {
      this.msForm.bhkitmIdList = this.$refs.refusalIndex.getCheckDataList().map(it => it.rid)
    },
    //所属机构过滤
    selectUnitFilter(val) {
      if (val === '') {
        this.unitList = this.sourceUnitList
      } else {
        this.unitList = this.sourceUnitList.filter(item => {
          if (item.unitName.indexOf(val) !== -1) {
            return item
          }
        })
      }
    },

    //获取角色列表
    getRoleList(resolve) {
      this.$msSystem.get(this.api + '/npe/getPermissionsList-1', {}, true, true, res => {
        this.roleList = res.roleList
        this.menuList = res.menuList
        resolve()
      })
    },
    //获取机构列表
    getUnitList() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.sourceUnitList = res.unitList
        this.unitList = res.unitList
      })
    },
    //获取科室列表
    getDeptList() {
      this.$msSystem.get(
        this.api + '/npe/getAdminDeptListByUnitUid-1',
        {
          unitUid: this.msForm.fkByUnitId.uid
        },
        true,
        true,
        res => {
          this.deptList = res.adminDeptList
        }
      )
    },
    //树节点过滤
    menuFilterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },
    // 打开树点击
    openClick(arr) {
      arr.forEach(item => {
        this.$set(item, 'disabled', false)
        if (item.childer && item.childer.length > 0) {
          this.openClick(item.childer)
        }
      })
    },
    // 禁止树点击
    closeClick(arr) {
      arr.forEach(item => {
        this.$set(item, 'disabled', true)
        if (item.childer && item.childer.length > 0) {
          this.closeClick(item.childer)
        }
      })
    },
    // 根据选择机构请求机构下的科室
    fkByUnitIdChange() {
      this.selectUnitFilter('')
      this.msForm.organUidList.uid = ''
      this.getDeptList() //获取科室列表
    },
    // 获取人员信息
    getPersonInfo(person) {
      this.$store.commit('ROUTER_LOADING', true)
      this.menuList = []
      new Promise((resolve, reject) => {
        this.getRoleList(resolve)
      }).then(() => {
        if (person.uid === '0000') {
          this.$store.commit('ROUTER_LOADING', false)
          this.msForm = {
            uid: '',
            userSign: '', //签名
            userHead: '', //头像
            userNo: '', //账号
            userName: '', //用户名
            position: '', //职务
            mobileTel: '', // 联系方式
            idc: '', //身份证号
            organUidList: {
              uid: person.organUid //所属科室
            },

            fkByUnitId: {
              uid: person.fkByUnitId //所属机构
            },
            ifEnable: true,
            roleCodeList: [], //角色
            treeCodeList: [], //菜单按钮
            bhkitmIdList: []
          }
          this.userHead = ''
          this.userSign = ''
          this.$emit('getScoureData', { ...this.msForm })
          this.$refs.refusalIndex.setClear()
          this.roleList.forEach(item => {
            this.$set(item, 'checked', false)
          })
          this.$nextTick(() => {
            this.$refs.msForm.clearValidate()
            this.$refs.userNoRef.focus()
          })
          this.getDeptList()
          return
        }

        this.$msSystem.get(
          this.api + '/npe/getUserBhkitmListByUid-1',
          {
            userUid: person.uid
          },
          true,
          true,
          res => {
            if (res.type !== '00') {
              return this.$msSystem.message(res.mess, 'error')
            }
            this.msForm.bhkitmIdList = res.bhkitmIdList
            this.$refs.refusalIndex.setEchoCheckDataCodeList([...res.bhkitmIdList])
          }
        )

        this.$msSystem.get(
          this.api + '/systematic/getUserInfoAuthList-1',
          {
            uid: person.uid
          },
          true,
          true,
          res => {
            this.$store.commit('ROUTER_LOADING', false)
            this.roleList.forEach(item => {
              this.$set(item, 'checked', false)
            })
            if (res.type !== '00') {
              return this.$msSystem.message(res.mess, 'error')
            }
            this.msForm.fkByUnitId = res.userInfo.fkByUnitId ? res.userInfo.fkByUnitId : { uid: '' }
            if (this.msForm.fkByUnitId?.uid) {
              this.fkByUnitIdChange()
            }
            if (res.userInfo.organList.length > 0) {
              const obj = res.userInfo.organList.find(item => item.fkByUnitId !== undefined)
              this.msForm.organUidList.uid = obj?.uid
            }
            this.msForm.uid = res.userInfo.uid ? res.userInfo.uid : ''
            this.msForm.userNo = res.userInfo.userNo ? res.userInfo.userNo : ''
            this.msForm.userName = res.userInfo.userName ? res.userInfo.userName : ''
            this.msForm.position = res.userInfo.position ? res.userInfo.position : ''
            this.msForm.ifEnable = res.userInfo.ifEnable !== undefined ? res.userInfo.ifEnable : true
            this.msForm.userSign = res.userInfo.userSign ? res.userInfo.userSign : ''
            this.msForm.userHead = res.userInfo.userHead ? res.userInfo.userHead : ''
            this.$nextTick(() => {
              this.$refs.signUploadRef.setInitFilePathList([])
              this.$refs.avtorUploadRef.setInitFilePathList([])
            })
            this.userHead = res.userInfo.userHead ? this.api + res.userInfo.userHead : ''
            this.userSign = res.userInfo.userSign ? this.api + res.userInfo.userSign : ''
            this.msForm.idc = res.userInfo.idc ? this.$msSm.sm4JsDecrypt(res.userInfo.idc) : ''
            this.msForm.mobileTel = res.userInfo.mobileTel ? this.$msSm.sm4JsDecrypt(res.userInfo.mobileTel) : ''
            if (this.users.uid === person.uid) {
              this.roleList = res.roleList
            }
            if (res.roleList && res.roleList.length > 0) {
              const selectRole = res.roleList.map(item => item.rid)
              this.roleList.forEach(item => {
                if (selectRole.includes(item.rid)) {
                  this.$set(item, 'checked', true)
                  this.$set(item, 'disabled', this.users.uid === person.uid)
                } else {
                  this.$set(item, 'checked', false)
                }
              })
              this.msForm.roleCodeList = selectRole
            }
            const selectPower = []
            if (res.menuList && res.menuList.length > 0) {
              res.menuList.forEach(it => {
                if (it.btnList && it.btnList.length > 0) {
                  it.btnList.forEach(item => {
                    selectPower.push({
                      uid: item.btnCode
                    })
                  })
                }
                selectPower.push({
                  uid: it.menuCode
                })
              })
            }
            if (selectPower.length > 0) {
              this.$nextTick(() => {
                this.$refs.menuTreeRef && this.$refs.menuTreeRef.setCheckedNodes(selectPower)
              })
              this.msForm.treeCodeList = selectPower.map(it => it.uid)
            }
            this.$emit('getScoureData', { ...this.msForm })
            this.$nextTick(() => {
              this.closeClick(this.menuList)
              this.$refs.msForm.clearValidate()
            })
          },
          () => {
            console.log('99999')
          }
        )
      })
    },
    avtorFileError() {
      this.$refs.avtorUploadRef.setInitFilePathList([])
    },
    //删除头像
    avtorRemoves() {
      this.userHead = ''
      this.msForm.userHead = ''
      this.$refs.avtorUploadRef && this.$refs.avtorUploadRef.deleteIndex(0)
    },
    //头像上传
    avtorFileUrl(file) {
      this.userHead = file
    },

    // 头像上传至服务器
    async uploadHeadFile() {
      await this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_7.key }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['avtorUploadRef'].submit(uid)
        }
      })
    },
    //签名上传
    signFileUrl(file) {
      this.userSign = file
    },
    // 签名上传至服务器
    async uploadSignFile() {
      await this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { willDeletePaths: this.msForm.userSign || '', folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_4.key }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['signUploadRef'].submit(uid)
        }
      })
    },
    //删除签名
    signRemoves() {
      this.userSign = ''
      this.msForm.userSign = ''
      this.$refs.signUploadRef && this.$refs.signUploadRef.deleteIndex(0)
    },
    //头像上传
    async avtorFileSuccess(filePathList) {
      this.$refs.avtorUploadRef.setInitFilePathList([])
      if (filePathList.length > 0) {
        this.msForm.userHead = filePathList[0].filePath
      }
      if (!this.ifFileSign) return this.submit()
      // 上传签名
      await this.uploadSignFile()
    },
    //签名上传成功
    signFileSuccess(filePathList) {
      this.$refs.signUploadRef.setInitFilePathList([])
      if (filePathList.length > 0) {
        this.msForm.userSign = filePathList[0].filePath
      }
      // 上传数据
      this.submit()
    },
    signFileError() {
      this.$refs.signUploadRef.setInitFilePathList([])
    },
    // 提交表单
    saveInfo() {
      this.$refs.msForm.validate(async val => {
        if (!val) return
        this.ifFileHead = this.ifUploadFile(this.userHead)
        this.ifFileSign = this.ifUploadFile(this.userSign)
        // 判断是否有图片需要上传
        if (this.ifFileHead) {
          // 上传头像
          await this.uploadHeadFile()
        }
        if (!this.ifFileHead && this.ifFileSign) {
          // 上传签名
          await this.uploadSignFile()
        }
        if (!this.ifFileSign && !this.ifFileHead) this.submit()
      })
    },

    // 判断是否有图片上传至服务器
    ifUploadFile(userSign) {
      let flag = false
      if (userSign && userSign.split(':')[0] === 'blob') {
        flag = true
      }
      return flag
    },

    // 提交
    submit() {
      const selectRole = this.roleList.filter(item => {
        if (item.checked) {
          return item
        }
      })
      const roleList = []
      if (selectRole.length > 0) {
        selectRole.forEach(item => {
          roleList.push(item.roleCode)
        })
      }

      const selectNode = this.$refs.menuTreeRef.getCheckedNodes(false, true)
      const menuCodeList = []
      const btnCodeList = []
      selectNode.forEach(item => {
        if (item.type === 0) {
          menuCodeList.push(item.uid)
        } else {
          btnCodeList.push(item.uid)
        }
      })
      this.msForm.roleCodeList = roleList
      this.msForm.menuCodeList = menuCodeList
      this.msForm.btnCodeList = btnCodeList
      const param = JSON.parse(JSON.stringify(this.msForm))
      for (const key in param) {
        if (param[key] === '') {
          delete param[key]
        }
      }
      param.organUidList = [param.organUidList.uid]
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.postJson(
        this.api + '/npe/addOrModifyUser-1',
        {
          userInfo: param
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.roleValue = ''
          this.powerValue = ''
          this.$msSystem.message(res.mess, 'success')
          this.$emit('reload', res.userInfo.userInfo)
        }
      )
    },
    // 监听树点击
    menuTreeCheckChange(obj) {
      const currentNode = this.$refs.menuTreeRef.getNode(obj)
      const checked = currentNode.checked
      // 选中一级节点联动子节点
      if (currentNode.level === 1) {
        if (checked) {
          // 判断该节点是否有下级节点，如果有那么遍历设置下级节点为选中
          currentNode.childNodes && this.setChildreChecked(currentNode.childNodes, true)
        } else {
          // 判断该节点是否有下级节点，如果有那么遍历设置下级节点为取消
          currentNode.childNodes && this.setChildreChecked(currentNode.childNodes, false)
        }
        // 选中二级级节点联动父子节点
      } else if (currentNode.level === 2) {
        if (checked) {
          // 判断该节点是否有下级节点，如果有那么遍历设置下级节点为选中
          currentNode.childNodes && this.setChildreChecked(currentNode.childNodes, true)
          // 判断是否有上级节点，如果有那么遍历设置上级节点选中
          currentNode.parent && this.setParentChecked(currentNode.parent.data)
        } else {
          currentNode.childNodes && this.setChildreChecked(currentNode.childNodes, false)
          const parentData = currentNode.parent.data
          const selectObj = this.$refs.menuTreeRef.getCheckedNodes(false, true)
          const selectObjArr = selectObj.map(it => it.notice)
          const flag = selectObjArr.some(item => {
            return item && item.indexOf(parentData.notice) != -1 && item !== parentData.notice
          })
          if (!flag) {
            this.$refs.menuTreeRef.setChecked(parentData.uid, false)
          }
        }
      } else {
        // 判断是否有上级节点，如果有那么遍历设置上级节点选中
        currentNode.parent && this.setParentChecked(currentNode.parent.data)
      }

      const selectNode = this.$refs.menuTreeRef.getCheckedNodes(false, true)
      this.msForm.treeCodeList = selectNode.map(it => it.uid)
    },

    setChildreChecked(node, isChecked) {
      node.forEach(item => {
        item.childNodes && this.setChildreChecked(item.childNodes, isChecked)
        this.$refs.menuTreeRef.setChecked(item.data.uid, isChecked)
      })
    },

    setParentChecked(data) {
      // 获取该id的父级node
      const parentNode = this.$refs.menuTreeRef.getNode(data.uid)
      // 如果该id的父级node存在父级id则继续遍历
      parentNode && parentNode.parent && this.setParentChecked(parentNode.parent.data)

      //  设置该id的节点为选中状态
      this.$refs.menuTreeRef.setChecked(data.uid, true)
    },
    // 监听表格选中
    checkboxChange() {
      this.msForm.roleCodeList = []
      this.roleList.forEach(item => {
        if (item.checked) {
          this.msForm.roleCodeList.push(item.roleCode)
        }
      })
    }
  },
  beforeDestroy() {}
}
</script>

<style lang="less" scoped>
.person-edit-index {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: auto;
  .person-info {
    width: 100%;
    min-width: 800px;
    border-bottom: 1px solid #c6cfde;
    .el-form {
      display: flex;
      width: 100%;
      height: 265px;
    }
    &-left {
      display: flex;
      padding: 8px 0 0 16px;
      .person-info-avtor {
        margin-right: 14px;
        .image-box {
          width: 138px;
          height: 173px;
          margin-bottom: 6px;
        }
        .btn-box {
          display: flex;
          justify-content: space-between;
          width: 100%;
          .ms-button {
            box-sizing: border-box;
            width: 68px !important;
            height: 32px !important;
            padding: 0 !important;
            margin-left: 0 !important;
          }
        }
      }
      .person-info-content {
        > div {
          white-space: nowrap;
        }
      }
    }
    &-right {
      padding: 8px 0 0 8px;
      .sign-box {
        width: 250px;
        height: 172px;
        margin-bottom: 6px;
        background: #fcfdff;
        border: 1px solid #a8b6cd;
        border-radius: 4px;
        .no-image-box {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 230px;
          height: 156px;
          margin: 8px auto 0;
          border: 1px dashed rgba(168, 182, 205, 1);
          border-radius: 4px;
        }
      }
      .btn-box {
        display: flex;
        justify-content: space-between;
        width: 250px;
        .ms-button {
          box-sizing: border-box;
          width: 114px !important;
          height: 32px !important;
          padding: 0 !important;
          margin-left: 0 !important;
        }
      }
    }
  }
  .person-power {
    display: flex;
    flex: 1;
    width: 100%;
    min-width: 800px;
    height: 0;
    > div {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .search-tool {
      padding: 8px 12px;
    }
    .search-content {
      flex: 1;
      height: 0;
    }
  }
}
</style>
