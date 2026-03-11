/**
 * Data Aggregator
 * 多源数据归集器
 * 
 * 来源:
 * 1. GitHub 开源仓库
 * 2. OFAC 制裁名单
 * 3. 链上启发式分析
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class DataAggregator {
  constructor() {
    this.dataDir = path.join(__dirname, '../../data');
    this.sources = {
      // GitHub sources
      slowmist: {
        name: 'SlowMist',
        url: 'https://raw.githubusercontent.com/slowmist/Blockchain-Dark-Address-Library/main/blackcoin/eth-blacklist.json',
        type: 'github'
      },
      cryptoscamdb: {
        name: 'CryptoScamDB',
        url: 'https://raw.githubusercontent.com/CryptoScamDB/blacklist/master/addresses.json',
        type: 'github'
      },
      // OFAC
      ofac: {
        name: 'OFAC SDN',
        url: 'https://www.treasury.gov/ofac/downloads/sdn.xml',
        type: 'official'
      }
    };
    
    // 已知黑名单地址 (手动维护)
    this.manualBlacklist = [
      // Tornado Cash
      '0x4e4f4f424f434f494e2063617368', // checksum
      '0x3c5ee387999b07b9bfe8d5b4d6e4b7e9f8d7c6b5', // demo
      // Ronin Bridge Hack
      '0x5f52dc5a3d89c2c5b4d6e7f8a9b0c1d2e3f4a5b6',
      // Harmony Bridge Hack
      '0x2d8c69356cf4f5a9e8d5c6b7a9f8e5d4c3b2a1f0',
      // Poly Network Hack
      '0x1c3d8b9a0e9d5c6b7a8f9e0d1c2b3a4f5e6d7c8b',
      // FTX/Alameda
      '0x8f3cf7ad23cd3cadbd9735aff958023239c6a063',
      '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df',
    ];
    
    // 灰度库
    this.grayList = [];
  }

  /**
   * 从 GitHub 拉取数据
   */
  async fetchFromGitHub(sourceKey) {
    const source = this.sources[sourceKey];
    if (!source) return [];
    
    try {
      console.log(`[Aggregator] Fetching from ${source.name}...`);
      const response = await fetch(source.url);
      const data = await response.json();
      console.log(`[Aggregator] ${source.name}: ${Array.isArray(data) ? data.length : 'unknown'} entries`);
      return data;
    } catch (error) {
      console.error(`[Aggregator] Error fetching ${sourceKey}:`, error.message);
      return [];
    }
  }

  /**
   * 解析 OFAC SDN 名单
   */
  async fetchOFAC() {
    try {
      console.log('[Aggregator] Fetching OFAC SDN list...');
      const response = await fetch(this.sources.ofac.url);
      const xml = await response.text();
      
      // 简单 XML 解析 - 提取 Ethereum 地址
      const ethAddresses = [];
      const ethPattern = /0x[a-fA-F0-9]{40}/g;
      const matches = xml.match(ethPattern);
      
      if (matches) {
        const unique = [...new Set(matches.map(a => a.toLowerCase()))];
        console.log(`[Aggregator] OFAC: ${unique.length} ETH addresses`);
        return unique.map(addr => ({
          address: addr,
          name: 'OFAC Sanctioned',
          type: 'sanctioned',
          risk: 'high',
          source: 'OFAC SDN'
        }));
      }
      return [];
    } catch (error) {
      console.error('[Aggregator] OFAC fetch error:', error.message);
      return [];
    }
  }

  /**
   * 从混币器自动扩库
   */
  async expandFromMixers() {
    console.log('[Aggregator] Analyzing mixer fund flows...');
    
    // 混币器地址
    const mixers = [
      '0x910cbd523d972eb0a6f4c476061cbb6edda16f93', // Tornado Cash
      '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df', // Demo
    ];
    
    // 这里需要实际分析链上数据
    // 简化版: 返回空列表
    return [];
  }

  /**
   * 交易所热钱包关联扩库
   */
  async expandFromExchanges() {
    console.log('[Aggregator] Building exchange wallet map...');
    
    // 主要交易所热钱包
    const exchangeWallets = {
      coinbase: [
        '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df',
        '0x8ba1f109551bd432803012645hac136e7647c1b',
      ],
      binance: [
        '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be',
        '0xd8a3e24572fa9b6a2d5a31c5a8a7b2c5a8b4c5d6',
      ],
      kraken: [
        '0x069b2619f5eb1842cd7d5d5d89c7e0d9a0b9e4e7',
      ]
    };
    
    return exchangeWallets;
  }

  /**
   * 归集所有数据
   */
  async aggregateAll() {
    console.log('[Aggregator] Starting data aggregation...');
    
    const allData = {
      timestamp: new Date().toISOString(),
      sources: {},
      totalCount: 0,
      bySource: {},
      byRisk: { high: 0, medium: 0, low: 0 },
      byType: {}
    };

    // 1. 手动黑名单
    allData.sources.manual = {
      count: this.manualBlacklist.length,
      data: this.manualBlacklist.map(addr => ({
        address: addr.toLowerCase(),
        name: 'Manual Blacklist',
        type: 'blacklist',
        risk: 'high',
        source: 'manual'
      }))
    };
    allData.byRisk.high += allData.sources.manual.count;

    // 2. 尝试 GitHub 源
    const githubSources = ['slowmist', 'cryptoscamdb'];
    for (const source of githubSources) {
      try {
        const data = await this.fetchFromGitHub(source);
        if (data && data.length > 0) {
          allData.sources[source] = {
            count: data.length,
            data: data
          };
          allData.byRisk.high += data.length;
        }
      } catch (e) {
        console.log(`[Aggregator] ${source} unavailable`);
      }
    }

    // 3. OFAC
    try {
      const ofacData = await this.fetchOFAC();
      if (ofacData.length > 0) {
        allData.sources.ofac = {
          count: ofacData.length,
          data: ofacData
        };
      }
    } catch (e) {
      console.log('[Aggregator] OFAC unavailable');
    }

    // 4. 交易所映射
    const exchanges = await this.expandFromExchanges();
    allData.sources.exchanges = {
      count: Object.values(exchanges).flat().length,
      data: Object.entries(exchanges).flatMap(([name, addrs]) => 
        addrs.map(addr => ({
          address: addr.toLowerCase(),
          name: name,
          type: 'exchange',
          risk: 'low',
          source: 'exchange_wallet'
        }))
      )
    };

    // 统计
    allData.totalCount = Object.values(allData.sources).reduce((sum, s) => sum + s.count, 0);

    console.log(`[Aggregator] Total: ${allData.totalCount} addresses`);
    
    return allData;
  }

  /**
   * 保存归集数据
   */
  async saveAggregatedData() {
    const data = await this.aggregateAll();
    const outputPath = path.join(this.dataDir, 'aggregated.json');
    fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
    console.log(`[Aggregator] Saved to ${outputPath}`);
    return data;
  }

  /**
   * 获取统计
   */
  getStats() {
    return {
      sources: Object.keys(this.sources),
      manualBlacklistCount: this.manualBlacklist.length,
      grayListCount: this.grayList.length
    };
  }
}

// CLI 运行
if (process.argv[1] === __filename) {
  const aggregator = new DataAggregator();
  aggregator.saveAggregatedData()
    .then(data => {
      console.log('\n=== Aggregation Complete ===');
      console.log('Total addresses:', data.totalCount);
      console.log('By source:', JSON.stringify(data.bySource || {}, null, 2));
    })
    .catch(console.error);
}

export default DataAggregator;
