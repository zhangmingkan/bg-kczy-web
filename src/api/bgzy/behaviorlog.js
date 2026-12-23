import request from '@/utils/request'

// 查询用户行为日志列表
export function listBehaviorlog(query) {
  return request({
    url: '/bgzy/behaviorlog/list',
    method: 'get',
    params: query
  })
}

// 查询用户行为日志详细
export function getBehaviorlog(logId) {
  return request({
    url: '/bgzy/behaviorlog/' + logId,
    method: 'get'
  })
}

// 新增用户行为日志
export function addBehaviorlog(data) {
  return request({
    url: '/bgzy/behaviorlog',
    method: 'post',
    data: data
  })
}

// 修改用户行为日志
export function updateBehaviorlog(data) {
  return request({
    url: '/bgzy/behaviorlog',
    method: 'put',
    data: data
  })
}

// 删除用户行为日志
export function delBehaviorlog(logId) {
  return request({
    url: '/bgzy/behaviorlog/' + logId,
    method: 'delete'
  })
}

// 按行为模块统计
export function getBehaviorModuleStat(query) {
  return request({
    url: '/bgzy/behaviorlog/stat/module',
    method: 'get',
    params: query
  })
}

// 按操作IP统计
export function getBehaviorIpStat(query) {
  return request({
    url: '/bgzy/behaviorlog/stat/ip',
    method: 'get',
    params: query
  })
}

// 按登录账号统计
export function getBehaviorUserStat(query) {
  return request({
    url: '/bgzy/behaviorlog/stat/user',
    method: 'get',
    params: query
  })
}

// 按日统计
export function getBehaviorDailyStat(query) {
  return request({
    url: '/bgzy/behaviorlog/stat/daily',
    method: 'get',
    params: query
  })
}
