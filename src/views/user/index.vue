<template>
  <div class="app-container">
    <!-- 高级搜索面板 -->
    <div class="search-panel">
      <el-button type="text" @click="toggleSearchPanel">
        {{ searchPanelVisible ? '收起' : '展开' }}高级搜索
      </el-button>
    </div>

    <!-- 高级搜索表单 -->
    <transition name="fade">
      <div v-show="searchPanelVisible" class="search-form">
        <el-form :model="searchForm" inline>
          <el-form-item label="手机号">
            <el-input v-model="searchForm.phone" placeholder="请输入手机号" clearable />
          </el-form-item>

          <el-form-item label="角色">
            <el-select v-model="searchForm.role" placeholder="请选择角色" clearable>
              <el-option label="超级管理员" value="super_admin" />
              <el-option label="普通管理员" value="admin" />
              <el-option label="普通用户" value="user" />
            </el-select>
          </el-form-item>

          <el-form-item label="创建时间">
            <el-date-picker
              v-model="searchForm.createTime"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :picker-options="pickerOptions"
            />
          </el-form-item>

          <el-form-item label="用户状态">
            <el-checkbox-group v-model="searchForm.status">
              <el-checkbox label="启用" value="1" />
              <el-checkbox label="禁用" value="0" />
            </el-checkbox-group>
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </transition>

    <!-- 筛选条件提示 -->
    <div v-if="filterTips" class="filter-tips">
      当前筛选条件：{{ filterTips }}
    </div>

    <!-- 导出按钮 -->
    <div class="export-buttons">
      <el-button type="success" :loading="exportLoading" @click="exportSelected">
        导出选中
      </el-button>
      <el-button type="success" :loading="exportLoading" style="margin-left: 10px;" @click="exportAll">
        导出全部
      </el-button>
    </div>

    <!-- 用户列表 -->
    <el-table
      v-loading="listLoading"
      :data="userList"
      border
      stripe
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column label="用户ID" prop="id" />
      <el-table-column label="姓名" prop="name" />
      <el-table-column label="手机号" prop="phone" />
      <el-table-column label="角色" prop="role" />
      <el-table-column label="创建时间" prop="createTime" />
      <el-table-column label="用户状态" prop="status">
        <template slot-scope="scope">
          <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
            {{ scope.row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      :current-page="currentPage"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
import { fetchUserList } from '@/api/user'
import { parseTime } from '@/utils'

export default {
  name: 'UserList',
  data() {
    return {
      searchPanelVisible: false,
      searchForm: {
        phone: '',
        role: '',
        createTime: '',
        status: []
      },
      pickerOptions: {
        shortcuts: [
          {
            text: '近7天',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
              picker.$emit('pick', [start, end])
            }
          },
          {
            text: '近30天',
            onClick(picker) {
              const end = new Date()
              const start = new Date()
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
              picker.$emit('pick', [start, end])
            }
          }
        ]
      },
      filterTips: '',
      userList: [],
      selectedUsers: [],
      listLoading: false,
      exportLoading: false,
      currentPage: 1,
      pageSize: 10,
      total: 0
    }
  },
  created() {
    this.getUserList()
  },
  methods: {
    toggleSearchPanel() {
      this.searchPanelVisible = !this.searchPanelVisible
    },
    handleSearch() {
      this.currentPage = 1
      this.getUserList()
      this.generateFilterTips()
    },
    handleReset() {
      this.searchForm = {
        phone: '',
        role: '',
        createTime: '',
        status: []
      }
      this.currentPage = 1
      this.getUserList()
      this.filterTips = ''
    },
    generateFilterTips() {
      const tips = []
      if (this.searchForm.phone) {
        tips.push(`手机号: ${this.searchForm.phone}`)
      }
      if (this.searchForm.role) {
        const roleMap = {
          super_admin: '超级管理员',
          admin: '普通管理员',
          user: '普通用户'
        }
        tips.push(`角色: ${roleMap[this.searchForm.role]}`)
      }
      if (this.searchForm.createTime && this.searchForm.createTime.length === 2) {
        tips.push(`创建时间: ${parseTime(this.searchForm.createTime[0])} 至 ${parseTime(this.searchForm.createTime[1])}`)
      }
      if (this.searchForm.status.length > 0) {
        const statusMap = {
          1: '启用',
          0: '禁用'
        }
        const statusText = this.searchForm.status.map(s => statusMap[s]).join('、')
        tips.push(`用户状态: ${statusText}`)
      }
      this.filterTips = tips.join('，')
    },
    handleSelectionChange(val) {
      this.selectedUsers = val
    },
    exportSelected() {
      if (this.selectedUsers.length === 0) {
        this.$message.warning('请至少选择一条数据')
        return
      }
      this.exportData(this.selectedUsers)
    },
    exportAll() {
      if (this.userList.length === 0) {
        this.$message.warning('当前无符合条件的数据可导出')
        return
      }
      this.exportData(this.userList)
    },
    exportData(data) {
      this.exportLoading = true
      import('@/vendor/Export2Excel').then(excel => {
        const tHeader = ['用户ID', '姓名', '手机号', '角色', '创建时间', '用户状态']
        const filterVal = ['id', 'name', 'phone', 'role', 'createTime', 'status']
        const formattedData = this.formatJson(filterVal, data)
        const timestamp = new Date().getTime()
        const filename = `用户列表_${parseTime(timestamp, '{y}{m}{d}{h}{i}{s}')}`
        excel.export_json_to_excel({
          header: tHeader,
          data: formattedData,
          filename: filename,
          autoWidth: true,
          bookType: 'xlsx'
        })
        this.exportLoading = false
      })
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v => filterVal.map(j => {
        if (j === 'createTime') {
          return parseTime(v[j])
        } else if (j === 'status') {
          return v[j] === 1 ? '启用' : '禁用'
        } else if (j === 'role') {
          const roleMap = {
            super_admin: '超级管理员',
            admin: '普通管理员',
            user: '普通用户'
          }
          return roleMap[v[j]] || v[j]
        }
        return v[j]
      }))
    },
    getUserList() {
      this.listLoading = true
      const params = {
        page: this.currentPage,
        size: this.pageSize,
        ...this.searchForm
      }
      fetchUserList(params).then(response => {
        this.userList = response.data.list
        this.total = response.data.total
        this.listLoading = false
      }).catch(() => {
        this.listLoading = false
      })
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.getUserList()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.getUserList()
    }
  }
}
</script>

<style scoped>
.search-panel {
  margin-bottom: 10px;
}

.search-form {
  margin-bottom: 20px;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 4px;
}

.filter-tips {
  margin-bottom: 10px;
  padding: 10px;
  background: #e6f7ff;
  border-left: 4px solid #1890ff;
  color: #1890ff;
}

.export-buttons {
  margin-bottom: 20px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}
</style>
