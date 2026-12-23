import request from '@/utils/request'

// 查询原始数据 - 铁矿石数据列表
export function listIron(query) {
  return request({
    url: '/bgzy/iron/list',
    method: 'get',
    params: query
  })
}

// 查询原始数据 - 铁矿石数据详细
export function getIron(MineID) {
  return request({
    url: '/bgzy/iron/' + MineID,
    method: 'get'
  })
}

// 新增原始数据 - 铁矿石数据
export function addIron(data) {
  return request({
    url: '/bgzy/iron',
    method: 'post',
    data: data
  })
}

// 修改原始数据 - 铁矿石数据
export function updateIron(data) {
  return request({
    url: '/bgzy/iron',
    method: 'put',
    data: data
  })
}

// 删除原始数据 - 铁矿石数据
export function delIron(MineID) {
  return request({
    url: '/bgzy/iron/' + MineID,
    method: 'delete'
  })
}
