/**
 * Enhanced Data Sources
 * 1. GitHub Open Source Crawling
 * 2. Etherscan Label Cloud
 * 3. Community Blacklists
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class EnhancedDataSources {
  constructor() {
    this.dataDir = path.join(__dirname, '../../data');
    this.enhancedDbPath = path.join(this.dataDir, 'enhanced-entities.json');
    this.loadEnhancedDb();
  }

  loadEnhancedDb() {
    try {
      if (fs.existsSync(this.enhancedDbPath)) {
        const data = fs.readFileSync(this.enhancedDbPath, 'utf-8');
        this.enhancedDb = JSON.parse(data);
      }
    } catch (e) {
      console.error('Error loading enhanced DB:', e);
    }
    this.enhancedDb = this.enhancedDb || { addresses: {}, lastUpdated: null };
  }

  saveEnhancedDb() {
    this.enhancedDb.lastUpdated = new Date().toISOString();
    fs.writeFileSync(this.enhancedDbPath, JSON.stringify(this.enhancedDb, null, 2));
  }

  /**
   * Fetch from GitHub sources
   */
  async fetchGitHubSources() {
    const sources = [
      {
        name: 'SlowMist',
        url: 'https://raw.githubusercontent.com/slowmist/Blockchain-Dark-Address-Library/main/blackcoin/eth-blacklist.json'
      },
      {
        name: 'CryptoscamDB',
        url: 'https://raw.githubusercontent.com/CryptoScamDB/blacklist/master/addresses.json'
      },
      {
        name: 'eth-phishing-detect',
        url: 'https://raw.githubusercontent.com/MetaMask/eth-phishing-detect/main/src/blacklist.json'
      }
    ];

    const results = { added: 0, sources: {} };

    for (const source of sources) {
      try {
        console.log(`[Enhanced] Fetching from ${source.name}...`);
        const response = await fetch(source.url);
        const data = await response.json();
        
        let addresses = [];
        if (Array.isArray(data)) {
          addresses = data;
        } else if (data.blacklist) {
          addresses = Object.values(data.blacklist).flat();
        } else if (data.addresses) {
          addresses = data.addresses;
        }

        // Add to enhanced DB
        for (const addr of addresses) {
          const address = addr.address || addr.addr || addr;
          if (address && typeof address === 'string' && address.startsWith('0x')) {
            if (!this.enhancedDb.addresses[address.toLowerCase()]) {
              this.enhancedDb.addresses[address.toLowerCase()] = {
                address: address.toLowerCase(),
                source: source.name,
                risk: 'high',
                type: 'blacklist',
                addedAt: new Date().toISOString()
              };
              results.added++;
            }
          }
        }

        results.sources[source.name] = addresses.length;
      } catch (error) {
        console.error(`[Enhanced] ${source.name} error:`, error.message);
        results.sources[source.name] = 0;
      }
    }

    this.saveEnhancedDb();
    return results;
  }

  /**
   * Fetch OFAC sanctions
   */
  async fetchOFAC() {
    try {
      console.log('[Enhanced] Fetching OFAC SDN list...');
      const response = await fetch('https://www.treasury.gov/ofac/downloads/sdn.xml');
      const xml = await response.text();
      
      const ethPattern = /0x[a-fA-F0-9]{40}/g;
      const matches = xml.match(ethPattern) || [];
      const unique = [...new Set(matches.map(a => a.toLowerCase()))];
      
      let added = 0;
      for (const addr of unique) {
        if (!this.enhancedDb.addresses[addr]) {
          this.enhancedDb.addresses[addr] = {
            address: addr,
            source: 'OFAC SDN',
            risk: 'high',
            type: 'sanctioned',
            addedAt: new Date().toISOString()
          };
          added++;
        }
      }
      
      this.saveEnhancedDb();
      return { ofac: unique.length, added };
    } catch (error) {
      console.error('[Enhanced] OFAC error:', error.message);
      return { ofac: 0, added: 0 };
    }
  }

  /**
   * Etherscan label patterns (manual mapping)
   */
  getEtherscanLabels() {
    // Common Etherscan label patterns
    const labels = {
      // Exchanges
      '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d4df': { name: 'Coinbase', type: 'exchange' },
      '0x8ba1f109551bd432803012645hac136e7647c1b': { name: 'Coinbase', type: 'exchange' },
      '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be': { name: 'Binance', type: 'exchange' },
      // DeFi
      '0x7a250d5630b4cf539739df2c5dacb4c659f2488d': { name: 'Uniswap V2', type: 'defi' },
      '0xe592427a0aece92de3edee1f18e0157c05861564': { name: 'Uniswap V3', type: 'defi' },
      // Bridges
      '0x3ee18b2214aff97000d974cf647e7c347e8fa5d6': { name: 'Wormhole', type: 'bridge' },
      // Stablecoins
      '0xdac17f958d2ee523a2206206994597c13d831ec7': { name: 'USDT', type: 'token' },
      '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': { name: 'USDC', type: 'token' },
    };

    let added = 0;
    for (const [addr, info] of Object.entries(labels)) {
      if (!this.enhancedDb.addresses[addr]) {
        this.enhancedDb.addresses[addr] = {
          ...info,
          address: addr,
          source: 'Etherscan Labels',
          risk: 'low',
          addedAt: new Date().toISOString()
        };
        added++;
      }
    }

    if (added > 0) this.saveEnhancedDb();
    return { labels: Object.keys(labels).length, added };
  }

  /**
   * Get all enhanced data
   */
  getAll() {
    const addresses = Object.values(this.enhancedDb.addresses);
    return {
      total: addresses.length,
      bySource: addresses.reduce((acc, a) => {
        acc[a.source] = (acc[a.source] || 0) + 1;
        return acc;
      }, {}),
      byRisk: addresses.reduce((acc, a) => {
        acc[a.risk] = (acc[a.risk] || 0) + 1;
        return acc;
      }, {}),
      addresses: addresses.slice(0, 100)
    };
  }

  /**
   * Lookup address
   */
  lookup(address) {
    return this.enhancedDb.addresses[address.toLowerCase()] || null;
  }

  /**
   * Run all enhancement
   */
  async enhanceAll() {
    console.log('[Enhanced] Starting data enhancement...');
    
    const results = {
      github: await this.fetchGitHubSources(),
      ofac: await this.fetchOFAC(),
      labels: this.getEtherscanLabels()
    };

    return results;
  }
}

export default EnhancedDataSources;
