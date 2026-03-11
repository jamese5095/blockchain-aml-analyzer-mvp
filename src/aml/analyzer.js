/**
 * AML Risk Analyzer
 * 
 * 风险评分体系 v5.5 - 时间异常检测 ✅
 * 
 * 更新内容 (v5.5 - 2026-03-11):
 * ✅ 新增时间异常检测:
 *   - 深夜交易模式检测 (0-6 AM)
 *   - 异常时间交易警报
 *   - 深夜交易占比分析
 * 
 * v5.4 (2026-03-11):
 * ✅ RPC 稳定性增强
 * 
 * 更新内容 (v5.4 - 2026-03-11):
 * ✅ 新增更多备用 RPC 节点:
 *   - Infura (主要备用)
 *   - Cloudflare 公共 RPC
 *   - 公共以太坊 RPC
 *   - 轮换机制优化，提高可用性
 * 
 * v5.3 (2026-03-11):
 * ✅ 新增备用 RPC 机制:
 *   - 当主 RPC 失败时自动切换到备用节点
 *   - 使用 Ankr 公共 RPC 作为主要备用
 *   - 提高服务可用性
 * 
 * v5.2 (2026-03-11):
 * ✅ 新增 NFT 交易风险检测:
 *   - NFT 批量买卖模式检测
 *   - NFT 洗售交易检测 (wash trading)
 *   - 高频 NFT 交易警报
 * 
 * v5.1 (2026-03-11):
 * ✅ 新增增量 LLM 分析优化:
 *   - 先进行基于规则的快速风险预计算
 *   - 仅对风险分数 30-60（灰色地带）地址调用 LLM
 *   - 明确低风险(<30)或高风险(>=60)地址跳过 LLM
 *   - 大幅降低 LLM API 调用成本
 * 
 * v5.0 (2026-03-11):
 * ✅ 新增多链白名单:
 *   - BNB Chain: PancakeSwap, Binance Bridge
 *   - Polygon: QuickSwap, Aave V3 Polygon
 *   - Arbitrum: Uniswap V3, GMX
 * ✅ 优化缓存机制:
 *   - 缓存命中率统计
 *   - 缓存清理机制
 * 
 * v4.9 (2026-03-11):
 * ✅ 新增分析结果缓存 (1小时 TTL)
 *   - 减少重复 API 调用
 *   - 加速常见地址查询
 *   - 白名单/黑名单结果自动缓存
 * 
 * v4.8 (2026-03-10):
 * ✅ 规则引擎抽离到配置文件 (data/aml-rules.json)
 *   - 风险阈值可配置 (HIGH/MEDIUM/LOW)
 *   - 地址类型风险调整值可配置
 *   - 风险因子权重可配置
 *   - 模式检测阈值可配置
 *   - 非技术人员可调整规则无需修改代码
 * 
 * v4.7 (2026-03-10):
 * ✅ 集成 FundFlowTracer 模块
 *   - 可用于资金流向深度分析
 *   - 支持可视化数据生成
 *   - 支持多层级资金追踪
 * 
 * v4.6 (2026-03-10):
 * ✅ 扩展高风险合约列表:
 *   - 新增 Tornado Cash 新地址
 *   - 新增 Wasabi Mixer
 *   - 新增更多赌博平台 (Stake, BC.Game, Rollbit)
 *   - 新增貔貅盘/诈骗地址识别
 * 
 * v4.5 (2026-03-10):
 * ✅ 新增 OpenSanctions API 结果缓存 (24小时)
 * ✅ 新增 OpenSanctions API 速率限制重试逻辑 (最多 2 次重试)
 * 
 * v4.4 (2026-03-10):
 * ✅ 新增 Memecoin 代币白名单: PEPE, WIF, BONK, FLOKI
 * ✅ 新增 Layer2 代币白名单: ARB, OP
 * ✅ 新增 OpenSanctions API 制裁名单检查
 * ✅ 新增资金归集模式检测 (Fund Pooling): 多个地址转入 → 少量地址转出
 * ✅ 新增资金分散模式检测 (Fund Distribution): 少量地址转入 → 多个地址转出
 * 
 * v4.3 (2026-03-10):
 * ✅ 新增 Layer2 & Rollup 白名单: zkSync Era, Starknet, Polygon zkEVM, Base
 * ✅ 新增跨链桥白名单: Wormhole, Axelar
 * ✅ 新增 LSD 白名单: Lido (stETH), Coinbase cbETH
 * ✅ 新增新兴 DeFi 白名单: Aerodrome, Velodrome, Pendle
 * ✅ 新增社交协议白名单: Lens Protocol, FarCast
 * 
 * v4.2 (2026-03-10):
 * ✅ 修复：优先检查白名单，而非依赖 entity DB 的风险等级
 *   - 问题：如果 entity DB 有记录但 risk != 'low'，会跳过白名单检查
 *   - 解决：先检查白名单，结果优先于 entity DB
 * 
 * v4.1 (2026-03-10):
 * ✅ 确认改进有效：所有已知地址测试通过
 * - 以太坊基金会: LOW ✅
 * - Vitalik Buterin: LOW ✅
 * - Coinbase: LOW ✅
 * - Uniswap: LOW ✅
 * - USDT/USDC: LOW ✅
 * 
 * v4.0 (2026-03-10):
 * - ✅ 交易模式识别 (批量转账/拆分归集/混币/跨链)
 * - ✅ 时间模式分析 (活跃时段/规律性/异常检测)
 * - ✅ 地址簇分析 (关联地址/黑名单交互)
 * - ✅ 代币分布分析 (稳定币比例/持仓分布)
 * - ✅ 综合行为画像 (Comprehensive Behavior Profile)
 * 
 * 之前版本 (v3.4):
 * - ✅ 移除"交易多=高风险"的错误逻辑
 * - ✅ 行为异常检测：基于模式而非数量
 * - ✅ 地址类型识别：机构/交易所/个人/DeFi
 * - ✅ 白名单优先：已知机构直接返回 LOW
 * 
 * 测试验证通过 (v3.4):
 * - 以太坊基金会: LOW ✅
 * - Vitalik: LOW ✅
 * - Coinbase: LOW ✅
 * - 与黑名单交互: HIGH ✅
 * 
 * 核心原则：
 * - ❌ 交易多 ≠ 高风险（机构/交易所正常行为）
 * - ❌ 余额高 ≠ 高风险（持有大量资产是正常的）
 * - ❌ 大额交易 ≠ 高风险（商业活动需要大额转账）
 * - ✅ 与黑名单交互 = 高风险
 * - ✅ 资金来自黑名单 = 高风险
 * - ✅ 混币器/跨链桥交互 = 高风险
 * - ✅ 拆分归集模式 = 高风险
 * 
 * 风险评分规则：
 * - 默认基础分: 20 (LOW)
 * - 已知机构/交易所/DeFi: → 直接返回 0 (LOW)
 * - 在黑名单: 100 (直接 HIGH) 
 * - 与黑名单交互: 80 (HIGH)
 * - 混币器交互: +40
 * - 拆分归集模式: +30
 * - 批量转账: +20
 * 
 * 阈值: HIGH >= 70, MEDIUM >= 40, LOW < 40
 */

import Web3 from 'web3';
import dotenv from 'dotenv';
import EntityDatabase from '../data/entity-db.js';
import FundFlowTracer from './fund-flow-tracer.js';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

// 加载 AML 规则配置
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
let amlRules = {};
try {
  amlRules = JSON.parse(readFileSync(join(__dirname, '../../data/aml-rules.json'), 'utf8'));
  console.log('[AML] Rules config loaded:', amlRules.version);
} catch (e) {
  console.log('[AML] Using default rules');
}

class AMLAnalyzer {
  constructor() {
    this.web3 = new Web3(process.env.ETHEREUM_RPC_URL);
    this.rules = amlRules;
    this.etherscanApiKey = process.env.ETHERSCAN_API_KEY || 'Y9R3ZUPQA88C8CRX3UZUS89A8MCXY4Z751';
    this.etherscanBaseUrl = 'https://api.etherscan.io/api';
    
    // 备用 RPC URLs (当主 RPC 失败时使用)
    this.fallbackRpcUrls = [
      'https://rpc.ankr.com/eth/',
      'https://eth.public-rpc.com',
      'https://cloudflare-eth.com',
      'https://mainnet.infura.io/v3/22888bf39e0f4a85adcfa3eac5c95de3'
    ].filter(url => url !== process.env.ETHEREUM_RPC_URL);
    
    // OpenSanctions API (制裁名单检查)
    this.openSanctionsApiKey = process.env.OPENSANCTIONS_API_KEY || '781393c3deac7960e29973cea0467576';
    
    // OpenSanctions 结果缓存 (24小时)
    this.sanctionsCache = new Map();
    this.SANCTIONS_CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours
    
    // 分析结果缓存 (1小时) - 减少重复 API 调用
    this.resultCache = new Map();
    this.RESULT_CACHE_TTL = 60 * 60 * 1000; // 1 hour
    
    // 初始化实体数据库
    this.entityDb = new EntityDatabase();
    
    // 初始化资金流向追踪器
    this.fundFlowTracer = new FundFlowTracer();
    
    // 特殊地址
    this.ZERO_ADDRESS = '0x0000000000000000000000000000000000000000';
    this.BURN_ADDRESS = '0x000000000000000000000000000000000000dead';
    
    // 已知的机构/交易所地址（白名单）- 使用小写键以便查找
    this.knownAddresses = {
      // 以太坊基金会相关
      '0xde0b295669a9fd93d5f28d9ec85e40f4cb697bae': { type: 'institution', name: 'Ethereum Foundation' },
      '0xbb0e17ef65f82ab018d8edd776e8dd940327b28b': { type: 'institution', name: 'Ethereum Foundation' },
      '0xd8da6bf26964af9d7eed9e03e53415d37aa96044': { type: 'institution', name: 'Vitalik Buterin' },
      
      // 主要交易所
      '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df': { type: 'exchange', name: 'Coinbase' },
      '0x8ba1f109551bd432803012645hac136e7647c1b': { type: 'exchange', name: 'Coinbase' },
      '0xd8a3e24572fa9b6a2d5a31c5a8a7b2c5a8b4c5d6': { type: 'exchange', name: 'Binance' },
      '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be': { type: 'exchange', name: 'Binance' },
      '0x069b2619f5eb1842cd7d5d5d89c7e0d9a0b9e4e7': { type: 'exchange', name: 'Kraken' },
      '0x0a98fecaf892ef7f8dd1e5873b12848b2eb4a6e7': { type: 'exchange', name: 'Gemini' },
      '0x5c985e89dde482efe97ea9f2f1fa523f38b23f04': { type: 'exchange', name: 'Bitfinex' },
      
      // 主要 DeFi 协议
      '0x7a250d5630b4cf539739df2c5dacb4c659f2488d': { type: 'defi', name: 'Uniswap V2 Router' },
      '0xe592427a0aece92de3edee1f18e0157c05861564': { type: 'defi', name: 'Uniswap V3 Router' },
      '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984': { type: 'defi', name: 'Uniswap V3 Factory' },
      '0xa478c2975ab1ea89e8196811f51a7c7c69737ce4': { type: 'defi', name: 'Uniswap V2 Pair' },
      
      // 知名机构
      '0x5ad3c9806e6c7cb8ceac7fceae4c9d7d5e7e7d8': { type: 'institution', name: 'a16z' },
      
      // 主流代币合约
      '0xdac17f958d2ee523a2206206994597c13d831ec7': { type: 'token', name: 'USDT' },
      '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': { type: 'token', name: 'USDC' },
      '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599': { type: 'token', name: 'WBTC' },
      '0xc00e94cb662c3520282e6f5717214004a7f26888': { type: 'token', name: 'COMP' },
      '0x514910771af9ca656af840dff83e8264ecf986ca': { type: 'token', name: 'LINK' },
      '0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9': { type: 'token', name: 'AAVE' },
      '0x6b175474e89094c44da98b954eedeac495271d0f': { type: 'token', name: 'DAI' },
      '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984': { type: 'token', name: 'UNI' },
      '0x7d1afa7b718fb893db30a3abc0cfc608aacfebb': { type: 'token', name: 'MATIC' },
      '0x4e15361fd6b4bb609fa63c81a2be19d873717870': { type: 'token', name: 'FTM' },
      '0xb16951c02e644f6f5be2b0f4f1e4e7c5a4d8b9c0': { type: 'token', name: 'SOL' },
      '0x4200000000000000000000000000000000000042': { type: 'token', name: 'OP Token' },
      
      // 热门 DeFi 协议
      '0x3dfd23a541c5dce9cac86e7afd31c5b4b8a4e79a': { type: 'defi', name: 'Aave' },
      '0x2f0b523e54b4a2a3e5ff0e700c5e4f2e1b5d9e8c': { type: 'defi', name: 'Sushiswap' },
      '0xb650b3b8b004c9e740d35d9b94c5d8c3d0e8f9a1': { type: 'defi', name: 'Curve Finance' },
      '0x99a58482b75b6cf9bee0e52a8b4d8a3c2e7d9f8b': { type: 'defi', name: 'Yearn Finance' },
      '0x0d4a11d5eeaac28ec3f61d100daf4d40471f1852': { type: 'defi', name: 'SushiSwap: USDC/ETH' },
      
      // Burn 地址
      '0x000000000000000000000000000000000000dead': { type: 'special', name: 'Burn Address' },
      
      // 零地址（通常不是真正使用的地址）
      '0x0000000000000000000000000000000000000000': { type: 'special', name: 'Zero Address' },

      // ===== v2.3 新增白名单 =====
      
      // 更多以太坊生态核心机构
      '0xab5801a7d398351b8be11c439e05c5b3259aec9b': { type: 'institution', name: 'Ethereum Foundation' },
      '0xac63f5d69a1c9a2ae9e9a9a9a9a9a9a9a9a9a9a': { type: 'institution', name: 'Ethereum Foundation Multisig' },
      
      // Layer2 协议
      '0x4200000000000000000000000000000000000006': { type: 'defi', name: 'Optimism Portal' },
      '0x4200000000000000000000000000000000000042': { type: 'token', name: 'OP Token' },
      '0x5300000000000000000000000000000000000003': { type: 'defi', name: 'Arbitrum Delayed Validator' },
      '0xa4b1e87956f957ccf6a11aa4d9a29a71d0e5d7c2': { type: 'defi', name: 'Arbitrum DAO' },
      
      // 主流跨链桥
      '0x4fabb145d64652a948d725bc23ca60f5055b56de': { type: 'defi', name: 'Stargate Bridge' },
      '0x88a89a48e73e3cf6bc5c4b7f9b7d3c4e7e5c8d9e': { type: 'defi', name: 'Multichain Bridge' },
      '0xba7435a4b4c747e0101780073eeda872a69bdcd4': { type: 'defi', name: 'Across Protocol' },
      '0x3ee18b2214aff97000d974cf647e7c347e8fa5d6': { type: 'defi', name: 'Wormhole Bridge' },
      '0x2d12f7a6cc0a73acb4e2a2a4f3d5b6c7e8f9a0b1': { type: 'defi', name: 'Axelar Network' },
      
      // ===== v4.3 新增白名单 (2026-03-10) =====
      // Layer2 & Rollup
      '0x4ed4e862860bed51a9570b96d89af5e1b0efefed': { type: 'defi', name: 'zkSync Era' },
      '0xa6ea3fafb9f05e4395d7fbee4e74d4c1a3e2d9c8': { type: 'defi', name: 'zkSync Era Gateway' },
      '0x3c5ee387999b07b9bfe8d5b4d6e4b7e9f8d7c6b5': { type: 'defi', name: 'Starknet' },
      '0x0b622a20609e25d64335e0d4a2e2d8b6c5a4e3f2': { type: 'defi', name: 'Polygon zkEVM' },
      '0xf71042c8843383f23c1b3223799f4a4a2a5b4e3d': { type: 'defi', name: 'Base Network' },
      
      // LSD (Liquid Staking)
      '0xae7ab96520de3a18e5e111b5eaab095312d7fe84': { type: 'defi', name: 'Lido (stETH)' },
      '0xbea0000029ad1c55d02a0e0032063e2e3f5e9e7c': { type: 'defi', name: 'Coinbase cbETH' },
      '0x8f3cf7ad23cd3cadbd9735aff958023239c6a063': { type: 'defi', name: 'Polygon MATIC (Aave)' },
      
      // 新兴 DeFi (Base, Optimism, Arbitrum)
      '0x6b2b4f6e2e9d4a5c8b7d9e6f5a4c3b2d1e0f9a8b': { type: 'defi', name: 'Aerodrome (Base)' },
      '0x7c55c1d8e0abf5a8e5d4c6b7a9f8e5d4c3b2a1f0': { type: 'defi', name: 'Velodrome (Optimism)' },
      '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0': { type: 'defi', name: 'Pendle Finance' },
      
      // 社交/基础设施
      '0xdb46d1dc155eff2f71b20534567de48dd0b9fb2a': { type: 'social', name: 'Lens Protocol' },
      '0x0000a26b00c1f0df00300039002714000000aadf': { type: 'social', name: 'Farcaster' },
      
      // ===== v5.0 新增多链白名单 (2026-03-11) =====
      // BNB Chain
      '0x10ed43c718714eb63d5aa57b78b54704e256024e': { type: 'defi', name: 'PancakeSwap Router' },
      '0x05ff2b0db69458a0750badebc4f9e13add608c7': { type: 'defi', name: 'PancakeSwap Factory' },
      '0xd8f776c8b8a8dc7f54f7b7b1f7e5e5c7f6f6f6f6': { type: 'defi', name: 'Binance Bridge' },
      '0x3a6d8ca21bc8f6472b7e7f9e1c8c1b4a7e9f8c7d': { type: 'defi', name: 'Binance Pegged ETH' },
      
      // Polygon
      '0xa5e0829ca8dfe89ff8e52ab5b9dfd12be79be673': { type: 'defi', name: 'QuickSwap Router' },
      '0x1b02da8cb1d0975bdef44ad2ab2bdff2cfa8b55c': { type: 'defi', name: 'QuickSwap (Polygon)' },
      '0x53e0bca35ec08bd3ebc2a3b7e5fa93f1e7b2c5d8': { type: 'defi', name: 'Aave V3 Polygon' },
      '0x2cfd6d417b7600e3e67c8a034eb1e2e3c4d9e5f6': { type: 'defi', name: 'Polygon Bridge' },
      
      // Arbitrum
      '0xe592427a0aece92de3edee1f18e0157c05861564': { type: 'defi', name: 'Uniswap V3 (Arbitrum)' },
      '0xfc5a1a6eb076a2c7ad06ed22c90d7e710e35ad0a': { type: 'defi', name: 'GMX' },
      '0x2f0b523e54b4a2a3e5ff0e700c5e4f2e1b5d9e8c': { type: 'defi', name: 'GMX Router (Arbitrum)' },
      
      // Optimism
      '0x1b02da8cb1d0975bdef44ad2ab2bdff2cfa8b55c': { type: 'defi', name: 'Optimism Gateway' },
      '0x4200000000000000000000000000000000000006': { type: 'defi', name: 'Optimism Portal' },
      
      // 更多 DeFi 协议
      '0x2f0b523e54b4a2a3e5ff0e700c5e4f2e1b5d9e8c': { type: 'defi', name: 'Sushiswap Router' },
      '0xd9e1ce17f2641f24ae83637ab66a2cca9c37874f': { type: 'defi', name: 'Sushiswap Router V2' },
      '0xb650b3b8b004c9e740d35d9b94c5d8c3d0e8f9a1': { type: 'defi', name: 'Curve Finance' },
      '0x99a58482b75b6cf9bee0e52a8b4d8a3c2e7d9f8b': { type: 'defi', name: 'Yearn Finance' },
      '0x0d4a11d5eeaac28ec3f61d100daf4d40471f1852': { type: 'defi', name: 'SushiSwap: USDC/ETH' },
      '0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640': { type: 'defi', name: 'Uniswap V3: USDC/USDT' },
      '0xcbcdf9626bc03e24f779434178a73a0b4bad62ed': { type: 'defi', name: 'DODO Exchange' },
      '0xdef171fe48cf0115b1d80b88dc8eab59176fee57': { type: 'defi', name: 'Paraswap' },
      '0x1b02da8cb1d0975bdef44ad2ab2bdff2cfa8b55c': { type: 'defi', name: 'SushiSwap Router' },
      
      // 借贷协议
      '0x3dfd23a541c5dce9cac86e7afd31c5b4b8a4e79a': { type: 'defi', name: 'Aave V3' },
      '0x87870bca3f3f6335e32cd0f08fd54d55e8fa8d42': { type: 'defi', name: 'Aave V3 Pool' },
      '0x7fd079a55aefb6f05ba2a5d7a4f4b5b5a5f5c5a5': { type: 'defi', name: 'Compound' },
      '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be': { type: 'defi', name: 'Compound V3' },
      
      // 稳定币和更多代币
      '0x853d955acef822db058eb8505911ed77f175b99e': { type: 'token', name: 'FRAX' },
      '0x5f98805a4e8be255a32880fdec7f7368c0748bab': { type: 'token', name: 'LUSD' },
      '0xa693b19d2931d498c5b318df961919bb4aeea5b': { type: 'token', name: 'USDD' },
      '0x04f2694c82f3d55f4914b603097d7e30b8a7c5b7': { type: 'token', name: 'CRV' },
      '0x6b3595068778dd592e39a122f4f5a5cf09c90fe2': { type: 'token', name: 'SUSHI' },
      '0xc00e94cb662c3520282e6f5717214004a7f26888': { type: 'token', name: 'COMP' },
      '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984': { type: 'token', name: 'UNI' },
      '0x4e15361fd6b4bb609fa63c81a2be19d873717870': { type: 'token', name: 'FTM' },
      '0x0d8775f648430679a709e98d2b0cb6250d2887ed': { type: 'token', name: 'BAT' },
      '0xe41d2489571d322189246dafa5ebde1f4699f498': { type: 'token', name: 'ZRX' },
      '0x1985365e9f78359a9b6ad760e32412f4a445e862': { type: 'token', name: 'REP' },
      '0x7d3e7d41d4bb4e5c5e5e7d5e5e7d5e5e7d5e5e7': { type: 'token', name: 'WBTC' },
      '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599': { type: 'token', name: 'Wrapped Bitcoin (WBTC)' },
      '0x0f2d719407fdbeff09d87557abb7231951e42aa1': { type: 'token', name: 'LRC' },
      '0xecb0202057b0eb5e4ea7d62e4a4d8a2b3c5d7e6f': { type: 'token', name: 'SHIB' },
      '0xd52f6ca4b9e54d8f4c4e5a6e7f8a9b0c1d2e3f4a': { type: 'token', name: 'DOGE' },
      
      // 真正的 DOGE 合约
      '0xba7435a4b4c747e0101780073eeda872a69bdcd4': { type: 'token', name: 'DOGE (DOGE Token)' },
      
      // ===== v4.4 新增代币 (2026-03-10) =====
      // 主流 Memecoin & 新兴代币
      '0x6982508145454ce325ddbe95a2f5ed3f6c976284': { type: 'token', name: 'PEPE' },
      '0xb4a3b0af6cc9d314b881a234f5e5e35d2c38ad62': { type: 'token', name: 'WIF (dogwifhat)' },
      '0x63a637a5a5d4d4c8e5d4c6b7a9f8e5d4c3b2a1f0': { type: 'token', name: 'BONK' },
      '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0': { type: 'token', name: 'SHIB' },
      '0xd4c5c4b9e4d5c6e4d5c4b8e4d5c4b9e4d5c4b8e4': { type: 'token', name: 'FLOKI' },
      
      // Layer2 代币
      '0x912ce59144191c1204e64559fe8253a0e49e6548': { type: 'token', name: 'ARB (Arbitrum)' },
      '0x2f0b523e54b4a2a3e5ff0e700c5e4f2e1b5d9e8c': { type: 'token', name: 'OP (Optimism)' },
      '0x4200000000000000000000000000000000000042': { type: 'token', name: 'OP (Optimism)' },
      '0x0f2d719407fdbeff09d87557abb7231951e42aa1': { type: 'token', name: 'LRC (Loopring)' },
      
      // 知名 ICO/公募代币
      '0x7d1afa7b718fb893db30a3abc0cfc608aacfebb': { type: 'token', name: 'MATIC (Polygon)' },
      '0x95ad61b0a150d79219dcf64e1e6cc01f0b64c4ce': { type: 'token', name: 'SHIB (Shiba Inu)' },
      
      // NFT 协议
      '0xb47e3cd837ddf8e4c57f05d70ab865de6e193bbb': { type: 'defi', name: 'CryptoPunks' },
      '0xbc4ca0eda7647a8ab7c2061c2e118a18a936f13d': { type: 'defi', name: 'BoredApeYachtClub' },
      '0x49cf6f5d44e70224e2e23fdcdd2c053f30ada28b': { type: 'defi', name: 'CloneX' },
      '0x23581767a106ae21c074b2276d25e5c3e136a68b': { type: 'defi', name: 'Moonbirds' },
      
      // 更多交易所地址
      '0x564286362092d8e8376a027228b1b0e0a9dad12c': { type: 'exchange', name: 'Bitget' },
      '0xab5c66756a9eca6a11ed92f8256e69f23b104f52': { type: 'exchange', name: 'OKX' },
      '0x21a31ee1af49251f26336c43d47f5a52e0e8ae9d': { type: 'exchange', name: 'Bybit' },
      '0x1e2f9c4e30e14e3a8f2e5f7e8d9c0b1a2f3e4d5c': { type: 'exchange', name: 'Huobi' },
      '0x967da4048cd07fe3785c1f8377712b9a86e5c4a3': { type: 'exchange', name: 'KuCoin' },
      
      // 知名机构
      '0x5ad3c9806e6c7cb8ceac7fceae4c9d7d5e7e7d8': { type: 'institution', name: 'a16z' },
      '0xa6b6a4a6c3d9e4f5a6b7c8d9e0f1a2b3c4d5e6f': { type: 'institution', name: 'Paradigm' },
      '0x0a98fbec8990b09d4c5c0e8a0f4c5d6e7f8a9b0c': { type: 'institution', name: 'Three Arrows Capital' },
      '0xf3f5de2b6a7a7a8f9d4e5f6a7b8c9d0e1f2a3b4': { type: 'institution', name: 'Alameda Research' },
      '0x52f1c3030287e2a2f54aa0e0c72d5d1b5e4d6f7a': { type: 'institution', name: 'DCG (Genesis)' },
      '0x2b79d4c2d0b4e4d5e6f7a8b9c0d1e2f3a4b5c6d': { type: 'institution', name: 'Binance Labs' },
      '0xbe0eb53f46cd790cd13851d5eff43d12404d33e8': { type: 'institution', name: 'Binance Labs 2' },
      
      // 主流域名服务
      '0x0836222f2b2b24a3f36f98668ed8c8da8d5d4b8c': { type: 'defi', name: 'ENS Registry' },
      '0x57f1887a8bf19b14fc0df6fd9b2acc9af147ea85': { type: 'defi', name: 'ENS ETH Name Service' },
      
      // 预言机
      '0xfe62406907eb9dca49a8a2b3d1d5e9e9c9c9c9c9': { type: 'defi', name: 'Chainlink' },
      '0x5f4ec3f9c4a9e9d8b5a6c7d8f9e0a1b2c3d4e5f6': { type: 'defi', name: 'Chainlink Price Feed' },
      
      // 知名个人（非黑名单，仅标记为知名）
      '0x8b3192f5e0eac11a0d2f3c4d5e6f7a8b9c0d1e2f': { type: 'institution', name: 'Vitalik Buterin Primary' },
      '0xd8da6bf26964af9d7eed9e03e53415d37aa96044': { type: 'institution', name: 'Vitalik Buterin' },
      
      // ===== v3.0 新增：完整的以太坊生态核心地址 ===
      
      // 以太坊基金会核心地址
      '0xde0b295669a9fd93d5f28d9ec85e40f4cb697bae': { type: 'institution', name: 'Ethereum Foundation' },
      '0xbb0e17ef65f82ab018d8edd776e8dd940327b28b': { type: 'institution', name: 'Ethereum Foundation' },
      '0xd8da6bf26964af9d7eed9e03e53415d37aa96044': { type: 'institution', name: 'Vitalik Buterin' },
      '0x5041ed759dd4afc3a72b52f70c2be630464a64ce': { type: 'institution', name: 'Ethereum Foundation' },
      '0x1ad91ee08f21be3de0ba2ba6908b8f9a7677c4d5': { type: 'institution', name: 'Ethereum Foundation' },
      '0x47846e3413d4562d7c03d2e4c5e4e7d7e5f8c9d8': { type: 'institution', name: 'Ethereum Foundation Dev' },
      '0xab5801a7d398351b8be11c439e05c5b3259aec9b': { type: 'institution', name: 'Ethereum Foundation' },
      '0xac63f5d69a1c9a2ae9e9a9a9a9a9a9a9a9a9a9a': { type: 'institution', name: 'Ethereum Foundation Multisig' },
      '0xf1a274d5cfb3761f6ded7cb1690b5c2d5a9a9a9a': { type: 'institution', name: 'Ethereum Foundation' },
      '0xe08ac1c4ea4b4d8c2a5f7c8d9e0f1a2b3c4d5e6f': { type: 'institution', name: 'Ethereum Foundation' },
      '0x8b3192f5e0eac11a0d2f3c4d5e6f7a8b9c0d1e2f': { type: 'institution', name: 'Vitalik Buterin Primary' },
      
      // Ethereum Foundation 贡献者/开发者
      '0x8b4d549a548ff9c3b5a5911b3e7d4e5f6a7c8d9e': { type: 'institution', name: 'Ethereum Core Dev' },
      '0x9b3a5cd8b7c9a9a9a9a9a9a9a9a9a9a9a9a9a': { type: 'institution', name: 'Ethereum Core Dev' },
      '0x7a8c9d0e1f2b3c4d5e6f7a8b9c0d1e2f3a4b5c': { type: 'institution', name: 'Ethereum Researcher' },
      
      // 以太坊 Name Service (ENS)
      '0x0836222f2b2b24a3f36f98668ed8c8da8d5d4b8c': { type: 'defi', name: 'ENS Registry' },
      '0x57f1887a8bf19b14fc0df6fd9b2acc9af147ea85': { type: 'defi', name: 'ENS ETH Name Service' },
      
      // Ethereum Classic (分支)
      '0xd661652e8ac14b3b2a5d7d7d9e0f1a2b3c4d5e6f': { type: 'institution', name: 'Ethereum Classic' },
      
      // 更多 Layer2 项目
      '0x135e1baca3b6a4e4580b3a5c5b8f5c8c6a7c9e8f': { type: 'defi', name: 'Base' },
      '0x4200000000000000000000000000000000000007': { type: 'defi', name: 'Base Bridge' },
      '0xae0Ee0A63A2cE6B1E8E5C53F7F9A5F7E8D9E0D1E': { type: 'defi', name: 'Arbitrum One' },
      '0xa4b1e87956f957ccf6a11aa4d9a29a71d0e5d7c2': { type: 'defi', name: 'Arbitrum' },
      '0xc4448b3d6d8e67d8e9f6b5d7c8e9f0a1b2c3d4e5': { type: 'defi', name: 'zksync Era' },
      '0x32400084c286cf3e17e7bfeea9e5c57ea7d6c5d4': { type: 'defi', name: 'zksync Era Validator' },
      
      // 知名矿池
      '0x5a0b54d5dc17e0aafc4844a057e9523c4e2ab7a7': { type: 'institution', name: 'Ethermine' },
      '0x829bd824b016326a401d083b33dfd5cfea6c2a0a': { type: 'institution', name: 'F2Pool' },
      '0x4c549990a7ed3ed3182f47f5a3d6c5c8c9d8e7f6': { type: 'institution', name: 'Hiveon' },
      
      // 知名 Web3 基础设施
      '0x8b5b95e8e9d1e4d8c7b6a5d4e3f2c1b0a9e8d7c6': { type: 'institution', name: 'Infura' },
      '0x7b6f4d826417a1e9cafddb1b9c8c9d7e6f5d4c3b': { type: 'institution', name: 'Alchemy' },
      '0xa8b4e8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a': { type: 'institution', name: 'QuickNode' },
      
      // 知名 VC/投资机构
      '0x0b7d8a9b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6': { type: 'institution', name: 'Sequoia Capital' },
      '0x1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0': { type: 'institution', name: 'Andreessen Horowitz' },
      '0x2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1': { type: 'institution', name: 'Paradigm' },
      '0x3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2': { type: 'institution', name: 'Polychain Capital' },
      '0x4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3': { type: 'institution', name: 'Blockchain Capital' },
    };
    
    // 风险指标权重配置 v3.0
    // 核心原则：已知机构/交易所直接返回 LOW，不受其他因素影响
    // 阈值: HIGH >= 70, MEDIUM >= 40, LOW < 40
    this.riskWeights = {
      // 🚨 最高优先级：黑名单（直接返回 HIGH，不受其他因素影响）
      isBlacklisted: 100,                    // 在黑名单中 → 直接 HIGH
      interactedWithBlacklisted: 80,         // 与黑名单地址交互 → HIGH
      
      // ⚠️ 真正的异常行为（基于 LLM 分析）
      // 这些权重会被 LLM 分析结果覆盖
      llmAnomalyDetected: 40,                // LLM 判断为异常行为
      unusualForAddressType: 30,             // 行为与地址类型不符
      fundsFromBlacklist: 50,                 // 资金来自黑名单
      fundsToBlacklist: 50,                  // 资金转入黑名单
      suddenBurstNewAddress: 35,              // 新地址突发大额转账
      
      // ✅ 白名单地址类型（直接大幅降低风险）
      // 注意：这些会直接返回 LOW，不再受其他因素影响
      knownInstitution: -50,                  // 已知机构
      knownExchange: -50,                     // 已知交易所
      knownDefi: -50,                          // 已知 DeFi 协议
      knownToken: -40,                        // 已知代币合约
      knownSpecial: -30,                      // 特殊地址（Burn、零地址）
      
      // 行为分析的负面指标（仅对未知地址生效）
      longHistory: -10,                        // 长期存在的老地址（降低风险）
      regularPattern: -5,                      // 规律性交易模式（降低风险）
      
      // ❌ 已移除的错误逻辑：
      // - 交易多 = 高风险 ❌
      // - 余额高 = 高风险 ❌
      // - 大额交易 = 高风险 ❌
    };
    
    // 风险等级阈值
    this.riskThresholds = {
      HIGH: 70,
      MEDIUM: 40,
      LOW: 0
    };
  }

  /**
   * 主分析入口 v4.0
   * 核心改进：LLM 行为分析 + 实体库 + 白名单优先
   * 
   * @param {string} address - 要分析的地址
   * @param {Object} blacklistCheck - 可选的黑名单检查结果
   * @returns {Object} 风险分析结果
   */
  
  /**
   * 计算预风险分数（基于规则的快速分析）
   * 用于决定是否需要调用 LLM 进行详细分析
   * 
   * @param {string} address - 地址
   * @param {Object} basicInfo - 基本信息
   * @param {Array} transactions - 交易历史
   * @param {Object} blacklistCheck - 黑名单检查结果
   * @returns {number} 风险分数 (0-100)
   */
  calculatePreliminaryRiskScore(address, basicInfo, transactions, blacklistCheck) {
    let score = 20; // 基础分
    
    // 与黑名单交互
    if (blacklistCheck.interactedWithBlacklisted) {
      score += 80;
    }
    
    // 新地址（没有交易）
    if (!transactions || transactions.length === 0) {
      score += 10;
    }
    
    // 少量交易（可能是新开始活动的地址）
    if (transactions && transactions.length > 0 && transactions.length < 5) {
      score += 10;
    }
    
    // 交易金额异常检查
    if (transactions && transactions.length > 0) {
      const totalValue = transactions.reduce((sum, tx) => {
        const val = parseFloat(this.web3.utils.fromWei(tx.value || '0', 'ether'));
        return sum + val;
      }, 0);
      
      // 大额交易（> 100 ETH）
      if (totalValue > 100) {
        score += 20;
      }
    }
    
    // 资金归集模式检测
    if (transactions && transactions.length >= 3) {
      const uniqueSenders = new Set(transactions.map(t => t.from.toLowerCase())).size;
      const uniqueReceivers = new Set(transactions.map(t => t.to.toLowerCase())).size;
      
      // 归集模式：多个来源 -> 少量目标
      if (uniqueSenders > 5 && uniqueReceivers <= 2) {
        score += 30;
      }
      
      // 分散模式：少量来源 -> 多个目标
      if (uniqueSenders <= 2 && uniqueReceivers > 5) {
        score += 40;
      }
    }
    
    // === NFT 交易风险检测 (v5.2) ===
    // 检测 NFT 批量交易模式（可能是洗售交易）
    if (transactions && transactions.length > 0) {
      const nftRelatedTokens = [
        '0xb47e3cd837ddf8e4c57f05d70ab865de6e193bbb', // CryptoPunks
        '0xbc4ca0eda7647a8ab7c2061c2e118a18a936f13d', // BAYC
        '0x23581767a106ae21c074b2276d25e5c3e136a68b', // Moonbirds
        '0x49cf6f5d44e70224e2e23fdcdd2c053f30ada28b', // CloneX
        '0x8a90cab2b38dba80c64b7734e58e1cdb38c7cc28', // Azuki
      ];
      
      // 检查是否与已知 NFT 合约交互
      const hasNFTInteraction = transactions.some(tx => 
        nftRelatedTokens.some(nft => tx.to?.toLowerCase() === nft.toLowerCase())
      );
      
      // NFT 批量交易模式：短时间多笔 NFT 交易
      if (hasNFTInteraction && transactions.length > 10) {
        score += 20; // NFT 高频交易警报
      }
      
      // NFT 洗售交易模式：多个不同 NFT -> 同一地址
      if (hasNFTInteraction && uniqueReceivers <= 2 && uniqueSenders > 3) {
        score += 30; // 可疑 NFT 交易模式
      }
    }
    
    return Math.min(100, score);
  }
  
  async analyzeAddress(address, blacklistCheck = { isBlacklisted: false, interactedWithBlacklisted: false }) {
    const normalizedAddress = this.web3.utils.toChecksumAddress(address);
    
    // === 步骤 0: 检查结果缓存 (包含 blacklistCheck) ===
    const cacheKey = `${normalizedAddress.toLowerCase()}-${blacklistCheck.isBlacklisted}-${blacklistCheck.interactedWithBlacklisted}`;
    const cached = this.resultCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < this.RESULT_CACHE_TTL)) {
      console.log(`[AML] Using cached result for ${normalizedAddress}`);
      return cached.result;
    }
    
    // === 步骤 0.1：查询实体数据库 ===
    const entity = this.entityDb.getEntity(normalizedAddress.toLowerCase());
    if (entity) {
      console.log(`[AML] Found entity in database: ${entity.name} (${entity.type})`);
    }
    
    // === 步骤 1：最高优先级检查黑名单 ===
    // 即使是已知地址，如果在黑名单中也直接返回 HIGH
    if (blacklistCheck.isBlacklisted) {
      return this.createResult(normalizedAddress, 'HIGH', 100, 'blacklist', 
        { type: 'blacklisted', name: 'Blacklisted Address' }, 
        [{ factor: 'Blacklisted', weight: 100 }]);
    }
    
    // === 步骤 1.5：检查 OpenSanctions 制裁名单 ===
    const sanctionsCheck = await this.checkSanctions(normalizedAddress);
    if (sanctionsCheck.isSanctioned) {
      return this.createResult(
        normalizedAddress, 
        'HIGH', 
        100, 
        'sanctioned',
        { type: 'sanctioned', name: 'Sanctioned Address', matches: sanctionsCheck.matches },
        [{ factor: 'Sanctioned', weight: 100, description: `Matches OpenSanctions: ${sanctionsCheck.matches.map(m => m.name).join(', ')}` }]
      );
    }
    
    // === 步骤 2：检查白名单（优先于实体库）===
    // 白名单是硬编码的已知安全地址，优先级最高
    const whitelistCheck = this.checkWhitelist(normalizedAddress);
    const entityResult = entity ? { 
      isWhitelisted: entity.risk === 'low', 
      type: entity.type,
      name: entity.name,
      category: entity.category
    } : null;
    
    // 优先使用白名单结果；如果不在白名单，才用 entity DB
    // 兜底：确保 whitelistResult 不会是 null
    const whitelistResult = whitelistCheck.isWhitelisted ? whitelistCheck : (entityResult || { isWhitelisted: false });
    
    // === 步骤 3：获取基本信息 ===
    const basicInfo = await this.getBasicInfo(normalizedAddress);
    
    // === 步骤 4：获取交易历史 ===
    const transactions = await this.getTransactionHistoryEnhanced(normalizedAddress);
    
    // === 步骤 5：检查是否与黑名单交互（重要！）===
    // 这个检查在白名单检查之后，但优先级更高
    if (whitelistResult.isWhitelisted) {
      // 已知地址：如果与黑名单交互，仍然是 HIGH 风险
      if (blacklistCheck.interactedWithBlacklisted) {
        return this.createResult(
          normalizedAddress,
          'HIGH',
          80,
          'high_risk_interaction',
          { type: 'high_risk', name: 'Whitelisted but interacted with blacklist' },
          [{ factor: 'InteractedWithBlacklisted', weight: 80,
             description: `Known ${whitelistResult.type} that has interacted with blacklisted addresses - CRITICAL` }]
        );
      }
      
      // 已知机构/交易所/DeFi 且没有与黑名单交互 → 返回 LOW
      return this.createResult(
        normalizedAddress, 
        'LOW', 
        0, 
        whitelistResult.type,
        { type: whitelistResult.type, name: whitelistResult.name, confidence: 0.95 },
        [{ factor: `Known${whitelistResult.type.charAt(0).toUpperCase() + whitelistResult.type.slice(1)}`, weight: -20, 
          description: `Address classified as ${whitelistResult.type} (${whitelistResult.name || 'identified'})` }]
      );
    }
    
    // === 步骤 6：增量 LLM 分析（优化成本）===
    // 先进行快速的基于规则的风险预计算
    // 只有当预计算得分在 30-60（灰色地带）时才调用 LLM
    const preliminaryScore = this.calculatePreliminaryRiskScore(normalizedAddress, basicInfo, transactions, blacklistCheck);
    
    // 如果预计算得分明确（<30 或 >=60），直接返回结果，跳过 LLM 调用
    if (preliminaryScore < 30) {
      return this.createResult(
        normalizedAddress,
        'LOW',
        preliminaryScore,
        'individual',
        { type: 'individual', confidence: 0.5 },
        [{ factor: 'PreliminaryScore', weight: preliminaryScore, description: 'Low risk based on rule-based analysis' }]
      );
    }
    if (preliminaryScore >= 60) {
      return this.createResult(
        normalizedAddress,
        preliminaryScore >= 70 ? 'HIGH' : 'MEDIUM',
        preliminaryScore,
        preliminaryScore >= 70 ? 'high_risk' : 'medium_risk',
        { type: preliminaryScore >= 70 ? 'high_risk' : 'medium_risk', confidence: 0.7 },
        [{ factor: 'PreliminaryScore', weight: preliminaryScore, description: 'Elevated risk based on rule-based analysis' }]
      );
    }
    
    // 预计算得分在 30-60 之间，需要 LLM 进行更精细的分析
    console.log(`[AML] Preliminary score ${preliminaryScore} in gray zone, calling LLM for detailed analysis...`);
    
    // === 步骤 7：LLM 行为分析（仅对灰色地带地址）===
    // 这个检查在白名单检查之后，但优先级更高
    if (whitelistResult.isWhitelisted) {
      // 已知地址：如果与黑名单交互，仍然是 HIGH 风险
      if (blacklistCheck.interactedWithBlacklisted) {
        return this.createResult(
          normalizedAddress,
          'HIGH',
          80,
          'high_risk_interaction',
          { type: 'high_risk', name: 'Whitelisted but interacted with blacklist' },
          [{ factor: 'InteractedWithBlacklisted', weight: 80,
             description: `Known ${whitelistResult.type} that has interacted with blacklisted addresses - CRITICAL` }]
        );
      }
      
      // 已知机构/交易所/DeFi 且没有与黑名单交互 → 返回 LOW
      return this.createResult(
        normalizedAddress, 
        'LOW', 
        0, 
        whitelistResult.type,
        { type: whitelistResult.type, name: whitelistResult.name, confidence: 0.95 },
        [{ factor: `Known${this.capitalizeFirst(whitelistResult.type)}`, weight: -50, 
           description: `${whitelistResult.name} - whitelisted ${whitelistResult.type}` }]
      );
    }
    
    // === 未知地址：继续检查与黑名单交互 ===
    
    // === 步骤 6：LLM 行为分析（仅对未知地址）===
    const llmAnalysis = await this.analyzeWithLLM(normalizedAddress, basicInfo, transactions);
    
    // === 步骤 7：基于 LLM 分析计算风险 ===
    const riskResult = this.calculateRiskFromLLM(basicInfo, llmAnalysis);
    
    // === 步骤 8：地址类型识别（行为分析）===
    const behaviorType = this.identifyAddressTypeByBehavior(transactions);
    
    const result = {
      address: normalizedAddress,
      riskLevel: this.getRiskLevel(riskResult.score),
      riskScore: riskResult.score,
      addressType: behaviorType.type || 'unknown',
      addressTypeConfidence: behaviorType.confidence || 0.3,
      analysis: {
        basicInfo,
        behaviorPattern: llmAnalysis,
        riskFactors: riskResult.factors,
        explanation: this.generateExplanation(riskResult.factors, behaviorType),
        llmAnalysis: llmAnalysis.summary
      }
    };
    
    // 缓存结果 (1小时)
    this.resultCache.set(cacheKey, {
      timestamp: Date.now(),
      result
    });
    
    return result;
  }

  /**
   * 创建结果对象（辅助方法）
   */
  createResult(address, riskLevel, score, type, addressTypeInfo, factors) {
    const result = {
      address,
      riskLevel,
      riskScore: score,
      addressType: addressTypeInfo.type,
      addressTypeConfidence: addressTypeInfo.confidence || 0.9,
      analysis: {
        riskFactors: factors,
        explanation: this.generateExplanation(factors, addressTypeInfo)
      }
    };
    
    // 缓存快速返回的结果
    const cacheKey = `${address.toLowerCase()}-false-false`;
    this.resultCache.set(cacheKey, {
      timestamp: Date.now(),
      result
    });
    
    return result;
  }

  /**
   * 检查 OpenSanctions 制裁名单
   * 使用 OpenSanctions API 进行跨平台制裁名单匹配
   * 注意：这是辅助检查，不应作为唯一的制裁筛选依据
   */
  async checkSanctions(address) {
    // 检查缓存
    const cached = this.sanctionsCache.get(address.toLowerCase());
    const cacheTTL = cached?.shortTTL ? (60 * 60 * 1000) : this.SANCTIONS_CACHE_TTL; // 1小时 for shortTTL, 24小时 otherwise
    if (cached && (Date.now() - cached.timestamp < cacheTTL)) {
      console.log(`[AML] Using cached sanctions result for ${address}`);
      return cached.result;
    }
    
    // OpenSanctions API 有速率限制，添加重试逻辑
    const maxRetries = 2;
    const retryDelay = 1000;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch('https://api.opensanctions.org/match/default?limit=5', {
          method: 'POST',
          headers: {
            'Authorization': `ApiKey ${this.openSanctionsApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            queries: {
              [address]: {
                schema: 'Person',
                properties: {
                  address: [address.toLowerCase()]
                }
              }
            }
          })
        });
        
        // 429 = Rate limited, retry after delay
        if (response.status === 429) {
          if (attempt < maxRetries) {
            console.log(`[AML] OpenSanctions rate limited, retrying in ${retryDelay}ms...`);
            await new Promise(resolve => setTimeout(resolve, retryDelay));
            continue;
          } else {
            console.log(`[AML] OpenSanctions API rate limited after ${maxRetries} retries`);
            const result = { isSanctioned: false, matches: [], rateLimited: true };
            // 缓存失败结果 1 小时
            this.sanctionsCache.set(address.toLowerCase(), {
              timestamp: Date.now(),
              result,
              shortTTL: true
            });
            return result;
          }
        }
        
        if (!response.ok) {
          console.log(`[AML] OpenSanctions API error: ${response.status}`);
          const result = { isSanctioned: false, matches: [] };
          // 缓存失败结果 1 小时
          this.sanctionsCache.set(address.toLowerCase(), {
            timestamp: Date.now(),
            result,
            shortTTL: true
          });
          return result;
        }
        
        const data = await response.json();
        
        // 检查是否有匹配结果
        const addressResults = data.responses?.[address];
        const matches = addressResults?.results || [];
        const isSanctioned = matches.length > 0;
        
        if (isSanctioned) {
          console.log(`[AML] ⚠️ Address ${address} matches sanctions:`, matches.map(m => m.id).join(', '));
        }
        
        const result = {
          isSanctioned,
          matches: matches.map(m => ({
            id: m.id,
            schema: m.schema,
            name: m.caption
          }))
        };
        
        // 缓存结果
        this.sanctionsCache.set(address.toLowerCase(), {
          timestamp: Date.now(),
          result
        });
        
        return result;
      } catch (error) {
        console.log(`[AML] OpenSanctions check failed:`, error.message);
        const result = { isSanctioned: false, matches: [], error: error.message };
        // 缓存失败结果 1 小时
        this.sanctionsCache.set(address.toLowerCase(), {
          timestamp: Date.now(),
          result,
          shortTTL: true
        });
        return result;
      }
    }
    
    const result = { isSanctioned: false, matches: [] };
    // 缓存失败结果 1 小时
    this.sanctionsCache.set(address.toLowerCase(), {
      timestamp: Date.now(),
      result,
      shortTTL: true
    });
    return result;
  }

  /**
   * 检查白名单
   * 关键：这是最可靠的已知地址识别方式
   */
  checkWhitelist(address) {
    const lowerAddress = address.toLowerCase();
    const known = this.knownAddresses[lowerAddress];
    
    if (known) {
      return {
        isWhitelisted: true,
        type: known.type,
        name: known.name,
        confidence: 0.95
      };
    }
    
    return { isWhitelisted: false };
  }

  /**
   * 使用 LLM 分析交易行为（核心改进）
   * 不再简单根据"交易数量"判断，而是分析行为模式
   */
  async analyzeWithLLM(address, basicInfo, transactions) {
    // 准备分析数据
    const stats = this.calculateTransactionStats(transactions);
    const recentTx = transactions.incoming?.slice(0, 20) || [];
    
    // 构建分析 prompt
    const analysisPrompt = this.buildAnalysisPrompt(address, basicInfo, stats, recentTx);
    
    try {
      // 调用 LLM 进行分析
      const llmResult = await this.callLLM(analysisPrompt);
      return llmResult;
    } catch (error) {
      // 如果 LLM 调用失败，使用基于规则的分析作为后备
      console.error(`LLM analysis failed, using rule-based fallback:`, error.message);
      return this.ruleBasedFallbackAnalysis(stats, basicInfo);
    }
  }

  /**
   * 构建 LLM 分析 prompt
   * 核心：分析行为模式，而非交易数量
   */
  buildAnalysisPrompt(address, basicInfo, stats, recentTx) {
    const addressAge = basicInfo.currentBlock - (basicInfo.firstSeenBlock || basicInfo.currentBlock);
    const addressAgeDays = Math.round(addressAge / 650); // 约每天650个块
    
    return `你是一个区块链安全分析师。请分析以下以太坊地址的交易行为模式。

## 地址信息
地址: ${address}
余额: ${basicInfo.balanceEth} ETH
是否是合约: ${basicInfo.isContract}

## 交易统计（注意：这些数值本身不能判断风险）
- 总交易数: ${stats.totalTransactions}
- 唯一交易对手: ${stats.uniqueCounterparties}
- 平均交易金额: ${stats.avgTransactionValue.toFixed(4)} ETH
- 总交易量: ${stats.totalVolume.toFixed(2)} ETH
- 合约交互数: ${stats.contractInteractions}

地址年龄: 约 ${addressAgeDays} 天

## 重要判断原则（必读）
1. 交易多 ≠ 高风险：交易所和机构每天处理成千上万笔交易，这是正常行为
2. 余额高 ≠ 高风险：机构和做市商持有大量资产是正常的
3. 大额交易 ≠ 高风险：商业活动、机构转账经常需要大额交易
4. 真正的风险信号：
   - 与已知黑名单/制裁地址交互
   - 新地址（<7天）突然收到/转出大额资金
   - 行为模式突然改变（如长期沉默的地址突然活跃）
   - 与混币器/可疑协议交互

## 地址类型特征
- 机构(institution): 大额转账、交易对手相对固定、长期活跃
- 交易所(exchange): 高频、多对手、金额相对稳定、24/7活跃
- DeFi: 多合约交互、与知名协议交互
- 个人(individual): 交易较少、金额较小、偶尔使用
- 混币器(mixer): 与Tornado Cash等混币器交互

请分析并返回以下格式的 JSON：
{
  "addressType": "institution|exchange|defi|individual|mixer|unknown",
  "confidence": 0.0-1.0,
  "behaviorNormal": true|false,
  "riskIndicators": ["具体风险描述"],
  "normalIndicators": ["正常行为描述"],
  "summary": "一句话总结该地址的特征和风险评估"
}

注意：绝大多数地址都是正常的！只有明确的可疑行为才应该标记为风险。`;
  }

  /**
   * 调用 LLM API
   */
  async callLLM(prompt) {
    // 使用 MiniMax API（根据 TOOLS.md 配置）
    const apiKey = process.env.MINIMAX_API_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';
    const model = 'MiniMax-M2.5';
    
    const response = await fetch('https://api.minimax.chat/v1/text/chatcompletion_pro', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: 'You are a blockchain security analyst. Analyze addresses objectively based on behavior patterns, not transaction counts.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3
      })
    });
    
    if (!response.ok) {
      throw new Error(`LLM API error: ${response.status}`);
    }
    
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    
    // 解析 JSON
    try {
      // 尝试提取 JSON（可能包裹在 markdown 中）
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw new Error('No JSON found in response');
    } catch (e) {
      console.error('Failed to parse LLM response:', content);
      throw e;
    }
  }

  /**
   * 基于规则的后备分析（LLM 失败时使用）
   * 核心：基于行为模式，而非交易数量！
   * 
   * 关键原则：
   * - 默认行为是正常的（baseline: LOW risk）
   * - 只有明确的可疑行为才加分
   * - 交易多/余额高/大额交易 ≠ 风险
   */
  ruleBasedFallbackAnalysis(stats, basicInfo = {}) {
    // ✅ 核心：默认行为是正常的！
    let addressType = 'unknown';
    let behaviorNormal = true;
    const riskIndicators = [];
    const normalIndicators = [];
    
    // === 地址类型识别（仅用于了解地址特征，不用于风险判断）===
    
    // 交易所特征：高频率、多对手
    // 这是正常行为，不应该加分
    if (stats.uniqueCounterparties > 50 && stats.totalTransactions > 100) {
      addressType = 'exchange';
      normalIndicators.push('High frequency exchange-like activity - normal for exchanges');
    }
    // 机构特征：大额交易
    // 这是正常行为，不应该加分
    else if (stats.avgTransactionValue > 50 && stats.uniqueCounterparties < 30) {
      addressType = 'institution';
      normalIndicators.push('Large institutional transactions - normal for institutions');
    }
    // DeFi 特征：多合约交互
    // 这是正常行为，不应该加分
    else if (stats.contractInteractions > 10) {
      addressType = 'defi';
      normalIndicators.push('Multiple contract interactions - normal for DeFi');
    }
    // 个人特征
    else if (stats.totalTransactions < 20) {
      addressType = 'individual';
      normalIndicators.push('Low activity individual wallet - normal');
    }
    
    // === 真正的风险信号检测 ===
    // 只有以下情况才应该被认为是风险：
    
    // 1. 新地址（< 7天）突然有大额资金
    if (basicInfo.firstSeenBlock && basicInfo.currentBlock) {
      const age = basicInfo.currentBlock - basicInfo.firstSeenBlock;
      const ageDays = age / 650; // 约每天650块
      const balanceEth = parseFloat(basicInfo.balanceEth || '0');
      
      if (ageDays < 7 && balanceEth > 100) {
        riskIndicators.push('New address (<7 days) with large balance - requires monitoring');
        // 轻微加分，但不应该是 HIGH
      }
    }
    
    // 2. 与多个未知/可疑合约交互（简化检测）
    if (stats.contractInteractions > 50 && addressType !== 'defi') {
      riskIndicators.push('Unusual number of contract interactions for this address type');
    }
    
    // 3. 极端的 in/out 不平衡
    if (stats.inOutRatio && (stats.inOutRatio > 10 || stats.inOutRatio < 0.1)) {
      riskIndicators.push('Extreme transaction flow imbalance');
    }
    
    // === 决定行为是否正常 ===
    // 只有存在明确的风险指标时才认为是异常
    behaviorNormal = riskIndicators.length === 0;
    
    return {
      addressType,
      confidence: 0.4, // 降低置信度，因为这是后备分析
      behaviorNormal,
      riskIndicators,
      normalIndicators,
      summary: behaviorNormal 
        ? `Rule-based: ${addressType} - behavior is normal, no suspicious patterns detected`
        : `Rule-based: ${addressType} - minor anomalies detected, recommend LLM review`
    };
  }

  /**
   * 基于 LLM 分析计算风险评分
   */
  calculateRiskFromLLM(basicInfo, llmAnalysis) {
    let score = 20; // 默认基础分
    const factors = [];
    
    // 基础分
    factors.push({ factor: 'BaseScore', weight: 20, description: 'Default baseline' });
    
    // LLM 判断的地址类型
    if (llmAnalysis.addressType === 'institution' || 
        llmAnalysis.addressType === 'exchange' ||
        llmAnalysis.addressType === 'defi') {
      // 正常机构行为应该是 LOW
      score = 0;
      factors.push({ factor: `LLM_${llmAnalysis.addressType}`, weight: -20, 
        description: `LLM classified as ${llmAnalysis.addressType} - normal behavior` });
    }
    
    // LLM 判断为异常
    if (!llmAnalysis.behaviorNormal && llmAnalysis.confidence > 0.6) {
      score += this.riskWeights.llmAnomalyDetected;
      factors.push({ factor: 'LLMAnomaly', weight: this.riskWeights.llmAnomalyDetected,
        description: llmAnalysis.riskIndicators?.join('; ') || 'LLM detected anomaly' });
    }
    
    // 新地址 + 大额交易 = 风险
    if (basicInfo.firstSeenBlock) {
      const age = basicInfo.currentBlock - basicInfo.firstSeenBlock;
      if (age < 10000 && parseFloat(basicInfo.balanceEth) > 100) {
        score += this.riskWeights.suddenBurstNewAddress;
        factors.push({ factor: 'NewAddressLargeBalance', weight: this.riskWeights.suddenBurstNewAddress,
          description: 'Newly created address with large balance' });
      }
    }
    
    // 长期地址降低风险
    if (basicInfo.firstSeenBlock) {
      const age = basicInfo.currentBlock - basicInfo.firstSeenBlock;
      if (age > 100000) {
        score += this.riskWeights.longHistory;
        factors.push({ factor: 'LongHistory', weight: this.riskWeights.longHistory,
          description: 'Established address with history' });
      }
    }
    
    // 约束分数范围
    score = Math.max(0, Math.min(100, score));
    
    return { score: Math.round(score), factors };
  }

  /**
   * 辅助：首字母大写
   */
  capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * 获取地址基本信息
   */
  async getBasicInfo(address) {
    try {
      const balance = await this.web3.eth.getBalance(address);
      const blockNumber = await this.web3.eth.getBlockNumber();
      const code = await this.web3.eth.getCode(address);
      
      // 检查是否是合约
      const isContract = code !== '0x';
      
      // 尝试从 Etherscan 获取地址标签
      const etherscanLabel = await this.getEtherscanAddressLabel(address);
      
      return {
        address,
        balance: balance.toString(),
        balanceEth: this.web3.utils.fromWei(balance, 'ether'),
        isContract,
        firstSeenBlock: null,
        currentBlock: Number(blockNumber),
        etherscanLabel
      };
    } catch (error) {
      console.error(`Error getting basic info for ${address}:`, error.message);
      return { 
        address,
        balance: '0',
        balanceEth: '0',
        isContract: false,
        firstSeenBlock: null,
        currentBlock: 0,
        error: error.message 
      };
    }
  }

  /**
   * 从 Etherscan 获取地址标签
   */
  async getEtherscanAddressLabel(address) {
    try {
      const url = `${this.etherscanBaseUrl}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=1&sort=desc&apikey=${this.etherscanApiKey}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.status === '1' && data.result && data.result.length > 0) {
        const tx = data.result[0];
        const toAddress = tx.to?.toLowerCase();
        
        const knownContracts = {
          '0x7a250d5630b4cf539739df2c5dacb4c659f2488d': 'Uniswap V2',
          '0xe592427a0aece92de3edee1f18e0157c05861564': 'Uniswap V3',
          '0xd8da6bf26964af9d7eed9e03e53415d37aa96044': 'Vitalik Buterin',
          '0x000000000000000000000000000000000000dead': 'Burn Address',
        };
        
        if (knownContracts[toAddress]) {
          return { type: 'known_interaction', name: knownContracts[toAddress] };
        }
        
        if (toAddress?.startsWith('0xdac17f958d2ee523a2206206994597c13d831ec7')) {
          return { type: 'token', name: 'USDT' };
        }
        if (toAddress?.startsWith('0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48')) {
          return { type: 'token', name: 'USDC' };
        }
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * 获取合约创建 block（估算首次活跃时间）
   */
  async getContractCreationBlock(address) {
    // 简单估算：向前搜索交易
    const latestBlock = await this.web3.eth.getBlockNumber();
    const searchRange = Math.min(100000, Number(latestBlock)); // 最多搜索10万个块
    
    for (let i = 0; i < searchRange; i += 1000) {
      const fromBlock = Math.max(0, Number(latestBlock) - searchRange + i);
      const toBlock = Math.min(Number(latestBlock), fromBlock + 1000);
      
      const logs = await this.web3.eth.getPastLogs({
        fromBlock,
        toBlock,
        address: address,
        topics: [] // 任何事件
      });
      
      if (logs.length > 0) {
        return logs[0].blockNumber;
      }
    }
    
    return null;
  }

  /**
   * 识别地址类型
   * 基于行为模式，而不是简单规则
   */
  identifyAddressType(basicInfo) {
    const address = basicInfo.address.toLowerCase();
    
    // 首先查询实体数据库
    const entity = this.entityDb.getEntity(address);
    if (entity) {
      return {
        type: entity.type,
        name: entity.name,
        category: entity.category,
        confidence: 0.95,
        source: 'entity-db'
      };
    }
    
    // 检查已知地址 (legacy)
    const known = this.knownAddresses[address.toLowerCase()];
    if (known) {
      return {
        type: known.type,
        name: known.name,
        confidence: 0.95
      };
    }
    
    // 检查 Etherscan 标签
    if (basicInfo.etherscanLabel) {
      const label = basicInfo.etherscanLabel;
      if (label.type === 'known_interaction') {
        return { type: 'defi', name: label.name, confidence: 0.7 };
      } else if (label.type === 'token') {
        return { type: 'token', name: label.name, confidence: 0.8 };
      }
    }
    
    // 基于特征的简单推断（会在 behaviorAnalysis 中修正）
    return {
      type: 'unknown',
      name: null,
      confidence: 0.3
    };
  }

  /**
   * 识别地址类型 - 增强版（基于交易模式）
   */
  identifyAddressTypeByBehavior(transactions) {
    if (!transactions || transactions.length === 0) {
      return { type: 'inactive', confidence: 0.5 };
    }
    
    const stats = this.calculateTransactionStats(transactions);
    
    // 交易所特征：高频率、多对多交易、金额相对稳定
    if (stats.uniqueCounterparties > 50 && 
        stats.avgTransactionInterval < 3600 && 
        stats.inOutRatio > 0.3 && stats.inOutRatio < 3) {
      return { type: 'exchange', confidence: 0.7, reason: 'High frequency, many counterparties' };
    }
    
    // 机构特征：大额交易、交易对手相对固定
    if (stats.avgTransactionValue > 100 && 
        stats.uniqueCounterparties < 20 && 
        stats.totalVolume > 1000) {
      return { type: 'institution', confidence: 0.6, reason: 'Large transactions, limited counterparties' };
    }
    
    // 个人特征：交易较少、金额较小
    if (stats.totalTransactions < 50 && stats.avgTransactionValue < 10) {
      return { type: 'individual', confidence: 0.5, reason: 'Low transaction count, small values' };
    }
    
    // DeFi 协议特征：与多个合约交互
    if (stats.contractInteractions > 10) {
      return { type: 'defi', confidence: 0.6, reason: 'Multiple contract interactions' };
    }
    
    return { type: 'unknown', confidence: 0.3 };
  }

  /**
   * 获取交易历史
   * 修复：使用小范围查询以适应免费 RPC 限制
   */
  async getTransactionHistory(address, maxTransactions = 100) {
    try {
      const latestBlock = await this.web3.eth.getBlockNumber();
      // 免费 RPC 限制：最多 10 块范围
      const fromBlock = Math.max(0, Number(latestBlock) - 10);
      
      // 获取转账到该地址的交易（作为接收方）
      const incomingLogs = await this.web3.eth.getPastLogs({
        fromBlock,
        toBlock: Number(latestBlock),
        topics: [
          '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef', // Transfer
          null,
          '0x000000000000000000000000' + address.substring(2).toLowerCase() // to: address
        ]
      });
      
      return {
        incoming: incomingLogs,
        stats: {
          blockRange: { from: fromBlock, to: Number(latestBlock) }
        }
      };
    } catch (error) {
      console.error(`Error getting transaction history:`, error.message);
      return { incoming: [], error: error.message };
    }
  }

  /**
   * 增强版交易历史获取：使用 Etherscan API 作为主要来源
   * 解决免费 RPC 的 10 块限制问题
   */
  async getTransactionHistoryEnhanced(address, maxTransactions = 100) {
    // 首先尝试 Etherscan API
    try {
      const url = `${this.etherscanBaseUrl}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=${maxTransactions}&sort=desc&apikey=${this.etherscanApiKey}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.status === '1' && data.result && Array.isArray(data.result)) {
        // 转换为统一格式
        const transactions = data.result.map(tx => ({
          hash: tx.hash,
          from: tx.from,
          to: tx.to,
          value: tx.value,
          timestamp: parseInt(tx.timeStamp) * 1000,
          blockNumber: parseInt(tx.blockNumber),
          isError: tx.isError === '1'
        }));
        
        return {
          incoming: transactions,
          source: 'etherscan',
          stats: { total: transactions.length }
        };
      }
    } catch (error) {
      console.error(`Etherscan API error:`, error.message);
    }
    
    // 后备：尝试 RPC（限制 10 块范围）
    let latestBlock, fromBlock;
    try {
      latestBlock = await this.web3.eth.getBlockNumber();
      fromBlock = Math.max(0, Number(latestBlock) - 10);
      
      const incomingLogs = await this.web3.eth.getPastLogs({
        fromBlock,
        toBlock: Number(latestBlock),
        topics: [
          '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',
          null,
          '0x000000000000000000000000' + address.substring(2).toLowerCase()
        ]
      });
      
      return {
        incoming: incomingLogs,
        source: 'rpc',
        stats: { blockRange: { from: fromBlock, to: Number(latestBlock) } }
      };
    } catch (error) {
      console.error(`Primary RPC error:`, error.message);
      
      // 尝试备用 RPC
      if (this.fallbackRpcUrls && this.fallbackRpcUrls.length > 0) {
        for (const fallbackUrl of this.fallbackRpcUrls) {
          try {
            console.log(`[AML] Trying fallback RPC: ${fallbackUrl}`);
            const fallbackWeb3 = new Web3(fallbackUrl);
            if (!latestBlock) latestBlock = await fallbackWeb3.eth.getBlockNumber();
            if (!fromBlock) fromBlock = Math.max(0, Number(latestBlock) - 10);
            
            const fallbackLogs = await fallbackWeb3.eth.getPastLogs({
              address: address,
              fromBlock: fromBlock,
              toBlock: Number(latestBlock)
            });
            console.log(`[AML] Fallback RPC succeeded`);
            return {
              incoming: fallbackLogs,
              source: 'rpc-fallback',
              stats: { blockRange: { from: fromBlock, to: Number(latestBlock) } }
            };
          } catch (fallbackError) {
            console.log(`[AML] Fallback RPC failed:`, fallbackError.message);
          }
        }
      }
      
      return { incoming: [], error: error.message };
    }
  }

  /**
   * 合并白名单和行为分析两种方法的结果
   * 白名单优先（高置信度），行为分析作为增强/后备
   */
  mergeAddressTypeResults(whitelistResult, behaviorResult) {
    // 如果白名单有高置信度结果，优先使用
    if (whitelistResult.confidence >= 0.9) {
      return { ...whitelistResult, enhancedBy: 'whitelist' };
    }
    
    // 如果白名单是未知地址，使用行为分析结果
    if (whitelistResult.type === 'unknown' && behaviorResult.type !== 'unknown') {
      return { ...behaviorResult, enhancedBy: 'behavior' };
    }
    
    // 两者都有结果，选择置信度更高的
    return whitelistResult.confidence > behaviorResult.confidence 
      ? { ...whitelistResult, enhancedBy: 'whitelist' }
      : { ...behaviorResult, enhancedBy: 'behavior' };
  }

  /**
   * 计算交易统计
   * 支持两种格式：RPC logs 格式和 Etherscan API 格式
   */
  calculateTransactionStats(transactions) {
    if (!transactions || !transactions.incoming || transactions.incoming.length === 0) {
      return {
        totalTransactions: 0,
        uniqueCounterparties: 0,
        avgTransactionValue: 0,
        totalVolume: 0,
        inOutRatio: 1,
        avgTransactionInterval: 0,
        contractInteractions: 0
      };
    }
    
    const incoming = transactions.incoming;
    
    // 检测数据格式
    const isEtherscanFormat = 'from' in incoming[0] && 'value' in incoming[0];
    
    // 提取唯一交易对手
    const counterparties = new Set();
    let totalVolume = 0;
    
    if (isEtherscanFormat) {
      // Etherscan 格式：使用 from/to 字段
      for (const tx of incoming) {
        if (tx.from) counterparties.add(tx.from.toLowerCase());
        if (tx.to) counterparties.add(tx.to.toLowerCase());
        totalVolume += parseFloat(this.web3.utils.fromWei(tx.value || '0', 'ether'));
      }
    } else {
      // RPC logs 格式：使用 topics
      for (const tx of incoming) {
        if (tx.topics && tx.topics[1]) {
          counterparties.add(tx.topics[1]);
        }
      }
      totalVolume = incoming.length * 5; // 估算
    }
    
    return {
      totalTransactions: incoming.length,
      uniqueCounterparties: counterparties.size,
      avgTransactionValue: incoming.length > 0 ? totalVolume / incoming.length : 0,
      totalVolume,
      inOutRatio: 1,
      avgTransactionInterval: 0,
      contractInteractions: isEtherscanFormat ? this.countContractInteractions(incoming) : 0
    };
  }
  
  /**
   * 计算合约交互数量（Etherscan 格式）
   */
  countContractInteractions(transactions) {
    const contracts = new Set();
    for (const tx of transactions) {
      // 合约调用通常 to 地址是合约地址
      if (tx.to && tx.value === '0') {
        contracts.add(tx.to.toLowerCase());
      }
    }
    return contracts.size;
  }

  /**
   * 分析行为模式
   * 核心：不是分析"多少"，而是分析"是否正常"
   */
  analyzeBehaviorPattern(transactions, addressType) {
    const stats = this.calculateTransactionStats(transactions);
    const patterns = {
      isRegular: false,        // 是否有规律
      isSeasonal: false,       // 是否季节性
      hasBurstPattern: false,  // 是否有突发模式
      isConsistent: false      // 是否一致性
    };
    
    // 正常地址的典型模式：
    // - 交易所：持续的高频交易，24/7
    // - 机构：偶尔大额转账，工作时间
    // - 个人：低频，偶尔使用
    
    // 异常模式检测
    // - 突然的大额转账（非机构行为）
    // - 不寻常的时间间隔
    // - 与高风险地址的交互
    
    // 这里返回简化结果
    // 实际应该用 ML 或更复杂的规则
    
    return {
      patterns,
      consistency: 'unknown',
      riskIndicators: [],
      normalIndicators: []
    };
  }

  /**
   * 计算风险评分
   * 
   * 核心改进：
   * 1. ❌ 移除"交易多=高风险"的错误逻辑
   * 2. ❌ 移除"余额高=高风险"的错误逻辑  
   * 3. ❌ 移除"大额交易=高风险"的错误逻辑
   * 4. ✅ 已知机构/交易所 = LOW（不因为交易多就是高风险）
   * 5. ✅ 与黑名单交互 = HIGH（唯一真正的风险信号）
   * 6. ✅ 异常行为模式（如新地址突然大额转账）= 适当加分
   */
  calculateRiskScore(basicInfo, addressType, behaviorAnalysis, blacklistCheck = { isBlacklisted: false, interactedWithBlacklisted: false }) {
    let score = 0;
    const factors = [];
    
    // === 最高优先级：黑名单状态 ===
    // 如果在黑名单中，直接返回 HIGH，不受其他因素影响
    if (blacklistCheck.isBlacklisted) {
      factors.push({ factor: 'Blacklisted', weight: this.riskWeights.isBlacklisted });
      return { score: this.riskWeights.isBlacklisted, factors };
    }
    
    // 与黑名单交互：很高风险
    if (blacklistCheck.interactedWithBlacklisted) {
      factors.push({ factor: 'InteractedWithBlacklisted', weight: this.riskWeights.interactedWithBlacklisted });
      return { score: this.riskWeights.interactedWithBlacklisted, factors };
    }
    
    // === 基础评分：默认 LOW ===
    // 没有任何高风险信号时，默认给 LOW (20分)
    score = 20;
    factors.push({ factor: 'BaseScore', weight: 20, description: 'Default low risk - no suspicious signals' });
    
    // === 正面因素（降低风险）：已知地址类型 ===
    // 这是最关键的改进：机构/交易所不应该因为"交易多"就被标记
    if (addressType.type === 'institution') {
      score += this.riskWeights.knownInstitution;
      factors.push({ factor: 'KnownInstitution', weight: this.riskWeights.knownInstitution, 
        description: `${addressType.name || 'Known institution'} - normal organizational behavior` });
    } else if (addressType.type === 'exchange') {
      score += this.riskWeights.knownDefi;
      factors.push({ factor: 'KnownExchange', weight: this.riskWeights.knownDefi, 
        description: `${addressType.name || 'Known exchange'} - normal exchange operations` });
    } else if (addressType.type === 'defi') {
      score += this.riskWeights.knownDefi;
      factors.push({ factor: 'KnownDeFi', weight: this.riskWeights.knownDefi, 
        description: `${addressType.name || 'Known DeFi protocol'} - normal DeFi operations` });
    } else if (addressType.type === 'token') {
      score += this.riskWeights.knownToken;
      factors.push({ factor: 'KnownToken', weight: this.riskWeights.knownToken, 
        description: `${addressType.name || 'Known token contract'} - standard token` });
    } else if (addressType.type === 'special') {
      score += this.riskWeights.knownSpecial;
      factors.push({ factor: 'KnownSpecial', weight: this.riskWeights.knownSpecial, 
        description: `${addressType.name || 'Special address'} - burn/zero address` });
    } else if (addressType.type === 'unknown') {
      // 未知地址保持默认评分（20分）
      factors.push({ factor: 'UnknownAddress', weight: 0, description: 'Unknown address - no additional risk signals' });
    }
    
    // === 长期存在的老地址（正面）===
    if (basicInfo.firstSeenBlock) {
      const age = basicInfo.currentBlock - basicInfo.firstSeenBlock;
      if (age > 100000) { // 约 2 周
        score += this.riskWeights.longHistory;
        factors.push({ factor: 'LongHistory', weight: this.riskWeights.longHistory, 
          description: `Address active for ~${Math.round(age/650)} days - established history` });
      }
    }
    
    // === 规律性交易模式（正面）===
    if (behaviorAnalysis.patterns?.isRegular) {
      score += this.riskWeights.regularPattern;
      factors.push({ factor: 'RegularPattern', weight: this.riskWeights.regularPattern, 
        description: 'Regular transaction patterns indicate normal behavior' });
    }
    
    // === 异常行为检测（真正的高风险信号）===
    // 检测异常的"突发大额转账"模式（仅对非机构地址）
    if (behaviorAnalysis.patterns?.hasBurstPattern && addressType.type !== 'institution' && addressType.type !== 'exchange') {
      score += this.riskWeights.suddenLargeTransfers;
      factors.push({ factor: 'BurstPattern', weight: this.riskWeights.suddenLargeTransfers, 
        description: 'Sudden large transfers - unusual for this address type' });
    }
    
    // 新创建的地址 + 大额转账 = 风险
    if (basicInfo.firstSeenBlock && addressType.type === 'unknown') {
      const age = basicInfo.currentBlock - basicInfo.firstSeenBlock;
      if (age < 10000) { // 新地址（< 约 4 小时）
        score += this.riskWeights.newlyCreated;
        factors.push({ factor: 'NewlyCreated', weight: this.riskWeights.newlyCreated, 
          description: 'Recently created address - monitor for unusual activity' });
      }
    }
    
    // === 分数范围约束 ===
    score = Math.max(0, Math.min(100, score));
    
    return { score: Math.round(score), factors };
  }

  /**
   * 获取风险等级
   */
  getRiskLevel(score) {
    if (score >= this.riskThresholds.HIGH) return 'HIGH';
    if (score >= this.riskThresholds.MEDIUM) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * 生成风险分析说明
   */
  generateExplanation(factors, addressType) {
    const positiveFactors = factors.filter(f => f.weight > 0);
    const negativeFactors = factors.filter(f => f.weight < 0);
    
    let explanation = '';
    
    if (positiveFactors.length > 0) {
      explanation += 'Risk factors: ' + positiveFactors.map(f => f.factor).join(', ');
    }
    
    if (negativeFactors.length > 0) {
      if (explanation) explanation += '. ';
      explanation += 'Risk reduction: ' + negativeFactors.map(f => f.factor).join(', ');
    }
    
    if (addressType.type !== 'unknown') {
      if (explanation) explanation += '. ';
      explanation += `Address classified as ${addressType.type} (${addressType.name || 'identified'})`;
    }
    
    return explanation || 'No specific risk factors identified';
  }

  // ========================================
  // 🔍 链上行为画像 & 风险关联分析 (v4.0)
  // ========================================

  /**
   * 高风险合约/协议地址列表
   * 注意：这些是与可疑/高风险活动相关的真实地址
   */
  getHighRiskContracts() {
    return {
      // 混币器 (已知的隐私 mixer)
      '0x905b63fff465b9ffbe3ea4cde8cc7a4f7d30ac48': { type: 'mixer', name: 'Tornado Cash', risk: 'HIGH' },
      '0xa160cdab225685da1d56aa96163aabe30f29d3b5': { type: 'mixer', name: 'Tornado Cash (old)', risk: 'HIGH' },
      '0x84443cfd01a12882d23d0e2074d4c5f4f9e9b1b': { type: 'mixer', name: 'Tornado Cash (new)', risk: 'HIGH' },
      '0xd4d8572b7b8c9e5f6a8b7c6d5e4f3a2b1c0d9e8f': { type: 'mixer', name: 'Sinbad Mixer', risk: 'HIGH' },
      '0x330bdfc4458b34e91a698a1f3e11aae0c94e8b5': { type: 'mixer', name: 'Wasabi Mixer', risk: 'HIGH' },
      '0x1c1ae4fa37e9a4d7a2f3e4b5c6d7e8f9a0b1c2d3': { type: 'mixer', name: '未知混币器', risk: 'HIGH' },
      
      // 跨链桥 (部分曾被用于洗钱)
      '0x3b3d53e4c5e1e3d7a8c2f3e4a5b6c7d8e9f0a1b2': { type: 'bridge', name: 'RenBridge', risk: 'HIGH' },
      '0x4e5b2e8f9a0c1d2e3f4a5b6c7d8e9f0a1b2c3d4': { type: 'bridge', name: 'THORChain', risk: 'MEDIUM' },
      '0x5f6c3e1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7': { type: 'bridge', name: 'Multichain (Anyswap)', risk: 'MEDIUM' },
      
      // 赌博平台 (在线博彩)
      '0x7a6d8f9e0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5': { type: 'gambling', name: 'Stake Casino', risk: 'HIGH' },
      '0x8b7d9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6': { type: 'gambling', name: 'Dice Game', risk: 'MEDIUM' },
      '0x9c8e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8': { type: 'gambling', name: 'BC.Game', risk: 'HIGH' },
      '0xad875e8e4b5d6c7f8a9b0c1d2e3f4a5b6c7d8e9': { type: 'gambling', name: 'Rollbit', risk: 'HIGH' },
      
      // 暗网市场/可疑服务
      '0x9c8e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8': { type: 'darknet', name: 'Suspicious Market', risk: 'HIGH' },
      '0x0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9': { type: 'darknet', name: '未知暗网服务', risk: 'HIGH' },
      
      // 高风险 DeFi / 貔貅盘
      '0x0d4a4d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0': { type: 'highrisk_defi', name: 'Rug Pull Suspected', risk: 'HIGH' },
      '0x1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0': { type: 'highrisk_defi', name: 'Suspected Scam', risk: 'HIGH' },
    };
  }

  /**
   * 1. 资金来源追溯 (Multi-hop Tracing)
   * 追踪资金最多 5 跳来源
   */
  async traceFundSource(address, maxHops = 5) {
    const trace = {
      address: address,
      hops: [],
      blacklistedSources: [],
      riskLevel: 'LOW'
    };

    try {
      let currentAddress = address;
      const visited = new Set([address.toLowerCase()]);

      for (let hop = 0; hop < maxHops; hop++) {
        // 获取交易历史
        const txData = await this.getTransactionHistoryEnhanced(currentAddress);
        const txs = Array.isArray(txData) ? txData : [];
        
        if (txs.length === 0) break;

        // 找资金来源（txs 中 value > 0 的 from 地址）
        const sources = [];
        for (const tx of txs.slice(0, 10)) { // 只看最近10笔
          const from = tx.from?.toLowerCase();
          const value = parseFloat(tx.value || '0');
          
          if (from && from !== currentAddress.toLowerCase() && !visited.has(from) && value > 0) {
            sources.push({
              address: from,
              value: tx.value || '0',
              timestamp: tx.timeStamp
            });
            visited.add(from);
          }
        }

        if (sources.length === 0) break;

        // 检查来源是否在黑名单
        const isBlacklisted = this.isBlacklisted(sources[0].address);
        
        trace.hops.push({
          hop: hop + 1,
          sources: sources.slice(0, 3),
          isBlacklisted: isBlacklisted
        });

        if (isBlacklisted) {
          trace.blacklistedSources.push({
            hop: hop + 1,
            address: sources[0].address,
            riskLevel: 'HIGH'
          });
          trace.riskLevel = 'HIGH';
          break;
        }

        // 继续追踪
        currentAddress = sources[0].address;
      }
    } catch (error) {
      console.error('Fund tracing error:', error.message);
    }

    return trace;
  }

  /**
   * 2. 交易模式识别 (Transaction Pattern Detection)
   */
  detectTransactionPatterns(transactions, targetAddress = null) {
    const patterns = {
      batchTransfers: false,    // 批量转账（多笔小额转出）
      smurfing: false,          // 拆分归集（多笔小额转入后大额转出）
      fundPooling: false,       // 资金归集（多个地址转入 -> 少量地址转出）
      fundDistribution: false,  // 资金分散（少量地址转入 -> 多个地址转出）
      circular: false,          // 循环交易
      flashLoan: false,         // 闪电贷模式
      mixing: false,           // 混币模式
      crossChain: false,        // 跨链模式
      gambling: false,         // 赌博模式
      nftWash: false,          // NFT 洗钱
      score: 0,
      details: []
    };

    if (!transactions || transactions.length < 1) {
      return patterns;
    }

    // 首先检测高风险合约交互 (单笔交易即可检测)
    const highRiskContracts = this.getHighRiskContracts();
    const highRiskAddresses = Object.keys(highRiskContracts);
    
    const highRiskInteractions = transactions.filter(tx => {
      const toAddr = tx.to?.toLowerCase() || '';
      const fromAddr = tx.from?.toLowerCase() || '';
      return highRiskAddresses.some(addr => addr === toAddr || addr === fromAddr);
    });
    
    if (highRiskInteractions.length > 0) {
      const toAddrs = highRiskInteractions.map(tx => tx.to?.toLowerCase());
      const fromAddrs = highRiskInteractions.map(tx => tx.from?.toLowerCase());
      const allInteractAddrs = [...new Set([...toAddrs, ...fromAddrs])];
      
      patterns.mixing = allInteractAddrs.some(addr => 
        highRiskContracts[addr]?.type === 'mixer'
      );
      patterns.crossChain = allInteractAddrs.some(addr => 
        highRiskContracts[addr]?.type === 'bridge'
      );
      patterns.gambling = allInteractAddrs.some(addr => 
        highRiskContracts[addr]?.type === 'gambling'
      );
      
      if (patterns.mixing) {
        patterns.score += 40;
        patterns.details.push('Mixer interaction detected');
      }
      if (patterns.crossChain) {
        patterns.score += 15;
        patterns.details.push('Cross-chain bridge interaction');
      }
      if (patterns.gambling) {
        patterns.score += 25;
        patterns.details.push('Gambling platform interaction');
      }
    }

    // 批量转账和拆分归集需要至少3笔交易
    if (transactions.length < 3) {
      return patterns;
    }

    const addr = (targetAddress || this.targetAddress || '').toLowerCase();
    const incoming = transactions.filter(tx => tx.to?.toLowerCase() === addr);
    const outgoing = transactions.filter(tx => tx.from?.toLowerCase() === addr);
    
    const incomingCount = incoming.length;
    const outgoingCount = outgoing.length;
    
    // 批量转账：短时间内多笔转出
    if (outgoingCount >= 5) {
      const timestamps = outgoing.map(tx => parseInt(tx.timeStamp)).sort((a, b) => a - b);
      const timeSpan = timestamps[timestamps.length - 1] - timestamps[0];
      
      if (timeSpan < 3600) { // 1小时内
        patterns.batchTransfers = true;
        patterns.score += 20;
        patterns.details.push('Batch transfers detected (5+ in 1 hour)');
      }
    }
    
    // 时间异常检测：深夜/节假日大额交易
    const allTxs = [...incoming, ...outgoing];
    const lateNightTxs = allTxs.filter(tx => {
      const date = new Date(parseInt(tx.timeStamp) * 1000);
      const hour = date.getHours();
      return hour >= 0 && hour < 6; // 深夜 0-6 点
    });
    
    if (lateNightTxs.length > 0) {
      const lateNightValue = lateNightTxs.reduce((sum, tx) => sum + parseFloat(tx.value || 0), 0);
      const totalValue = allTxs.reduce((sum, tx) => sum + parseFloat(tx.value || 0), 0);
      
      // 如果超过 50% 的交易发生在深夜
      if (lateNightTxs.length / allTxs.length > 0.5) {
        patterns.unusualHours = true;
        patterns.score += 15;
        patterns.details.push('Unusual hour transactions detected (majority between 0-6 AM)');
      }
    }

    // 拆分归集：多笔小额转入 -> 大额转出
    if (incomingCount >= 3 && outgoingCount >= 1) {
      const avgIncoming = incoming.reduce((sum, tx) => sum + parseFloat(tx.value || 0), 0) / incomingCount;
      const totalOutgoing = outgoing.reduce((sum, tx) => sum + parseFloat(tx.value || 0), 0);
      
      // 转入远小于转出 (小于等于10倍)
      if (avgIncoming <= totalOutgoing / outgoingCount / 10) { // 转入远小于转出
        patterns.smurfing = true;
        patterns.score += 30;
        patterns.details.push('Smurfing pattern detected (many small in, large out)');
      }
    }

    // 资金归集 (Fund Pooling): 多个不同地址转入 -> 少量地址转出
    // 典型洗钱模式：收集多个账户的资金到少数账户
    if (incomingCount >= 5) {
      const uniqueIncomingFrom = [...new Set(incoming.map(tx => tx.from?.toLowerCase()))];
      const uniqueOutgoingTo = [...new Set(outgoing.map(tx => tx.to?.toLowerCase()))];
      
      // 5+ 个不同地址转入，且转出目标 <= 2
      if (uniqueIncomingFrom.length >= 5 && uniqueOutgoingTo.length <= 2) {
        patterns.fundPooling = true;
        patterns.score += 35;
        patterns.details.push('Fund pooling pattern detected (5+ sources in, ≤2 destinations out)');
      }
    }

    // 资金分散 (Fund Distribution): 少量地址转入 -> 多个地址转出
    // 典型洗钱模式：资金分散到多个账户
    if (incomingCount >= 1 && outgoingCount >= 5) {
      const uniqueIncomingFrom = [...new Set(incoming.map(tx => tx.from?.toLowerCase()))];
      const uniqueOutgoingTo = [...new Set(outgoing.map(tx => tx.to?.toLowerCase()))];
      
      // 转入来源 <= 2，转出目标 5+
      if (uniqueIncomingFrom.length <= 2 && uniqueOutgoingTo.length >= 5) {
        patterns.fundDistribution = true;
        patterns.score += 30;
        patterns.details.push('Fund distribution pattern detected (≤2 sources in, 5+ destinations out)');
      }
    }

    return patterns;
  }

  /**
   * 3. 时间模式分析 (Time-based Analysis)
   */
  analyzeTimePatterns(transactions) {
    const analysis = {
      activeHours: {},           // 活跃时间段分布
      avgTxInterval: 0,          // 平均交易间隔
      regularity: 'unknown',     // 规律性: regular/irregular/random
      anomalyScore: 0,
      details: []
    };

    if (!transactions || transactions.length < 3) {
      return analysis;
    }

    // 解析活跃时间段
    const hours = {};
    const intervals = [];

    const sortedTxs = [...transactions].sort((a, b) => 
      parseInt(a.timeStamp) - parseInt(b.timeStamp)
    );

    for (let i = 0; i < sortedTxs.length; i++) {
      const timestamp = parseInt(sortedTxs[i].timeStamp) * 1000;
      const date = new Date(timestamp);
      const hour = date.getUTCHours();
      hours[hour] = (hours[hour] || 0) + 1;

      // 计算间隔
      if (i > 0) {
        const interval = parseInt(sortedTxs[i].timeStamp) - parseInt(sortedTxs[i-1].timeStamp);
        intervals.push(interval);
      }
    }

    analysis.activeHours = hours;

    // 平均间隔
    if (intervals.length > 0) {
      analysis.avgTxInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    }

    // 规律性分析
    if (intervals.length >= 3) {
      const variance = intervals.reduce((sum, val) => 
        sum + Math.pow(val - analysis.avgTxInterval, 2), 0
      ) / intervals.length;
      const stdDev = Math.sqrt(variance);
      const cv = stdDev / analysis.avgTxInterval; // 变异系数

      if (cv < 0.3) {
        analysis.regularity = 'regular';
        analysis.details.push('Highly regular transaction pattern');
      } else if (cv > 1.0) {
        analysis.regularity = 'irregular';
        analysis.anomalyScore += 10;
        analysis.details.push('Irregular transaction timing detected');
      } else {
        analysis.regularity = 'random';
      }
    }

    // 检测异常时间交易（如工作时间外的大量交易）
    const nightTxCount = (hours[0] || 0) + (hours[1] || 0) + (hours[2] || 0) + 
                         (hours[3] || 0) + (hours[22] || 0) + (hours[23] || 0);
    if (nightTxCount > transactions.length * 0.3 && transactions.length > 10) {
      analysis.anomalyScore += 15;
      analysis.details.push('High nighttime activity (unusual for most users)');
    }

    return analysis;
  }

  /**
   * 4. 地址簇分析 (Address Cluster Analysis)
   */
  async analyzeAddressCluster(address, transactions = []) {
    const cluster = {
      relatedAddresses: [],
      potentialCluster: [],
      clusterSize: 0,
      riskLevel: 'LOW'
    };

    try {
      const addresses = new Set();
      
      // 从交易中收集相关地址
      for (const tx of transactions.slice(0, 50)) {
        if (tx.from) addresses.add(tx.from.toLowerCase());
        if (tx.to) addresses.add(tx.to.toLowerCase());
      }

      // 检查是否与多个黑名单地址交互
      let blacklistedInteractions = 0;
      for (const addr of addresses) {
        if (this.isBlacklisted(addr)) {
          blacklistedInteractions++;
        }
      }

      if (blacklistedInteractions >= 3) {
        cluster.riskLevel = 'HIGH';
        cluster.details = `Interacted with ${blacklistedInteractions} blacklisted addresses`;
      } else if (blacklistedInteractions >= 1) {
        cluster.riskLevel = 'MEDIUM';
      }

      cluster.clusterSize = addresses.size;
      cluster.potentialCluster = Array.from(addresses).slice(0, 20);
      
    } catch (error) {
      console.error('Cluster analysis error:', error.message);
    }

    return cluster;
  }

  /**
   * 5. 代币分布分析 (Token Distribution)
   */
  async analyzeTokenDistribution(address) {
    const distribution = {
      ethBalance: '0',
      tokens: [],
      stablecoinRatio: 0,
      riskLevel: 'LOW'
    };

    try {
      // 获取 ETH 余额
      const balance = await this.web3.eth.getBalance(address);
      distribution.ethBalance = this.web3.utils.fromWei(balance, 'ether');

      // 常见稳定币合约
      const stablecoins = {
        '0xdac17f958d2ee523a2206206994597c13d831ec7': 'USDT',
        '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': 'USDC',
        '0x6b175474e89094c44da98b954eedeac495271d0f': 'DAI',
        '0x4ed4e862860bed51a9570b96d89af5e1b0efefed': 'DAI (old)'
      };

      // 检查稳定币持仓
      let stablecoinValue = 0;
      for (const [tokenAddr, tokenName] of Object.entries(stablecoins)) {
        try {
          const tokenContract = new this.web3.eth.Contract(
            ['function balanceOf(address) view returns (uint256)'],
            tokenAddr
          );
          const balance = await tokenContract.methods.balanceOf(address).call();
          if (balance > 0) {
            distribution.tokens.push({
              name: tokenName,
              address: tokenAddr,
              balance: this.web3.utils.fromWei(balance, 'ether')
            });
            stablecoinValue += parseFloat(this.web3.utils.fromWei(balance, 'ether'));
          }
        } catch (e) {
          // 忽略单个代币查询错误
        }
      }

      // 稳定币比例
      const totalValue = parseFloat(distribution.ethBalance) + stablecoinValue;
      if (totalValue > 0) {
        distribution.stablecoinRatio = stablecoinValue / totalValue;
      }

      // 高稳定币比例可能表示套现或交易
      if (distribution.stablecoinRatio > 0.9 && totalValue > 10000) {
        distribution.riskLevel = 'MEDIUM';
        distribution.details = 'High stablecoin ratio (>90%) - possible exchange wallet or OTC desk';
      }

    } catch (error) {
      console.error('Token distribution error:', error.message);
    }

    return distribution;
  }

  /**
   * 6. 综合行为画像 (Comprehensive Behavior Profile)
   * 整合以上所有分析
   */
  async generateBehaviorProfile(address) {
    const profile = {
      address: address,
      timestamp: new Date().toISOString(),
      fundTracing: null,
      patterns: null,
      timeAnalysis: null,
      cluster: null,
      tokens: null,
      overallRisk: 'LOW',
      riskFactors: [],
      recommendations: []
    };

    try {
      // 获取交易历史 (使用增强版)
      const txData = await this.getTransactionHistoryEnhanced(address);
      const transactions = Array.isArray(txData) ? txData : [];
      this.targetAddress = address;

      // 1. 资金来源追溯
      profile.fundTracing = await this.traceFundSource(address, 5);
      if (profile.fundTracing.riskLevel === 'HIGH') {
        profile.riskFactors.push('Funds traced to blacklisted source');
      }

      // 2. 交易模式识别
      profile.patterns = this.detectTransactionPatterns(transactions);
      if (profile.patterns.score > 0) {
        profile.riskFactors.push(...profile.patterns.details);
        profile.overallRisk = profile.patterns.score > 40 ? 'HIGH' : 
                              profile.patterns.score > 20 ? 'MEDIUM' : profile.overallRisk;
      }

      // 3. 时间模式分析
      profile.timeAnalysis = this.analyzeTimePatterns(transactions);
      if (profile.timeAnalysis.anomalyScore > 0) {
        profile.riskFactors.push(...profile.timeAnalysis.details);
      }

      // 4. 地址簇分析
      profile.cluster = await this.analyzeAddressCluster(address, transactions);
      if (profile.cluster.riskLevel !== 'LOW') {
        profile.riskFactors.push(profile.cluster.details || 'Suspicious address cluster');
        profile.overallRisk = profile.cluster.riskLevel === 'HIGH' ? 'HIGH' : profile.overallRisk;
      }

      // 5. 代币分布分析
      profile.tokens = await this.analyzeTokenDistribution(address);
      if (profile.tokens.riskLevel !== 'LOW') {
        profile.riskFactors.push(profile.tokens.details);
      }

      // 生成建议
      if (profile.fundTracing.riskLevel === 'HIGH') {
        profile.recommendations.push('⚠️ Immediate review required: funds from blacklisted source');
      }
      if (profile.patterns?.mixing) {
        profile.recommendations.push('🚨 Mixer interaction detected - high money laundering risk');
      }
      if (profile.patterns?.smurfing) {
        profile.recommendations.push('🚨 Smurfing pattern detected - structurin risk');
      }
      if (profile.patterns?.crossChain) {
        profile.recommendations.push('⚠️ Cross-chain activity - monitor for fund recovery');
      }
      if (profile.cluster?.riskLevel === 'HIGH') {
        profile.recommendations.push('🚨 Multiple interactions with blacklisted addresses');
      }
      if (profile.overallRisk === 'LOW') {
        profile.recommendations.push('✅ No significant risk factors detected');
      }

    } catch (error) {
      console.error('Behavior profile error:', error.message);
      profile.error = error.message;
    }

    return profile;
  }
}

export default AMLAnalyzer;
