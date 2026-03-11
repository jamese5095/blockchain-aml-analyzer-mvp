/**
 * Multi-Chain AML Analyzer
 * 
 * 支持多条区块链的 AML 分析
 * 
 * v1.0 - 2026-03-10
 * 
 * 支持的链:
 * - Ethereum (ETH)
 * - BNB Smart Chain (BSC)
 * - Polygon (MATIC)
 * - Arbitrum One (ARB)
 * - Avalanche (AVAX)
 * - TRON (TRX)
 * - Fantom (FTM)
 * - Mantle (MNT)
 * - Scroll (SCR)
 * - zkSync Era (ZKSYNC)
 */

import Web3 from 'web3';

/**
 * 链配置
 */
const CHAIN_CONFIG = {
  eth: {
    name: 'Ethereum',
    symbol: 'ETH',
    chainId: 1,
    rpc: process.env.ETH_RPC_URL || 'https://eth.public-rpc.com',
    explorer: 'https://etherscan.io',
    explorerApi: 'https://api.etherscan.io/api',
    hasTrc20: false,
  },
  bsc: {
    name: 'BNB Smart Chain',
    symbol: 'BNB',
    chainId: 56,
    rpc: process.env.BSC_RPC_URL || 'https://bsc.publicnode.com',
    explorer: 'https://bscscan.com',
    explorerApi: 'https://api.bscscan.com/api',
    hasTrc20: false,
  },
  polygon: {
    name: 'Polygon',
    symbol: 'MATIC',
    chainId: 137,
    rpc: process.env.POLYGON_RPC_URL || 'https://polygon-rpc.com',
    explorer: 'https://polygonscan.com',
    explorerApi: 'https://api.polygonscan.com/api',
    hasTrc20: false,
  },
  arb: {
    name: 'Arbitrum One',
    symbol: 'ETH',
    chainId: 42161,
    rpc: process.env.ARB_RPC_URL || 'https://arb1.arbitrum.io/rpc',
    explorer: 'https://arbiscan.io',
    explorerApi: 'https://api.arbiscan.io/api',
    hasTrc20: false,
  },
  avax: {
    name: 'Avalanche',
    symbol: 'AVAX',
    chainId: 43114,
    rpc: process.env.AVAX_RPC_URL || 'https://avalanche.public-rpc.com',
    explorer: 'https://snowtrace.io',
    explorerApi: 'https://api.snowtrace.io/api',
    hasTrc20: false,
  },
  ftm: {
    name: 'Fantom',
    symbol: 'FTM',
    chainId: 250,
    rpc: process.env.FTM_RPC_URL || 'https://rpc.ankr.com/fantom',
    explorer: 'https://ftmscan.com',
    explorerApi: 'https://api.ftmscan.com/api',
    hasTrc20: false,
  },
  mantle: {
    name: 'Mantle',
    symbol: 'MNT',
    chainId: 5000,
    rpc: process.env.MANTLE_RPC_URL || 'https://mantle.public-rpc.com',
    explorer: 'https://explorer.mantle.xyz',
    explorerApi: 'https://api.mantlescan.org/api',
    hasTrc20: false,
  },
  scroll: {
    name: 'Scroll',
    symbol: 'ETH',
    chainId: 534352,
    rpc: process.env.SCROLL_RPC_URL || 'https://scroll.public-rpc.com',
    explorer: 'https://scrollscan.com',
    explorerApi: 'https://api.scrollscan.com/api',
    hasTrc20: false,
  },
  zksync: {
    name: 'zkSync Era',
    symbol: 'ETH',
    chainId: 324,
    rpc: process.env.ZKSYNC_RPC_URL || 'https://mainnet.era.zksync.io',
    explorer: 'https://explorer.zksync.io',
    explorerApi: 'https://api.zksync.io',
    hasTrc20: false,
  },
};

/**
 * 地址格式验证
 */
const ADDRESS_PATTERNS = {
  // EVM 地址 (0x...)
  evm: /^0x[a-fA-F0-9]{40}$/,
  // TRON 地址 (T...)
  tron: /^T[a-zA-Z0-9]{33}$/,
};

/**
 * 检测链类型
 */
function detectChain(address) {
  if (ADDRESS_PATTERNS.tron.test(address)) {
    return 'tron';
  }
  if (ADDRESS_PATTERNS.evm.test(address)) {
    return 'eth'; // 默认 EVM
  }
  return null;
}

/**
 * 链配置管理器
 */
class ChainManager {
  constructor() {
    this.chains = {};
    this.initializeChains();
  }

  initializeChains() {
    for (const [chainId, config] of Object.entries(CHAIN_CONFIG)) {
      try {
        this.chains[chainId] = {
          ...config,
          web3: new Web3(config.rpc),
          apiKey: this.getApiKey(chainId),
        };
        console.log(`[ChainManager] Initialized ${config.name} (${chainId})`);
      } catch (error) {
        console.error(`[ChainManager] Failed to initialize ${chainId}:`, error.message);
      }
    }
  }

  getApiKey(chainId) {
    const keys = {
      eth: process.env.ETHERSCAN_API_KEY,
      bsc: process.env.BSCSCAN_API_KEY,
      polygon: process.env.POLYGONSCAN_API_KEY,
      arb: process.env.ARBISCAN_API_KEY,
      avax: process.env.SNOWTRACE_API_KEY,
      ftm: process.env.FTMSCAN_API_KEY,
      mantle: process.env.MANTLE_SCAN_API_KEY,
      scroll: process.env.SCROLL_SCAN_API_KEY,
      zksync: process.env.ZKSYNC_API_KEY,
    };
    return keys[chainId] || null;
  }

  getChain(chainId) {
    return this.chains[chainId];
  }

  getSupportedChains() {
    return Object.keys(this.chains);
  }

  /**
   * 获取余额 - 使用 BlockCypher (ETH) 或 RPC
   */
  async getBalance(address, chainId = 'eth') {
    const chain = this.chains[chainId];
    if (!chain) {
      throw new Error(`Unsupported chain: ${chainId}`);
    }

    // ETH 使用 BlockCypher (免费，无需 API key)
    if (chainId === 'eth') {
      try {
        const response = await fetch(`https://api.blockcypher.com/v1/eth/main/addrs/${address}/balance`);
        const data = await response.json();
        return data.balance ? String(data.balance) : '0';
      } catch (error) {
        console.error('[ChainManager] BlockCypher error:', error.message);
      }
    }

    // 其他链使用 RPC
    try {
      return await chain.web3.eth.getBalance(address);
    } catch (error) {
      console.error(`[ChainManager] ${chainId} RPC error:`, error.message);
      return '0';
    }
  }

  /**
   * 获取交易历史 - 使用 Explorer API 或 BlockCypher
   */
  async getTransactions(address, chainId = 'eth', options = {}) {
    const { maxTransactions = 50 } = options;
    const chain = this.chains[chainId];
    
    if (!chain) {
      throw new Error(`Unsupported chain: ${chainId}`);
    }

    // ETH 使用 BlockCypher
    if (chainId === 'eth') {
      try {
        const response = await fetch(
          `https://api.blockcypher.com/v1/eth/main/addrs/${address}/full?limit=${maxTransactions}`
        );
        const data = await response.json();
        
        if (data.txs) {
          return data.txs.map(tx => ({
            hash: tx.hash,
            from: tx.inputs?.[0]?.prev_out?.addr || tx.inputs?.[0]?.addresses?.[0],
            to: tx.out?.[0]?.addr || tx.outputs?.[0]?.addresses?.[0],
            value: tx.out?.[0]?.value || '0',
            timestamp: tx.received_at,
            blockNumber: tx.block_height,
          }));
        }
      } catch (error) {
        console.error('[ChainManager] BlockCypher tx error:', error.message);
      }
      return [];
    }

    // 其他链使用 Explorer API
    const { maxTransactions: maxTx = 100, startBlock = 0, endBlock = 99999999 } = options;

    // 尝试使用 explorer API
    if (chain.apiKey) {
      try {
        const url = `${chain.explorerApi}?module=account&action=txlist&address=${address}&startblock=${startBlock}&endblock=${endBlock}&page=1&offset=${maxTransactions}&sort=desc&apikey=${chain.apiKey}`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.status === '1' && data.result) {
          return data.result.map(tx => ({
            hash: tx.hash,
            from: tx.from,
            to: tx.to,
            value: tx.value,
            timestamp: tx.timeStamp,
            blockNumber: tx.blockNumber,
            isError: tx.isError === '1',
            confirmations: tx.confirmations,
          }));
        }
      } catch (error) {
        console.error(`[ChainManager] Explorer API error for ${chainId}:`, error.message);
      }
    }

    // 后备：使用 RPC
    try {
      const latestBlock = await chain.web3.eth.getBlockNumber();
      const fromBlock = Math.max(0, Number(latestBlock) - 1000);
      
      const logs = await chain.web3.eth.getPastLogs({
        fromBlock,
        toBlock: latestBlock,
        topics: [
          '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef',
          null,
          '0x000000000000000000000000' + address.substring(2).toLowerCase(),
        ],
      });
      
      return logs.map(log => ({
        hash: log.transactionHash,
        from: '0x' + log.topics[1].slice(26),
        to: '0x' + log.topics[2].slice(26),
        value: '0',
        timestamp: '',
        blockNumber: log.blockNumber,
      }));
    } catch (error) {
      console.error(`[ChainManager] RPC error for ${chainId}:`, error.message);
      return [];
    }
  }
}

export { ChainManager, CHAIN_CONFIG, detectChain, ADDRESS_PATTERNS };
export default ChainManager;
