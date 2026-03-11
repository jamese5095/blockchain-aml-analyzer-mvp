/**
 * Gray List Manager
 * 灰度库管理器
 * 
 * 用途: 存储未经验证但有潜在风险的地址
 * 规则: 不参与正式评分，仅供展示和审核
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class GrayListManager {
  constructor() {
    this.dataDir = path.join(__dirname, '../../data');
    this.grayListPath = path.join(this.dataDir, 'graylist.json');
    this.grayList = this.loadGrayList();
    
    // 信任等级 (用于后续评分权重)
    this.trustLevels = {
      ofac: { level: 1, name: 'OFAC SDN', risk: 'high' },
      slowmist: { level: 2, name: 'SlowMist', risk: 'high' },
      cryptoscamdb: { level: 3, name: 'CryptoScamDB', risk: 'medium' },
      community: { level: 4, name: 'Community Report', risk: 'medium' },
      heuristic: { level: 5, name: 'Heuristic Analysis', risk: 'low' },
      manual: { level: 6, name: 'Manual Review', risk: 'pending' }
    };
  }

  /**
   * 加载灰度库
   */
  loadGrayList() {
    try {
      if (fs.existsSync(this.grayListPath)) {
        const data = fs.readFileSync(this.grayListPath, 'utf-8');
        return JSON.parse(data);
      }
    } catch (e) {
      console.error('Error loading graylist:', e);
    }
    return {
      addresses: [],
      lastUpdated: null
    };
  }

  /**
   * 保存灰度库
   */
  saveGrayList() {
    try {
      this.grayList.lastUpdated = new Date().toISOString();
      fs.writeFileSync(this.grayListPath, JSON.stringify(this.grayList, null, 2));
      return true;
    } catch (e) {
      console.error('Error saving graylist:', e);
      return false;
    }
  }

  /**
   * 添加地址到灰度库
   */
  add(address, source = 'manual', metadata = {}) {
    const addr = address.toLowerCase();
    
    // 检查是否已存在
    if (this.grayList.addresses.find(a => a.address === addr)) {
      return { success: false, message: 'Address already in graylist' };
    }
    
    const trustInfo = this.trustLevels[source] || this.trustLevels.manual;
    
    this.grayList.addresses.push({
      address: addr,
      source: source,
      sourceName: trustInfo.name,
      trustLevel: trustInfo.level,
      riskLevel: trustInfo.risk,
      addedAt: new Date().toISOString(),
      metadata: metadata,
      status: 'pending' // pending, approved, rejected
    });
    
    this.saveGrayList();
    
    return { success: true, message: 'Address added to graylist' };
  }

  /**
   * 批量添加
   */
  addBatch(addresses, source = 'manual', metadata = {}) {
    const results = {
      added: 0,
      skipped: 0,
      errors: []
    };
    
    for (const addr of addresses) {
      const result = this.add(addr, source, metadata);
      if (result.success) {
        results.added++;
      } else {
        results.skipped++;
      }
    }
    
    return results;
  }

  /**
   * 审核地址 (移入正式库或黑名单)
   */
  review(address, decision, notes = '') {
    // decision: 'approve' | 'reject' | 'blacklist'
    // 实际移入逻辑需要调用主实体库
    
    return {
      success: true,
      decision,
      message: `Address ${decision === 'approve' ? 'approved' : decision === 'blacklist' ? 'blacklisted' : 'rejected'}`,
      note: notes
    };
  }

  /**
   * 获取灰度库列表
   */
  getList(options = {}) {
    const { source, status, limit = 100, offset = 0 } = options;
    
    let list = [...this.grayList.addresses];
    
    // 过滤
    if (source) {
      list = list.filter(a => a.source === source);
    }
    if (status) {
      list = list.filter(a => a.status === status);
    }
    
    // 分页
    const total = list.length;
    list = list.slice(offset, offset + limit);
    
    return {
      addresses: list,
      total,
      limit,
      offset,
      bySource: this.getStatsBySource()
    };
  }

  /**
   * 按来源统计
   */
  getStatsBySource() {
    const stats = {};
    for (const addr of this.grayList.addresses) {
      if (!stats[addr.source]) {
        stats[addr.source] = { count: 0, name: addr.sourceName };
      }
      stats[addr.source].count++;
    }
    return stats;
  }

  /**
   * 搜索灰度库
   */
  search(address) {
    const addr = address.toLowerCase();
    return this.grayList.addresses.find(a => a.address === addr) || null;
  }

  /**
   * 删除地址
   */
  remove(address) {
    const addr = address.toLowerCase();
    const index = this.grayList.addresses.findIndex(a => a.address === addr);
    
    if (index === -1) {
      return { success: false, message: 'Address not found' };
    }
    
    this.grayList.addresses.splice(index, 1);
    this.saveGrayList();
    
    return { success: true, message: 'Address removed from graylist' };
  }

  /**
   * 模拟从数据源导入到灰度库
   */
  async importFromAggregator(aggregatedData) {
    const results = { added: 0, skipped: 0 };
    
    for (const [sourceKey, sourceData] of Object.entries(aggregatedData.sources)) {
      if (!sourceData.data) continue;
      
      for (const entry of sourceData.data) {
        const addr = entry.address?.toLowerCase();
        if (!addr) continue;
        
        const result = this.add(addr, sourceKey, entry);
        if (result.success) {
          results.added++;
        } else {
          results.skipped++;
        }
      }
    }
    
    return results;
  }
}

// 导出单例
const grayListManager = new GrayListManager();
export { GrayListManager, grayListManager };
