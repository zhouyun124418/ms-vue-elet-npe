<template>
  <div class="physical-department-index">
    <ms-headline title="体检科室"></ms-headline>
    <el-form class="ms-form formbox" key="msForm" :rules="basicDeptFormRules" ref="basicDeptForm" :model="basicDeptForm" label-position="right">
      <!--体检科室基本信息-->
      <div class="formbox-top">
        <div style="padding:12px 0 0 12px;">
          <el-form-item label-width="100px" label="科室ID" prop="rid">
            <el-input class="ms-input" v-model="basicDeptForm.rid" maxlength="20" style="width: 100px!important;" placeholder="" clearable :disabled="true"></el-input>
          </el-form-item>
          <el-form-item label-width="59px" label="科室编码" prop="deptCode">
            <el-input class="ms-input" v-model="basicDeptForm.deptCode" maxlength="20" style="width: 100px!important;" placeholder="" clearable :disabled="isEdit"></el-input>
          </el-form-item>
          <el-form-item label-width="59px" label="科室名称" prop="deptName" :rules="basicDeptFormRules.deptName" required>
            <el-input ref="deptNameRef" style="width:200px !important" class="ms-input" v-model="basicDeptForm.deptName" maxlength="50" placeholder="" clearable :disabled="isEdit || (selectObj.ifStd && !users.ifSuperAdmin)" @input="deptNameChange"></el-input>
          </el-form-item>
          <el-form-item label-width="59px" label="科室拼音" prop="pyxName" :rules="basicDeptFormRules.pyxName" required>
            <el-input class="ms-input" v-model.trim="basicDeptForm.pyxName" maxlength="50" style="width: 100px!important;" placeholder="请输入" clearable :disabled="isEdit || (selectObj.ifStd && !users.ifSuperAdmin)" @input="pyxNameChange"></el-input>
          </el-form-item>
          <el-form-item v-if="deptObj.uid == '0000'" label-width="59px" label="采样类型" prop="collType" :rules="basicDeptFormRules.collType">
            <el-select @change.once="collTypeChange" class="ms-select" popper-class="ms-select-popper" v-model="basicDeptForm.collType" placeholder="请选择" clearable :disabled="isEdit">
              <el-option :value="null" label="无"></el-option>
              <el-option v-for="item in collTypeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-else label-width="59px" label="采样类型" prop="collType" :rules="basicDeptFormRules.collType">
            <el-select class="ms-select" popper-class="ms-select-popper" v-model="basicDeptForm.collType" placeholder="请选择" clearable :disabled="isEdit">
              <el-option :value="null" label="无"></el-option>
              <el-option v-for="item in collTypeList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label-width="59px" label="需要复核" prop="ifReview" :rules="basicDeptFormRules.ifReview">
            <el-radio class="ms-radio" :disabled="isEdit" v-model="basicDeptForm.ifReview" :label="true">是</el-radio>
            <el-radio class="ms-radio" :disabled="isEdit" v-model="basicDeptForm.ifReview" :label="false">否</el-radio>
          </el-form-item>
          <el-form-item label-width="59px" label="所属分类" prop="genCategory" required>
            <el-select class="ms-select" popper-class="ms-select-popper" v-model="basicDeptForm.genCategory" placeholder="请选择" clearable :disabled="isEdit">
              <el-option :value="1" label="体格类"></el-option>
              <el-option :value="2" label="器械类"></el-option>
              <el-option :value="3" label="化验类"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label-width="59px" label="特殊职能" prop="deptSpecFunc">
            <ms-select-simple ref="selectSimpleRef" codeTypeCode="1018" placeholder="请选择" :disabled="isEdit" @eventSimpleCodeChange="eventSimpleCodeChange"></ms-select-simple>
          </el-form-item>
          <br />
          <el-form-item v-if="basicDeptForm.deptSpecFunc == codeEnum.GRAPHICDEPT.key" label-width="80px" label="小结拼接规则" style="margin-right: 16px;">
            <el-radio class="ms-radio" v-model="basicDeptForm.deptSummaryType" :label="1" :disabled="isEdit">全部拼接</el-radio>
            <el-radio class="ms-radio" v-model="basicDeptForm.deptSummaryType" :label="0" :disabled="isEdit">只拼接异常项目</el-radio>
          </el-form-item>
          <el-form-item label-width="100px" label="现场科室" prop="ifSceneDept">
            <el-radio class="ms-radio" v-model="basicDeptForm.ifSceneDept" :label="true" :disabled="isEdit">是</el-radio>
            <el-radio class="ms-radio" v-model="basicDeptForm.ifSceneDept" :label="false" :disabled="isEdit">否</el-radio>
          </el-form-item>
          <el-form-item label-width="83px" label="检查分类" prop="checkType">
            <el-cascader ref="cascaderRef" :disabled="isEdit" class="ms-cascader" popper-class="ms-cascader-popper" :options="typeCodeLists" :clearable="true" v-model="basicDeptForm.checkType" :props="{ emitPath: false }"></el-cascader>
          </el-form-item>
        </div>
        <!-- 注意事项 -->
        <div style="padding:0 12px;">
          <el-form-item label-width="100px" style="width: 100%;" label="注意事项" prop="deptNote" :rules="basicDeptFormRules.deptNote">
            <el-tooltip :content="basicDeptForm.deptNote" :disabled="!basicDeptForm.deptNote" placement="top-start">
              <el-input class="ms-input" v-model="basicDeptForm.deptNote" maxlength="400" style="width: 100% !important;" placeholder="" clearable :disabled="isEdit"></el-input>
            </el-tooltip>
          </el-form-item>
        </div>
        <!-- 结论描述 -->
        <div style="padding:0 12px;">
          <el-form-item label-width="100px" style="width: 100%;" label="结论描述" prop="resultDesc" :rules="basicDeptFormRules.resultDesc">
            <el-tooltip :content="basicDeptForm.resultDesc" :disabled="!basicDeptForm.resultDesc" placement="top-start">
              <el-input class="ms-input" v-model="basicDeptForm.resultDesc" maxlength="400" style="width: 100% !important;" placeholder="" clearable :disabled="isEdit"></el-input>
            </el-tooltip>
          </el-form-item>
        </div>
        <div style="padding:0 12px;">
          <el-form-item label-width="100px" label="科室加项项目组合" style="width: 100%;">
            <ms-complex ref="complexRef" :disabled="isEdit" innerWidth="100%" dataPyxNameFiled="pyxName" dataNameFiled="bhkitmcombiName" dataCodeFiled="bhkitmcombiCode" dataUpCodeFiled="upBhkitmcombiCode" :ifCanSelectAll="false" @eventConfirm="getSelectedBhkitmcombiList"></ms-complex>
          </el-form-item>
        </div>
        <!-- 状态 -->
        <div style="margin:0 0 0 12px;">
          <el-form-item
            label-width="100px"
            label="序号"
            prop="num"
            :rules="[
              {
                required: true,
                validator: (rule, value, callback) => {
                  return $msValidate.message(rule, value, callback, '请输入序号')
                },
                trigger: ['change', 'blur']
              }
            ]"
          >
            <el-input class="ms-input" v-model="basicDeptForm.num" placeholder="" clearable :disabled="isEdit" @input="$msValidate.nonnegativeInteger($data['basicDeptForm'], 'num')"></el-input>
          </el-form-item>
          <el-form-item label-width="59px" label="状态" prop="ifEnable" :rules="basicDeptFormRules.ifEnable">
            <el-radio class="ms-radio" v-model="basicDeptForm.ifEnable" :label="true" :disabled="isEdit">启用</el-radio>
            <el-radio class="ms-radio" v-model="basicDeptForm.ifEnable" :label="false" :disabled="isEdit">停用</el-radio>
          </el-form-item>

          <el-form-item label-width="120px" label="是否必须传图" prop="ifMustPic">
            <el-radio class="ms-radio" v-model="basicDeptForm.ifMustPic" :label="true" :disabled="isEdit">是</el-radio>
            <el-radio class="ms-radio" v-model="basicDeptForm.ifMustPic" :label="false" :disabled="isEdit">否</el-radio>
          </el-form-item>
          <br />
          <el-form-item label-width="100px" label="科室图标" prop="deptIco">
            <div class="upload" style="display:flex;width:100%!important">
              <!-- <ms-upload v-show="!isEdit" ref="uploadRef" @fileUrl="fileUrl" @success="success" @error="fileError" accept=".png,.jpg,.jpeg" :multiple="true" :limit="1">
                <el-button class="ms-button ms-button-text-icon-28">
                  <i class="iconfont icon_op-Upload-F"></i>
                  <span style="color:rgba(0,0,0)">上传</span>
                </el-button>
              </ms-upload>
              <el-button v-show="isEdit" disabled class="ms-button ms-button-text-icon-28">
                <i class="iconfont icon_op-Upload-F"></i>
                <span style="color:rgba(0,0,0)">上传</span>
              </el-button>
              <template v-if="fileList.length > 0">
                <div class="file-box" @mouseenter="enter" @mouseleave="leave" v-for="(item, index) in fileList" :key="item.fileName">
                  <div class="file-name">
                    {{ item.fileName }}
                  </div>
                  <i class="el-icon-error" v-show="iconShow && !isEdit" @click="clearDataByIcon(index)" />
                </div>
              </template> -->
              <!-- wriggle -->
              <div class="ms-upload-image-view" v-show="fileList.length > 0">
                <img class="ms-upload-image-visible" v-if="fileList.length > 0" :src="file + fileList[0].filePath" alt="" />
                <div class="wrap">
                  <i class="iconfont icon_op-Delete-L" v-show="iconShow && !isEdit" @click="clearDataByIcon(0)"></i>
                </div>
              </div>
              <ms-upload v-show="fileList.length == 0 && !isEdit" ref="uploadRef" @fileUrl="fileUrl" @success="success" @error="fileError" accept=".png,.jpg,.jpeg" :multiple="true" :limit="1">
                <el-button class="ms-button ms-button-text-icon-28">
                  <i class="iconfont icon_op-Upload-F"></i>
                  <span style="color:rgba(0,0,0)">上传</span>
                </el-button>
              </ms-upload>
            </div>
          </el-form-item>
        </div>
      </div>
      <!-- 科室医生选择 -->
      <div class="formbox-bottom">
        <div class="formbox-bottom-left">
          <!-- <ms-subtitle title="科室医生" slotLayout="right">
            <div class="ms-subtitle-button">
              <el-button v-if="!isEdit" type="text" @click="openDoctorEdit">
                <i class="ms-subtitle-button-edit" />
                编辑
              </el-button>
            </div>
          </ms-subtitle> -->
          <div style="display: flex;align-items: center;  justify-content: space-between;background:linear-gradient(180deg, #fff, #f2f7f9);box-shadow: 0 1px 0 0 #cfd7e3 inset, 0 -1px 0 0 #cfd7e3 inset, 0 1px 0 0 #cfd7e3 inset, 0 -1px 0 0 #cfd7e3 inset;">
            <ms-tab-more :contentList="['科室医生', '结论常用语']" @eventActive="eventActive" :active="activeIndex"></ms-tab-more>
            <div class="ms-subtitle-button" style="padding-right:5px">
              <el-button v-if="!isEdit && activeIndex == 0" type="text" @click="openDoctorEdit">
                <i class="ms-subtitle-button-edit" />
                编辑
              </el-button>
              <el-button type="text" v-if="!isEdit && activeIndex == 1" @click="addConclusion">
                <i class="ms-subtitle-button-add" />
                增行
              </el-button>
            </div>
          </div>

          <div class="doctor-list-box">
            <template v-if="activeIndex == 0">
              <ms-scrollbar-y style="width:100%;height:100%" v-if="basicDeptForm.unitMapList.length">
                <el-collapse value="1" v-for="(item, index) in basicDeptForm.unitMapList" :key="index" accordion>
                  <el-collapse-item :title="item.name" name="1">
                    <el-table row-key="rid" stripe class="ms-table doctor-table" :show-header="false" :data="item.children" style="width: 100%">
                      <el-table-column prop="name" label="人员姓名" width="140" align="left" show-overflow-tooltip>
                        <template slot-scope="scope">
                          <el-tag v-if="scope.row.isHeadUser" size="mini" style="margin-right:5px">负责人</el-tag>
                          <span>{{ scope.row.name }}</span>
                        </template>
                      </el-table-column>
                      <el-table-column prop="userNo" label="账号" align="left"></el-table-column>
                      <el-table-column label="操作" width="60" align="center">
                        <template slot-scope="scope">
                          <el-button :disabled="isEdit" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteDoctor(item, scope.$index)"></el-button>
                        </template>
                      </el-table-column>
                    </el-table>
                  </el-collapse-item>
                </el-collapse>
              </ms-scrollbar-y>
              <empty-index v-if="!basicDeptForm.unitMapList.length" :type="2"></empty-index>
            </template>
            <template v-else>
              <el-table class="ms-table basic-dept-container-table" :row-key="$msSystem.uuid()" height="100%" style="width:100%" :data="basicDeptForm.conclusionExpList" border stripe highlight-current-row>
                <template slot="empty">
                  <empty-index style="" :type="2"></empty-index>
                </template>
                <el-table-column type="index" label="序号" width="55" header-align="center" align="center"></el-table-column>
                <el-table-column type="conclusion" label="常用语" header-align="center" align="left">
                  <template slot-scope="scope">
                    <el-tooltip class="item" :disabled="getconclusionD(scope.row.conclusion)" :content="scope.row.conclusion" placement="top-start">
                      <el-input :disabled="isEdit" class="ms-input" style="width: 100% !important;" v-model="scope.row.conclusion" maxlength="50" placeholder="请输入" clearable></el-input>
                    </el-tooltip>
                  </template>
                </el-table-column>
                <el-table-column type="index" label="操作" width="55" header-align="center" align="center">
                  <template slot-scope="scope">
                    <el-button :disabled="isEdit" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteConclusionRow(scope.$index)"></el-button>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </div>
        </div>
        <div class="formbox-bottom-right">
          <ms-scrollbar-y style="width:100%;height:100%">
            <!-- 检查房间 -->
            <ms-subtitle title="检查房间" slotLayout="right">
              <div class="ms-subtitle-button">
                <el-button type="text" v-if="!isEdit" @click="addRoomRow()">
                  <i class="ms-subtitle-button-add" />
                  增行
                </el-button>
              </div>
            </ms-subtitle>
            <div class="basic-dept-container-table">
              <el-table class="ms-table" row-key="rid" :data="basicDeptForm.roomList" border stripe highlight-current-row>
                <template slot="empty">
                  <empty-index style="" :type="2"></empty-index>
                </template>
                <el-table-column prop="unitUid" label="体检机构" max-width="300px" header-align="center" align="center">
                  <template slot-scope="scope">
                    <el-form-item style="width:100% !important" label-width="0" :prop="'roomList.' + scope.$index + '.unitUid'" :rules="basicDeptFormRules.unitUid">
                      <el-select :disabled="isEdit" class="ms-select ms-full-row-select" popper-class="ms-select-popper" v-model="scope.row.unitUid" placeholder="请选择" clearable style="width:100% !important">
                        <el-option v-for="item in physicalDepartmentList" :key="item.uid" :label="item.unitName" :value="item.uid"></el-option>
                      </el-select>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column prop="roomNo" label="房间" max-width="100" header-align="center" align="center">
                  <template slot-scope="scope">
                    <el-form-item label-width="0" style="width:100% !important" :prop="'roomList.' + scope.$index + '.roomNo'" :rules="basicDeptFormRules.roomNo">
                      <el-input :disabled="isEdit" class="ms-input" style="width: 100% !important;" v-model="scope.row.roomNo" maxlength="50" placeholder="请输入" clearable></el-input>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column prop="cheAddrName" label="房间位置" header-align="center" align="center">
                  <template slot-scope="scope">
                    <el-form-item label-width="0" style="width: 100% !important;" :prop="'roomList.' + scope.$index + '.cheAddrName'" :rules="basicDeptFormRules.cheAddrName">
                      <el-input :disabled="isEdit" class="ms-input" style="width: 100% !important;" v-model="scope.row.cheAddrName" maxlength="50" placeholder="请输入" clearable></el-input>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column prop="sex" label="性别" max-width="90" header-align="center" align="center">
                  <template slot-scope="scope">
                    <el-form-item label-width="0" style="width: 100% !important;" :prop="'roomList.' + scope.$index + '.sex'" :rules="basicDeptFormRules.sex">
                      <el-select :disabled="isEdit" class="ms-select ms-sex-select" popper-class="ms-select-popper" style="width: 100% !important;" v-model="scope.row.sex" placeholder="请选择" clearable>
                        <el-option :key="0" label="全部" value=""></el-option>
                        <el-option v-for="item in sexList" :key="item.codeNo" :label="item.codeName" :value="item.codeNo"></el-option>
                      </el-select>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column prop="labelList" label="标签" max-width="90" header-align="center" align="center">
                  <template slot-scope="scope">
                    <el-form-item label-width="0" style="width: 100% !important;" :prop="'roomList.' + scope.$index + '.labelList'">
                      <tag-index :ref="`personTagIndex_${scope.$index}`" innerWidth="100%" @eventConfirm="eventTagConfirm(scope.$index)" :disabled="isEdit"></tag-index>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="操作" header-align="center" align="center" width="60">
                  <template slot-scope="scope">
                    <el-button :disabled="isEdit" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteRoomRow(scope.$index)"></el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <!-- 前置科室 -->
            <ms-subtitle title="前置科室" slotLayout="right">
              <div class="ms-subtitle-button">
                <el-button type="text" v-if="!isEdit" @click="addDeptFrontRow()">
                  <i class="ms-subtitle-button-add" />
                  增行
                </el-button>
              </div>
            </ms-subtitle>
            <div class="basic-dept-container-table">
              <el-table class="ms-table" row-key="rid" :data="basicDeptForm.deptFrontList" border stripe highlight-current-row>
                <template slot="empty">
                  <empty-index style="" :type="2"></empty-index>
                </template>
                <el-table-column prop="deptName" label="体检科室" header-align="center" align="center">
                  <template slot-scope="scope">
                    <el-form-item label-width="0" style="width: 100% !important;" :prop="'deptFrontList.' + scope.$index + '.deptFrontId'" :rules="basicDeptFormRules.deptFrontId">
                      <el-select class="ms-select ms-full-row-select" popper-class="ms-select-popper" v-model="scope.row.deptFrontId" placeholder="请选择" clearable style="width: 100% !important;" :disabled="isEdit" filterable :filter-method="deparmentFilterMethod" @change="deparmentFilterMethod('')">
                        <el-option v-for="item in deptList" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
                      </el-select>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="操作" header-align="center" align="center" width="60">
                  <template slot-scope="scope">
                    <el-button :disabled="isEdit" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteDeptFrontRow(scope.$index)"></el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <!-- 关注科室 -->
            <ms-subtitle title="关注科室" slotLayout="right">
              <div class="ms-subtitle-button">
                <el-button type="text" v-if="!isEdit" @click="addDeptFollowRow()">
                  <i class="ms-subtitle-button-add" />
                  增行
                </el-button>
              </div>
            </ms-subtitle>
            <div class="basic-dept-container-table">
              <el-table class="ms-table" row-key="rid" :data="basicDeptForm.deptFollowList" border stripe highlight-current-row>
                <template slot="empty">
                  <empty-index style="" :type="2"></empty-index>
                </template>
                <el-table-column prop="deptName" label="体检科室" header-align="center" align="left">
                  <template slot-scope="scope">
                    <el-form-item label-width="0" :prop="'deptFollowList.' + scope.$index + '.followDeptId'" style="width: 100% !important;" :rules="basicDeptFormRules.followDeptId">
                      <el-select :disabled="isEdit" class="ms-select ms-full-row-select" popper-class="ms-select-popper" v-model="scope.row.followDeptId" placeholder="请选择" clearable style="width: 100% !important;" filterable :filter-method="deparmentFilterMethodTwo" @change="deparmentFilterMethodTwo('')">
                        <el-option v-for="item in deptListTwo" :key="item.rid" :label="item.deptName" :value="item.rid"></el-option>
                      </el-select>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="操作" header-align="center" align="center" width="60">
                  <template slot-scope="scope">
                    <el-button :disabled="isEdit" class="ms-button ms-button-sign-delete-20" icon="el-icon-delete" @click="deleteDeptFollowRow(scope.$index)"></el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </ms-scrollbar-y>
        </div>
      </div>
    </el-form>
    <!-- 医生编辑弹窗 -->
    <doctor-edit v-if="doctorEditRefShow" ref="doctorEditRef" @eventStdcombiConfirm="eventStdcombiConfirm"></doctor-edit>
  </div>
</template>

<script>
import Tool from '@/views/basic/dept/components/js/tool.js'
import { CodeEnum } from '@/assets/js/enum.js'
import DoctorEdit from './DoctorEdit.vue'
export default {
  name: 'PhysicalDepartmentIndex',
  components: {
    DoctorEdit
  },
  props: {
    collTypeList: {
      type: Array,
      default: () => []
    },
    sexList: {
      type: Array,
      default: () => []
    },
    isEdit: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      typeProps: {
        checkStrictly: true,
        expandTrigger: 'hover'
      },
      codeEnum: CodeEnum,
      check: CodeEnum.CODE_AUDIT.key,
      api: this.$store.state.api,
      file: this.$store.state.file,
      users: this.$store.state.users,
      deptObj: {},
      deptList: [],
      deptListTwo: [],
      sourceList: [],
      doctorList: [],
      physicalDepartmentList: [],
      dataList: [],
      basicDeptForm: {
        rid: '', //体检科室ID
        uid: '', //体检科室UID
        num: '',
        deptCode: '',
        deptName: '', //科室名称
        pyxName: '', //拼音简写
        deptNote: '', //注意事项
        collType: '', //采集类型
        // 检查分类字段
        checkType: '',
        ifReview: false, //是否复核
        ifEnable: true, //是否启用
        unitMapList: [],
        // 检查地点
        roomList: [],
        // 前置科室
        deptFrontList: [],
        // 关注科室
        deptFollowList: [],
        genCategory: '',
        deptSpecFunc: '',
        resultDesc: '',
        ifMustPic: false,
        deptSummaryType: 0,
        ifSceneDept: true,
        deptIco: '',
        conclusionExpList: []
      },

      // 检查分类集合
      typeCodeLists: [],
      fileList: [],
      iconShow: true,
      basicDeptFormRules: {
        deptName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入科室名称')
            },
            trigger: ['change', 'blur']
          }
        ],
        pyxName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入拼音')
            },
            trigger: ['change', 'blur']
          }
        ],
        unitUid: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择体检机构')
            },
            trigger: ['change', 'blur']
          }
        ],
        deptFrontId: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择体检科室')
            },
            trigger: ['change', 'blur']
          },

          {
            validator: (rule, value, callback) => {
              this.validateRepeat(value, callback, 0)
            },
            trigger: ['change', 'blur']
          }
        ],
        collType: [
          {
            validator: (rule, value, callback) => {
              if (value === '') {
                return callback(new Error('请选择类型'))
              }
              callback()
            },
            trigger: ['change', 'blur']
          }
        ],
        roomNo: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入房间')
            },
            trigger: ['change', 'blur']
          }
        ],
        cheAddrName: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请输入房间位置')
            },
            trigger: ['change', 'blur']
          }
        ],
        followDeptId: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择体检科室')
            },
            trigger: ['change', 'blur']
          },
          {
            validator: (rule, value, callback) => {
              this.validateRepeat(value, callback, 1)
            },
            trigger: ['change', 'blur']
          }
        ],
        genCategory: [
          {
            required: true,
            validator: (rule, value, callback) => {
              return this.$msValidate.message(rule, value, callback, '请选择类别')
            },
            trigger: ['change', 'blur']
          }
        ]
      },
      selectDoctorList: [],
      selectObj: {},
      doctorEditRefShow: false,
      activeIndex: 0,
      bhkitmcombiList: [] //项目组合List
    }
  },
  created() {
    this.getBhkitmcombiList()
  },
  mounted() {
    // 获取检查分类码表
    this.getCacheData()
    // 获取科室
    this.getDeptList()
    // 获取体检机构
    this.getPhysicalDepartmentList()

    this.$msApiCache.simpleCodeCacheValue(this, '1018', data => {
      console.log(data)
    })
  },
  computed: {
    //已经选中的用工单位不让选
    selectedComponyList() {
      return this.msForm.workCrptList.map(it => it.rid)
    }
  },
  watch: {
    //传递过来对象
    deptObj: {
      handler(newObj) {
        this.selectObj = newObj
        if (newObj.uid !== '0000') {
          this.getPhysicalDepartmentDetail() //修改则请求详情接口
        } else {
          this.$msSystem.get(
            this.api + '/npe/getDeptMaxCode-1',
            {},
            true,
            true,
            res => {
              this.newAdd(res.type !== '00' ? '' : res.deptCode)
            },
            () => {
              this.newAdd('')
            }
          )
        }
      },
      deep: true
    },
    // 监视选中的医生
    selectDoctorList: {
      handler(newList) {
        // 判断当前页面是否已有医生信息
        if (this.basicDeptForm.unitMapList.length === 0) {
          const arr = []
          newList.forEach(item => {
            // 找到对应的机构
            const obj = arr.find(it => {
              if (item.unitUid === it.uid) {
                return it
              }
            })
            // 找不到就push整个机构
            if (obj === undefined) {
              arr.push({
                uid: item.unitUid,
                name: item.unitName,
                children: [
                  {
                    uid: item.uid.substring(32),
                    name: item.name,
                    userNo: item.userNo,
                    isHeadUser: item.isHeadUser
                  }
                ]
              })
            } else {
              // 找到了,就将医生push到对应的children里
              obj.children.push({
                uid: item.uid.substring(32),
                name: item.name,
                userNo: item.userNo,
                isHeadUser: item.isHeadUser
              })
            }
          })
          // 最后赋值到表单
          this.basicDeptForm.unitMapList = arr
        } else {
          //如果页面存在机构医生，则获取机构uid数组
          const formMap = this.basicDeptForm.unitMapList.map(item => item.uid)
          //获取弹窗传递过来的机构uid数组
          const dialogMap = [...new Set(newList.map(item => item.unitUid))]
          formMap.forEach(item => {
            if (!dialogMap.includes(item)) {
              this.basicDeptForm.unitMapList.splice(
                this.basicDeptForm.unitMapList.findIndex(it => it.uid === item),
                1
              )
            } else {
              const formObj = this.basicDeptForm.unitMapList.find(it => it.uid === item)
              const formObjChildren = formObj.children
              const formObjArr = formObj.children.map(it => it.uid)
              const dialogArr = newList.map(it => it.uid.substring(32))
              formObjArr.forEach(item => {
                if (!dialogArr.includes(item)) {
                  formObjChildren.splice(
                    formObjChildren.findIndex(it => it.uid === item),
                    1
                  )
                } else {
                  const tempChild = formObjChildren.find(child => child.uid === item)
                  const newObj = newList.find(it => it.uid.substring(32) === item)
                  this.$set(tempChild, 'isHeadUser', newObj.isHeadUser)
                }
              })
              dialogArr.forEach(it => {
                if (!formObjArr.includes(it)) {
                  const index = newList.findIndex(i => i.uid.substring(32) === it)
                  formObjChildren.push({
                    uid: it,
                    name: newList[index].name,
                    userNo: newList[index].userNo,
                    isHeadUser: newList[index].isHeadUser
                  })
                }
              })
            }
          })
        }
      },
      deep: true
    }
  },
  methods: {
    getSelectedBhkitmcombiList() {
      // console.log(this.$refs.complexRef.getCheckDataList())
    },
    //获取项目组合
    getBhkitmcombiList() {
      this.$msSystem.get(this.api + '/npe/getBhkitmcombiList-1', {}, true, true, result => {
        if (result.type == '00') {
          this.bhkitmcombiList = this.flattenTree(result.bhkitmcombiList)
          this.$nextTick(() => {
            this.$refs.complexRef && this.$refs.complexRef.setLinearDataList(this.bhkitmcombiList)
          })
        } else if (result.type === '99') {
          this.$router.push({ name: 'MsError', params: { mess: result.mess } })
        } else {
          this.$msSystem.message(`${result.mess}`, 'error')
        }
      })
    },

    flattenTree(tree) {
      let result = []

      tree.forEach(node => {
        // 将当前节点添加到结果数组中
        result.push(node)

        // 如果当前节点有子节点，则将子节点添加到结果数组中
        if (node.children) {
          result = result.concat(node.children)
          // 移除当前节点的 children 字段
          delete node.children
        }
      })
      return result.filter(item => item.ifEnable)
    },
    getconclusionD(value) {
      if (this.isEdit && value) {
        return false
      } else {
        return true
      }
    },
    addConclusion() {
      this.basicDeptForm.conclusionExpList.push({
        rid: '',
        num: this.basicDeptForm.conclusionExpList.length + 1,
        conclusion: ''
      })
    },
    // 结论常用语删除
    deleteConclusionRow(index) {
      this.basicDeptForm.conclusionExpList.splice(index, 1)
    },
    // 标签选中
    eventActive(index) {
      this.activeIndex = index
    },
    newAdd(code) {
      this.basicDeptForm = {
        rid: '', //体检科室ID
        uid: '', //体检科室UID
        num: this.$parent.treeData.length,
        deptCode: code,
        deptName: '', //科室名称
        pyxName: '', //拼音简写
        deptNote: '', //注意事项
        collType: null, //采集类型
        ifReview: false, //是否复核
        ifEnable: true, //是否启用
        unitMapList: [],
        // 检查地点
        roomList: [],
        // 前置科室
        deptFrontList: [],
        // 关注科室
        deptFollowList: [],
        genCategory: '',
        deptSpecFunc: '',
        ifMustPic: false,
        resultDesc: '',
        ifSceneDept: true,
        deptSummaryType: 0,
        conclusionExpList: []
      }
      this.fileList = []
      this.$emit('getSourceData', { ...this.basicDeptForm })
      this.$nextTick(() => {
        this.$refs.selectSimpleRef.setEchoCodeNo('')
        this.$refs.basicDeptForm.clearValidate()
        this.$refs.deptNameRef.focus()
      })
    },
    getCacheData() {
      this.$msApiCache.simpleCodeCacheValue(this, CodeEnum.CODE_AUDIT.key, res => {
        this.typeCodeLists = Tool.generateSimpleCodeOptions(res)
      })
    },
    convertToHierarchy(arr) {
      // 用于存储父子级关系的对象
      const map = {}

      // 遍历数组
      arr.forEach(obj => {
        const { codeTypeCode, codeTypeName, codeNo, codeName } = obj

        // 创建父级对象
        const parent = {
          label: codeTypeName,
          value: codeTypeCode,
          children: []
        }

        // 创建子级对象
        const child = {
          label: codeName,
          value: codeNo
        }

        // 如果父级不存在，添加到map中
        if (!map[codeTypeCode]) {
          map[codeTypeCode] = parent
        }

        // 将子级添加到父级的children数组中
        map[codeTypeCode].children.push(child)
      })

      // 返回map对象中的所有父级对象，即转换后的数据
      return Object.values(map)
    },
    //体检类型切换
    collTypeChange() {
      this.basicDeptForm.ifSceneDept = false
    },
    // 人员标签选择
    eventTagConfirm(index) {
      const labelList = (this.$refs[`personTagIndex_${index}`] && this.$refs[`personTagIndex_${index}`].getCheckDataList()) || []
      this.basicDeptForm.roomList[index].labelList = labelList.map(e => e.labelCode)
    },
    eventSimpleCodeChange() {
      const obj = this.$refs.selectSimpleRef.getSimpleCode()
      this.basicDeptForm.deptSpecFunc = obj ? obj.codeNo : null
      this.basicDeptForm.deptSummaryType = ''
      if (this.basicDeptForm.deptSpecFunc == CodeEnum.GRAPHICDEPT.key) this.basicDeptForm.deptSummaryType = 0
    },
    //保存
    save() {
      this.$refs.basicDeptForm.validate(async val => {
        if (!val) return
        if (!this.basicDeptForm.ifEnable) {
          const res = await this.$msSystem
            .windowTop()
            .vm.$confirm('体检科室停用后将无法录入科室检查结果，确认是否停用？', '信息提示', { customClass: 'ms-message-box', iconClass: 'iconfont icon_td-Reconfirm-F', confirmButtonClass: 'ms-button ms-button-primary-28', cancelButtonClass: 'ms-button ms-button-secondary-28', confirmButtonText: '确认', showCancelButton: true, cancelButtonText: '取消', closeOnClickModal: false, type: 'warning' })
            .catch(err => err)
          if (res !== 'confirm') {
            return
          }
        }
        const personList = []
        this.basicDeptForm.headExpList = []
        if (this.basicDeptForm.unitMapList.length > 0) {
          this.basicDeptForm.unitMapList.forEach(item => {
            item.children.forEach(it => {
              personList.push({
                uid: it.uid
              })
              if (it.isHeadUser) {
                this.basicDeptForm.headExpList.push({
                  headUserUid: it.uid,
                  headUser: it.name
                })
              }
            })
          })
        }
        if (personList.length > 0) {
          this.basicDeptForm.userInfoList = personList
        }
        this.basicDeptForm.ifCollection = !this.basicDeptForm.collType ? false : true
        const extraItmcombiIdList = this.$refs.complexRef.getCheckDataList()
        this.basicDeptForm.extraItmcombiIdList = extraItmcombiIdList.map(item => item.rid)
        this.basicDeptForm.conclusionExpList = this.basicDeptForm.conclusionExpList || []
        this.basicDeptForm.conclusionExpList = this.basicDeptForm.conclusionExpList.filter(item => item.conclusion !== '')
        this.$msSystem.postJson(this.api + '/npe/addOrModifyDept-1', this.basicDeptForm, true, true, res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.$msSystem.message(res.mess, 'success')
          this.$emit('reload', res.dept)
        })
      })
    },
    // 前置科室筛选方法
    deparmentFilterMethod(val) {
      if (val !== '') {
        this.deptList = this.sourceList.filter(item => {
          if (item.deptName.indexOf(val) !== -1 || item.pyxName.indexOf(val) !== -1 || item.pyxName.indexOf(val.toUpperCase()) !== -1) {
            return item
          }
        })
      } else {
        this.deptList = JSON.parse(JSON.stringify(this.sourceList))
      }
    },
    // 关注科室筛选方法
    deparmentFilterMethodTwo(val) {
      if (val !== '') {
        this.deptListTwo = this.sourceList.filter(item => {
          if (item.deptName.indexOf(val) !== -1 || item.pyxName.indexOf(val) !== -1 || item.pyxName.indexOf(val.toUpperCase()) !== -1) {
            return item
          }
        })
      } else {
        this.deptListTwo = JSON.parse(JSON.stringify(this.sourceList))
      }
    },
    // 获取科室
    getDeptList() {
      this.$msSystem.get(
        this.api + '/npe/getSelectDeptList-1',
        {
          ifContainSpec: true,
          ifPower: true
        },
        true,
        true,
        res => {
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          this.deptList = res.deptList
          this.deptListTwo = res.deptList
          this.sourceList = res.deptList
        }
      )
    },
    // 获取体检机构
    getPhysicalDepartmentList() {
      this.$msSystem.get(this.api + '/npe/getChildUnitList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.physicalDepartmentList = res.unitList
      })
    },
    //获取科室详情
    getPhysicalDepartmentDetail() {
      this.$store.commit('ROUTER_LOADING', true)
      this.$msSystem.get(
        this.api + '/npe/getDept-1',
        {
          rid: this.deptObj.rid
        },
        true,
        true,
        res => {
          this.$store.commit('ROUTER_LOADING', false)
          if (res.type !== '00') {
            return this.$msSystem.message(res.mess, 'error')
          }
          res.dept.collType = !res.dept.collType ? null : res.dept.collType
          res.dept.deptSpecFunc = res.dept.deptSpecFunc || ''
          res.dept.deptSummaryType = res.dept?.deptSummaryType
          this.basicDeptForm = res.dept
          this.fileList = []
          if (this.basicDeptForm.deptIco !== '') {
            const arr = this.basicDeptForm.deptIco?.split(',')
            arr?.forEach(item => {
              this.fileList.push({
                fileName: item?.split('/')[item?.split('/').length - 1],
                filePath: item
              })
            })
            this.$refs.uploadRef && this.$refs.uploadRef.setInitFilePathList([...this.fileList])
          }
          this.$refs.selectSimpleRef.setEchoCodeNo(this.basicDeptForm.deptSpecFunc || null)
          if (this.basicDeptForm.headExpList && this.basicDeptForm.headExpList.length > 0) {
            const headUserUidList = this.basicDeptForm.headExpList.map(item => item.headUserUid)
            this.basicDeptForm.unitMapList?.forEach(item => {
              item.children.forEach(it => {
                this.$set(it, 'isHeadUser', headUserUidList.includes(it.uid))
              })
            })
          }
          this.$emit('getSourceData', { ...this.basicDeptForm })
          this.$nextTick(() => {
            // 人员标签
            if (this.basicDeptForm.roomList && this.basicDeptForm.roomList.length) {
              this.basicDeptForm.roomList.forEach((e, index) => {
                this.$refs[`personTagIndex_${index}`] && this.$refs[`personTagIndex_${index}`].setEchoCheckDataCodeList(e.labelList || [])
              })
            }
            this.$refs.basicDeptForm.clearValidate()
            this.$refs.complexRef && this.$refs.complexRef.setEchoCheckDataCodeList(res.dept?.extraItmcombiCodeList || [])
          })
        }
      )
    },
    deptNameChange() {
      this.basicDeptForm.pyxName = this.$msBases.pyCamelChars(this.basicDeptForm.deptName).toUpperCase()
    },
    pyxNameChange() {
      this.basicDeptForm.pyxName = this.$msBases.pyCamelChars(this.basicDeptForm.pyxName).toUpperCase()
    },
    // 医生编辑确认
    eventStdcombiConfirm(val) {
      this.selectDoctorList = val
    },
    // 科室医生编辑
    openDoctorEdit() {
      this.$msSystem.get(this.api + '/npe/getDeptDoctorList-1', {}, true, true, res => {
        if (res.type !== '00') {
          return this.$msSystem.message(res.mess, 'error')
        }
        this.doctorList = res.unitList
        const totalArr = []
        const headUser = []
        this.basicDeptForm.unitMapList.forEach(item => {
          const obj = this.doctorList.find(it => it.uid === item.uid)
          if (obj !== undefined) {
            const arr = []
            this.getSelectNode(obj, arr)
            item.children.forEach(it => {
              arr.forEach(i => {
                if (i.uid.substring(32) === it.uid) {
                  totalArr.push({
                    uid: i.uid,
                    name: i.name,
                    unitName: i.unitName,
                    organName: i.organName,
                    unitUid: i.unitUid,
                    userNo: i.userNo,
                    organUid: i.organUid
                  })
                }
              })
              if (it.isHeadUser) {
                headUser.push(it.uid)
              }
            })
          }
        })
        this.doctorEditRefShow = true
        this.$nextTick(() => {
          this.$refs.doctorEditRef.deptList = JSON.parse(JSON.stringify(this.doctorList))
          this.$refs.doctorEditRef.bhkitmList = totalArr
          this.$refs.doctorEditRef.headUser = headUser
          this.$refs.doctorEditRef.itemVisible = true
        })
      })
    },
    //检验前置科室、关注科室是否重复
    validateRepeat(value, callback, flag) {
      let obj = []
      if (!flag) {
        obj = this.basicDeptForm.deptFrontList.filter(item => item.deptFrontId === value)
      } else {
        obj = this.basicDeptForm.deptFollowList.filter(item => item.followDeptId === value)
      }
      if (obj.length > 1) {
        return callback(new Error('不要重复选择!'))
      }
      callback()
    },
    getSelectNode(obj, arr) {
      if (obj.children === undefined) {
        return arr.push(obj)
      }
      obj.children.forEach(it => {
        this.getSelectNode(it, arr)
      })
    },
    // 检查地点增行
    addRoomRow() {
      const obj = {
        cheAddrName: '',
        unitUid: '',
        roomNo: '',
        sex: '',
        labelList: []
      }
      if (this.physicalDepartmentList.length === 1) {
        obj.unitUid = this.physicalDepartmentList[0].uid
      }
      this.basicDeptForm.roomList.push(obj)
    },
    // 删除医生
    deleteDoctor(parent, index) {
      parent.children.splice(index, 1)
      if (parent.children.length === 0) {
        this.basicDeptForm.unitMapList.splice(
          this.basicDeptForm.unitMapList.findIndex(it => it.uid === parent.uid),
          1
        )
      }
    },
    // 检查地点删行
    deleteRoomRow(index) {
      this.basicDeptForm.roomList.splice(index, 1)
    },
    // 前置科室增行
    addDeptFrontRow() {
      this.basicDeptForm.deptFrontList.push({
        deptFrontId: ''
      })
    },
    // 前置科室删行
    deleteDeptFrontRow(index) {
      this.basicDeptForm.deptFrontList.splice(index, 1)
    },
    // 关注科室增行
    addDeptFollowRow() {
      this.basicDeptForm.deptFollowList.push({
        followDeptId: ''
      })
    },
    // 关注科室删行
    deleteDeptFollowRow(index) {
      this.basicDeptForm.deptFollowList.splice(index, 1)
    },
    // 上传文件
    fileUrl(file) {
      this.$msSystem.get(this.api + '/npe/generateUploadFileUid-1', { folderType: CodeEnum.ANNEX_PATH_DEPT_TYPE_11.key }, true, true, data => {
        if (data.type === '00') {
          const uid = data.uid
          this.$refs['uploadRef'].submit(uid)
        }
      })
    },
    success(filePathList) {
      this.fileList = []
      filePathList.forEach(item => {
        if (this.fileList.findIndex(it => it.fileName == item.fileName) == -1) {
          this.fileList.push(item)
          this.basicDeptForm.deptIco = this.fileList.length > 0 ? this.fileList.map(it => it.filePath).join(',') : null
        }
      })
    },

    fileError() {
      this.$refs.uploadRef.setInitFilePathList([])
    },
    // 鼠标移出
    leave() {
      this.iconShow = false
      this.$forceUpdate()
    },
    // 鼠标进入
    enter() {
      this.iconShow = true
      this.$forceUpdate()
    },
    // 点击输入框的×号，清空输入框中的内容
    clearDataByIcon(index) {
      this.fileList.splice(index, 1)
      this.$refs.uploadRef.deleteIndex(index)
      this.basicDeptForm.deptIco = this.fileList.length > 0 ? this.fileList.map(it => it.filePath).join(',') : null
      this.$forceUpdate()
    }
  }
}
</script>

<style>
.el-cascader-node.in-active-path,
.el-cascader-node.is-active,
.el-cascader-node.is-selectable.in-checked-path {
  color: #3953b3 !important;
}
.el-cascader-panel .el-cascader-menu .el-cascader-menu__list .el-icon-check {
  opacity: 0;
}
</style>
<style lang="less" scoped>
/deep/ .ms-form .ms-cascader .el-input.is-disabled .el-input__inner {
  background: transparent !important;
  background-color: transparent !important;
}
/deep/ .ms-form .el-form-item .ms-cascader .el-input .el-input__inner:hover {
  border-color: #c6cfde !important;
}
.file-box {
  position: relative;
  max-width: 200px;
  .file-name {
    width: 100%;
    margin: 0 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .el-icon-error {
    position: absolute;
    top: -2px;
    right: -5px;
    font-size: 14px !important;
    color: #a7acb3;
    cursor: pointer;
  }
}
.basic-info-index {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  // background: rgb(242, 247, 249);
}
.symptom-box {
  &-title {
    height: 30px;
    line-height: 30px;
    color: #14285d !important;
    background: #dee6ee !important;
    > div {
      border-bottom: none !important;
    }
  }
  &-content {
    display: flex;
    flex-wrap: wrap;
    width: 100%;
    border-bottom: 1px solid #c6cfde;
    .flex-line {
      border-right: 1px solid #c6cfde;
    }
    .symptom-box-row:last-child {
      .symptom-box-col {
        border-bottom: none !important;
      }
    }
    &.evenLine {
      .symptom-box-row:nth-last-child(-n + 2) {
        .symptom-box-col {
          border-bottom: none !important;
        }
      }
    }
  }
  .symptom-box-row {
    display: flex;
    .symptom-box-col {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 5px 10px;
      font-size: 12px;
      border-bottom: 1px solid #c6cfde;
      &:nth-child(n + 2) {
        border-left: 1px solid #c6cfde;
      }
    }
  }
}
/deep/.empty-index {
  padding-bottom: 20px;
}
.ms-form {
  /deep/.ms-cascader-area .ms-input {
    width: 361px !important;
  }
  .info-box {
    padding-top: 10px;
  }
  .add-box {
    display: flex;
    align-items: center;
    padding-left: 15px;
    cursor: pointer;
    i {
      margin-right: 4px;
      font-size: 16px;
      color: #2683eb;
    }
  }
  /deep/.ms-cascader {
    height: 28px !important;
    line-height: 28px !important;
    user-select: none !important;
    .el-input {
      .el-input__inner {
        height: 28px !important;
        padding: 0 26px 0 8px !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        line-height: 26px !important;
        color: #202937 !important;
        background: #fcfdff !important;
        border: 1px solid #c6cfde !important;
        border-radius: 4px !important;
        &:hover {
          border-color: #2683eb !important;
        }
        &:focus {
          border-color: #2683eb !important;
          outline: none !important;
          box-shadow: 0 0 6px 0 rgba(0, 98, 255, 0.3) !important;
        }
      }
      .el-input__suffix {
        // height: 28px !important;
        right: 0 !important;
        width: 26px !important;
        .el-icon-circle-close {
          line-height: 26px !important;
          transition: none !important;
          &::before {
            font-size: 12px !important;
            color: #a7acb3 !important;
            content: '' !important;
          }
        }
        .el-icon-arrow-down {
          line-height: 28px !important;
          transform: rotateZ(180deg);
          &::before {
            font-size: 15px !important;
            color: #9caac2 !important;
            content: '' !important;
          }
          &.is-reverse {
            transform: rotateZ(0);
          }
        }
      }
    }
    .el-cascader__tags {
      flex-wrap: unset !important;
      align-items: center !important;
      margin-left: 3px !important;
      overflow: auto !important;
      &::-webkit-scrollbar {
        height: 0 !important;
      }
      .el-cascader__search-input {
        margin: 2px 0 2px 6px !important;
        &::placeholder {
          font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
          font-size: 12px !important;
          font-weight: 400 !important;
          color: #999 !important;
        }
      }
      .el-tag {
        &.el-tag--info {
          height: 20px !important;
          padding: 0 6px !important;
          line-height: 20px !important;
          color: #202937 !important;
          background: #f2f4f8 !important;
          border: 0.5px solid #d8d8d8 !important;
          .el-tag__close {
            color: white !important;
            background: #a7acb3 !important;
          }
          .el-icon-close {
            transform: scale(0.65) !important;
          }
        }
      }
      .el-cascader__input {
        width: 0 !important;
        margin-left: 6px !important;
        font-family: 'Harmony Regular', 'Microsoft YaHei', '微软雅黑' !important;
        font-size: 12px !important;
        font-weight: 400 !important;
        color: #202937 !important;
      }
    }
  }
}
/deep/ .ms-form .el-form-item.is-error .ms-cascader {
  .el-input__inner {
    border-color: #ff404f !important;
    box-shadow: 0 1px 1px 0 #ff404f33, 0 1px 2px 0 #ff404f4d inset !important;
  }
}
/deep/ .ms-table .el-table__body tr:last-child td {
  // border-bottom: 1px solid #c6cfde !important;
}
.table-action {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  .icon_op-AddLine-L {
    color: #2683eb !important;
    cursor: pointer !important;
    &.disabled {
      cursor: not-allowed !important;
    }
  }
  .icon_op-SubtractLine-L {
    color: #f5636f !important;
    cursor: pointer !important;
    &.disabled {
      cursor: not-allowed !important;
    }
  }
  .icon_op-Delete-L {
    font-size: 14px !important;
    color: #202937 !important;
    cursor: pointer !important;
    &.disabled {
      cursor: not-allowed !important;
    }
  }
}
.physical-department-index {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}
.formbox {
  display: flex;
  flex: 1;
  flex-direction: column;
  width: 100%;
  height: 0;
  /deep/ .el-form-item__error {
    text-align: left !important;
  }
  &-bottom {
    display: flex;
    flex: 1;
    width: 100%;
    height: 0;
    border-top: 1px solid #c6cfde;
    &-left {
      display: flex;
      flex-direction: column;
      width: 290px;
      border-right: 1px solid #c6cfde;
      /deep/ .doctor-list-box {
        flex: 1;
        height: 0;
        .el-collapse {
          border-bottom: none;
        }
        .el-collapse-item__header {
          height: 24px;
          padding: 0 15px 0 13px;
        }
        .el-collapse-item__wrap {
          background: transparent;
          border-bottom: none;
        }
        .doctor-table {
          width: 100%;
          .el-table__body tr td {
            // border-bottom: 1px solid #e3e7ed !important;
          }
          .el-table__body tr:first-of-type td {
            border-top: 1px solid #e3e7ed !important;
          }
        }
      }
    }
    &-right {
      flex: 1;
      width: 0;
    }
  }
}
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
    content: url('../../../../../assets/images/basic/edit.svg');
  }
  &-add {
    content: url('../../../../../assets/images/basic/add.svg');
  }
}
.dept-level-table {
  flex: none;
  /deep/ .el-table__row td {
    // border-bottom: 1px solid #e3e7ed !important;
  }
  /deep/ .el-table__expand-icon {
    position: absolute;
    top: 4px;
    right: 17px;
  }
  /deep/ .el-table__placeholder {
    width: 0;
  }
  /deep/ .el-table__indent {
    padding-left: 0 !important;
  }
  /deep/ .el-table__body-wrapper {
    background: #f2f7f9;
  }
  /deep/ .expanded > td:first-child {
    border-right: none !important;
  }
  /deep/.el-table__empty-block {
    display: none !important;
    height: 0;
  }
}
.basic-dept-container-table {
  /deep/ .el-table__row td {
    height: 36px;
    // border-bottom: 1px solid #e3e7ed !important;
    .cell {
      padding: 0 !important;
    }
  }
}
.ms-upload-image-view {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  cursor: pointer;
  user-select: none;
  background: #fcfdff;
  border: 1px dashed #a8b6cd;
  border-radius: 2px;
  &-icon {
    position: absolute;
    top: 0;
    left: 2px;
  }
  .ms-upload-image-visible {
    width: 48px;
    height: 48px;
    object-fit: contain;
  }
  .icon_op-Delete-L {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 10;
    display: none;
    width: 100%;
    height: 100%;
    font-size: 18px;
    line-height: 72px;
    color: #fff;
    text-align: center;
    cursor: pointer;
    background: rgba(0, 0, 0, 0.5);
  }
  &:hover .icon_op-Delete-L {
    display: block;
  }
}
.ms-upload-image-view-hide {
  border: none;
}
</style>
