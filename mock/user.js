const tokens = {
  admin: {
    token: 'admin-token'
  },
  editor: {
    token: 'editor-token'
  }
}

const users = {
  'admin-token': {
    roles: ['admin'],
    introduction: 'I am a super administrator',
    avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
    name: 'Super Admin'
  },
  'editor-token': {
    roles: ['editor'],
    introduction: 'I am an editor',
    avatar: 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif',
    name: 'Normal Editor'
  }
}

// 模拟用户列表数据
const userList = [
  { id: 1, name: '张三', phone: '13800138001', role: 'super_admin', createTime: '2023-01-01 10:00:00', status: 1 },
  { id: 2, name: '李四', phone: '13800138002', role: 'admin', createTime: '2023-01-02 10:00:00', status: 1 },
  { id: 3, name: '王五', phone: '13800138003', role: 'user', createTime: '2023-01-03 10:00:00', status: 0 },
  { id: 4, name: '赵六', phone: '13800138004', role: 'user', createTime: '2023-01-04 10:00:00', status: 1 },
  { id: 5, name: '孙七', phone: '13800138005', role: 'user', createTime: '2023-01-05 10:00:00', status: 1 },
  { id: 6, name: '周八', phone: '13800138006', role: 'user', createTime: '2023-01-06 10:00:00', status: 0 },
  { id: 7, name: '吴九', phone: '13800138007', role: 'user', createTime: '2023-01-07 10:00:00', status: 1 },
  { id: 8, name: '郑十', phone: '13800138008', role: 'user', createTime: '2023-01-08 10:00:00', status: 1 }
]

module.exports = [
  // user login
  {
    url: '/vue-element-admin/user/login',
    type: 'post',
    response: config => {
      const { username } = config.body
      const token = tokens[username]

      // mock error
      if (!token) {
        return {
          code: 60204,
          message: 'Account and password are incorrect.'
        }
      }

      return {
        code: 20000,
        data: token
      }
    }
  },

  // get user info
  {
    url: '/vue-element-admin/user/info\.*',
    type: 'get',
    response: config => {
      const { token } = config.query
      const info = users[token]

      // mock error
      if (!info) {
        return {
          code: 50008,
          message: 'Login failed, unable to get user details.'
        }
      }

      return {
        code: 20000,
        data: info
      }
    }
  },

  // user logout
  {
    url: '/vue-element-admin/user/logout',
    type: 'post',
    response: _ => {
      return {
        code: 20000,
        data: 'success'
      }
    }
  },

  // user list
  {
    url: '/vue-element-admin/user/list',
    type: 'get',
    response: config => {
      const { page, size, phone, role, createTime, status } = config.query
      let filteredList = [...userList]

      // 手机号模糊匹配
      if (phone) {
        filteredList = filteredList.filter(user => user.phone.includes(phone))
      }

      // 角色精准筛选
      if (role) {
        filteredList = filteredList.filter(user => user.role === role)
      }

      // 创建时间范围筛选
      if (createTime) {
        const [startTime, endTime] = createTime.split(',')
        filteredList = filteredList.filter(user => {
          const userTime = new Date(user.createTime).getTime()
          return userTime >= new Date(startTime).getTime() && userTime <= new Date(endTime).getTime()
        })
      }

      // 用户状态筛选
      if (status && status.length > 0) {
        filteredList = filteredList.filter(user => status.includes(user.status.toString()))
      }

      // 分页
      const startIndex = (page - 1) * size
      const endIndex = startIndex + parseInt(size)
      const paginatedList = filteredList.slice(startIndex, endIndex)

      return {
        code: 20000,
        data: {
          list: paginatedList,
          total: filteredList.length
        }
      }
    }
  }
]